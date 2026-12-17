import { MODE_NAMES } from '../lib/labels'
import type { Place } from '../lib/types'

interface DrawResultProps {
  place: Place
  /** 同一地點的其他運具車站 */
  nearbyPlaces: Place[]
}

export function DrawResult({ place, nearbyPlaces }: DrawResultProps) {
  const lineNames = new Set(
    place.stations.flatMap((station) => station.lines.map((line) => line.name)),
  )

  return (
    <section aria-label="抽籤結果">
      <h2>
        {place.name}（{MODE_NAMES[place.mode]}）
      </h2>
      <p>
        {place.city}
        {place.town}
      </p>
      <p>
        路線：{[...lineNames].join('、')}
        {place.isTraBranch && '（支線）'}
      </p>
      {nearbyPlaces.length > 0 && (
        <p>
          同地點還有：
          {nearbyPlaces
            .map((nearby) => `${MODE_NAMES[nearby.mode]}${nearby.name}`)
            .join('、')}
        </p>
      )}
    </section>
  )
}
