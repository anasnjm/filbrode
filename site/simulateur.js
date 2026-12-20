/* Simulateur : dessine l'article choisi (tissu, forme) avec le prénom brodé dessus.
   Chargé seulement sur personnaliser.html, avant site.js. Réglages par produit dans l'admin (« Aperçu dans le simulateur »). */
const SIM = (() => {
  const NS = "http://www.w3.org/2000/svg";

  /* Formes d'articles : dessin (viewBox 400 × 300) + zone du prénom { x, y = centre, w = largeur max, h = hauteur max } */
  const MODELES = {
    "coussin-coeur": {
      nom: "Coussin cœur",
      corps: "M200 272C150 238 58 186 54 108C51 60 92 30 136 36C166 40 188 60 200 84C212 60 234 40 264 36C308 30 349 60 346 108C342 186 250 238 200 272Z",
      bord: "volant", zone: { x: 200, y: 140, w: 190, h: 80 }
    },
    "coussin-nuage": {
      nom: "Coussin nuage",
      corps: "M92 246C44 246 30 188 74 172C62 124 116 96 152 118C166 64 252 60 266 118C304 96 356 128 334 176C374 190 360 246 314 246Z",
      zone: { x: 204, y: 194, w: 210, h: 70 }
    },
    "cadre": {
      nom: "Cadre",
      corps: "M118 66H282V234H118Z", cadre: "M92 40H308V260H92Z",
      zone: { x: 200, y: 150, w: 140, h: 80 }
    },
    "couverture": {
      nom: "Couverture",
      corps: "M62 46H338Q346 46 346 54V262Q346 270 338 270H62Q54 270 54 262V54Q54 46 62 46Z",
      bande: "M54 54Q54 46 62 46H338Q346 46 346 54V112H54Z",
      zone: { x: 200, y: 190, w: 210, h: 80 }
    },
    "carnet": {
      nom: "Protège-carnet",
      corps: "M128 26H274Q284 26 284 36V264Q284 274 274 274H128Q118 274 118 264V36Q118 26 128 26Z",
      patte: "M262 134H308Q318 134 318 148Q318 162 308 162H262Z",
      zone: { x: 201, y: 156, w: 132, h: 90 }
    },
    "trousse": {
      nom: "Trousse",
      corps: "M66 116H326Q338 116 338 128V250Q338 262 326 262H66Q54 262 54 250V128Q54 116 66 116Z",
      dessus: "M54 128Q54 116 66 116H326Q338 116 338 128L366 92Q366 80 354 80H104Q92 80 86 88Z",
      cote: "M338 128L366 92V214Q366 222 358 230L338 250Z",
      zone: { x: 196, y: 192, w: 230, h: 90 }
    },
    "bandana": {
      nom: "Bavoir bandana",
      // d'après les photos : bandana fermé vu de face, revers visible en haut (col), pointe large en bas
      corps: "M50 90Q200 160 350 90Q356 130 338 156Q300 198 226 252Q200 270 174 252Q100 198 62 156Q44 130 50 90Z",
      col: "M50 90Q58 66 92 60Q200 46 308 60Q342 66 350 90Q200 160 50 90Z", cou: "M116 74Q200 62 284 74Q250 98 200 100Q150 98 116 74Z",
      zone: { x: 206, y: 178, w: 150, h: 56 }
    },
    "bavoir-nuage": {
      nom: "Bavoir col",
      corps: (() => { // collerette festonnée, ouverte au centre pour le cou
        const cx = 200, cy = 128, rx = 160, ry = 128, n = 11; let d = "";
        for (let i = 0; i <= n; i++) {
          const a = Math.PI * (-0.06 + 1.12 * i / n), x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
          d += i ? `A24 22 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}` : `M${x.toFixed(1)} ${y.toFixed(1)}`;
        }
        return d + "Q200 40 360 118Z M200 96m-62 0a62 50 0 1 0 124 0a62 50 0 1 0 -124 0Z";
      })(),
      evenodd: true, zone: { x: 200, y: 196, w: 180, h: 60 }
    },
    "doudou": {
      nom: "Doudou",
      corps: "M200 96Q268 150 338 176Q290 232 200 284Q110 232 62 176Q132 150 200 96Z",
      tete: true, noeuds: [[62, 176], [338, 176], [200, 284]],
      zone: { x: 200, y: 204, w: 170, h: 54 }
    }
  };

  /* Forme par défaut si l'article n'a pas de réglage dans l'admin : d'après son nom */
  const devine = p => {
    const n = slug(p.nom);
    if (/trousse/.test(n)) return "trousse";
    if (/carnet|ensemble/.test(n)) return "carnet";
    if (/coussin/.test(n)) return /nuage/.test(n) ? "coussin-nuage" : "coussin-coeur";
    if (/bavoir-col|col-nuage/.test(n)) return "bavoir-nuage";
    if (/bavoir|bandana/.test(n)) return "bandana";
    if (/doudou/.test(n)) return "doudou";
    if (/cadre/.test(n)) return "cadre";
    if (/couverture|plaid|lange/.test(n)) return "couverture";
    return "coussin-coeur";
  };
  const reglage = p => {
    const s = p.sim || {};
    return { m: MODELES[s.m] ? s.m : devine(p), t: s.t || "#F4EFE6", mo: s.mo || "uni", mc: s.mc || "#C9B9A6", rv: s.rv || "eponge", rc: s.rc || "#FFFFFF" };
  };

  /* Motifs de tissu */
  const motif = (mo, t, mc, id = "tissu") => {
    const P = (w, h, inner, extra = "") => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${extra}><rect width="${w}" height="${h}" fill="${t}"/>${inner}</pattern>`;
    switch (mo) {
      case "vichy": return P(16, 16, `<rect width="8" height="16" fill="${mc}" opacity=".45"/><rect width="16" height="8" fill="${mc}" opacity=".45"/>`);
      case "fleuri": {
        const fl = (x, y, r) => [0, 72, 144, 216, 288].map(a => `<circle cx="${x + r * Math.cos(a * Math.PI / 180)}" cy="${y + r * Math.sin(a * Math.PI / 180)}" r="${r * .75}" fill="${mc}"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${r * .55}" fill="#F3D98B"/>`;
        return P(34, 34, `<path d="M8 22q6-2 9 3M26 8q-5 1-6 6" stroke="#7C9A6E" stroke-width="1.6" fill="none"/>${fl(9, 9, 3.2)}${fl(25, 24, 3.6)}<circle cx="27" cy="5" r="1.4" fill="${mc}" opacity=".6"/><circle cx="6" cy="29" r="1.4" fill="${mc}" opacity=".6"/>`);
      }
      case "jouy": return P(90, 90, `<g fill="none" stroke="${mc}" stroke-width="1.2" stroke-linecap="round" opacity=".85">
        <path d="M10 70q12-30 34-34t30-22M30 54q-8-6-14-4M44 36q2-10 10-12M58 30q8 2 12-4M22 62q4 8 12 8"/>
        <path d="M60 84q6-10 18-8M62 78l4-8 4 6 4-8M50 88h36"/><path d="M12 20l6-8 6 8v8h-12z M16 28v-5h4v5"/>
        <path d="M70 52q4-4 9-2q-3 2-3 6q-4-1-6-4z"/></g>
        <g fill="${mc}" opacity=".5"><ellipse cx="36" cy="44" rx="4" ry="2" transform="rotate(-30 36 44)"/><ellipse cx="52" cy="26" rx="4" ry="2" transform="rotate(20 52 26)"/><ellipse cx="20" cy="60" rx="3.5" ry="1.8"/></g>`);
      case "coeurs": return P(34, 34, `<path d="M0 17L17 0L34 17L17 34Z" fill="none" stroke="#000" stroke-opacity=".06"/><path id="c1" d="M17 21c-4-3-6-5-6-7.5a3 3 0 0 1 6-1a3 3 0 0 1 6 1c0 2.5-2 4.5-6 7.5z" fill="${mc}"/><path d="M0 4c-4-3-6-5-6-7.5" fill="none"/>`);
      case "raye": return P(12, 12, `<rect width="5" height="12" fill="${mc}"/>`);
      case "eponge": return P(6, 6, `<circle cx="1.5" cy="1.5" r="1.1" fill="#000" opacity=".05"/><circle cx="4.5" cy="4.5" r="1.1" fill="#fff" opacity=".35"/>`);
      case "velours": return P(400, 300, `<rect width="400" height="300" fill="url(#lustre)"/>`);
      case "cotele": return P(10, 10, `<rect width="4" height="10" fill="#000" opacity=".05"/><rect x="5" width="3" height="10" fill="#fff" opacity=".35"/>`);
      case "lin": return P(4, 4, `<path d="M0 .5H4M.5 0V4" stroke="#000" stroke-opacity=".06"/>`);
      default: return P(10, 10, "");
    }
  };

  const assombrir = (hex, k) => {
    const n = parseInt(hex.slice(1).padEnd(6, "0"), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * k));
    return `rgb(${c.join(",")})`;
  };
  const clair = hex => { const n = parseInt(hex.slice(1).padEnd(6, "0"), 16); return ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) > 200; };

  /* Dessin complet de l'article (sans le prénom) */
  function article(p) {
    const r = reglage(p), M = MODELES[r.m], fr = M.evenodd ? ' fill-rule="evenodd"' : "";
    const trait = assombrir(r.t, .82);
    let s = `<defs>
      <linearGradient id="lustre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
      ${motif(r.mo, r.t, r.mc)}
      ${M.col ? motif(r.rv, r.rv === "vichy" || r.rv === "raye" || r.rv === "fleuri" ? "#FFFFFF" : r.rc, r.rc, "revers") : ""}
      <radialGradient id="volume" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></radialGradient>
      <filter id="ombre" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#5a4630" flood-opacity=".22"/></filter>
      <filter id="brode" x="-5%" y="-20%" width="110%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="1.4 .18" numOctaves="2" seed="4" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.6 .9" result="fils"/>
        <feComposite in="fils" in2="SourceGraphic" operator="in" result="reflets"/>
        <feMerge result="t"><feMergeNode in="SourceGraphic"/><feMergeNode in="reflets"/></feMerge>
        <feDropShadow in="t" dx=".5" dy="1.1" stdDeviation=".7" flood-color="#000" flood-opacity=".38"/>
      </filter>
    </defs>`;
    s += `<g filter="url(#ombre)">`;
    if (M.cadre) s += `<path d="${M.cadre}" fill="#1f1d1c"/><path d="M100 48H300V252H100Z" fill="none" stroke="#3a3735" stroke-width="4"/>`;
    if (M.dessus) s += `<path d="${M.dessus}" fill="url(#tissu)"/><path d="${M.dessus}" fill="#fff" opacity=".18"/><path d="${M.cote}" fill="url(#tissu)"/><path d="${M.cote}" fill="#000" opacity=".16"/>`;
    if (M.patte) s += `<path d="${M.patte}" fill="url(#tissu)" stroke="${trait}" stroke-width="1.5"/>`;
    if (M.bord === "volant") s += `<path d="${M.corps}" fill="none" stroke="#fbf8f3" stroke-width="26" stroke-linejoin="round"/><path d="${M.corps}" fill="none" stroke="#e6ded2" stroke-width="26" stroke-dasharray="2 5" stroke-linejoin="round"/>`;
    if (M.col) s += `<path d="${M.col}" fill="url(#revers)"/><path d="${M.col}" fill="#000" opacity=".12"/>`;
    s += `<path d="${M.corps}" fill="url(#tissu)"${fr}/>`;
    s += `</g><path d="${M.corps}" fill="url(#volume)"${fr}/>`;
    if (M.bande) s += `<path d="${M.bande}" fill="${r.mc}"/><path d="${M.bande}" fill="url(#lustre)"/>`;
    if (M.cadre) s += `<path d="${M.corps}" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2"/>`;
    // finitions : surpiqûre, fermeture éclair, pression, tête du doudou
    if (!M.cadre && !M.bande && !M.dessus) s += `<path d="${M.corps}" fill="none" stroke="${trait}" stroke-width="1.2" stroke-dasharray="4 3" transform="translate(200 150) scale(.955) translate(-200 -150)"${fr}/>`;
    if (M.dessus) s += `<path d="M78 98H350" stroke="#8b8b8b" stroke-width="3" stroke-dasharray="2 1.5"/><path d="M332 92l18 6-18 6z" fill="#b9b2a6"/><rect x="316" y="94" width="20" height="9" rx="2" fill="#cfc6b8"/>`;
    if (M.patte) s += `<circle cx="300" cy="148" r="6" fill="#e8e2d8" stroke="#bdb3a4"/>`;
    if (r.m === "bandana") s += `<path d="${M.corps}" fill="none" stroke="#fbf8f3" stroke-width="3" stroke-linejoin="round" opacity=".8"/><path d="${M.cou}" fill="#5a4a3a" opacity=".28"/><path d="M56 94Q200 164 344 94" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="3"/><circle cx="292" cy="70" r="5" fill="#ece6dc" stroke="#b5aa9a"/>`;
    if (M.noeuds) s += M.noeuds.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="url(#tissu)" stroke="${trait}"/><path d="M${x - 8} ${y + 8}l-8 12M${x + 8} ${y + 8}l8 12" stroke="${trait}" stroke-width="5" stroke-linecap="round"/>`).join("");
    if (M.tete) s += `<g><path d="M150 64Q150 40 166 34L172 50Q200 42 228 50L234 34Q250 40 250 64Q254 112 200 114Q146 112 150 64Z" fill="#fbf8f3" stroke="#d8cfc2" stroke-width="1.5"/>
      <path d="M176 66q10-10 20 0M204 66q10-10 20 0" stroke="#9aa7c4" stroke-width="2" fill="none"/><path d="M196 78l4 6 4-6z" fill="#e2b6a6"/></g>`;
    return { svg: s, r, M };
  }

  /* Prénom brodé, ajusté à la zone de l'article */
  function prenom(svgEl, texte, police, fil, M) {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("filter", "url(#brode)");
    const t = document.createElementNS(NS, "text");
    t.textContent = texte;
    t.setAttribute("x", M.zone.x); t.setAttribute("y", M.zone.y);
    t.setAttribute("text-anchor", "middle"); t.setAttribute("dominant-baseline", "central");
    t.style.fontFamily = police.css;
    if (police.maj) { t.style.textTransform = "uppercase"; t.style.letterSpacing = ".08em"; }
    t.setAttribute("fill", fil.c);
    t.setAttribute("stroke", clair(fil.c) ? "rgba(0,0,0,.28)" : assombrir(fil.c, .7));
    t.setAttribute("stroke-width", ".6"); t.setAttribute("paint-order", "stroke");
    let fs = 80; t.setAttribute("font-size", fs);
    g.appendChild(t); svgEl.appendChild(g);
    const b = t.getBBox();
    if (b.width && b.height) fs = Math.min(fs * M.zone.w / b.width, fs * M.zone.h / b.height, 64);
    t.setAttribute("font-size", fs.toFixed(1));
  }

  function dessiner(svgEl, p, texte, police, fil) {
    const a = article(p);
    svgEl.innerHTML = a.svg;
    prenom(svgEl, texte, police, fil, a.M);
  }
  return { dessiner, MODELES, reglage };
})();
