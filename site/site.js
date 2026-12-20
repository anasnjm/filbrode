/* Script commun à toutes les pages du site Filbrodé (le contenu est dans data.js) */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const svg = (d, s = 24, w = 1.6) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  heart: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.5h2c.7-1.3 2.2-2.5 4.3-2.5 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>`,
  needle: svg(`<path d="M20 4L6 18"/><ellipse cx="18.5" cy="5.5" rx="1" ry="2.2" transform="rotate(45 18.5 5.5)"/><path d="M6 18c-2 1-3 3-1 4s4-2 2-4c-1.5-1.5-4 0-4 2"/>`, 32),
  name: svg(`<path d="M4 19c2-6 4-11 6-11s-1 8 1 8 3-6 5-6-1 6 1 6 2-2 3-3"/>`, 32),
  clock: svg(`<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`, 32),
  gift: svg(`<rect x="3" y="8" width="18" height="13" rx="1.5"/><path d="M3 12h18M12 8v13M12 8c-1.5-3-5-4-5.5-2S9 8 12 8zm0 0c1.5-3 5-4 5.5-2S15 8 12 8z"/>`, 32),
  insta: svg(`<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/>`, 23),
  tiktok: svg(`<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.5 2.5 4.5 5 4.5"/>`, 23),
  phone: svg(`<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>`, 23),
  sms: svg(`<path d="M4 5h16v11H9l-5 4z"/>`, 23),
  mail: svg(`<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>`, 23),
  wa: svg(`<path d="M3.5 20.5l1.4-4.2A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 8.5c0 3 2.5 6 6 6.5l1.2-1.3-1.8-1-1 .8c-1-.5-2-1.5-2.4-2.4l.8-1-1-1.8z" stroke-width="1.2"/>`, 23),
  burger: svg(`<path d="M4 7h16M4 12h16M4 17h16"/>`, 26)
};
const tel = INFOS.telephone.replace(/\s/g, "");
const wa = INFOS.whatsapp ? `https://wa.me/${INFOS.whatsapp}` : "";
const igDM = INFOS.instagramUrl || `https://www.instagram.com/${INFOS.instagram}/`;
const ext = h => h.startsWith("http") ? ' target="_blank" rel="noopener"' : "";
const PAGE = document.body.dataset.page || "accueil";
const pageOf = id => `${id}.html`;
const slug = s => s.replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* ---------- Bandeau, en-tête, pied de page, fenêtres (toutes les pages) ---------- */
$("#top").innerHTML = `
<div class="announce">${NOEL
  ? `★ <a href="index.html#noel">Idées cadeaux de Noël</a> · Brodé à son prénom · Réalisation en 48 h ★`
  : `Fait main en France · Brodé à son prénom · Réalisation en 48 h`}</div>
<header>
  <div class="wrap hd">
    <div class="left">
      <button class="icon-btn burger" id="burger" aria-label="Menu">${I.burger}</button>
      <a class="icon-btn insta" href="${igDM}" target="_blank" rel="noopener" aria-label="Instagram">${I.insta}</a>
    </div>
    <a class="brand" href="index.html"><img src="img/logo.webp" width="52" height="52" alt=""><span>Filbrodé</span></a>
    <div class="right">
      <button class="btn cta" data-order-any>Commander</button>
      <button class="icon-btn" data-order-any aria-label="Commander / contact">${I.phone}</button>
    </div>
  </div>
  <nav class="menu" id="menu"><ul>
    ${CATEGORIES.map(c => `<li><a href="${pageOf(c.id)}"${PAGE === c.id ? ' class="on"' : ""}>${esc(c.nom)}</a></li>`).join("")}
    <li><a href="personnaliser.html"${PAGE === "personnaliser" ? ' class="on"' : ""}>Personnaliser</a></li>
    ${NOEL ? `<li><a href="index.html#noel" class="noel">Noël</a></li>` : ""}
  </ul></nav>
</header>
<div class="drawer-bg" id="drawerBg"></div>
<aside class="drawer" id="drawer" aria-label="Menu">
  <div class="dr-head"><span class="brandf">Filbrodé</span><button class="icon-btn" id="drawerX" aria-label="Fermer le menu">✕</button></div>
  <nav><ul>
    <li><a href="index.html"${PAGE === "accueil" ? ' class="on"' : ""}>Accueil <i>›</i></a></li>
    ${CATEGORIES.map(c => `<li><a href="${pageOf(c.id)}"${PAGE === c.id ? ' class="on"' : ""}><img src="img/${c.photo}.webp" alt="" loading="lazy">${esc(c.nom)} <i>›</i></a></li>`).join("")}
    ${UNIVERS.map(u => `<li><a href="${pageOf(u.page)}"${PAGE === u.page ? ' class="on"' : ""}><img src="img/${u.banniere}.webp" alt="" loading="lazy">${esc(u.nom)} <i>›</i></a></li>`).join("")}
    <li><a href="personnaliser.html"${PAGE === "personnaliser" ? ' class="on"' : ""}>✎ Essayer un prénom <i>›</i></a></li>
    ${NOEL ? `<li><a href="index.html#noel" class="noel">★ Idées cadeaux de Noël <i>›</i></a></li>` : ""}
    <li><a href="#contact" data-order-any>Commander · Contact <i>›</i></a></li>
  </ul></nav>
  <div class="dr-foot"><a href="${igDM}" target="_blank" rel="noopener" aria-label="Instagram">${I.insta}</a>${wa ? `<a href="${wa}" target="_blank" rel="noopener" aria-label="WhatsApp">${I.wa}</a>` : ""}<a href="https://www.tiktok.com/@${INFOS.tiktok}" target="_blank" rel="noopener" aria-label="TikTok">${I.tiktok}</a><a href="tel:${tel}" aria-label="Appeler">${I.phone}</a><a href="mailto:${INFOS.email}" aria-label="E-mail">${I.mail}</a></div>
</aside>`;
const openDrawer = on => { document.body.classList.toggle("dr-open", on); };
$("#burger").onclick = () => openDrawer(true);
$("#drawerX").onclick = () => openDrawer(false);
$("#drawerBg").onclick = () => openDrawer(false);
document.addEventListener("keydown", e => { if (e.key === "Escape") openDrawer(false); });

$("#bottom").innerHTML = `
<section class="social" id="contact">
  <div class="wrap">
    <div class="title"><div class="eyebrow">Commander · Contact</div><h2>Une question, une commande ?</h2><p>Écrivez-moi avec le modèle et le prénom souhaités, je vous réponds rapidement.</p></div>
    <div class="channels">${[
      [igDM, I.insta, "Instagram", "@" + INFOS.instagram],
      ...(wa ? [[wa, I.wa, "WhatsApp", INFOS.telephone]] : []),
      [`https://www.tiktok.com/@${INFOS.tiktok}`, I.tiktok, "TikTok", "@" + INFOS.tiktok],
      [`tel:${tel}`, I.phone, "Téléphone", INFOS.telephone],
      [`mailto:${INFOS.email}`, I.mail, "E-mail", INFOS.email]
    ].map(([h, i, b, s]) => `<a class="channel" href="${h}"${ext(h)}>${i}<b>${b}</b><span>${esc(s)}</span></a>`).join("")}</div>
  </div>
</section>
<footer>
  <div class="wrap">
    <div class="ft">
      <div><div class="brandf">Filbrodé</div><p>Créations brodées & personnalisées, faites main en France.</p></div>
      <div><h4>Boutique</h4><ul>${CATEGORIES.map(c => `<li><a href="${pageOf(c.id)}">${esc(c.nom)}</a></li>`).join("")}
        ${UNIVERS.map(u => `<li><a href="${pageOf(u.page)}">${esc(u.nom)}</a></li>`).join("")}</ul></div>
      <div><h4>Infos</h4><ul><li><a href="#contact">Commander</a></li><li><a href="personnaliser.html">Essayer un prénom</a></li><li><a href="cgv.html">Conditions de vente</a></li><li><a href="mentions-legales.html">Mentions légales</a></li></ul></div>
      <div><h4>Suivez-nous</h4><ul><li><a href="${igDM}" target="_blank" rel="noopener">Instagram</a></li>${wa ? `<li><a href="${wa}" target="_blank" rel="noopener">WhatsApp</a></li>` : ""}<li><a href="https://www.tiktok.com/@${INFOS.tiktok}" target="_blank" rel="noopener">TikTok</a></li><li><a href="tel:${tel}">${esc(INFOS.telephone)}</a></li><li><a href="mailto:${INFOS.email}">${esc(INFOS.email)}</a></li></ul></div>
    </div>
    <div class="legal"><span>© Filbrodé</span><span>Fait main en France</span></div>
  </div>
</footer>
${wa ? `<a class="wa-float" href="${wa}" target="_blank" rel="noopener" aria-label="Écrire sur WhatsApp">${I.wa}</a>` : ""}
<dialog class="lb" id="lb">
  <button class="x" aria-label="Fermer" data-close>×</button>
  <div class="stage"><img id="lbImg" alt=""><button class="nav prev" aria-label="Photo précédente">‹</button><button class="nav next" aria-label="Photo suivante">›</button></div>
  <div class="cap" id="lbCap"></div>
</dialog>
<dialog class="order" id="order">
  <button class="x" aria-label="Fermer" data-close>×</button>
  <h3 id="orderTitle"></h3>
  <div class="pp" id="orderPrice"></div>
  <p class="h">Pour commander, contactez-moi : indiquez le modèle et le prénom à broder.</p>
  <div class="opts" id="orderOpts"></div>
  <p class="copied" id="copied" hidden>Message copié : collez-le dans la conversation Instagram.</p>
</dialog>`;

/* ---------- Bandeau de réassurance ---------- */
const reassure = $("#reassure");
if (reassure) reassure.innerHTML = [
  [I.needle, "Fait main en France", "Cousu et brodé avec soin, en petite série"],
  [I.name, "Brodé à son prénom", `Prénom, initiales ou date · ${INFOS.prixPrenom}`],
  [I.clock, "Réalisé en 48 h", "Envoi possible partout en France"],
  [I.gift, "Prêt à offrir", "Naissance, maîtresse, mariage, Noël…"]
].map(([i, b, s]) => `<div class="rs">${i}<b>${b}</b><span>${esc(s)}</span></div>`).join("");

/* ---------- Carte produit ---------- */
const priceTxt = p => `${p.des ? "dès " : ""}${p.prix} €`;
const card = (p, i) => `<article class="card">
  <div class="ph"><button class="ph-btn" data-p="${i}" aria-label="Voir les photos : ${esc(p.nom)}">${p.photos.slice(0, 2).map(f => `<img src="img/${f}.webp" alt="${esc(p.nom)}" loading="lazy">`).join("")}</button>
    ${p.avant ? `<span class="tag">− ${p.avant - p.prix} €</span>` : ""}${p.perso ? `<span class="tag p" title="Personnalisable avec un prénom">${I.heart}</span>` : ""}</div>
  <div class="nm">${esc(p.nom)}</div>
  ${p.detail ? `<div class="dt">${esc(p.detail)}</div>` : ""}
  <div class="price${p.avant ? " promo" : ""}">${p.avant ? `<b>${priceTxt(p)}</b><s>${p.avant} €</s>` : priceTxt(p)}</div>
  <div class="act">${p.lien ? `<a class="btn" href="${esc(p.lien)}" target="_blank" rel="noopener">Acheter</a>` : `<button class="btn" data-o="${i}">Commander</button>`}</div>
  ${p.perso ? `<a class="perso-link" href="personnaliser.html#${slug(p.nom)}">✎ Essayer un prénom</a>` : ""}
</article>`;
const cardsWhere = f => PRODUITS.map((p, i) => f(p) ? card(p, i) : "").join("");
const catCircle = (href, nom, ph) => `<a class="cat" href="${href}"><div class="ph"><img src="img/${ph}.webp" alt="" loading="lazy"></div><span>${esc(nom)}</span></a>`;

/* ---------- Page d'accueil ---------- */
if (PAGE === "accueil") {
  $("#cats").innerHTML = CATEGORIES.map(c => catCircle(pageOf(c.id), c.nom, c.photo)).join("");
  $("#rail").innerHTML = cardsWhere(p => p.top);
  document.querySelectorAll("[data-rail]").forEach(b => b.onclick = () => { const r = $("#rail"); r.scrollBy({ left: b.dataset.rail * r.clientWidth * .75, behavior: "smooth" }); });
  if (NOEL) $("#budgets").innerHTML = BUDGETS.map(b => `<div class="bd"><div class="ph"><img src="img/${b.photo}.webp" alt="" loading="lazy"></div><div class="in"><h3>★ ${esc(b.t)}</h3><ul>${b.items.map(([n, p]) => `<li><span>${esc(n)}</span><b>${p} €</b></li>`).join("")}</ul></div></div>`).join("");
  else $("#noel").remove();
}

/* ---------- Pages catégorie / collection ---------- */
const CAT = CATEGORIES.find(c => c.id === PAGE);
const UNI = UNIVERS.find(u => u.page === PAGE);
if (CAT || UNI) {
  const info = CAT || UNI;
  const liste = PRODUITS.filter(p => CAT ? p.cat === CAT.id : p.univers === UNI.id);
  document.title = `${info.nom} · Filbrodé`;
  $("#catHero").innerHTML = `<img src="img/${info.banniere}.webp" alt="" fetchpriority="high">
    <div class="in wrap"><nav class="crumb"><a href="index.html">Accueil</a> › <span>${esc(info.nom)}</span></nav>
    <h1>${esc(info.nom)}</h1><p>${esc(info.texte)}</p></div>`;
  $("#count").textContent = `${liste.length} création${liste.length > 1 ? "s" : ""}`;
  $("#catGrid").innerHTML = cardsWhere(p => liste.includes(p));
  $("#others").innerHTML = [...CATEGORIES.filter(c => c.id !== PAGE).map(c => catCircle(pageOf(c.id), c.nom, c.photo)),
    ...UNIVERS.filter(u => u.page !== PAGE).map(u => catCircle(pageOf(u.page), u.nom, u.banniere))].join("");
}

/* ---------- Visionneuse photos ---------- */
const GALS = { ensemble: { nom: "L’ensemble assorti", photos: ["ensemble-bleu-doudou", "ensemble-rose-doudou", "bleu-ensemble-pochettes"] },
               mesure: { nom: "Brodé à son prénom", photos: ["coussin-coeur-mila", "trousse-adrian"] } };
const lb = $("#lb"); let G, gi = 0;
const show = () => { $("#lbImg").src = `img/${G.photos[gi]}.webp`; $("#lbImg").alt = G.nom;
  $("#lbCap").textContent = G.nom + (G.photos.length > 1 ? ` · ${gi + 1}/${G.photos.length}` : "");
  lb.querySelectorAll(".nav").forEach(n => n.hidden = G.photos.length < 2); };
lb.querySelector(".prev").onclick = () => { gi = (gi - 1 + G.photos.length) % G.photos.length; show(); };
lb.querySelector(".next").onclick = () => { gi = (gi + 1) % G.photos.length; show(); };

/* ---------- Commander ---------- */
const od = $("#order");
function openOrder(nom, prix, perso, custom){
  const msg = custom ? custom : nom
    ? `Bonjour, je souhaite commander : ${nom}${prix ? ` (${prix})` : ""}.` + (perso ? " Prénom à broder : " : "")
    : "Bonjour, je souhaite passer une commande : ";
  $("#orderTitle").textContent = nom || "Commander";
  $("#orderPrice").textContent = prix || "";
  $("#copied").hidden = true;
  $("#orderOpts").innerHTML = `
    ${wa ? `<a class="wa-main" href="${wa}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${I.wa}<div><b>WhatsApp</b><span>${esc(INFOS.telephone)} · message prérempli</span></div></a>` : ""}
    <a href="${igDM}" target="_blank" rel="noopener" data-copy>${I.insta}<div><b>Instagram</b><span>@${esc(INFOS.instagram)} · m’écrire en message privé</span></div></a>
    <div class="row">${I.phone}<div><b>Téléphone</b><span>${esc(INFOS.telephone)}</span></div>
      <span class="mini"><a href="tel:${tel}">Appeler</a><a href="sms:${tel}?&body=${encodeURIComponent(msg)}">SMS</a></span></div>
    <a href="mailto:${INFOS.email}?subject=${encodeURIComponent(nom ? "Commande : " + nom : "Commande Filbrodé")}&body=${encodeURIComponent(msg)}">${I.mail}<div><b>E-mail</b><span>${esc(INFOS.email)}</span></div></a>`;
  $("#orderOpts").dataset.msg = msg;
  od.showModal();
}
$("#order").addEventListener("click", e => {
  if (e.target.closest("[data-copy]") && navigator.clipboard) navigator.clipboard.writeText($("#orderOpts").dataset.msg).then(() => $("#copied").hidden = false).catch(() => {});
});

document.addEventListener("click", e => {
  const ph = e.target.closest("[data-p]"), o = e.target.closest("[data-o]"), g = e.target.closest("[data-gal]"), on = e.target.closest("[data-order-name]");
  if (ph) { const p = PRODUITS[ph.dataset.p]; G = { nom: p.nom, photos: p.photos }; gi = 0; show(); lb.showModal(); }
  else if (g) { G = GALS[g.dataset.gal]; gi = +(g.dataset.i || 0); show(); lb.showModal(); }
  else if (o) { const p = PRODUITS[o.dataset.o]; openOrder(p.nom, priceTxt(p), p.perso); }
  else if (on) openOrder(on.dataset.orderName, "55 €", true);
  else if (e.target.closest("[data-order-any]")) { e.preventDefault(); openDrawer(false); openOrder(); }
  if (e.target.closest("#drawer nav a")) openDrawer(false);
});
/* Instagram : ouvrir l'application sur téléphone (sinon le site) */
const isPhone = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="https://www.instagram.com/"]');
  if (!a || !isPhone) return;
  e.preventDefault();
  if (a.matches("[data-copy]") && navigator.clipboard) navigator.clipboard.writeText($("#orderOpts").dataset.msg).catch(() => {});
  const web = a.href, t0 = Date.now();
  const fallback = setTimeout(() => { if (!document.hidden && Date.now() - t0 < 2500) location.href = web; }, 1500);
  document.addEventListener("visibilitychange", () => { if (document.hidden) clearTimeout(fallback); }, { once: true });
  location.href = `instagram://user?username=${INFOS.instagram}`;
}, true);

document.querySelectorAll("dialog").forEach(d => d.addEventListener("click", e => {
  if (e.target === d || e.target.closest("[data-close]")) d.close(); }));
document.addEventListener("keydown", e => { if (!lb.open) return;
  if (e.key === "ArrowRight") lb.querySelector(".next").click();
  if (e.key === "ArrowLeft") lb.querySelector(".prev").click(); });

/* ---------- Simulateur de prénom (personnaliser.html) : l'article d'abord, puis le prénom dessiné dessus ---------- */
if (PAGE === "personnaliser") {
  const persos = PRODUITS.map((p, i) => ({ p, i })).filter(x => x.p.perso);
  const st = { art: -1, txt: "", pol: 0, fil: 3 };
  const want = slug(decodeURIComponent(location.hash.slice(1)));
  st.art = persos.findIndex(x => slug(x.p.nom) === want);
  const inp = $("#simTxt"), arts = $("#simArts"), choisi = $("#simChoisi"), suite = $("#simSuite");
  arts.innerHTML = CATEGORIES.map(c => {
    const cartes = persos.map((x, k) => x.p.cat === c.id ? `<button type="button" class="sim-art" role="listitem" data-k="${k}">
      <img src="img/${x.p.photos[0]}.webp" alt="" loading="lazy" width="120" height="120"><b>${esc(x.p.nom)}</b><span>${priceTxt(x.p)}</span></button>` : "").join("");
    return cartes ? `<div class="sim-cat">${esc(c.nom)}</div>${cartes}` : "";
  }).join("");
  $("#simPol").innerHTML = POLICES.map((f, k) => `<button type="button" class="pol" data-k="${k}" style="font-family:${f.css}${f.maj ? ";text-transform:uppercase;letter-spacing:.08em" : ""}" aria-label="Police ${esc(f.nom)}"><span class="pv">Prénom</span><small>${esc(f.nom)}</small></button>`).join("");
  $("#simFil").innerHTML = FILS.map((f, k) => `<button type="button" class="fil" data-k="${k}" style="--c:${f.c}" aria-label="Fil ${esc(f.nom)}" title="${esc(f.nom)}"></button>`).join("");
  const render = () => {
    const x = persos[st.art], f = POLICES[st.pol], fil = FILS[st.fil];
    const name = st.txt.trim() || "Prénom";
    const ok = !!x;
    arts.hidden = ok; choisi.hidden = !ok; suite.disabled = !ok;
    $("#simVide").hidden = ok; $("#simThumb").hidden = !ok;
    $("#sim").classList.toggle("attente", !ok);
    document.querySelectorAll(".pol").forEach(b => { b.setAttribute("aria-pressed", +b.dataset.k === st.pol); b.querySelector(".pv").textContent = name; });
    document.querySelectorAll(".fil").forEach(b => b.setAttribute("aria-pressed", +b.dataset.k === st.fil));
    if (!ok) { $("#simSvg").innerHTML = ""; return; }
    choisi.innerHTML = `<img src="img/${x.p.photos[0]}.webp" alt="" width="56" height="56"><div><b>${esc(x.p.nom)}</b><span>${priceTxt(x.p)}</span></div><button type="button" class="btn line" id="simChanger">Changer</button>`;
    $("#simPhoto").src = `img/${x.p.photos[0]}.webp`; $("#simPhoto").alt = x.p.nom;
    SIM.dessiner($("#simSvg"), x.p, name, f, fil);
    $("#simRecap").innerHTML = `<b>${esc(x.p.nom)}</b> · ${priceTxt(x.p)} <span>+ broderie du prénom ${esc(INFOS.prixPrenom.replace(/^\+\s*/, ""))}</span><br>
      Police « ${esc(f.nom)} » · fil ${esc(fil.nom.toLowerCase())}`;
    st.msg = `Bonjour, je souhaite commander : ${x.p.nom} (${priceTxt(x.p)}). Prénom à broder : ${st.txt.trim() || "…"}. Police : ${f.nom}. Couleur du fil : ${fil.nom}.`;
    $("#simWa").hidden = !wa;
    if (wa) $("#simWa").href = `${wa}?text=${encodeURIComponent(st.msg)}`;
  };
  arts.onclick = e => { const b = e.target.closest(".sim-art"); if (!b) return;
    st.art = +b.dataset.k; history.replaceState(null, "", "#" + slug(persos[st.art].p.nom)); render();
    if (innerWidth <= 860) $("#sim").scrollIntoView({ behavior: "smooth" }); else inp.focus(); };
  choisi.onclick = e => { if (!e.target.closest("#simChanger")) return;
    arts.hidden = false; choisi.hidden = true; arts.scrollIntoView({ behavior: "smooth", block: "nearest" }); };
  const voirPhotos = e => { e.preventDefault(); const p = persos[st.art].p; G = { nom: p.nom, photos: p.photos }; gi = 0; show(); lb.showModal(); };
  $("#simPhotoBtn").onclick = voirPhotos; $("#simPhotoLien").onclick = voirPhotos;
  inp.oninput = () => { st.txt = inp.value; render(); };
  $("#simPol").onclick = e => { const b = e.target.closest(".pol"); if (b) { st.pol = +b.dataset.k; render(); } };
  $("#simFil").onclick = e => { const b = e.target.closest(".fil"); if (b) { st.fil = +b.dataset.k; render(); } };
  $("#simOther").onclick = () => { const x = persos[st.art]; openOrder(x.p.nom, priceTxt(x.p), true, st.msg); };
  addEventListener("hashchange", () => { const k = persos.findIndex(x => slug(x.p.nom) === slug(decodeURIComponent(location.hash.slice(1)))); if (k >= 0) { st.art = k; render(); } });
  render();
  // la taille du prénom se calcule avec la vraie police : on redessine quand les polices sont chargées
  if (document.fonts) { POLICES.forEach(f => document.fonts.load(`40px ${f.css}`, "Prénom")); document.fonts.ready.then(render); }
}
