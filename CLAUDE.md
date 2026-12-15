# 台灣車站抽籤

## 目標

從全台灣已通車的台鐵、高鐵、捷運與輕軌車站中抽籤，決定旅遊目的地。最終要成為電腦與手機 app。

## 技術選擇

- Vite + React + TypeScript，沒有後端與資料庫
- 車站資料為靜態 JSON，由本機腳本從交通部 TDX 產生；App 不直接呼叫 TDX
- 測試用 Vitest + Testing Library，檢查用 ESLint + Prettier
- 未來手機用 Capacitor、電腦用 Tauri 打包，目前未安裝

### 版本限制

- TypeScript 停在 6.0.x：typescript-eslint 8.76 只支援低於 6.1.0 的版本
- jsdom 停在 29.x：30 以上需要 Node.js 22.22.2 以上

升級這兩個套件前，先確認上述限制是否已解除。

## 結構

- `src/components/`：畫面元件
- `src/lib/`：抽籤與篩選邏輯，純 TypeScript，不依賴 React
- `src/data/`：腳本產生的靜態 JSON，不手動編輯
- `scripts/`：資料更新腳本，以 Node.js 執行
- `tests/`：測試

## 開發規範

- 說明、註解與介面文字使用繁體中文，程式碼命名使用英文
- 車站資料只能來自 TDX，不可憑記憶編造或補資料；不確定就說不知道
- 金鑰只放在 `.env`，不可 commit、不可寫進前端，變數不可加 `VITE_` 前綴
- 只安裝當下需要的套件，使用穩定版本；安裝系統層級軟體前先取得同意
- 完成修改後，`npm run lint`、`npm test`、`npm run build` 必須全部通過
- 每階段驗收通過後 commit，不推送到遠端，並等待確認再進入下一階段

## 進度

- 階段一：開發環境（已完成）
- 階段二：車站資料與抽籤邏輯（未開始）
