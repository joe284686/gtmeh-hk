# GT乜 HK — 部署去 Vercel（免費，唔使 Muse 帳戶都玩得）

模仿 GTA 6 任務系統嘅香港版小遊戲，兩餸Joe寫嘅。
部署完之後，任何人撳條 link 就玩得，唔使開戶、唔使下載、唔使有 Muse。

## 呢個目錄有咩

```
gtmeh-hk/
├── index.html        ← 成個遊戲（廣東話介面、香港地圖、派任務/接任務）
├── assets/           ← 內置香港地圖底圖（17 張，十八區齊）
├── api/counter.js    ← 真計數後台（派一個任務 +1，數字存 Neon 資料庫）
├── package.json      ← 後台用嘅 Neon 連接套件
├── vercel.json       ← 地圖圖快取設定
└── README.md         ← 呢份文件
```

## 部署步驟（大約 10 分鐘）

### 第 1 步：將目錄推上 GitHub

1. 用你 GitHub 帳戶 **Joe284686** 開一個新 repo，名叫 `gtmeh-hk`（Public 或者 Private 都得）。
2. 將呢個目錄入面所有檔案推上去（`index.html`、`assets/`、`api/`、`package.json`、`vercel.json`、`.gitignore`、`README.md`）。
   - Muse 可以用你部 Mac 嘅瀏覽器幫你做，登入嗰陣先要你親手撳。

### 第 2 步：喺 Neon 拎資料庫連接字串（畀計數用）

你已經有 Neon 帳戶（之前 OpenReply 用嗰個）。可以開一個新 project 叫 `gtmeh-hk`，或者用現有 project 都得（計數表叫 `gtmeh_counter`，唔會撞 OpenReply 啲表）。

1. 去 neon.tech 登入，開 project → 揀 **Connection string**。
2. 複製成條 `postgresql://...` 連接字串。
3. **唔好將條字串貼入 chat 或者寫入 code**，下一步直接貼入 Vercel 就得。

> 唔想用 Neon 都得：任何 Postgres 資料庫嘅連接字串都用得，計數表會自動建立。

### 第 3 步：Import 入 Vercel

1. 去 vercel.com，用 GitHub 帳戶登入（你已經有 Vercel 帳戶，之前 OpenReply 用嗰個）。
2. **Add New → Project**，揀啱啱推上去嘅 `gtmeh-hk` repo，撳 **Import**。
3. Framework Preset 揀 **Other**（唔使 build，唔使改任何設定）。
4. 展開 **Environment Variables**，加一個：
   - Name：`DATABASE_URL`
   - Value：貼上第 2 步複製嘅 Neon 連接字串
5. 撳 **Deploy**，等一兩分鐘。

### 第 4 步：拎網址

部署成功之後，Vercel 會畀你一條網址，形式係：

```
https://gtmeh-hk.vercel.app
```

（如果個名俾人用咗，後面會加啲隨機字，例如 `gtmeh-hk-abc123.vercel.app`，一樣用得。之後想轉自己域名，喺 Vercel Project → Settings → Domains 加就得。）

呢條就係公開版 link：放落 IG bio、Threads post、WhatsApp 群，任何人撳入去即刻玩。

## 部署後點驗證

1. **開頁**：用手機（唔好登入任何嘢）開條網址，見到「GT乜 HK」同香港地圖就啱。
2. **計數**：頁頂會顯示「已經派出 X 個任務」。第一次開係 0，派一個任務（撳「用 WhatsApp 派任務」或者「複製連結」）之後數字會 +1，重新整理頁面數字仲喺度。數字係真嘅，存喺你 Neon 資料庫。
   - 如果頁頂冇顯示數字，即係 `DATABASE_URL` 未 set 好或者連唔到資料庫——遊戲照玩得，唔會顯示假數；去 Vercel Project → Settings → Environment Variables 檢查，再 Redeploy 一次。
3. **分享連結**：派任務之後，任務連結會係 `https://gtmeh-hk.vercel.app/#MISSION-...` 形式。將條連結 send 畀朋友，佢撳入去應該直接見到任務卡，唔使貼代碼。
4. **舊代碼**：之前用任務代碼派出去嘅任務照樣開得返（「我收到任務」貼上代碼）。

## 之後點更新

改完檔案推上 GitHub，Vercel 會自動重新部署，網址唔變。
已經 send 出去嘅任務連結同代碼唔受影響，因為任務資料包喺連結入面，唔係存喺 server。
記住一條規矩：新功能用新格式加，唔好改舊任務代碼格式，咁升級幾多次都唔會整爛舊任務。

## 費用

Vercel Hobby（免費）+ Neon 免費 plan，呢個流量級數唔使畀錢。
