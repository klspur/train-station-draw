import { describe, expect, test } from 'vitest'
import {
  buildPlaces,
  nameKey,
  validateStations,
} from '../scripts/lib/buildPlaces'
import type { RawStation } from '../scripts/lib/loadStations'

/** 測試用假車站，不是真實資料 */
function fakeStation(overrides: Partial<RawStation>): RawStation {
  return {
    uid: 'TEST-1',
    name: '測試',
    mode: 'tra',
    city: '台北市',
    town: '測試區',
    lat: 25,
    lng: 121.5,
    lines: [{ system: 'TEST', id: 'T', name: '測試線' }],
    isTraBranch: false,
    ...overrides,
  }
}

// 緯度 0.001 度約為 111 公尺
const traStation = fakeStation({ uid: 'TEST-TRA' })
const nearMetro = fakeStation({
  uid: 'TEST-METRO',
  name: '測試車站',
  mode: 'metro',
  lat: 25.001,
})

describe('nameKey', () => {
  test.each([
    ['台北車站', '台北'],
    ['橋頭火車站', '橋頭'],
    ['高鐵桃園站', '桃園'],
    ['北屯總站', '北屯總站'],
    ['灣仔內(大順鼎山)', '灣仔內'],
  ])('%s → %s', (name, key) => {
    expect(nameKey(name)).toBe(key)
  })
})

describe('buildPlaces', () => {
  test('同地點的不同運具各為一筆，並互相標示', () => {
    const places = buildPlaces([nearMetro, traStation], [])
    expect(
      places.map(({ id, mode, nearbyIds }) => ({ id, mode, nearbyIds })),
    ).toEqual([
      { id: 'TEST-TRA', mode: 'tra', nearbyIds: ['TEST-METRO'] },
      { id: 'TEST-METRO', mode: 'metro', nearbyIds: ['TEST-TRA'] },
    ])
  })

  test('同地點、同運具的不同路線合併為一筆', () => {
    const otherLine = { ...nearMetro, uid: 'TEST-METRO-2' }
    const places = buildPlaces([nearMetro, otherLine], [])
    expect(places).toHaveLength(1)
    expect(places[0]?.name).toBe('測試')
    expect(places[0]?.stations).toHaveLength(2)
    expect(places[0]?.nearbyIds).toEqual([])
  })

  test('同名但距離遠時不視為同地點', () => {
    const far = { ...nearMetro, uid: 'TEST-FAR', lat: 25.1 }
    const places = buildPlaces([traStation, nearMetro, far], [])
    expect(places.find((p) => p.id === 'TEST-FAR')?.nearbyIds).toEqual([])
  })

  test('距離近但站名不同時，只有列入人工清單才視為同地點', () => {
    const other = { ...nearMetro, name: '其他' }
    const nearby = (list: [string, string][]) =>
      buildPlaces([traStation, other], list).map((p) => p.nearbyIds)
    expect(nearby([])).toEqual([[], []])
    expect(nearby([['TEST-TRA', 'TEST-METRO']])).toEqual([
      ['TEST-METRO'],
      ['TEST-TRA'],
    ])
  })

  test('人工清單的車站不存在時報錯', () => {
    expect(() =>
      buildPlaces([traStation], [['TEST-TRA', 'TEST-NONE']]),
    ).toThrow('TEST-NONE')
  })

  test('支線標示只套用在台鐵，不影響同地點的其他運具', () => {
    const branch = { ...traStation, isTraBranch: true }
    const places = buildPlaces([branch, nearMetro], [])
    expect(places.map((p) => p.isTraBranch)).toEqual([true, false])
  })

  test('縣市沒有對應地區時報錯', () => {
    expect(() => buildPlaces([{ ...traStation, city: '測試縣' }], [])).toThrow(
      '測試縣',
    )
  })
})

describe('validateStations', () => {
  test('資料完整時沒有問題', () => {
    expect(validateStations([traStation, nearMetro])).toEqual([])
  })

  test.each([
    ['重複', [traStation, traStation]],
    ['縣市', [fakeStation({ city: '' })]],
    ['經緯度', [fakeStation({ lat: 0, lng: 0 })]],
    ['路線', [fakeStation({ lines: [] })]],
  ])('找出問題：%s', (keyword, stations) => {
    const problems = validateStations(stations)
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain(keyword)
  })
})
