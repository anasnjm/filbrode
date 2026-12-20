// Construit le site final dans _site/ à partir de site/ (pages, styles, photos) et contenu/ (produits, réglages modifiés dans l'admin).
// Usage : node outils/build.mjs        (puis ouvrir _site/index.html, ou le servir avec un petit serveur)
import fs from "fs"; import path from "path"; import { execFileSync } from "child_process";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SRC = path.join(ROOT, "site"), OUT = path.join(ROOT, "_site"), C = path.join(ROOT, "contenu");
const SITE = "https://filbrode.eu/";
const lire = f => JSON.parse(fs.readFileSync(path.join(C, f), "utf8"));
const slug = s => String(s || "").replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFD").replace(/[̀-ͯ]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const attr = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const erreurs = [];

// 1. Copie du site
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(SRC, OUT, { recursive: true });
const IMG = path.join(OUT, "img");

// 2. Photos : l'admin enregistre "img/nom.jpg" ; le site veut "nom" (+ nom.webp et nom.jpg dans img/)
const photosAPreparer = new Set();
const photo = v => {
  if (!v) return "";
  const fichier = path.basename(String(v));
  const base = fichier.replace(/\.[^.]+$/, "");
  photosAPreparer.add(fichier);
  return base;
};

// 3. Contenu
const infos = lire("reglages/infos.json");
const noel = lire("reglages/noel.json");
const simu = lire("reglages/simulateur.json");
const cats = lire("reglages/categories.json");

const CATEGORIES = (cats.categories || []).map(c => ({ id: slug(c.id || c.nom), nom: c.nom, photo: photo(c.photo), banniere: photo(c.banniere || c.photo),
  texte: c.texte || "", description: c.description || c.texte || "" }));
const UNIVERS = (cats.univers || []).map(u => ({ id: slug(u.id), page: slug(u.page || u.nom), nom: u.nom, banniere: photo(u.banniere),
  texte: u.texte || "", description: u.description || u.texte || "" }));
const idsCat = new Set(CATEGORIES.map(c => c.id));

const dossierProduits = path.join(C, "produits");
const PRODUITS = fs.readdirSync(dossierProduits).filter(f => f.endsWith(".json")).map(f => ({ f, ...JSON.parse(fs.readFileSync(path.join(dossierProduits, f), "utf8")) }))
  .filter(p => p.visible !== false)
  .sort((a, b) => (a.ordre ?? 9999) - (b.ordre ?? 9999) || a.nom.localeCompare(b.nom, "fr"))
  .map(p => {
    const cat = slug(p.categorie);
    if (!idsCat.has(cat)) erreurs.push(`Produit « ${p.nom} » : la catégorie « ${p.categorie} » n'existe pas.`);
    const photos = (p.photos || []).map(x => typeof x === "string" ? x : x?.photo).filter(Boolean).map(photo);
    if (!photos.length) erreurs.push(`Produit « ${p.nom} » : il faut au moins une photo.`);
    const o = { cat, nom: p.nom };
    if (p.univers) o.univers = slug(p.univers);
    if (p.top) o.top = true;
    if (p.detail) o.detail = p.detail;
    o.prix = Number(p.prix);
    if (p.avant && Number(p.avant) > o.prix) o.avant = Number(p.avant);
    if (p.des) o.des = true;
    if (p.perso) o.perso = true;
    const sim = p.simulation || {};
    if (p.perso && (sim.modele || sim.tissu || sim.motif)) o.sim = Object.fromEntries(Object.entries({ m: sim.modele, t: sim.tissu, mo: sim.motif, mc: sim.motif_couleur, rv: sim.revers, rc: sim.revers_couleur }).filter(([, v]) => v));
    o.photos = photos; o.lien = p.lien || "";
    return o;
  });

const BUDGETS = (noel.budgets || []).map(b => ({ t: b.titre, photo: photo(b.photo), items: (b.lignes || []).map(l => [l.nom, l.prix]) }));
const POLICES = (simu.polices || []).map(p => ({ nom: p.nom, css: p.css, ...(p.majuscules ? { maj: true } : {}) }));
const FILS = (simu.fils || []).map(f => ({ nom: f.nom, c: f.couleur }));
const INFOS = { ...infos, whatsapp: String(infos.whatsapp || "").replace(/\D/g, "") };

if (erreurs.length) { console.error("Erreurs dans le contenu :\n- " + erreurs.join("\n- ")); process.exit(1); }

const J = o => JSON.stringify(o, null, 1);
fs.writeFileSync(path.join(OUT, "data.js"), `/* Fichier généré automatiquement depuis contenu/ : ne pas modifier ici, utiliser l'admin (/admin/). */
const INFOS = ${J(INFOS)};
const NOEL = ${noel.actif ? "true" : "false"};
const BUDGETS = ${J(BUDGETS)};
const POLICES = ${J(POLICES)};
const FILS = ${J(FILS)};
const CATEGORIES = ${J(CATEGORIES.map(({ description, ...c }) => c))};
const UNIVERS = ${J(UNIVERS.map(({ description, ...u }) => u))};
const PRODUITS = ${J(PRODUITS)};
`);

// 4. Photos : crée les versions .webp (affichage) et .jpg (Google, partage) qui manquent, en redressant et réduisant les photos de téléphone
for (const fichier of photosAPreparer) {
  const base = fichier.replace(/\.[^.]+$/, "");
  const src = path.join(IMG, fichier);
  const webp = path.join(IMG, base + ".webp"), jpg = path.join(IMG, base + ".jpg");
  if (!fs.existsSync(src)) { console.error(`Photo introuvable : img/${fichier}`); process.exit(1); }
  if (!fs.existsSync(webp)) await sharp(src).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toFile(webp);
  if (!fs.existsSync(jpg)) await sharp(src).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).flatten({ background: "#ffffff" }).jpeg({ quality: 82, mozjpeg: true }).toFile(jpg);
  else if (src === jpg && fs.statSync(jpg).size > 900_000) { // grosse photo envoyée telle quelle : on l'allège
    const buf = await sharp(jpg).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
    fs.writeFileSync(jpg, buf);
  }
}

// 5. Pages des catégories et collections (créées depuis un modèle, supprimées si la catégorie n'existe plus)
const modele = fs.readFileSync(path.join(SRC, "naissance.html"), "utf8");
const pagesListe = [...CATEGORIES.map(c => ({ page: c.id, ...c })), ...UNIVERS];
const pagesListeIds = new Set(pagesListe.map(p => p.page));
for (const f of fs.readdirSync(OUT).filter(f => f.endsWith(".html"))) {
  const m = fs.readFileSync(path.join(OUT, f), "utf8").match(/<body data-page="([^"]+)"/);
  const id = m && m[1];
  const estListe = id && !["accueil", "personnaliser"].includes(id) && f === id + ".html";
  if (estListe && !pagesListeIds.has(id)) fs.rmSync(path.join(OUT, f));
}
for (const p of pagesListe) {
  const f = path.join(OUT, p.page + ".html");
  const titre = attr(`${p.nom} · Filbrodé`), d = attr(p.description), url = SITE + p.page + ".html";
  let html = fs.existsSync(f) ? fs.readFileSync(f, "utf8") : modele;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${titre}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${d}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`)
    .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${titre}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${d}">`)
    .replace(/<body data-page="[^"]*"/, `<body data-page="${p.page}"`);
  fs.writeFileSync(f, html);
}

// 6. Anti-cache : nouvelle version de data.js / site.js / site.css à chaque publication
const version = Date.now().toString(36);
for (const f of fs.readdirSync(OUT).filter(f => f.endsWith(".html"))) {
  const p = path.join(OUT, f);
  fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace(/(data\.js|site\.js|simulateur\.js|site\.css)\?v=[\w.-]+/g, `$1?v=${version}`));
}

// 7. Pré-rendu (contenu visible par Google sans JavaScript)
execFileSync(process.execPath, [path.join(ROOT, "outils", "prerender.mjs"), OUT, ["index", ...pagesListe.map(p => p.page)].join(",")], { stdio: "inherit" });

// 8. Plan du site
const jour = new Date().toISOString().slice(0, 10);
const urls = ["", ...pagesListe.map(p => p.page + ".html"), "personnaliser.html", "cgv.html"];
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${jour}</lastmod></url>`).join("\n")}
</urlset>
`);

console.log(`Site construit dans _site/ : ${PRODUITS.length} produits, ${CATEGORIES.length} catégories.`);
