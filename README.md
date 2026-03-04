# HW1: Grid Map & Policy Evaluation

這是一個網格地圖應用程式，主要用來展示自訂義地圖的建立、策略評估 (Iterative Policy Evaluation) 以及價值迭代 (Value Iteration) 演算法推導最佳政策的視覺化結果。

## 功能特色 (Features)

- **動態網格生成**：可自訂 $n \times n$ ($5 \le n \le 9$) 大小的網格地圖。
- **互動式地圖設置**：
  - **起始點**：標示為綠色 (Green)。
  - **目標終點**：標示為紅色 (Red)。
  - **障礙物**：可設置 $n-2$ 個障礙物，標示為灰色 (Gray) 且無法通行。
- **策略顯示與價值評估 (Policy Eval)**：
  - 隨機生成決定性的初始策略 (↑, ↓, ←, →)。
  - 使用 **迭代策略評估 (Iterative Policy Evaluation)** 演算法計算並即時顯示每一個狀態 $s$ 的狀態價值 $V(s)$。
- **最佳政策推導 (Value Iteration)**：
  - 實作了 **價值迭代 (Value Iteration)** 演算法，在收斂後推導出每個格子的最佳行動與最大的狀態價值 $V(s)$，顯示在畫面上取代隨機策略。
  - 參數設定：每移動一步的獎勵 (Reward) = -1，折扣因子 (Discount Factor, $\gamma$) = 0.9。

## 執行截圖 (Screenshot)

以下是一次執行 $6 \times 6$ 網格的執行結果截圖，包含隨機策略與狀態價值的呈現：

![Demo Screenshot](screenshot.png)

### 最佳政策狀態 (Value Iteration)
下圖為 $6 \times 6$ 地圖，使用 Value Iteration 收斂過後的最佳政策 (Optimal Policy) 與期望回報 (Value)：

![Optimal Screenshot](screenshot-optimal.png)

## 技術堆疊 (Tech Stack)

- **前端 (Frontend)**: HTML5, CSS (Vanilla), JavaScript (Vanilla)

## 本機與線上執行說明 (Setup & Run)

因為已經更改為**純前端 (Pure Frontend)** 架構，運算邏輯在本地瀏覽器完成，所以：

1. **直接開啟執行**:
   直接在您的電腦中雙擊點開 `index.html` 即可使用，完全不需要架設任何伺服器。

2. **部署為 Live Demo**:
   可直接將本專案所有的檔案推送至 GitHub，並開啟 GitHub Pages 功能，您即可獲得一個免費且穩定的展示網址。

## 評估演算法細節
本專案的 `script.js` 負責了核心的 `evaluatePolicyLocally(n, start, end, obstacles)` 函式。會先初始化隨機策略，並使用反覆運算的 Bellman Expectation Equation 反覆收斂直到改變量 $\Delta < 1e-4$。邊界外以及撞牆的行動會停留在原地並依舊給予 $-1$ 的獎勵。
