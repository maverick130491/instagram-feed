// Holt Profil + Beiträge von Instagram und schreibt docs/feed*.json.
// Unterstützt mehrere Konten über GitHub-Secrets:
//   IG_TOKEN          → docs/feed.json
//   IG_TOKEN_SHOP     → docs/feed-shop.json   (Name frei wählbar)
// Verlängert jeden Token (60 Tage) und schreibt ihn nach .new-token-<SECRET>,
// damit die GitHub Action ihn als Secret zurückspeichern kann.
// Benötigt Node 18+. Lokal: IG_TOKEN=... node update-feed.mjs
import { writeFileSync, mkdirSync } from "node:fs";

const LIMIT = Number(process.env.IG_LIMIT || 100);
const base = "https://graph.instagram.com";

// Tokens aus ALL_SECRETS (Action) oder normalen Umgebungsvariablen (lokal)
let src = { ...process.env };
if (process.env.ALL_SECRETS) src = { ...src, ...JSON.parse(process.env.ALL_SECRETS) };
const accounts = Object.keys(src)
  .filter((k) => /^IG_TOKEN(_[A-Z0-9_]+)?$/.test(k) && src[k])
  .map((k) => ({ secret: k, token: src[k], file: k === "IG_TOKEN" ? "feed.json" : `feed-${k.slice(9).toLowerCase().replace(/_/g, "-")}.json` }));
if (!accounts.length) { console.error("Kein Secret IG_TOKEN oder IG_TOKEN_<NAME> gefunden"); process.exit(1); }

async function get(url) {
  const r = await fetch(url);
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error?.message || `HTTP ${r.status}`);
  return j;
}

mkdirSync("docs", { recursive: true });
let failed = 0;
for (const { secret, token, file } of accounts) {
  try {
    const t = `access_token=${encodeURIComponent(token)}`;
    // 1) Token verlängern (geht nur, wenn er mind. 24 h alt und noch gültig ist)
    try {
      const r = await get(`${base}/refresh_access_token?grant_type=ig_refresh_token&${t}`);
      writeFileSync(`.new-token-${secret}`, r.access_token);
      console.log(`[${secret}] Token verlängert, gültig für ${Math.round(r.expires_in / 86400)} Tage`);
    } catch (e) {
      console.warn(`[${secret}] Token-Verlängerung übersprungen: ${e.message}`);
    }
    // 2) Profil + Beiträge laden
    const profile = await get(`${base}/me?fields=username,name,profile_picture_url,followers_count,media_count&${t}`);
    const fields = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count,children{media_type,media_url,thumbnail_url}";
    const media = (await get(`${base}/me/media?fields=${fields}&limit=${LIMIT}&${t}`)).data.map((m) => {
      if (m.children?.data) m.children = m.children.data;
      return m;
    });
    writeFileSync(`docs/${file}`, JSON.stringify({ updated: new Date().toISOString(), profile, media }));
    console.log(`[${secret}] docs/${file}: ${media.length} Beiträge von @${profile.username}`);
  } catch (e) {
    failed++;
    console.error(`[${secret}] FEHLER: ${e.message}`);
  }
}
if (failed) process.exit(1);
