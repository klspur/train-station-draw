import { expect, test } from 'vitest'
import stationData from '../src/data/stations.json'

const { places } = stationData
const stations = places.flatMap((place) => place.stations)

test('地點與車站代碼都沒有重複', () => {
  expect(new Set(places.map((p) => p.id)).size).toBe(places.length)
  expect(new Set(stations.map((s) => s.uid)).size).toBe(stations.length)
})

test('每個地點都有站名、縣市、鄉鎮、地區、經緯度、運具與路線', () => {
  const incomplete = places.filter(
    (p) =>
      !p.name ||
      !p.city ||
      !p.town ||
      !p.region ||
      !p.lat ||
      !p.lng ||
      !p.mode ||
      p.stations.some((s) => s.lines.length === 0),
  )
  expect(incomplete).toEqual([])
})

test('只有台鐵站會標示為支線站', () => {
  const wrong = places.filter((p) => p.isTraBranch && p.mode !== 'tra')
  expect(wrong).toEqual([])
})

test('同地點標示的車站都存在、互相對應且運具不同', () => {
  const placeById = new Map(places.map((p) => [p.id, p]))
  const wrong = places.filter((p) =>
    p.nearbyIds.some((id) => {
      const nearby = placeById.get(id)
      return (
        !nearby || nearby.mode === p.mode || !nearby.nearbyIds.includes(p.id)
      )
    }),
  )
  expect(wrong).toEqual([])
})
