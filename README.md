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
- 家長專區可選擇一至六年級、單一科目或混合練習，查看各年級科目統計、複習範圍內錯題、匯出、匯入 JSON 存檔或重設進度。選擇會自動儲存。匯入前會檢查格式並要求確認，取消或格式錯誤時保留目前進度。
- 進度自動儲存在目前瀏覽器。更換裝置、瀏覽器或網站網址時，原有進度不會自動同步。

## 探索與對戰更新

- 開始時可選男生或女生主角，也可從「主角外觀」隨時切換。移動時會播放腿部走路動畫。
- 每張地圖擴大至 68 × 44 格，含湖畔、山麓及其他屬性環境。野生寶貝依所在環境出現。
- 每張地圖有八位會巡走的 AI 訓練家。靠近後可挑戰，或從地圖選單前往。訓練家會派出兩隻寶貝，遇到不利屬性時可能換角。
- 共十種屬性。攻擊有利為 1.5 倍、不利為 0.75 倍、同屬性為 0.85 倍，其餘為 1 倍。戰鬥中可查看屬性表與更換隊伍夥伴。換角會消耗一回合。
- AI 訓練家在本機執行。對戰可獲經驗值與金幣，首次擊敗另有獎勵。

## 考科加強版

可遊玩的題庫共 4,371 題，依年級提供常見定期評量科目。

| 年級 | 預設考科 |
|---|---|
| 1～2 年級 | 國語、數學、生活 |
| 3～6 年級 | 國語、數學、英語、社會、自然科學 |

三至六年級可在家長專區勾選健康考科。各校評量範圍由學校安排，可依實際情況啟用。混合練習與戰鬥只抽取目前啟用的考科。

新增閱讀理解、詞語辨析、英語句型、生活應用、自然觀念、社會與健康情境題。題目為原創練習，尚未依各版本教科書逐課審定。原有遊戲進度會保留，停用科目的舊錯題不再抽出。

評量方式參考[教育部學習評量辦法](https://edu.law.moe.gov.tw/LawContent.aspx?id=FL008949)與[各校評量公告範例](https://www.loses.tyc.edu.tw/modules/school/index.php?content_id=909&department_id=2&from_op=allnews&page_id=13&type=news)。臺灣歷史題參考[外交部歷史年表](https://ws.mofa.gov.tw/001/Upload/402/relfile/20/422/779bb0cb-5fcb-47eb-8e82-84ac0c39d61b.pdf)。

## 遊戲內容

| 項目 | 數量 |
|---|---:|
| 地圖與道館 | 各 10 |
| 寶貝 | 500 |
| 三階段進化路線 | 10 |
| 可遊玩考科題目 | 4,371 |

包含捕捉、戰鬥動畫、圖鑑、自動存檔、家長報表與語音朗讀。中文注音直排在字的右側。克漏字題幹附注音，選項保留純文字。語音功能取決於瀏覽器及裝置的中文語音支援。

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
node tests/adventure-browser.cjs
node tests/ruby-browser.cjs
node tests/display-browser.cjs
node tests/import-browser.cjs
```

若已有 Chromium，可設定 `CHROMIUM_PATH` 指向執行檔。測試涵蓋練習、捕捉、道館、地圖切換、存檔、圖鑑與手機版畫面。

`python3 tools/build_game_data.py` 可重建題庫與注音資料，需 Python 和 ICU。素材重建另需 Pillow、NumPy 與 ImageMagick 7。

執行 `python3 tools/build_curriculum.py` 可重建分年級題庫與注音。原稿位於 `tools/curriculum_topics.py`、`tools/exam_topics.py`，新增題型產生器位於 `tools/build_exam_extra.py`。

## 靜態網站

可將整個目錄部署至靜態網站服務。請保留 `game/` 與 `assets/` 的相對路徑。


## 隊伍與對戰

- 隊伍頁上方顯示三個位置，先選位置，再選寶貝替換。
- 個體的體力、攻擊、防禦加成影響實際戰鬥。綜合實力為體力上限＋攻擊×2＋防禦×2。
- 捕捉同種寶貝時保留最高分個體，其他自動出售換取金幣。分數相同時保留原有個體。
- 每張地圖有八位訓練家。道館使用兩至三隻寶貝，等級隨地圖及玩家等級調整。
- 隊伍和圖鑑的詳情可查看技能及進化路線。攻擊時顯示屬性飛行與命中特效。
- 舊存檔可繼續使用，沒有個體加成的寶貝以零加成計算。
