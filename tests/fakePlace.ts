import type { Place } from '../src/lib/types'

/** 建立測試用假地點，不是真實資料 */
export function fakePlace(overrides: Partial<Place>): Place {
  return {
    id: 'TEST',
    name: '測試',
    mode: 'tra',
    city: '測試市',
    town: '測試區',
    region: 'north',
    lat: 25,
    lng: 121.5,
    isTraBranch: false,
    stations: [],
    nearbyIds: [],
    ...overrides,
  }
}
