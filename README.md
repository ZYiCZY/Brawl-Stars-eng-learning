# 夜市亂鬥英文

三分鐘一場的多益、雅思答題對戰。兩個人打同一關、同一隻王，但各自拿到自己程度的題目。

## **[▶ 開始玩](https://zyiczy.github.io/Brawl-Stars-eng-learning/)**

https://zyiczy.github.io/Brawl-Stars-eng-learning/

用手機的 Safari 或 Chrome 開，不要在 IG、Messenger 裡面玩，不然進度會分開存。

**快速連結**：[怎麼玩](#怎麼玩) · [互看獎盃](#兩支手機互看獎盃) · [聽力錄音](#聽力錄音) · [開發](#開發) · [回報問題](https://github.com/ZYiCZY/Brawl-Stars-eng-learning/issues) · [我的個人學習網站](https://zyiczy.github.io/eng-for-myself-learning/)

## 怎麼玩

- 第一次進來填暱稱和多益大概幾分，網站會決定題目難度（A2–B1、B1–B2、B2–C1），之後看答對率慢慢調整。
- **多益模式**：文法單字、段落填空、短聽力。**雅思模式**：同義改寫、True / False / Not Given、聽力填空。兩邊都有單字題。
- **關卡難度**只改敵人的血量和攻擊，和英文難度無關。
- 看解析和聽錄音時不扣時間。
- 答錯的題目變成錯題小怪，下一場可能回來。答對一次後，隔天再答對一次才算學會。
- 每答對 10 題有一個寶箱，裡面有金幣和單字卡。

## 兩支手機互看獎盃

1. **戰帖**：打完按「下戰帖」，把連結傳給朋友。分數、獎盃都在連結裡，不用登入。
2. **雲端房間**：在「朋友」頁開房間、把房號給對方，獎盃會自動更新。要先開通一次：到 [Firebase 規則頁面](https://console.firebase.google.com/project/ecu-english-island/firestore/rules)，把 [`firebase/brawl-rooms.rules`](firebase/brawl-rooms.rules) 整段貼在最後兩個 `}` 前面再發布。原本的規則不要刪。

進度存在各自手機的瀏覽器，清除瀏覽資料就會不見。

## 聽力錄音

聽力用開源的 [Kokoro](https://github.com/hexgrad/kokoro) 語音產生，有美式和英式、男聲和女聲，是 AI 配音，不是真人錄音。改了題目後，[聽力錄音](https://github.com/ZYiCZY/Brawl-Stars-eng-learning/actions/workflows/voices.yml)會自動補錄新句子，並用 [Whisper](https://github.com/openai/whisper) 檢查念的內容對不對。

## 開發

純靜態網站，沒有建置步驟。

| 檔案 | 內容 |
| --- | --- |
| `js/toeic.js`、`js/ielts.js`、`js/words.js` | 題目和單字，要加題目改這裡 |
| `js/engine.js` | 出題、對戰和錯題規則 |
| `js/main.js` | 畫面 |
| `js/store.js`、`js/share.js`、`js/cloud.js` | 存檔、戰帖、雲端房間 |
| `js/art.js`、`style.css` | 角色和樣式 |

```sh
npm test                                              # 題庫、規則、平衡
python3 -m http.server 8123                           # 開網站
node tests/play.smoke.cjs http://127.0.0.1:8123/      # 用手機尺寸玩一輪（需要 Playwright）
```

題目全部自編，不是官方考題。角色和美術是原創，和 Supercell 沒有關係。
