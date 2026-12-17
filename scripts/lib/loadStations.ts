import type { Mode, StationLine } from '../../src/lib/types.ts'
import { METRO_SYSTEMS } from './config.ts'
import type { FetchJson } from './tdxClient.ts'

/** 從 TDX 整理出的單一車站，尚未合併 */
export interface RawStation {
  uid: string
  name: string
  mode: Mode
  city: string
  town: string
  lat: number
  lng: number
  lines: StationLine[]
  isTraBranch: boolean
}

export interface LoadedStations {
  stations: RawStation[]
  /** 定期時刻表中沒有任何列車停靠的台鐵站，不收錄 */
  excluded: RawStation[]
}

interface LocalizedName {
  Zh_tw: string
}

interface TdxStation {
  StationUID: string
  StationID: string
  StationName: LocalizedName
  StationPosition: { PositionLat: number; PositionLon: number }
  LocationCity: string
  LocationTown: string
}

interface TdxLine {
  LineID: string
  LineName?: LocalizedName
  LineNameZh?: string
  IsBranch?: boolean
}

interface TdxStationOfLine {
  LineID: string
  Stations: { StationID: string }[]
}

interface TdxTimetable {
  GeneralTimetable: { StopTimes: { StationID: string }[] }
}

/** 行政區與站名統一使用「台」，避免同站因異體字被當成不同站 */
const unifyTai = (text: string) => text.replaceAll('臺', '台')

function groupLines(
  system: string,
  lines: TdxLine[],
  stationsOfLine: TdxStationOfLine[],
) {
  const lineById = new Map(lines.map((line) => [line.LineID, line]))
  const result = new Map<string, TdxLine[]>()
  for (const { LineID, Stations } of stationsOfLine) {
    const line = lineById.get(LineID)
    if (!line) throw new Error(`${system} 缺少路線資料：${LineID}`)
    for (const { StationID } of Stations) {
      const existing = result.get(StationID) ?? []
      if (!existing.includes(line)) {
        result.set(StationID, [...existing, line])
      }
    }
  }
  return result
}

function toRawStation(
  station: TdxStation,
  system: string,
  mode: Mode,
  lines: TdxLine[],
): RawStation {
  return {
    uid: `${system}-${station.StationID}`,
    name: unifyTai(station.StationName.Zh_tw),
    mode,
    city: unifyTai(station.LocationCity),
    town: unifyTai(station.LocationTown),
    lat: station.StationPosition.PositionLat,
    lng: station.StationPosition.PositionLon,
    lines: lines.map((line) => ({
      system,
      id: line.LineID,
      name: unifyTai(line.LineName?.Zh_tw ?? line.LineNameZh ?? line.LineID),
    })),
    // 交會站同時屬於主線與支線，視為主線站；所有路線都是支線才算支線站
    isTraBranch:
      mode === 'tra' &&
      lines.length > 0 &&
      lines.every((line) => line.IsBranch === true),
  }
}

async function loadTra(fetchJson: FetchJson): Promise<LoadedStations> {
  const stations = await fetchJson<TdxStation[]>('TRA/Station')
  const lines = await fetchJson<TdxLine[]>('TRA/Line')
  const stationsOfLine =
    await fetchJson<TdxStationOfLine[]>('TRA/StationOfLine')
  const timetables = await fetchJson<TdxTimetable[]>('TRA/GeneralTimetable')

  const served = new Set(
    timetables.flatMap((timetable) =>
      timetable.GeneralTimetable.StopTimes.map((stop) => stop.StationID),
    ),
  )
  const linesByStation = groupLines('TRA', lines, stationsOfLine)
  const convert = (station: TdxStation) =>
    toRawStation(
      station,
      'TRA',
      'tra',
      linesByStation.get(station.StationID) ?? [],
    )
  return {
    stations: stations.filter((s) => served.has(s.StationID)).map(convert),
    excluded: stations.filter((s) => !served.has(s.StationID)).map(convert),
  }
}

async function loadThsr(fetchJson: FetchJson): Promise<RawStation[]> {
  const stations = await fetchJson<TdxStation[]>('THSR/Station')
  const line: TdxLine = { LineID: 'THSR', LineName: { Zh_tw: '高鐵' } }
  return stations.map((s) => toRawStation(s, 'THSR', 'thsr', [line]))
}

async function loadMetro(
  fetchJson: FetchJson,
  system: string,
  mode: Mode,
): Promise<RawStation[]> {
  const stations = await fetchJson<TdxStation[]>(`Metro/Station/${system}`)
  const lines = await fetchJson<TdxLine[]>(`Metro/Line/${system}`)
  const stationsOfLine = await fetchJson<TdxStationOfLine[]>(
    `Metro/StationOfLine/${system}`,
  )
  const linesByStation = groupLines(system, lines, stationsOfLine)
  return stations.map((s) =>
    toRawStation(s, system, mode, linesByStation.get(s.StationID) ?? []),
  )
}

export async function loadStations(
  fetchJson: FetchJson,
): Promise<LoadedStations> {
  const tra = await loadTra(fetchJson)
  const stations = [...tra.stations, ...(await loadThsr(fetchJson))]
  for (const { id, mode } of METRO_SYSTEMS) {
    stations.push(...(await loadMetro(fetchJson, id, mode)))
  }
  return { stations, excluded: tra.excluded }
}
