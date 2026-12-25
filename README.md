# 將棋探險隊

日本將棋的教學網站，分成兩個入口：

- **教師站** `teacher/`：首頁、封面和導覽、學習地圖、教案、上課簡報、展示棋盤，還有每一頁都打得開的「怎麼用」。
- **學生站** `play/`：練習題、小遊戲（步兵對決、金銀對決）、兩人對下、自己的紀錄。

目前開放第 1 堂「認識棋子、步兵和玉將」和第 2 堂「金將和銀將」。第 3 到第 8 堂只有主題和目標，內容還沒寫。兩堂都還沒實際試教過。

老師選第幾堂，再填「幾分鐘」和「幾個學生」，教案和簡報就會自己重排，範圍是 40 到 120 分鐘、1 到 40 人。

## 在自己的電腦上看

需要 Node.js 22 或更新版本，不用安裝其他套件。

```bash
node scripts/preview.mjs
```

打開 <http://localhost:4174/>。改完後跑檢查：

```bash
node scripts/check.mjs
```

## 檔案在哪裡

| 位置 | 內容 |
| --- | --- |
| `content/lessons.js` | 8 堂課的目標和重點、所有題目。教師站和學生站讀同一份 |
| `content/deck.js` | 簡報產生器：依第幾堂、時間和人數排出簡報 |
| `content/lesson-1.js`、`content/lesson-2.js` | 每一堂的流程、時間、照唸稿和常見狀況 |
| `content/parts.js` | 每一堂共用的段落：班規、休息、小遊戲、收棋 |
| `content/story.js` | 每一堂的故事。`from` 是這堂課至少幾分鐘才講這一幕 |
| `content/welcome.js` | 封面、導覽、「怎麼用」、第零章的文字。要做別種棋的入口，換這一份 |
| `teacher/tour.js` | 發亮導覽。每一步要按哪裡寫在 `content/welcome.js` |
| `teacher/live.js`、`teacher/scenes.js` | 上課模式，和故事、班規的畫面 |
| `shared/phrase.js` | 中文斷句，一個詞不拆成兩行 |
| `shared/rules.js` | 規則。所有頁面都從這裡問能不能走 |
| `shared/board.js` | 棋盤和駒台，格數可以設定 |
| `shared/pieces.js` | 棋子圖和走法小點 |
| `shared/sheep.js` | 羊羊老師的臉和表情，還有第 2 堂故事裡抱著棋子的羊 |
| `shared/store.js` | 學生紀錄的讀寫和檢查 |
| `play/duel.js` | 小遊戲的擺法、規則和電腦對手 |
| `docs/rules.md` | 規則的依據，寫教材前先看 |
| `docs/teaching.md` | 教法的依據，和每一堂要記得的做法 |

## 新增一堂課

1. 照 `content/lesson-2.js` 的寫法新增一個檔案，加進 `content/deck.js` 的 `PLANS`。
2. 在 `content/lessons.js` 加題目，把那一堂設成 `ready: true`。
3. 故事寫在 `content/story.js`，畫面加在 `teacher/scenes.js`。
4. 需要新的小遊戲就加進 `play/duel.js` 的 `GAMES`。
5. 在 `tests/deck.test.mjs` 的 `stories` 加上新的故事，再跑檢查。

## 改東西時要記得

- 題目的答案和最少步數由測試重新計算。改了題目就跑一次檢查。
- 規則只寫在 `shared/rules.js`，頁面不要另外判斷。
- 新增功能時，也在 `content/welcome.js` 的 `HELP` 加一項，「怎麼用」才找得到。
- 畫面上的中文用 `phrase()`、`keep()` 或 `tidy()` 處理。遇到被拆開的棋類用語，加進 `shared/phrase.js` 的清單。
- 棋盤只用 `shared/board.js`，不要在頁面裡另外畫一個。
- 學生紀錄只存在瀏覽器，名稱以 `shogi-explorers:v1:` 開頭。格式要改就換新版號，並保留讀舊資料的方法。
- 不要把學生姓名或班級資料放進這個專案，它是公開的。
- 給孩子看的字用短句。「升變」說成「翻面」，「打入」第一次出現時要解釋。

## 使用的外部素材

- 規則程式 [tsshogi](https://github.com/sunfish-shogi/tsshogi) 2.3.4，MIT 授權，全文在 `vendor/tsshogi/LICENSE`。
- 毛筆字取自 [Yuji Syuku](https://github.com/Kinutafontfactory/Yuji)，SIL Open Font License 1.1，全文在 `assets/yuji-syuku-OFL.txt`。
