# 夜市亂鬥英文

三分鐘一場的多益、雅思答題對戰。兩個人打同一關、同一隻王，但各自拿到自己程度的題目。

## **[▶ 開始玩](https://zyiczy.github.io/Brawl-Stars-eng-learning/)**

https://zyiczy.github.io/Brawl-Stars-eng-learning/

用手機的 Safari 或 Chrome 開，不要在 IG、Messenger 裡面玩，不然進度會分開存。

**快速連結**：[怎麼玩](#怎麼玩) · [互看獎盃](#兩支手機互看獎盃) · [聽力錄音](#聽力錄音) · [開發](#開發) · [回報問題](https://github.com/ZYiCZY/Brawl-Stars-eng-learning/issues) · [我的個人學習網站](https://zyiczy.github.io/eng-for-myself-learning/)

## 怎麼玩

第一次進來填暱稱和多益分數，網站會決定題目難度（A2–B1、B1–B2、B2–C1），之後看答對率慢慢調整。暱稱、分數、目標和考試日期隨時能在「我的」修改。

| 模式 | 規則 |
| --- | --- |
| 打王 | 三分鐘內打倒兩隻小怪和大魔王 |
| 搶珍珠 | 答對搶、答錯掉，先拿到 10 顆並守住 15 秒 |
| 最後一攤 | 十個人只留一個，打倒對手會變強，敵人也越來越快 |
| 三戰兩勝 | 一對一，先贏兩回合 |

- **題目**：多益有文法單字、段落填空、短聽力；雅思有同義改寫、True / False / Not Given、聽力填空。兩邊都有單字題。
- **敵人強度**（平日、週末、王者）和英文難度無關。看解析和聽錄音時不扣時間。
- **8 個角色**各有大招、每場兩次的道具，5 級學會被動技能。**3 張地圖**各有自己的魔王。
- **獎盃路**解鎖角色和地圖。每天有三個任務和一個金幣加倍的模式。答對 10 題拿一個寶箱。遊戲裡沒有任何要花錢的東西。
- **錯題小怪**：答錯的題目會回來，答對一次後隔天再答對一次才算學會。
- **練習場**：不限時練習、錯題複習、會自動排複習時間的單字閃卡。

## 兩支手機互看獎盃

1. **戰帖**：打完按「下戰帖」，把連結傳給朋友。分數、獎盃都在連結裡，不用登入。
2. **雲端房間**：在「朋友」頁開房間、把房號給對方，獎盃會自動更新。要登入。

## 備份和同步

在「我的」用 Google 登入，打完一場會自動備份。換手機登入同一個帳號，進度就會回來。兩支手機進度不同時會讓你選一份，另一份留在手機裡可以換回來。不登入也能玩，進度只存在那支手機的瀏覽器，也可以手動複製備份碼。

雲端要先開通一次，由網站主人照[開通步驟](https://zyiczy.github.io/Brawl-Stars-eng-learning/firebase/rules.html)貼上 Firebase 規則。[`firebase/firestore.rules`](firebase/firestore.rules) 已經包含個人學習網站原本的規則。

## 聽力錄音

聽力用開源的 [Kokoro](https://github.com/hexgrad/kokoro) 語音產生，有美式和英式、男聲和女聲，是 AI 配音，不是真人錄音。改了題目後，[聽力錄音](https://github.com/ZYiCZY/Brawl-Stars-eng-learning/actions/workflows/voices.yml)會自動補錄新句子，並用 [Whisper](https://github.com/openai/whisper) 檢查念的內容對不對。

## 開發

純靜態網站，沒有建置步驟。

| 檔案 | 內容 |
| --- | --- |
| `js/toeic.js`、`js/ielts.js`、`js/words.js` | 題目和單字，要加題目改這裡 |
| `js/engine.js` | 出題、對戰和錯題規則 |
| `js/battle.js` | 對戰和練習的畫面 |
| `js/main.js`、`js/ui.js` | 其他頁面 |
| `js/store.js`、`js/share.js`、`js/sync.js`、`js/cloud.js` | 存檔、戰帖、帳號同步、雲端房間 |
| `js/art.js`、`style.css` | 角色和樣式 |

```sh
node scripts/stamp.mjs                                 # 改完 js 或 css 後蓋版本
npm test                                              # 題庫、規則、平衡、版本
python3 -m http.server 8123                           # 開網站
node tests/play.smoke.cjs http://127.0.0.1:8123/      # 用手機尺寸玩一輪（需要 Playwright）
```

題目全部自編，不是官方考題。角色和美術是原創，和 Supercell 沒有關係。
