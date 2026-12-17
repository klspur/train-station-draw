import type { Mode, Place, Region } from './types.ts'

/** 台鐵支線：包含、不包含、只抽支線 */
export type TraBranchFilter = 'include' | 'exclude' | 'only'

export interface Filters {
  regions: Region[]
  modes: Mode[]
  traBranch: TraBranchFilter
}

export const DEFAULT_FILTERS: Filters = {
  regions: ['north', 'central', 'south', 'east'],
  modes: ['tra'],
  traBranch: 'include',
}

function matchesTraBranch(place: Place, traBranch: TraBranchFilter): boolean {
  if (place.mode !== 'tra' || traBranch === 'include') return true
  return place.isTraBranch === (traBranch === 'only')
}

export function filterPlaces(places: Place[], filters: Filters): Place[] {
  return places.filter(
    (place) =>
      filters.regions.includes(place.region) &&
      filters.modes.includes(place.mode) &&
      matchesTraBranch(place, filters.traBranch),
  )
}

/** 說明為什麼沒有符合條件的車站，只在篩選結果為 0 站時使用 */
export function getEmptyReason(filters: Filters): string {
  if (filters.regions.length === 0 && filters.modes.length === 0) {
    return '請至少選擇一個地區和一種運具。'
  }
  if (filters.regions.length === 0) return '請至少選擇一個地區。'
  if (filters.modes.length === 0) return '請至少選擇一種運具。'
  return '所選地區沒有符合條件的車站，請增加地區或運具，或調整台鐵支線設定。'
}
