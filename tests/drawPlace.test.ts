import { describe, expect, test } from 'vitest'
import { drawPlace, type DrawMethod } from '../src/lib/drawPlace'
import { fakePlace } from './fakePlace'

// 台鐵 3 站、高鐵 1 站，兩種模式的機率會明顯不同
const places = [
  fakePlace({ id: 'tra-1' }),
  fakePlace({ id: 'tra-2' }),
  fakePlace({ id: 'tra-3' }),
  fakePlace({ id: 'thsr-1', mode: 'thsr' }),
]

/** 以平均分布的亂數組合抽籤，精確計算每站被抽中的比例 */
function getShares(method: DrawMethod) {
  const steps = 12
  const counts = new Map<string, number>()
  for (let first = 0; first < steps; first++) {
    for (let second = 0; second < steps; second++) {
      const values = [first / steps, second / steps]
      const id = drawPlace(places, method, () => values.shift()!)!.id
      counts.set(id, (counts.get(id) ?? 0) + 1)
    }
  }
  return places.map(({ id }) => (counts.get(id) ?? 0) / steps ** 2)
}

describe('drawPlace', () => {
  test('運具均等：各運具機率相同，再由運具內的車站均分', () => {
    const shares = getShares('equalMode')
    const expected = [1 / 6, 1 / 6, 1 / 6, 1 / 2]
    shares.forEach((share, i) => expect(share).toBeCloseTo(expected[i]!))
  })

  test('車站均等：所有車站機率相同', () => {
    getShares('equalPlace').forEach((share) => expect(share).toBeCloseTo(1 / 4))
  })

  test.each<DrawMethod>(['equalMode', 'equalPlace'])(
    '%s：沒有車站時回傳 undefined',
    (method) => {
      expect(drawPlace([], method)).toBeUndefined()
    },
  )
})
