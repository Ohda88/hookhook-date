# 鈎鈎 Date 網站（靜態，GitHub Pages 用）
純 HTML／CSS＋一支小 JS（assets/app.js 讀 products.json）。本機預覽：`python3 -m http.server` 後開 http://localhost:8000（直接雙擊 HTML 用 file:// 開，商品不會載入）。

- **商品資料**：只改 `products.json`。圖片放 `images/<id>/`，800 與 1600 寬各一張（4:5 WebP）。`ai: true` 的圖會自動疊「AI 生成示意圖」標籤，商品頁也會自動加說明。
- **購買按鈕**：`buy_url` 留空＝顯示「購買方式即將開放」（不可點）。填入 LINE／綠界／Stripe／Shopify 連結就變成「立即購買」。全站共用連結可填 `settings.default_buy_url`。
- **Logo**：正式 logo（David 原作：手寫白字＋黑描邊＋右側黃斜線，底 #B3B19A）。頁首與頁尾用 `assets/logo/logo-lockup-transparent.png`，放在 #B3B19A 圓角色塊上；白字不可直接放在生成白或墨灰底上。帶底緊裁版為 `assets/logo/logo-lockup-ground.png`。Favicon：32×32 用 `logo-favicon-hook-32.png`，apple-touch-icon 用 `logo-favicon-hook-180.png`（皆為原作第一個「鈎」），另加 `logo-favicon-lockup-512.png`。舊檔 `logo.svg`、`logo-on-dark.svg`、`favicon.svg` 保留不刪、不再引用。
- **購買須知**：David 原文，全站商品頁共用（購買按鈕下方），不寫進 `products.json`。原文備份：`../products/purchase_notice.md`。
- **設計數值**：`assets/tokens.css` 是 design/tokens.css 的複本；美術總監改了規範要同步複製過來。
- `_preview/` 是截圖，上線前可刪。
