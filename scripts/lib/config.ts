import type { Mode, Region } from '../../src/lib/types.ts'

export interface MetroSystem {
  id: string
  mode: Mode
}

/** TDX 支援的捷運與輕軌系統。貓空纜車（TRTCMG）不在收錄範圍。 */
export const METRO_SYSTEMS: MetroSystem[] = [
  { id: 'TRTC', mode: 'metro' },
  { id: 'NTMC', mode: 'metro' },
  { id: 'TYMC', mode: 'metro' },
  { id: 'TMRT', mode: 'metro' },
  { id: 'KRTC', mode: 'metro' },
  { id: 'KLRT', mode: 'lrt' },
  { id: 'NTDLRT', mode: 'lrt' },
  { id: 'NTALRT', mode: 'lrt' },
]

export const REGION_CITIES: Record<Region, string[]> = {
  north: ['基隆市', '台北市', '新北市', '桃園市', '新竹市', '新竹縣', '宜蘭縣'],
  central: ['苗栗縣', '台中市', '彰化縣', '南投縣', '雲林縣'],
  south: ['嘉義市', '嘉義縣', '台南市', '高雄市', '屏東縣'],
  east: ['花蓮縣', '台東縣'],
}

/** 同名且距離在此範圍內的車站視為同一地點（公尺） */
export const SAME_LOCATION_METERS = 300

/** 站名不同但屬於同一地點，需人工確認後才列入。不同運具不會合併，只用來標示「同地點還有」 */
export const MANUAL_SAME_LOCATIONS: [string, string][] = [
  ['TRA-4340', 'THSR-1070'], // 新左營、高鐵左營
  ['TRA-3340', 'THSR-1040'], // 新烏日、高鐵台中
  ['THSR-1040', 'TMRT-G17'], // 高鐵台中、捷運高鐵臺中站
  ['TRA-4272', 'THSR-1060'], // 沙崙、高鐵台南
  ['TRA-1194', 'THSR-1030'], // 六家、高鐵新竹
  ['TRA-3150', 'THSR-1035'], // 豐富、高鐵苗栗
  ['TRA-4370', 'KLRT-C20'], // 美術館、輕軌臺鐵美術館
]
