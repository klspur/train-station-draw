interface Option<T extends string> {
  value: T
  label: string
}

interface CheckboxGroupProps<T extends string> {
  legend: string
  options: Option<T>[]
  selected: T[]
  onChange: (selected: T[]) => void
}

/** 可複選的選項 */
export function CheckboxGroup<T extends string>({
  legend,
  options,
  selected,
  onChange,
}: CheckboxGroupProps<T>) {
  const toggle = (value: T) =>
    onChange(
      selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value],
    )

  return (
    <fieldset>
      <legend>{legend}</legend>
      {options.map(({ value, label }) => (
        <label key={value}>
          <input
            type="checkbox"
            checked={selected.includes(value)}
            onChange={() => toggle(value)}
          />
          {label}
        </label>
      ))}
    </fieldset>
  )
}

interface RadioGroupProps<T extends string> {
  legend: string
  name: string
  options: Option<T>[]
  selected: T
  disabled?: boolean
  onChange: (selected: T) => void
}

/** 單選的選項 */
export function RadioGroup<T extends string>({
  legend,
  name,
  options,
  selected,
  disabled = false,
  onChange,
}: RadioGroupProps<T>) {
  return (
    <fieldset disabled={disabled}>
      <legend>{legend}</legend>
      {options.map(({ value, label }) => (
        <label key={value}>
          <input
            type="radio"
            name={name}
            checked={selected === value}
            onChange={() => onChange(value)}
          />
          {label}
        </label>
      ))}
    </fieldset>
  )
}
