import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../src/App'
import stationData from '../src/data/stations.json'

const traCount = stationData.places.filter((p) => p.mode === 'tra').length
const status = () => screen.getByRole('status').textContent
const drawButton = () =>
  screen.getByRole<HTMLButtonElement>('button', { name: '抽籤' })
const checkbox = (name: string) =>
  screen.getByRole<HTMLInputElement>('checkbox', { name })

beforeEach(() => {
  render(<App />)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

test('預設全選地區、只選台鐵，並顯示符合的站數', () => {
  for (const region of ['北', '中', '南', '東']) {
    expect(checkbox(region).checked).toBe(true)
  }
  expect(checkbox('台鐵').checked).toBe(true)
  expect(checkbox('高鐵').checked).toBe(false)
  expect(status()).toBe(`符合條件：${traCount} 站`)
})

test('改變篩選會即時更新站數', () => {
  fireEvent.click(screen.getByRole('radio', { name: '只抽支線' }))
  const branchCount = stationData.places.filter((p) => p.isTraBranch).length
  expect(status()).toBe(`符合條件：${branchCount} 站`)
})

test('未選台鐵時停用支線選項', () => {
  const branchGroup = screen.getByRole<HTMLFieldSetElement>('group', {
    name: '台鐵支線',
  })
  expect(branchGroup.disabled).toBe(false)
  fireEvent.click(checkbox('高鐵'))
  fireEvent.click(checkbox('台鐵'))
  expect(branchGroup.disabled).toBe(true)
})

test('0 站時停用抽籤按鈕並提示原因', () => {
  fireEvent.click(checkbox('台鐵'))
  expect(drawButton().disabled).toBe(true)
  expect(status()).toContain('0 站')
  expect(status()).toContain('請至少選擇一種運具')
})

test('抽籤後顯示車站、運具與同地點的其他運具', () => {
  const tra = stationData.places.filter((p) => p.mode === 'tra')
  const index = tra.findIndex((p) => p.name === '新左營')
  vi.spyOn(Math, 'random').mockReturnValue((index + 0.5) / tra.length)

  fireEvent.click(drawButton())

  const result = screen.getByRole('region', { name: '抽籤結果' })
  expect(result.textContent).toContain('新左營（台鐵）')
  expect(result.textContent).toContain('同地點還有：高鐵左營、捷運左營')
})
