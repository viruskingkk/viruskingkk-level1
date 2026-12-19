# 寶貝冒險學園

適合國小一至六年級的探索與學習遊戲。走訪地圖、捕捉寶貝，透過選定年級與科目的題目發動技能，挑戰道館並升級進化。

## 開始遊玩

保留整個專案目錄，直接用瀏覽器開啟 `index.html`。也可以在專案目錄啟動本機伺服器。

```sh
python3 -m http.server 8000
```

開啟 [http://localhost:8000](http://localhost:8000)。Windows 若使用 Python 啟動器，可改用 `py -m http.server 8000`。

## 操作

- 選擇起始夥伴後，使用 WASD、方向鍵或點擊地面移動。手機可使用方向按鈕。
- 靠近人物或建築時按 E，或點選互動按鈕。深色草叢有機會遇見野生寶貝。
- 解題後可攻擊或捕捉。到休息站恢復體力，到商店購買道具。
- 挑戰道館可獲得徽章並開啟下一張地圖。隊伍可更換主戰夥伴。
- 家長專區可選擇一至六年級、單一科目或混合練習，查看各年級科目統計、複習範圍內錯題、匯出存檔或重設進度。選擇會自動儲存。
- 進度自動儲存在目前瀏覽器。更換裝置、瀏覽器或網站網址時，原有進度不會自動同步。

## 加強版題庫

共 2,630 題。沿用一年級國語與數學各 500 題，新增 1,630 題。依年級提供國語、數學、生活或社會與自然科學、藝術、綜合活動、健康與體育、英語及語文選修題。資訊素養為跨領域補充。低年級英語為延伸練習。

本土語文目前含臺灣台語、客語詞例，新住民語文以越南語入門為主。臺灣手語目前提供溝通與文化認識題，尚無手語影片辨識題。題目為原創練習，未涵蓋各語別完整教材，也未經教師逐題審定。

課程分類參考[國家教育研究院課綱資料](https://www.naer.edu.tw/)；語詞參考[教育部臺灣台語常用詞辭典](https://sutian.moe.edu.tw/)、[臺灣客語辭典](https://hakkadict.moe.edu.tw/)。

## 遊戲內容

| 項目 | 數量 |
|---|---:|
| 地圖與道館 | 各 10 |
| 寶貝 | 500 |
| 三階段進化路線 | 10 |
| 國語題目 | 500 |
| 數學題目 | 500 |

包含捕捉、戰鬥動畫、圖鑑、自動存檔、家長報表與語音朗讀。除克漏字題型外，中文以注音呈現。語音功能取決於瀏覽器及裝置的中文語音支援。

## 素材與內容

- `assets/sprites/` 為 500 張透明角色圖，`assets/animations/` 為 4 × 4 動畫圖集。
- `assets/source/` 保留 50 張原始合輯。`atlas.html` 可瀏覽素材與動畫。
- `data/creatures.json`、`data/creatures.csv` 包含角色資料，`data/crops.json` 記錄裁切範圍。
- `game/` 包含地圖、遊戲介面、題庫及樣式。遊戲無需安裝套件即可遊玩。
- 動畫採原圖的程式變形與位移。圖像與注音仍可能有個別需要人工修整之處，正式教學使用前建議由教師審校。

## 開發與驗證

```sh
node --test tests/*.test.cjs
python3 tools/validate.py
```

瀏覽器流程測試需先安裝 Playwright 與 Chromium。

```sh
npm install --no-save playwright
npx playwright install chromium
node tests/browser.cjs
node tests/curriculum-browser.cjs
```

若已有 Chromium，可設定 `CHROMIUM_PATH` 指向執行檔。測試涵蓋練習、捕捉、道館、地圖切換、存檔、圖鑑與手機版畫面。

`python3 tools/build_game_data.py` 可重建題庫與注音資料，需 Python 和 ICU。素材重建另需 Pillow、NumPy 與 ImageMagick 7。

執行 `python3 tools/build_curriculum.py` 可重建分年級題庫與注音。題目原稿位於 `tools/curriculum_topics.py`。

## 靜態網站

可將整個目錄部署至靜態網站服務。請保留 `game/` 與 `assets/` 的相對路徑。
