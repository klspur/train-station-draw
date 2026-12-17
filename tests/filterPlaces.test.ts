import { describe, expect, test } from 'vitest'
import {
  DEFAULT_FILTERS,
  filterPlaces,
  getEmptyReason,
  type Filters,
} from '../src/lib/filterPlaces'
import { fakePlace } from './fakePlace'

const places = [
  fakePlace({ id: 'tra-north' }),
  fakePlace({ id: 'tra-north-branch', isTraBranch: true }),
  fakePlace({ id: 'tra-east', region: 'east' }),
  fakePlace({ id: 'thsr-central', mode: 'thsr', region: 'central' }),
  fakePlace({ id: 'metro-north', mode: 'metro' }),
  fakePlace({ id: 'lrt-south', mode: 'lrt', region: 'south' }),
]

const filterIds = (filters: Partial<Filters>) =>
  filterPlaces(places, { ...DEFAULT_FILTERS, ...filters }).map((p) => p.id)

describe('filterPlaces', () => {
  test('預設為全部地區、只選台鐵、包含支線', () => {
    expect(filterIds({})).toEqual(['tra-north', 'tra-north-branch', 'tra-east'])
  })

  test('地區可複選', () => {
    expect(filterIds({ regions: ['east'] })).toEqual(['tra-east'])
    expect(
      filterIds({
        regions: ['central', 'south'],
        modes: ['tra', 'thsr', 'metro', 'lrt'],
      }),
    ).toEqual(['thsr-central', 'lrt-south'])
  })

  test('運具可複選', () => {
    expect(filterIds({ modes: ['metro', 'lrt'] })).toEqual([
      'metro-north',
      'lrt-south',
    ])
  })

  test('台鐵支線：不包含與只抽支線', () => {
    expect(filterIds({ traBranch: 'exclude' })).toEqual([
      'tra-north',
      'tra-east',
    ])
    expect(filterIds({ traBranch: 'only' })).toEqual(['tra-north-branch'])
  })

  test('支線設定不影響其他運具', () => {
    expect(filterIds({ modes: ['tra', 'metro'], traBranch: 'only' })).toEqual([
      'tra-north-branch',
      'metro-north',
    ])
    expect(filterIds({ modes: ['metro'], traBranch: 'only' })).toEqual([
      'metro-north',
    ])
  })

  test('地區、運具與支線可組合篩選', () => {
    expect(
      filterIds({
        regions: ['north'],
        modes: ['tra', 'metro', 'lrt'],
        traBranch: 'exclude',
      }),
    ).toEqual(['tra-north', 'metro-north'])
  })

  test('沒有選地區、沒有選運具或條件互斥時為 0 站', () => {
    expect(filterIds({ regions: [] })).toEqual([])
    expect(filterIds({ modes: [] })).toEqual([])
    expect(filterIds({ regions: ['east'], modes: ['thsr'] })).toEqual([])
  })
})

describe('getEmptyReason', () => {
  test.each([
    [{ regions: [], modes: [] }, '一個地區和一種運具'],
    [{ regions: [] }, '一個地區'],
    [{ modes: [] }, '一種運具'],
    [{ regions: ['east' as const] }, '沒有符合條件'],
  ])('%o', (filters, reason) => {
    expect(getEmptyReason({ ...DEFAULT_FILTERS, ...filters })).toContain(reason)
  })
})
