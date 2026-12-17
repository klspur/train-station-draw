import { MODE_NAMES, REGION_NAMES } from '../../src/lib/labels.ts'
import type { Mode, Place, Region } from '../../src/lib/types.ts'
import { distanceMeters, nameKey } from './buildPlaces.ts'
import { METRO_SYSTEMS, SAME_LOCATION_METERS } from './config.ts'
import type { LoadedStations, RawStation } from './loadStations.ts'

const MODES = Object.keys(MODE_NAMES) as Mode[]
const REGIONS = Object.keys(REGION_NAMES) as Region[]

const table = (header: string[], rows: (string | number)[][]) =>
  [header, header.map(() => '---'), ...rows]
    .map((row) => `| ${row.join(' | ')} |`)
    .join('\n')

const label = (s: RawStation) => `${MODE_NAMES[s.mode]} ${s.name}（${s.uid}）`

function pairs(stations: RawStation[]) {
  return stations.flatMap((a, i) =>
    stations
      .slice(i + 1)
      .map((b) => ({ a, b, meters: Math.round(distanceMeters(a, b)) })),
  )
}

/** 產生供人工核對的 Markdown 報告 */
export function buildReport(
  { stations, excluded }: LoadedStations,
  places: Place[],
  updatedAt: string,
): string {
  const placeById = new Map(places.map((p) => [p.id, p]))
  const placeByUid = new Map(
    places.flatMap((p) => p.stations.map((s) => [s.uid, p] as const)),
  )
  const isSameLocation = (a: RawStation, b: RawStation) => {
    const placeA = placeByUid.get(a.uid)!
    const placeB = placeByUid.get(b.uid)!
    return placeA === placeB || placeA.nearbyIds.includes(placeB.id)
  }
  const stationByUid = new Map(stations.map((s) => [s.uid, s]))
  const unmerged = pairs(stations)
    .filter(({ a, b }) => !isSameLocation(a, b))
    .toSorted((x, y) => x.meters - y.meters)
  const pairRows = (list: typeof unmerged) =>
    list.map(({ a, b, meters }) => [label(a), label(b), meters])

  const count = (mode: Mode, region?: Region) =>
    places.filter((p) => p.mode === mode && (!region || p.region === region))
      .length

  const branchPlaces = places.filter((p) => p.isTraBranch)
  const merged = places.filter((p) => p.stations.length > 1)
  // 每個地點只列一次，由運具順序最前面的 Place 代表
  const shared = places.filter(
    (p) =>
      p.nearbyIds.length > 0 &&
      places.indexOf(p) <
        Math.min(
          ...p.nearbyIds.map((id) => places.indexOf(placeById.get(id)!)),
        ),
  )
  const placeLabel = (p: Place) => `${MODE_NAMES[p.mode]} ${p.name}`

  return `# 車站資料核對報告

由 \`npm run update-stations\` 自動產生，請勿手動編輯。資料來源：交通部 TDX。更新日期：${updatedAt}

## 各運具、各地區的站數

同地點的不同運具各計一站，同運具的不同路線合併為一站。

${table(
  ['運具', ...REGIONS.map((r) => REGION_NAMES[r]), '合計'],
  [
    ...MODES.map((m) => [
      MODE_NAMES[m],
      ...REGIONS.map((r) => count(m, r)),
      count(m),
    ]),
    [
      '合計',
      ...REGIONS.map((r) => places.filter((p) => p.region === r).length),
      places.length,
    ],
  ],
)}

## TDX 各系統的車站筆數

${table(
  ['系統', '筆數'],
  ['TRA', 'THSR', ...METRO_SYSTEMS.map((s) => s.id)].map((id) => [
    id,
    stations.filter((s) => s.uid.startsWith(`${id}-`)).length,
  ]),
)}

## 未收錄的台鐵站

定期時刻表中沒有任何列車停靠。

${table(
  ['車站', '縣市鄉鎮'],
  excluded.map((s) => [label(s), s.city + s.town]),
)}

## 同運具合併清單（${merged.length} 站）

${table(
  ['車站', '合併的路線車站', '最遠兩站距離（公尺）'],
  merged.map((p) => {
    const members = p.stations.map((s) => stationByUid.get(s.uid)!)
    return [
      placeLabel(p),
      members.map(label).join('、'),
      Math.max(...pairs(members).map(({ meters }) => meters)),
    ]
  }),
)}

## 同地點、不同運具（${shared.length} 處，各算一站）

${table(
  ['車站', '同地點還有'],
  shared.map((p) => [
    placeLabel(p),
    p.nearbyIds.map((id) => placeLabel(placeById.get(id)!)).join('、'),
  ]),
)}

## 未視為同地點：站名不同，但距離在 ${SAME_LOCATION_METERS} 公尺內

${table(
  ['車站一', '車站二', '距離（公尺）'],
  pairRows(
    unmerged.filter(
      ({ a, b, meters }) =>
        nameKey(a.name) !== nameKey(b.name) && meters <= SAME_LOCATION_METERS,
    ),
  ),
)}

## 未視為同地點：站名相同，但距離較遠

${table(
  ['車站一', '車站二', '距離（公尺）'],
  pairRows(unmerged.filter(({ a, b }) => nameKey(a.name) === nameKey(b.name))),
)}

## 台鐵支線站（${branchPlaces.length} 站）

${table(
  ['車站', '台鐵路線', '縣市鄉鎮'],
  branchPlaces.map((p) => [
    p.name,
    p.stations.flatMap((s) => s.lines.map((line) => line.name)).join('、'),
    p.city + p.town,
  ]),
)}
`
}
