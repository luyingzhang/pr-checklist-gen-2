# PR 描述檢查清單產生器

純前端單頁工具，協助第一次貢獻的新手在送出 Pull Request 前，產生完整、好讀的 Markdown 描述。無後端、無登入、無追蹤、無網路請求。

## 功能

- 六種 PR 類型：修 bug、新功能、文件、重構、測試、相依套件更新，各自顯示不同欄位與提示。
- 欄位：變更摘要、動機、測試方式、破壞性變更（選「是」會出現必填的遷移說明）、相關 Issue 編號、截圖提示、提交前檢查清單。
- 即時 Markdown 預覽與「一鍵複製」。
- 必填欄位以溫和提示列出缺項（可點擊跳到欄位），並顯示完成度進度條。
- 中英文介面切換（產生的 Markdown 語言跟隨介面語言）。
- 草稿自動存於 localStorage，可按「清除草稿」刪除。
- 手機可操作、支援鍵盤與螢幕閱讀器（label、aria、焦點樣式）。

## 使用方式

1. 直接開啟 `index.html`，或部署到任何靜態主機。
2. 選類型 → 依提示填寫 → 按「一鍵複製」→ 貼到 PR 描述框。

## 維護者：自訂欄位

編輯 `index.html` 內 `<script type="application/json" id="pr-config">` 區塊即可，不用改程式。頁面下方「維護者」區也可即時試用（僅存瀏覽器）。

```
{
  "fields": { "<欄位id>": { ...欄位定義... } },
  "types":  { "<類型id>": { "icon": "🐛", "label": {"zh":"..","en":".."}, "fields": ["欄位id", 或內嵌欄位物件] } }
}
```

欄位屬性：

| 屬性 | 說明 |
| --- | --- |
| `kind` | `text`、`textarea`、`yesno`、`issue`、`checks` |
| `required` | 是否必填 |
| `heading` | 輸出 Markdown 的章節標題 |
| `label` / `hint` / `placeholder` | 標籤、提示、範例；可為字串或 `{"zh":"","en":""}` |
| `showIf` | `{"field":"breaking","equals":"yes"}`，條件符合才顯示（且才計入必填） |
| `yes` / `no` | `yesno` 的選項文字 |
| `options` | `checks` 的選項陣列 |
| `keyword` | `issue` 輸出關鍵字，預設 `Closes` |

## 技術說明

- 檔案：`index.html`（含 JSON 設定）、`style.css`、`app.js`，皆為原生 HTML/CSS/JS。
- localStorage 鍵：`prcl.draft.v1`（草稿）、`prcl.cfg.v1`（試用設定）。
- 複製使用 Clipboard API，不支援時退回 `execCommand`。

## 授權

MIT License © Open Ninja AI Developer
