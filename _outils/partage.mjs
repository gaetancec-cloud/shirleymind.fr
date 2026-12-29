// Icone d'onglet, image de partage et page d'erreur (29/12/2026, son « Oui, corrige »).
// A relancer EN DERNIER, apres _outils/avis.py ou _outils/traduire.py (ils refabriquent les pages sans ces balises) :  node _outils/partage.mjs
// Pose dans chaque page publique l'icone, et le titre, la description et l'image qu'on voit quand le lien est partage.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ICI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.resolve(ICI, '../interface-cerveau/package.json'))('playwright');
const lire = (f) => fs.readFileSync(path.join(ICI, f), 'utf8'); const ecrire = (f, s) => fs.writeFileSync(path.join(ICI, f), s);
const url = (f) => pathToFileURL(path.join(ICI, f)).href;
const dedans = lire('index.html').match(/<symbol id="marque"[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*?)<\/symbol>/);
const poulpe = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${dedans[1]}">${dedans[2]}</svg>`;
ecrire('img/icone.svg', poulpe);
const nav = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const tmp = path.join(ICI, '_outils/_apercu.html');
try {
  const photo = async (fichier, l, h, corps, type = 'jpeg') => {
    const p = await nav.newPage({ viewport: { width: l, height: h } });
    fs.writeFileSync(tmp, `<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Inter;font-weight:400 900;src:url(${url('fonts/inter-latin.woff2')})}*{box-sizing:border-box;margin:0}body{width:${l}px;height:${h}px;background:#111214;color:#fff;font-family:Inter;overflow:hidden;position:relative}</style>${corps}`);
    await p.goto(pathToFileURL(tmp).href); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(ICI, fichier), type, ...(type === 'jpeg' ? { quality: 88 } : {}) }); await p.close();
  };
  await photo('img/icone-180.png', 180, 180, `<div style="padding:18px">${poulpe}</div>`, 'png');
  for (const [code, f] of [['fr', 'index.html'], ['en', 'en/index.html'], ['es', 'es/index.html']]) {
    const titre = lire(f).match(/<h1>(.*?)<\/h1>/)[1];
    await photo(`img/partage-${code}.jpg`, 1200, 630, `<img src="${url('img/shirley-portrait.jpg')}" style="position:absolute;right:0;top:0;width:630px;height:630px;object-fit:cover">
      <div style="position:absolute;inset:0;background:linear-gradient(90deg,#111214 48%,rgba(17,18,20,.35) 72%,rgba(17,18,20,0))"></div>
      <div style="position:absolute;left:70px;top:64px;display:flex;align-items:center;gap:20px;font-weight:800;font-size:52px;letter-spacing:-.02em"><span style="width:92px;height:92px">${poulpe}</span>Shirley</div>
      <div style="position:absolute;left:70px;top:226px;width:650px;font-weight:800;font-size:64px;line-height:1.08;letter-spacing:-.02em">${titre}</div>
      <div style="position:absolute;left:70px;bottom:62px;font-weight:600;font-size:30px;color:#ff5a1f">shirleymind.com</div>`);
  }
} finally { await nav.close(); fs.rmSync(tmp, { force: true }); }
const D = '<!-- partage -->', F = '<!-- /partage -->';
const desc = (t) => t.match(/<meta name="description" content="([^"]*)">/)?.[1];
for (const f of ['index.html', 'avis.html', 'conditions.html', 'mentions-legales.html', 'sous-traitance.html', 'en/index.html', 'en/avis.html', 'es/index.html', 'es/avis.html']) {
  const code = /^(en|es)\//.exec(f)?.[1] ?? 'fr'; const accueil = code === 'fr' ? 'index.html' : `${code}/index.html`;
  let t = lire(f).replace(new RegExp(`${D}[\\s\\S]*?${F}\\r?\\n?`), '');
  const nl = t.includes('\r\n') ? '\r\n' : '\n'; const titre = t.match(/<title>([^<]+)<\/title>/)[1]; const im = `img/partage-${code}.jpg`;
  const v = crypto.createHash('md5').update(fs.readFileSync(path.join(ICI, im))).digest('hex').slice(0, 8);
  const og = { type: 'website', site_name: 'Shirley', locale: { fr: 'fr_FR', en: 'en_US', es: 'es_ES' }[code], url: `https://shirleymind.com/${f.replace(/(^|\/)index\.html$/, '$1')}`, title: titre,
    description: desc(t) ?? desc(lire(accueil)), image: `https://shirleymind.com/${im}?v=${v}`, 'image:type': 'image/jpeg', 'image:width': '1200', 'image:height': '630', 'image:alt': lire(accueil).match(/<h1>(.*?)<\/h1>/)[1] };
  const bloc = [D, '<link rel="icon" href="/img/icone.svg" type="image/svg+xml">', '<link rel="apple-touch-icon" href="/img/icone-180.png">', ...Object.entries(og).map(([k, x]) => `<meta property="og:${k}" content="${x.replace(/"/g, '&quot;')}">`), '<meta name="twitter:card" content="summary_large_image">', F].join(nl);
  if (t.split('</head>').length !== 2) throw new Error(f);
  ecrire(f, t.replace('</head>', () => bloc + nl + '</head>'));
}
const L = [['fr', "Cette page n'existe pas ou plus.", "Retour à l'accueil", '/'], ['en', 'This page does not exist.', 'Back to the home page', '/en/'], ['es', 'Esta página no existe.', 'Volver al inicio', '/es/']];
ecrire('404.html', `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Page introuvable · Shirley</title>
<link rel="icon" href="/img/icone.svg" type="image/svg+xml">
<link rel="stylesheet" href="/style.css?v=8">
<style>.perdu{min-height:100vh;min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:40px 24px;text-align:center}.perdu h1{margin:0;font-size:38px}.perdu p{margin:0;display:flex;flex-direction:column;gap:6px;align-items:center}.perdu p+p{font-size:15px;color:var(--doux)}.perdu a{color:var(--orange)}</style>
</head>
<body>
<main class="perdu">
  <img src="/img/icone.svg" alt="" width="96" height="96">
  <h1>Page introuvable</h1>
${L.map(([l, t, b, u]) => `  <p lang="${l}"><span>${t}</span><a href="${u}">${b}</a></p>`).join('\n')}
</main>
</body>
</html>
`);
console.log('icone, 3 images de partage, 9 pages, page d’erreur');
