# 開發日誌 (Development Log)

這是完成 `HW1-1: 網格地圖開發` 與 `HW1-2: 策略顯示與價值評估` 這兩項作業的完整 AI 輔助開發紀錄。

## 1. 專案初始化與結構設定
* 檢查主要專案目錄 `f:\develop\NCHU\nchu-11402-w3-hw-02` 是否存在且為空。
* 建立 Flask 網頁應用程式需要的特定資料夾：
  * `mkdir templates` (用於放置 HTML 模板)。
  * `mkdir static` (用於放置 CSS 樣式表和 JavaScript 靜態檔案)。

## 2. 後端開發 (Flask)
* 建立 `app.py` 作為核心後端程式碼。
* 實作 `/` 路由，回傳 `index.html` 首頁。
* 實作 `/evaluate` API 路由 (接收 POST 模型參數)：
  * 接收由前端傳入的參數：指定維度 `n`、起點 `start`、終點 `end`、障礙物座標 `obstacles`。
  * **策略初始化**：將網格上非障礙物也非終點的狀態，透過隨機給予一個單方面行動 (U, D, L, R) 產生了決定性的初始策略 (Deterministic Policy)。
  * **價值評估演算法 (Iterative Policy Evaluation)**：使用了 Bellman Expectation Equation 反覆運算，並設定 $\gamma = 0.9$, Reward = $-1.0$，收斂條件 Theta = $1e-4$。
  * 處理邊界控制，撞牆或碰到障礙物視作留在原地 (Reward: -1)。
  * 將計算完成的策略 (Policy) 和到小數點下兩位的價值 (Value) 回傳為 JSON 格式給前端。

## 3. 前端開發與美化 (HTML, CSS, JS)
* **HTML (`templates/index.html`)**：
  * 建構了網頁骨架，提供包含 Grid Size 輸入框 (`5` 到 `9` 範圍)、開始產生按鈕與提示訊息區塊。
* **CSS (`static/style.css`)**：
  * 精心設計現代化風格介面。
  * 設定格子的寬高與互動滑鼠的反饋顏色。
  * 將指定的互動定義相對應顏色：Start = 綠色、End = 紅色、Obstacle = 灰色。
* **JavaScript (`static/script.js`)**：
  * 處理用戶滑鼠點擊 (Click Event) 依序選擇：首先點起點 -> 接著點終點 -> 緊接著 $n-2$ 個點為障礙物。
  * 處理評估按鈕事件 (`Evaluate Policy`)：透過 Fetch API 打包資料往後端送出。
  * 將 JSON 回傳的 `policy` (將字母轉換成上下左右箭頭 ↑, ↓, ←, →) 與 `values` ($V=...$) 反映回對應的 DOM 格子中顯示。

## 4. 執行與測試 (自動化驗證)
* 透過本機終端機背景執行安裝環境並啟動：
  * `python -m pip install flask` 確保依賴正常。
  * `python app.py` 將網站運行在 `http://127.0.0.1:5000/`。
* 啟用內部 Browser Subagent 自動開啟網頁測試：
  * 輸入尺寸 `6`。
  * 點擊產生按鈕。
  * 點擊產生相對應的起點 (0,0)、終點 (5,5) 以及分配對角線的四個障礙物。
  * 點擊 Evaluate Policy 確保介面出現 $V=...$ 及方向箭頭的運作。

## 5. 文件化與截圖
* 使用 Browser Subagent 自動擷取了一張 $6\times6$ 成功展示評估演算法介面的高畫質截圖，並在專案根目錄中儲存為 `screenshot.png`。
* 撰寫並建立了 `README.md`，內容包含了專案特色的介紹、技術堆疊、依賴安裝指令，以及嵌入了剛才完成的成果圖 `screenshot.png` 供評審能快速了解功能。
* 建立本 `log.md` 開發日誌供作業繳交證明開發階段使用。

## 6. 轉換為純前端版本 (Live Demo 部署準備)
* 為了讓專案能夠輕鬆地部署到 GitHub Pages 並擁有永久的 Live Demo 網址，將專案從 Flask 後端架構改寫為「純前端架構 (HTML/CSS/JS)」。
* **JavaScript 邏輯轉移 (`static/script.js`)**：
  * 將原本 `app.py` 中負責處理「隨機策略初始化」與「Iterative Policy Evaluation 價值計算」的 Python 邏輯完整改寫為 JavaScript `evaluatePolicyLocally()` 函式。
  * 現在演算法會在使用者的瀏覽器端進行計算，免去了後端伺服器的開銷與伺服器建立。
* **靜態網頁結構調整**：
  * 將原本位於 `templates/index.html` 的前端版型移至根目錄 `index.html`。
  * 修改了 CSS 與 JS 的相對路徑來對應根目錄的 HTML 結構 (支援直接雙擊開啟網頁與部署)。
* **環境清理**：
  * 移除不再需要的後端 `app.py` 與 `templates/` 資料夾。
* **README 同步更新**：
  * 更新專案的架構說明並提供 Live Demo 直接使用瀏覽器開啟的相關教學。
