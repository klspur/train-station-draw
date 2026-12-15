# 台灣車站抽籤

以旅遊為主題的抽籤小遊戲：從全台灣的台鐵、高鐵、捷運與輕軌車站中抽出一站，抽到哪裡就去哪裡玩。未來會打造成電腦與手機 app。

目前進度：階段一（開發環境）已完成。車站資料與抽籤功能尚未加入。

## 安裝

需要 Node.js 22.13 以上的 22.x 版，或 24 以上版本。

```bash
npm install
```

## 啟動

```bash
npm run dev
```

在瀏覽器開啟終端機顯示的網址（預設為 http://localhost:5173/）。按 `Ctrl + C` 停止。

## 常用指令

| 指令                 | 用途                             |
| -------------------- | -------------------------------- |
| `npm run dev`        | 啟動開發伺服器                   |
| `npm run lint`       | 檢查程式碼品質與格式             |
| `npm run format`     | 自動整理格式                     |
| `npm test`           | 執行測試                         |
| `npm run test:watch` | 監看檔案變動並重跑測試           |
| `npm run build`      | 型別檢查並建置正式版到 `dist/`   |
| `npm run preview`    | 預覽建置結果（需先執行 `build`） |

## 環境變數

階段二更新車站資料時才需要。將 `.env.example` 複製為 `.env`，填入自己的 [TDX](https://tdx.transportdata.tw/) 金鑰。`.env` 不會進入 Git。
