# 台灣車站抽籤

以旅遊為主題的抽籤小遊戲：從全台灣的台鐵、高鐵、捷運與輕軌車站中抽出一站，抽到哪裡就去哪裡玩。未來會打造成電腦與手機 app。

目前可依地區、運具與台鐵支線篩選並抽籤。尚未加入動畫、美化與 app 打包。

## 安裝

需要 Node.js 22.18 以上的 22.x 版，或 24 以上版本。

```bash
npm install
```

## 啟動

```bash
npm run dev
```

在瀏覽器開啟終端機顯示的網址（預設為 http://localhost:5173/）。按 `Ctrl + C` 停止。

## 常用指令

| 指令                      | 用途                             |
| ------------------------- | -------------------------------- |
| `npm run dev`             | 啟動開發伺服器                   |
| `npm run lint`            | 檢查程式碼品質與格式             |
| `npm run format`          | 自動整理格式                     |
| `npm test`                | 執行測試                         |
| `npm run test:watch`      | 監看檔案變動並重跑測試           |
| `npm run build`           | 型別檢查並建置正式版到 `dist/`   |
| `npm run update-stations` | 從 TDX 更新車站資料              |
| `npm run preview`         | 預覽建置結果（需先執行 `build`） |

## 抽籤模式

- **運具均等**（預設）：先從有符合車站的運具中隨機抽一種，再從中抽一站
- **車站均等**：所有符合條件的車站機率相同

同地點的不同運具各算一站，例如台鐵台北、高鐵台北與捷運台北；同運具的不同路線合併為一站，例如捷運西門。

## 更新車站資料

1. 將 `.env.example` 複製為 `.env`，填入自己的 [TDX](https://tdx.transportdata.tw/) 金鑰。請勿填在 `.env.example`，該檔會進入 Git。
2. 執行 `npm run update-stations`。受 TDX 呼叫頻率限制，約需 5 分鐘。
3. 核對 [docs/station-review.md](docs/station-review.md)，確認站數、同地點清單與未收錄的車站。

資料檢查未通過時，腳本會中止並保留原有資料。車站資料來源為交通部 TDX 運輸資料流通服務。
