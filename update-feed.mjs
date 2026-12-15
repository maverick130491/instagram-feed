// Holt Profil + Beiträge von Instagram und schreibt docs/feed*.json.
// Unterstützt mehrere Konten über GitHub-Secrets:
//   IG_TOKEN          → docs/feed.json
//   IG_TOKEN_SHOP     → docs/feed-shop.json   (Name frei wählbar)
// Optional je Konto: IG_USER_ID / IG_USER_ID_SHOP (falls die ID nicht automatisch gefunden wird)
// Verlängert Instagram-Login-Tokens (60 Tage) und schreibt ihn nach .new-token-<SECRET>,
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

const FB = "https://graph.facebook.com/v24.0";
const PROFILE_FIELDS = "username,name,profile_picture_url,followers_count,media_count";
const MEDIA_FIELDS = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count,children{media_type,media_url,thumbnail_url}";

// Findet heraus, welche Token-Art vorliegt, und liefert Host + Instagram-ID.
//  a) Token aus "Instagram-Login"        → graph.instagram.com, /me
//  b) Systemnutzer-Token (Unified Login / Business-Manager) → graph.facebook.com, /{ig-user-id}
async function resolve(secret, token) {
  const t = `access_token=${encodeURIComponent(token)}`;
  try {
    const p = await get(`${base}/me?fields=${PROFILE_FIELDS}&${t}`);
    return { kind: "instagram", host: base, id: "me", profile: p };
  } catch {}
  let id = src[secret.replace("IG_TOKEN", "IG_USER_ID")];
  const tries = [
    async () => (await get(`${FB}/me/assigned_instagram_accounts?fields=id&${t}`)).data?.[0]?.id,
    async () => (await get(`${FB}/me/accounts?fields=instagram_business_account&${t}`)).data?.find((x) => x.instagram_business_account)?.instagram_business_account.id,
  ];
  for (const f of tries) { if (id) break; try { id = await f(); } catch {} }
  if (!id) throw new Error(`Instagram-Konto nicht gefunden. Lege das Secret ${secret.replace("IG_TOKEN", "IG_USER_ID")} mit der Instagram-Konto-ID an.`);
  const profile = await get(`${FB}/${id}?fields=${PROFILE_FIELDS}&${t}`);
  return { kind: "facebook", host: FB, id, profile };
}

mkdirSync("docs", { recursive: true });
let failed = 0;
for (const { secret, token, file } of accounts) {
  try {
    const t = `access_token=${encodeURIComponent(token)}`;
    const acc = await resolve(secret, token);
    console.log(`[${secret}] Token-Art: ${acc.kind === "instagram" ? "Instagram-Login" : "Systemnutzer (läuft nicht ab)"}`);
    // Nur Instagram-Login-Tokens laufen nach 60 Tagen ab und müssen verlängert werden
    if (acc.kind === "instagram") {
      try {
        const r = await get(`${base}/refresh_access_token?grant_type=ig_refresh_token&${t}`);
        writeFileSync(`.new-token-${secret}`, r.access_token);
        console.log(`[${secret}] Token verlängert, gültig für ${Math.round(r.expires_in / 86400)} Tage`);
      } catch (e) {
        console.warn(`[${secret}] Token-Verlängerung übersprungen: ${e.message}`);
      }
    }
    const media = (await get(`${acc.host}/${acc.id}/media?fields=${MEDIA_FIELDS}&limit=${LIMIT}&${t}`)).data.map((m) => {
      if (m.children?.data) m.children = m.children.data;
      return m;
    });
    const profile = acc.profile; delete profile.id;
    writeFileSync(`docs/${file}`, JSON.stringify({ updated: new Date().toISOString(), profile, media }));
    console.log(`[${secret}] docs/${file}: ${media.length} Beiträge von @${profile.username}`);
  } catch (e) {
    failed++;
    console.error(`[${secret}] FEHLER: ${e.message}`);
  }
}
if (failed) process.exit(1);
