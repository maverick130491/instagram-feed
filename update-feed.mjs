// Holt Profil + Beiträge von Instagram und schreibt docs/feed*.json.
// Unterstützt mehrere Konten über GitHub-Secrets:
//   IG_TOKEN          → docs/feed.json
//   IG_TOKEN_SHOP     → docs/feed-shop.json   (Name frei wählbar)
// Optional je Konto: IG_USER_ID / IG_USER_ID_SHOP (falls die ID nicht automatisch gefunden wird)
// Verlängert Instagram-Login-Tokens (60 Tage) und schreibt ihn nach .new-token-<SECRET>,
// damit die GitHub Action ihn als Secret zurückspeichern kann.
// Benötigt Node 18+. Lokal: IG_TOKEN=... node update-feed.mjs
import { writeFileSync, mkdirSync, existsSync, readdirSync, unlinkSync } from "node:fs";

// Bilder werden heruntergeladen und über GitHub Pages ausgeliefert,
// damit Besucher der Website keinen Kontakt zu Instagram/Meta haben.
// sharp (wird in der Action installiert) verkleinert sie auf WebP; fehlt es, wird das Original gespeichert.
let sharp = null;
try { sharp = (await import("sharp")).default; } catch { console.warn("sharp nicht installiert – Bilder werden unverkleinert gespeichert"); }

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

async function download(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Bild-Download HTTP ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

// Speichert ein Bild in zwei Größen (klein fürs Raster, groß für die Großansicht).
// Vorhandene Dateien werden nicht neu geladen. Rückgabe: Pfade relativ zu docs/.
async function localImage(dir, name, url, keep, force = false) {
  const ext = sharp ? "webp" : "jpg";
  const s = `${name}_s.${ext}`, l = `${name}_l.${ext}`;
  keep.add(s); keep.add(l);
  if (force || !existsSync(`docs/${dir}/${s}`) || !existsSync(`docs/${dir}/${l}`)) {
    const buf = await download(url);
    if (sharp) {
      await sharp(buf).rotate().resize({ width: 480, height: 480, fit: "cover" }).webp({ quality: 78 }).toFile(`docs/${dir}/${s}`);
      await sharp(buf).rotate().resize({ width: 1080, withoutEnlargement: true }).webp({ quality: 82 }).toFile(`docs/${dir}/${l}`);
    } else {
      writeFileSync(`docs/${dir}/${s}`, buf);
      writeFileSync(`docs/${dir}/${l}`, buf);
    }
  }
  return { img_s: `${dir}/${s}`, img_l: `${dir}/${l}` };
}

const imgUrl = (m) => (m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url);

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
    const raw = (await get(`${acc.host}/${acc.id}/media?fields=${MEDIA_FIELDS}&limit=${LIMIT}&${t}`)).data;

    // Bilder lokal ablegen: docs/media/<feedname>/
    const dir = `media/${file.replace(/\.json$/, "")}`;
    mkdirSync(`docs/${dir}`, { recursive: true });
    const keep = new Set();
    const media = [];
    let errors = 0;
    for (const m of raw) {
      try {
        const url = imgUrl(m);
        if (!url) continue; // z. B. Video ohne Vorschaubild
        const item = {
          id: m.id, media_type: m.media_type, permalink: m.permalink, timestamp: m.timestamp,
          caption: m.caption, like_count: m.like_count, comments_count: m.comments_count,
          ...(await localImage(dir, m.id, url, keep)),
        };
        const kids = m.children?.data || [];
        if (kids.length) {
          item.children = [];
          for (const c of kids) {
            const cu = imgUrl(c);
            if (!cu) continue;
            const li = await localImage(dir, c.id || `${m.id}-${item.children.length}`, cu, keep);
            item.children.push({ media_type: c.media_type, img_l: li.img_l });
          }
        }
        media.push(item);
      } catch (e) {
        errors++;
        console.warn(`[${secret}] Beitrag ${m.id} übersprungen: ${e.message}`);
      }
    }

    const profile = acc.profile; delete profile.id;
    if (profile.profile_picture_url) {
      try {
        profile.profile_picture_url = (await localImage(dir, "_profil", profile.profile_picture_url, keep, true)).img_s;
      } catch { delete profile.profile_picture_url; }
    }

    // Bilder von gelöschten Beiträgen entfernen
    let removed = 0;
    for (const f of readdirSync(`docs/${dir}`)) if (!keep.has(f)) { unlinkSync(`docs/${dir}/${f}`); removed++; }

    writeFileSync(`docs/${file}`, JSON.stringify({ updated: new Date().toISOString(), profile, media }));
    console.log(`[${secret}] docs/${file}: ${media.length} Beiträge von @${profile.username}` +
      (errors ? `, ${errors} übersprungen` : "") + (removed ? `, ${removed} alte Bilder entfernt` : ""));
  } catch (e) {
    failed++;
    console.error(`[${secret}] FEHLER: ${e.message}`);
  }
}
if (failed) process.exit(1);
