import { writeFile } from 'node:fs/promises'
import type { StationData } from '../src/lib/types.ts'
import { buildPlaces, validateStations } from './lib/buildPlaces.ts'
import { buildReport } from './lib/buildReport.ts'
import { MANUAL_SAME_LOCATIONS } from './lib/config.ts'
import { loadStations } from './lib/loadStations.ts'
import { createTdxClient } from './lib/tdxClient.ts'

const DATA_FILE = new URL('../src/data/stations.json', import.meta.url)
const REPORT_FILE = new URL('../docs/station-review.md', import.meta.url)

async function main() {
  const id = process.env.TDX_CLIENT_ID?.trim()
  const secret = process.env.TDX_CLIENT_SECRET?.trim()
  if (!id || !secret) {
    throw new Error('請先在 .env 填入 TDX_CLIENT_ID 與 TDX_CLIENT_SECRET。')
  }

  console.log('從 TDX 讀取資料，受呼叫頻率限制，約需數分鐘…')
  const fetchJson = await createTdxClient(id, secret)
  const loaded = await loadStations(async <T>(path: string) => {
    const result = await fetchJson<T>(path)
    console.log(`  已讀取 ${path}`)
    return result
  })

  // 資料有問題時直接中止，保留原有的 JSON
  const problems = validateStations(loaded.stations)
  if (problems.length > 0) {
    throw new Error(`資料檢查未通過：\n${problems.join('\n')}`)
  }

  const places = buildPlaces(loaded.stations, MANUAL_SAME_LOCATIONS)
  const updatedAt = new Date().toLocaleDateString('sv-SE', {
    timeZone: 'Asia/Taipei',
  })
  const data: StationData = { source: '交通部 TDX', updatedAt, places }
  await writeFile(DATA_FILE, `${JSON.stringify(data, null, 1)}\n`)
  await writeFile(REPORT_FILE, buildReport(loaded, places, updatedAt))
  console.log(`完成：${places.length} 站。核對報告：docs/station-review.md`)
}

try {
  await main()
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
