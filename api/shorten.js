// GT乜 HK 短連結後台（Vercel serverless function）
// 將長任務連結縮做 https://gtmeh-hk.vercel.app/s/XXXXXX。
// 同一個任務連結只會整一次短連結（用目標 hash 去重）。
// DATABASE_URL 經 Vercel 環境變數注入（Neon Postgres），
// 唔好將任何密鑰寫死喺 code 入面。
import { neon } from '@neondatabase/serverless';
import { createHash, randomBytes } from 'node:crypto';

const sql = neon(process.env.DATABASE_URL);
const PUBLIC_ORIGIN = 'https://gtmeh-hk.vercel.app';
const CODE_ALPHABET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function cors(res) {
  // Space 預覽版喺 muse.ai iframe 入面都要 call 到呢個 API，所以要開 CORS。
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function makeCode() {
  const bytes = randomBytes(6);
  let code = '';
  for (const b of bytes) code += CODE_ALPHABET[b % CODE_ALPHABET.length];
  return code;
}

async function ensureTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS gtmeh_short_links (
      code TEXT PRIMARY KEY,
      target TEXT NOT NULL,
      target_hash TEXT NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
}

export default async function handler(req, res) {
  cors(res);
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ error: '只支援 POST' });
  }
  if (!process.env.DATABASE_URL) {
    return res.status(500).json({ error: 'DATABASE_URL 未設定' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  const url = body && typeof body.url === 'string' ? body.url.trim() : '';
  const okOrigin = url.startsWith(PUBLIC_ORIGIN + '/') ||
    url.startsWith('http://127.0.0.1') || url.startsWith('http://localhost');
  if (!url || url.length > 4000 || !okOrigin || url.indexOf('#MISSION-') < 0) {
    return res.status(400).json({ error: '只接受 GT乜 HK 任務連結' });
  }

  try {
    await ensureTable();
    const targetHash = createHash('sha256').update(url).digest('hex');
    const existing = await sql`SELECT code FROM gtmeh_short_links WHERE target_hash = ${targetHash}`;
    if (existing.length) {
      return res.status(200).json({ short_url: PUBLIC_ORIGIN + '/s/' + existing[0].code, code: existing[0].code });
    }
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = makeCode();
      try {
        await sql`INSERT INTO gtmeh_short_links (code, target, target_hash) VALUES (${code}, ${url}, ${targetHash})`;
        return res.status(200).json({ short_url: PUBLIC_ORIGIN + '/s/' + code, code });
      } catch (e) {
        if (!/duplicate|unique/i.test(String(e && e.message))) throw e;
        // 短碼撞咗，再隨機抽過。
      }
    }
    return res.status(500).json({ error: '整短連結失敗，試多次' });
  } catch (err) {
    console.error('shorten error:', err);
    return res.status(500).json({ error: '短連結暫時用唔到' });
  }
}
