import type { Filters, TraBranchFilter } from '../lib/filterPlaces'
import { MODE_NAMES, REGION_NAMES } from '../lib/labels'
import type { Mode, Region } from '../lib/types'
import { CheckboxGroup, RadioGroup } from './ChoiceGroup'

const toOptions = <T extends string>(names: Record<T, string>) =>
  (Object.keys(names) as T[]).map((value) => ({ value, label: names[value] }))

const REGION_OPTIONS = toOptions<Region>(REGION_NAMES)
const MODE_OPTIONS = toOptions<Mode>(MODE_NAMES)
const TRA_BRANCH_OPTIONS = toOptions<TraBranchFilter>({
  include: '包含',
  exclude: '不包含',
  only: '只抽支線',
})

interface FilterPanelProps {
  filters: Filters
  onChange: (filters: Filters) => void
}

export function FilterPanel({ filters, onChange }: FilterPanelProps) {
  return (
    <>
      <CheckboxGroup
        legend="地區"
        options={REGION_OPTIONS}
        selected={filters.regions}
        onChange={(regions) => onChange({ ...filters, regions })}
      />
      <CheckboxGroup
        legend="運具"
        options={MODE_OPTIONS}
        selected={filters.modes}
        onChange={(modes) => onChange({ ...filters, modes })}
      />
      <RadioGroup
        legend="台鐵支線"
        name="tra-branch"
        options={TRA_BRANCH_OPTIONS}
        selected={filters.traBranch}
        disabled={!filters.modes.includes('tra')}
        onChange={(traBranch) => onChange({ ...filters, traBranch })}
      />
    </>
  )
}
