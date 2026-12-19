# 寶貝冒險學園角色素材

本專案提供國小一年級冒險遊戲的角色素材與資料。

## 內容

- `assets/sprites/` 包含 500 張個別透明 PNG，每張 192 × 192。
- `assets/animations/` 包含 500 張 WebP 逐格圖集，每張 768 × 768，採 4 × 4 排列。
- `assets/source/` 保留 50 張原始合輯，第 44 批已重新產生並清理透明背景。
- `data/creatures.json` 與 `data/creatures.csv` 包含角色資料、注音、技能、稀有度、地圖、數值及進化條件。
- `data/crops.json` 記錄原圖裁切範圍。
- `index.html` 可離線瀏覽圖鑑並播放動畫。請保留 assets 目錄的相對位置。

## 動畫圖集

每格 192 × 192，依左至右、由上至下讀取。索引從 0 開始。

| 動作 | 格號 | 每格時間 |
|---|---|---:|
| 待機 | 0–3 | 180 ms |
| 移動 | 4–7 | 100 ms |
| 攻擊 | 8–11 | 100 ms |
| 受擊 | 12–15 | 110 ms |

動畫使用原圖變形與位移產生逐格素材。攻擊粒子可依 JSON 的 animation.type 與 color 在遊戲中繪製。

## 資料與驗收

10 條三階段進化路線共 30 筆，其餘 470 筆為獨立種類。名稱與技能注音採自動轉換後依台灣國語用法校訂，包含將動物「獺」統一標為 ㄊㄚˋ。

注音參考教育部《國語辭典簡編本》[獺](https://dict.concised.moe.edu.tw/dictView.jsp?ID=9960)、[泡](https://dict.concised.moe.edu.tw/dictView.jsp?ID=2711)、[蘚](https://dict.concised.moe.edu.tw/dictView.jsp?ID=27435)、[露珠](https://dict.concised.moe.edu.tw/dictView.jsp?ID=15378)。創作名稱中的多音字依語意選讀。正式教材仍建議進行教師審稿。

圖像為生成素材，已進行格線裁切、透明度處理與抽查修整。少數裝飾可能跨格，造型也可能與名稱不完全相符。逐格動畫為程式變形版本，正式遊戲可再依角色製作手繪動作。

## 開發工具

`python3 tools/validate.py` 核對資料與素材。重新建置需要 Python、Pillow、NumPy 及 ImageMagick 7。

```sh
python3 tools/build_assets.py
python3 tools/build_preview.py
python3 tools/validate.py
```
