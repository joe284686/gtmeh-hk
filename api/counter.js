// GT乜 HK 真計數後台（Vercel serverless function）
// 數字係真嘅：每派一個任務 POST 一次，資料庫 +1。
// DATABASE_URL 經 Vercel 環境變數注入（Neon Postgres connection string），
// 唔好將任何密鑰寫死喺 code 入面。
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

async function ensureTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS gtmeh_counter (
      id INTEGER PRIMARY KEY,
      total BIGINT NOT NULL DEFAULT 0
    )
  `;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (!process.env.DATABASE_URL) {
    return res.status(500).json({ error: 'DATABASE_URL 未設定' });
  }

  try {
    await ensureTable();

    if (req.method === 'POST') {
      // 原子 +1：第一次派任務會自動建 row，之後每次加一
      const rows = await sql`
        INSERT INTO gtmeh_counter (id, total)
        VALUES (1, 1)
        ON CONFLICT (id) DO UPDATE SET total = gtmeh_counter.total + 1
        RETURNING total
      `;
      return res.status(200).json({ total: Number(rows[0].total) });
    }

    if (req.method === 'GET') {
      const rows = await sql`SELECT total FROM gtmeh_counter WHERE id = 1`;
      const total = rows.length ? Number(rows[0].total) : 0;
      return res.status(200).json({ total });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: '只支援 GET 同 POST' });
  } catch (err) {
    console.error('counter error:', err);
    return res.status(500).json({ error: '計數暫時用唔到' });
  }
}
