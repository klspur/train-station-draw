import type { Place } from './types.ts'

/** equalMode：運具均等；equalPlace：車站均等 */
export type DrawMethod = 'equalMode' | 'equalPlace'

/** 產生 0（含）到 1（不含）之間的亂數，測試時可替換 */
export type RandomSource = () => number

function pick<T>(items: T[], random: RandomSource): T | undefined {
  return items[Math.floor(random() * items.length)]
}

/** 從已篩選的車站中抽出一站；沒有車站時回傳 undefined */
export function drawPlace(
  places: Place[],
  method: DrawMethod,
  random: RandomSource = Math.random,
): Place | undefined {
  if (method === 'equalPlace') return pick(places, random)

  const modes = [...new Set(places.map((place) => place.mode))]
  const mode = pick(modes, random)
  return pick(
    places.filter((place) => place.mode === mode),
    random,
  )
}
