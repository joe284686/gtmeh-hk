// GT乜 HK 短連結跳轉（Vercel serverless function）
// /s/XXXXXX → 302 去返原本嗰條長任務連結。
// Location 會原封不動帶埋 #MISSION-...，瀏覽器跟過去就會直接開任務卡。
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);
const PUBLIC_ORIGIN = 'https://gtmeh-hk.vercel.app';

function notFound(res) {
  res.status(404).setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.send('<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><title>搵唔到呢條連結 · GT乜 HK</title></head><body style="font-family:sans-serif;text-align:center;padding:60px 20px"><h1>呢條短連結搵唔到</h1><p>可能打錯咗，或者已經唔見咗。</p><p><a href="' + PUBLIC_ORIGIN + '/">返去 GT乜 HK</a></p></body></html>');
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const code = typeof req.query.code === 'string' ? req.query.code.trim() : '';
  if (!code || !/^[A-Za-z0-9]{6}$/.test(code)) return notFound(res);
  if (!process.env.DATABASE_URL) {
    return res.status(500).send('短連結暫時用唔到。');
  }
  try {
    const rows = await sql`SELECT target FROM gtmeh_short_links WHERE code = ${code}`;
    if (!rows.length) return notFound(res);
    return res.redirect(302, rows[0].target);
  } catch (err) {
    console.error('redirect error:', err);
    return res.status(500).send('短連結暫時用唔到。');
  }
}
