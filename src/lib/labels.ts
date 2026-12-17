import type { Mode, Region } from './types.ts'

export const MODE_NAMES: Record<Mode, string> = {
  tra: '台鐵',
  thsr: '高鐵',
  metro: '捷運',
  lrt: '輕軌',
}

export const REGION_NAMES: Record<Region, string> = {
  north: '北',
  central: '中',
  south: '南',
  east: '東',
}
