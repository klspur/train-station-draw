export type Mode = 'tra' | 'thsr' | 'metro' | 'lrt'
export type Region = 'north' | 'central' | 'south' | 'east'

export interface StationLine {
  /** 營運系統代碼，例如 TRA、TRTC */
  system: string
  id: string
  name: string
}

/** TDX 的一筆車站 */
export interface StationMember {
  uid: string
  name: string
  lines: StationLine[]
}

/** 抽籤的單位。同地點的不同運具各為一筆，同運具的不同路線則合併為一筆 */
export interface Place {
  id: string
  name: string
  mode: Mode
  city: string
  town: string
  region: Region
  lat: number
  lng: number
  /** 是否為台鐵支線站，其他運具一律為 false */
  isTraBranch: boolean
  stations: StationMember[]
  /** 同一地點、其他運具的 Place id */
  nearbyIds: string[]
}

export interface StationData {
  source: string
  /** 更新日期（台灣時間，YYYY-MM-DD） */
  updatedAt: string
  places: Place[]
}
