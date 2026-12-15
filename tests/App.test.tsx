import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { App } from '../src/App'

test('首頁顯示專案名稱與環境建置完成', () => {
  render(<App />)

  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
    '台灣車站抽籤',
  )
  expect(screen.getByText('環境建置完成')).toBeTruthy()
})
