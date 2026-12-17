import { useState } from 'react'
import { RadioGroup } from './components/ChoiceGroup'
import { DrawResult } from './components/DrawResult'
import { FilterPanel } from './components/FilterPanel'
import rawStationData from './data/stations.json'
import { drawPlace, type DrawMethod } from './lib/drawPlace'
import {
  DEFAULT_FILTERS,
  filterPlaces,
  getEmptyReason,
} from './lib/filterPlaces'
import type { Place, StationData } from './lib/types'

const stationData = rawStationData as StationData
const placeById = new Map(stationData.places.map((p) => [p.id, p]))

const DRAW_METHOD_OPTIONS: { value: DrawMethod; label: string }[] = [
  { value: 'equalMode', label: '運具均等' },
  { value: 'equalPlace', label: '車站均等' },
]

export function App() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [drawMethod, setDrawMethod] = useState<DrawMethod>('equalMode')
  const [result, setResult] = useState<Place>()

  const candidates = filterPlaces(stationData.places, filters)
  const isEmpty = candidates.length === 0

  return (
    <main>
      <h1>台灣車站抽籤</h1>
      <FilterPanel filters={filters} onChange={setFilters} />
      <RadioGroup
        legend="抽籤模式"
        name="draw-method"
        options={DRAW_METHOD_OPTIONS}
        selected={drawMethod}
        onChange={setDrawMethod}
      />
      <p role="status">
        符合條件：{candidates.length} 站
        {isEmpty && `。${getEmptyReason(filters)}`}
      </p>
      <button
        type="button"
        disabled={isEmpty}
        onClick={() => setResult(drawPlace(candidates, drawMethod))}
      >
        抽籤
      </button>
      <div aria-live="polite">
        {result && (
          <DrawResult
            place={result}
            nearbyPlaces={result.nearbyIds.flatMap(
              (id) => placeById.get(id) ?? [],
            )}
          />
        )}
      </div>
      <footer>
        資料來源：{stationData.source}，更新日期：{stationData.updatedAt}
      </footer>
    </main>
  )
}
