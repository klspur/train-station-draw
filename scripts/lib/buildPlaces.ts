import type { Mode, Place, Region } from '../../src/lib/types.ts'
import { REGION_CITIES, SAME_LOCATION_METERS } from './config.ts'
import type { RawStation } from './loadStations.ts'

const MODE_ORDER: Mode[] = ['tra', 'thsr', 'metro', 'lrt']
const EARTH_RADIUS_METERS = 6_371_000

export function distanceMeters(
  a: Pick<RawStation, 'lat' | 'lng'>,
  b: Pick<RawStation, 'lat' | 'lng'>,
): number {
  const radians = Math.PI / 180
  const x = (a.lng - b.lng) * radians * Math.cos(a.lat * radians)
  const y = (a.lat - b.lat) * radians
  return EARTH_RADIUS_METERS * Math.hypot(x, y)
}

/** 去除「站」「車站」等字尾；「總站」屬於站名的一部分，予以保留 */
const displayName = (name: string) => name.replace(/(?<!總)(火車|車)?站$/, '')

/** 比對同名用的鍵值，例如「台北車站」與「台北」、「高鐵桃園站」與「桃園」 */
export const nameKey = (name: string) =>
  displayName(name)
    .replace(/[(（].*$/, '')
    .replace(/^高鐵/, '')

function findRegion(city: string): Region {
  for (const [region, cities] of Object.entries(REGION_CITIES)) {
    if (cities.includes(city)) return region as Region
  }
  throw new Error(`沒有對應地區的縣市：${city || '（空白）'}`)
}

/** 將位於同一地點的車站分在同一組，不分運具 */
function groupByLocation(
  stations: RawStation[],
  manualLocations: [string, string][],
): RawStation[][] {
  const parent = stations.map((_, index) => index)
  const find = (index: number): number => {
    const next = parent[index]!
    return next === index ? index : find(next)
  }
  const union = (a: number, b: number) => {
    parent[find(b)] = find(a)
  }

  stations.forEach((a, i) => {
    stations.slice(i + 1).forEach((b, offset) => {
      if (
        nameKey(a.name) === nameKey(b.name) &&
        distanceMeters(a, b) <= SAME_LOCATION_METERS
      ) {
        union(i, i + 1 + offset)
      }
    })
  })

  const indexByUid = new Map(stations.map((s, index) => [s.uid, index]))
  for (const [uidA, uidB] of manualLocations) {
    const a = indexByUid.get(uidA)
    const b = indexByUid.get(uidB)
    if (a === undefined || b === undefined) {
      throw new Error(`人工同地點清單的車站不存在：${uidA}、${uidB}`)
    }
    union(a, b)
  }

  const groups = new Map<number, RawStation[]>()
  stations.forEach((station, index) => {
    const root = find(index)
    groups.set(root, [...(groups.get(root) ?? []), station])
  })
  return [...groups.values()]
}

/** 將同一地點的車站依運具分成多筆 Place，並互相標示 */
function toPlaces(location: RawStation[]): Place[] {
  const groups = MODE_ORDER.map((mode) =>
    location.filter((s) => s.mode === mode),
  ).filter((group) => group.length > 0)
  const ids = groups.map((group) => group[0]!.uid)

  return groups.map((group) => {
    const primary = group[0]!
    return {
      id: primary.uid,
      name: displayName(primary.name),
      mode: primary.mode,
      city: primary.city,
      town: primary.town,
      region: findRegion(primary.city),
      lat: primary.lat,
      lng: primary.lng,
      isTraBranch: group.every((s) => s.isTraBranch),
      stations: group.map(({ uid, name, lines }) => ({ uid, name, lines })),
      nearbyIds: ids.filter((id) => id !== primary.uid),
    }
  })
}

/** 檢查每筆車站資料，回傳問題清單；空陣列代表沒有問題 */
export function validateStations(stations: RawStation[]): string[] {
  const problems: string[] = []
  const seen = new Set<string>()
  for (const s of stations) {
    const label = `${s.uid} ${s.name}`
    if (seen.has(s.uid)) problems.push(`${label}：車站代碼重複`)
    seen.add(s.uid)
    if (!s.name) problems.push(`${label}：缺少站名`)
    if (!s.city || !s.town) problems.push(`${label}：缺少縣市或鄉鎮`)
    if (s.lines.length === 0) problems.push(`${label}：缺少路線`)
    // 台灣本島的大致範圍
    const isInTaiwan =
      s.lat > 21.5 && s.lat < 25.5 && s.lng > 119.5 && s.lng < 122.5
    if (!isInTaiwan) problems.push(`${label}：經緯度缺少或超出台灣範圍`)
  }
  return problems
}

export function buildPlaces(
  stations: RawStation[],
  manualLocations: [string, string][],
): Place[] {
  return groupByLocation(stations, manualLocations).flatMap(toPlaces)
}
