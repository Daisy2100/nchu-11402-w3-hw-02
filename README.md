# HW1: Grid Map & Policy Evaluation

這是一個使用 Flask 開發的網格地圖應用程式，主要用來展示自訂義地圖的建立與策略評估 (Iterative Policy Evaluation) 的結果。

## 功能特色 (Features)

- **動態網格生成**：可自訂 $n \times n$ ($5 \le n \le 9$) 大小的網格地圖。
- **互動式地圖設置**：
  - **起始點**：標示為綠色 (Green)。
  - **目標終點**：標示為紅色 (Red)。
  - **障礙物**：可設置 $n-2$ 個障礙物，標示為灰色 (Gray) 且無法通行。
- **策略顯示與價值評估**：
  - 隨機生成上、下、左、右 (↑, ↓, ←, →) 作為決定性的初始策略。
  - 使用 **迭代策略評估 (Iterative Policy Evaluation)** 演算法計算並即時顯示每一個狀態 $s$ 的狀態價值 $V(s)$。
  - 參數設定：每移動一步的獎勵 (Reward) = -1，折扣因子 (Discount Factor, $\gamma$) = 0.9。

## 執行截圖 (Screenshot)

以下是一次執行 $6 \times 6$ 網格的執行結果截圖，包含隨機策略與狀態價值的呈現：

![Demo Screenshot](screenshot.png)

## 技術堆疊 (Tech Stack)

- **後端 (Backend)**: Python, Flask
- **前端 (Frontend)**: HTML5, CSS (Vanilla), JavaScript (Vanilla)

## 本機執行說明 (Setup & Run)

1. **安裝依賴套件**:
   請確認您的電腦中有安裝 Python，並執行以下指令安裝 Flask：
   ```bash
   pip install flask
   ```

2. **啟動 Flask 應用程式**:
   在專案根目錄下執行：
   ```bash
   python app.py
   ```

3. **開啟應用程式**:
   打開瀏覽器，前往至：[http://127.0.0.1:5000/](http://127.0.0.1:5000/)

## 評估演算法細節
本專案的 `app.py` 中的 `/evaluate` API，會初始化隨機策略，並使用反覆運算的 Bellman Expectation Equation 反覆收斂直到改變量 $\Delta < 1e-4$。邊界外以及撞牆的行動會停留在原地並依舊給予 $-1$ 的獎勵。
