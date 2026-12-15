// Pré-rendu SEO : exécute data.js + site.js sur chaque page et écrit le HTML final (contenu visible sans JavaScript).
// Usage : node prerender.mjs <dossier-du-site> [index,naissance,...]
import { JSDOM } from "jsdom";
import fs from "fs"; import path from "path";
const dir = process.argv[2];
const code = fs.readFileSync(path.join(dir, "data.js"), "utf8") + "\n" + fs.readFileSync(path.join(dir, "site.js"), "utf8") +
  "\n;window.__D = { PRODUITS, CATEGORIES, UNIVERS, INFOS };";
const pages = process.argv[3] ? process.argv[3].split(",") : ["index", "naissance", "doudous", "chambre", "trousses", "cadeaux", "pour-elle", "pour-lui"];
const SITE = "https://filbrode.eu/";
for (const p of pages) {
  const f = path.join(dir, p + ".html");
  let html = fs.readFileSync(f, "utf8").replace(/<script type="application\/ld\+json" id="ld-produits">[\s\S]*?<\/script>\n?/, "");
  const dom = new JSDOM(html, { runScripts: "outside-only", url: SITE + p + ".html" });
  const w = dom.window;
  w.HTMLDialogElement.prototype.showModal ||= function () {};
  w.eval(code);
  const { PRODUITS, CATEGORIES, UNIVERS } = w.__D;
  const doc = w.document;
  const page = doc.body.dataset.page;
  const cat = CATEGORIES.find(c => c.id === page), uni = UNIVERS.find(u => u.page === page);
  if (cat || uni) {
    const liste = PRODUITS.filter(x => cat ? x.cat === cat.id : x.univers === uni.id);
    const ld = { "@context": "https://schema.org", "@type": "ItemList", name: (cat || uni).nom,
      itemListElement: liste.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: {
        "@type": "Product", name: x.nom, description: x.detail || `${x.nom}, brodé et personnalisable au prénom, fait main en France.`,
        image: x.photos.map(ph => `${SITE}img/${ph}.jpg`), brand: { "@type": "Brand", name: "Filbrodé" },
        offers: { "@type": "Offer", price: String(x.prix), priceCurrency: "EUR", availability: "https://schema.org/InStock", url: SITE + p + ".html" } } })) };
    const s = doc.createElement("script"); s.type = "application/ld+json"; s.id = "ld-produits";
    s.textContent = "\n" + JSON.stringify(ld, null, 1) + "\n";
    doc.head.appendChild(s);
  }
  // le titre écrit par site.js
  const out = "<!doctype html>\n" + doc.documentElement.outerHTML + "\n";
  fs.writeFileSync(f, out);
  console.log(p, out.length);
}
