/* Navigation, exercices, cartes, atelier essai. */
{
const vue = $('#vue');
document.getElementById('polices').media = 'all';
/* Espaces insécables : « : », « ? », guillemets et milliers ne passent jamais seuls à la ligne. */
const colle = v => typeof v === 'string' ? v.replace(/ ([:;?!»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0') : v;
const colleTout = o => { for (const k in o) if (typeof o[k] === 'object' && o[k]) colleTout(o[k]); else if (typeof o[k] === 'string') o[k] = colle(o[k]); };
[LECONS, AUTEURS, DATES, ARGUMENTS, SUJETS, BOITE, SCENES].forEach(colleTout);

/* ---------- Mémoire de la page ---------- */
let etat = { notes: {}, boites: {}, niveau: 1, brouillons: {}, sujet: 'reseaux', args: {}, objectif: 250, lent: false, anim: true };
try { etat = { ...etat, ...JSON.parse(localStorage.getItem('cours-communication') || '{}') } } catch {}
const garde = () => { try { localStorage.setItem('cours-communication', JSON.stringify(etat)) } catch {} };
const melange = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const AR = (t, balise = 'p', c = '') => `<${balise} lang="ar" dir="rtl"${c ? ` class="${c}"` : ''}>${t}</${balise}>`;

/* ---------- Voix ---------- */
let voix = [];
const lisVoix = () => { voix = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)); };
if ('speechSynthesis' in window) { lisVoix(); speechSynthesis.addEventListener?.('voiceschanged', lisVoix); }
const HP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9Z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const son = t => `<button class="son" data-dire="${echap(t)}" aria-label="Écouter la phrase">${HP}</button>`;
const SIECLES = { IVe: 'quatrième', XIIe: 'douzième', XIIIe: 'treizième', XIXe: 'dix-neuvième', XVe: 'quinzième', XVIe: 'seizième', XXe: 'vingtième' };
const pourVoix = t => t.replace(/av\. J\.-C\./g, 'avant Jésus-Christ').replace(/VIIIe-IXe/g, 'huitième et neuvième').replace(/\b[XVI]+e\b/g, m => SIECLES[m] || m).replace(/−/g, 'moins ').replace(/…/g, '');
function dire(t, el) {
  if (!('speechSynthesis' in window)) return info(el, 'Ce navigateur ne sait pas lire à voix haute.');
  lisVoix(); speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(pourVoix(t)); u.lang = 'fr-FR'; u.rate = etat.lent ? .62 : .88; const v = voix.find(x => x.localService) || voix[0]; if (v) u.voice = v;
  else if (speechSynthesis.getVoices().length) info(el, 'Aucune voix française sur cet appareil. Ajoute-la dans les réglages de langue.');
  speechSynthesis.speak(u);
}
/* ---------- Mots traduits au toucher ---------- */
const GLOS = {}; for (const l of LECONS) for (const [f, a] of l.mots) for (const x of f.split('|')) GLOS[x.toLowerCase()] ??= [f.split('|')[0], a];
const motifGlos = new RegExp('(?<!\\p{L})(' + Object.keys(GLOS).sort((a, b) => b.length - a.length).join('|') + ')(?!\\p{L})', 'giu');
const lie = t => { const vus = new Set(); return echap(t).replace(motifGlos, m => { const g = GLOS[m.toLowerCase()]; if (!g || vus.has(g[0])) return m; vus.add(g[0]); return `<span class="mot" role="button" tabindex="0" data-mot="${m.toLowerCase()}">${m}</span>`; }); };
const bul = $('#bulleMot'); let finBulle;
function info(el, html) {
  bul.innerHTML = html; bul.hidden = false; const r = el?.getBoundingClientRect() || { left: 20, bottom: 80, top: 80 };
  bul.style.left = borne(r.left, 8, Math.max(8, innerWidth - bul.offsetWidth - 8)) + 'px'; const h = bul.offsetHeight; bul.style.top = (r.bottom + h + 12 > innerHeight ? r.top - h - 8 : r.bottom + 8) + 'px';
  clearTimeout(finBulle); finBulle = setTimeout(() => bul.hidden = true, 5000);
}
const montreMot = el => { const g = GLOS[el.dataset.mot]; info(el, `<span>${echap(g[0])}<b lang="ar" dir="rtl">${g[1]}</b></span>${son(g[0])}`); };
document.addEventListener('click', e => {
  const d = e.target.closest('[data-dire]'), m = e.target.closest('.mot'), t = e.target.closest('.trou');
  if (d) dire(d.dataset.dire, d); if (m) montreMot(m); else if (!e.target.closest('#bulleMot') && !d) bul.hidden = true;
  if (t) t.classList.toggle('vu');
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.mot,.trou')) { e.preventDefault(); e.target.click(); } if (e.key === 'Escape') bul.hidden = true; });
addEventListener('scroll', () => bul.hidden = true, { passive: true });

/* ---------- Quiz réutilisable ---------- */
function quiz(el, questions, fin) {
  const Q = questions.map(([q, c, b, x]) => ({ q, x, c: melange(c.map((t, i) => [t, i === b])) })), res = []; let i = 0;
  const pas = () => `<div class="pas">${Q.map((_, j) => `<i class="${res[j] === undefined ? (j === i ? 'ici' : '') : res[j] ? 'o' : 'x'}"></i>`).join('')}</div>`;
  const pose = () => {
    if (i >= Q.length) {
      const n = res.filter(Boolean).length, tout = n === Q.length;
      el.innerHTML = `${pas()}<h3 style="margin-top:18px">${n} sur ${Q.length}</h3><p>${tout ? 'Parfait. Passe à la suite.' : n >= Q.length * .6 ? 'Bien. Relis les questions en rouge, puis recommence.' : 'Relis la leçon avec l’arabe, puis recommence. C’est normal d’oublier au début.'}</p>${AR(tout ? 'ممتاز! انتقل إلى التالي.' : 'راجع ثم أعد المحاولة.')}<div class="barre"><button class="fort" data-re>Recommencer</button></div>`;
      $('[data-re]', el).onclick = () => quiz(el, questions, fin); fin?.(n / Q.length); return;
    }
    const k = Q[i];
    el.innerHTML = `${pas()}<h3 style="margin-top:18px">${echap(k.q)}</h3><div class="choix">${k.c.map(([t], j) => `<button data-j="${j}">${echap(t)}</button>`).join('')}</div><div aria-live="polite" class="retour"></div>`;
    $$('[data-j]', el).forEach(b => b.onclick = () => {
      const bon = k.c[+b.dataset.j][1]; res[i] = bon; $$('[data-j]', el).forEach((z, j) => { z.disabled = true; if (k.c[j][1]) z.classList.add('bon'); }); if (!bon) b.classList.add('mauvais');
      $('.retour', el).innerHTML = `<p><b>${bon ? 'Juste.' : 'Pas encore.'}</b> ${echap(k.x)}</p><button class="fort">${i === Q.length - 1 ? 'Voir mon score' : 'Question suivante'}</button>`;
      const s = $('.retour button', el); s.onclick = () => { i++; pose(); }; s.focus({ preventScroll: true });
    });
  };
  pose();
}
/* ---------- Remettre dans l'ordre (phrases et dates) ---------- */
function ordre(el, morceaux, { consigne, ar = '', joint = ' ', suite, detail }) {
  let pris = []; let reste = melange(morceaux.map((_, i) => i)); if (reste.every((v, i) => v === i)) reste.reverse();
  const texte = i => echap(morceaux[i]);
  const rend = (v = '') => {
    el.innerHTML = `<p>${consigne}</p>${ar && AR(ar, 'p', 'arabe')}<div class="ligneMots">${pris.map(i => `<button data-o="${i}">${texte(i)}</button>`).join('')}</div><div class="reserve">${reste.map(i => `<button data-a="${i}">${texte(i)}</button>`).join('')}</div>${v}<div class="barre">${suite ? '<button data-s>Autre exercice</button>' : ''}</div>`;
    $$('[data-a]', el).forEach(b => b.onclick = () => { const i = +b.dataset.a; reste = reste.filter(x => x !== i); pris.push(i); if (reste.length) rend(); else juge(); });
    $$('[data-o]', el).forEach(b => b.onclick = () => { const i = +b.dataset.o; pris = pris.filter(x => x !== i); reste.push(i); rend(); });
    if (suite) $('[data-s]', el).onclick = suite;
  };
  const juge = () => {
    const ok = pris.every((v, i) => morceaux[v] === morceaux[i]), t = morceaux.join(joint);
    rend(`<p class="verdict ${ok ? 'o' : 'x'}" aria-live="polite">${ok ? 'Juste !' : 'Pas encore. Touche un morceau pour l’enlever, puis essaie un autre ordre.'} ${ok && !detail ? son(t) : ''}</p>${ok && detail ? detail : ''}`);
  };
  rend();
}
const motsDe = t => t.toLowerCase().replace(/[’']/g, '’ ').replace(/[^\p{L}\p{N}’\s-]/gu, ' ').split(/\s+/).filter(Boolean);
/* Compare deux textes mot à mot (plus longue suite commune) : vert = trouvé */
function compare(modele, essai) {
  const a = motsDe(modele), b = motsDe(essai), T = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) T[i][j] = a[i] === b[j] ? 1 + T[i + 1][j + 1] : Math.max(T[i + 1][j], T[i][j + 1]);
  const ok = new Set(); let i = 0, j = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { ok.add(i); i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; }
  return { html: a.map((m, k) => ok.has(k) ? `<ins>${echap(m)}</ins>` : `<del style="text-decoration:none">${echap(m)}</del>`).join(' ').replace(/’(<\/\w+>) /g, '’$1'), part: ok.size / (a.length || 1) };
}

/* ---------- Accueil ---------- */
const DESSINS = {
  prehistoire: '<path class="m" d="M-84 250C-80 150 -40 104 6 108 60 112 82 170 86 250Z"/><path class="n" d="M-42 250C-42 196 -22 166 4 166 32 166 48 200 48 250Z"/><path class="j" d="M2 250C-16 240 -12 222 0 208 2 218 8 218 8 208 20 224 20 242 2 250Z"/><path class="b" d="M-30 146l-3-14M-22 142v-17M-13 141l3-16M-36 152l-9-7M-34 150C-34 166 -12 164 -12 146Z" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
  ecriture: '<path class="n" d="M-80 250V214H80V250ZM-58 214V180H58V214ZM-36 180V148H36V180ZM-16 148V122H16V148Z"/><path class="m" d="M20 250V214H80V250ZM16 214V180H58V214ZM12 180V148H36V180Z"/><path class="b" d="M-10 250 -5 148H5L10 250Z"/><path class="t" d="M-8 236H8M-7 222H7M-6 208H6M-6 194H6M-5 180H5M-4 166H4"/>',
  reseaux: '<path class="b" d="M-20 250V160H20V250Z"/><path class="c" d="M4 250V160H20V250Z"/><path class="n" d="M-27 160 0 138 27 160ZM-7 250V222H7V250ZM-4 138V72H4V138Z"/><g class="semaphore"><path class="t" stroke-width="7" d="M-38 74H38"/><path class="tb" stroke-width="7" d="M-38 74V48M38 74V100"/></g>',
  imprimerie: '<path class="n" d="M-64 250V112H-50V250ZM50 250V112H64V250ZM-72 112V96H72V112ZM-50 214H50V228H-50Z"/><path class="n" d="M-5 112H5V150H-5Z"/><path class="t" d="M-34 132H34"/><g class="platine"><path class="m" d="M-38 150H38V168H-38Z"/></g><path class="b" d="M-36 200H36V212H-36Z"/><path class="j" d="M-30 250V240H26V250ZM-26 240V231H30V240Z"/>',
  electricite: '<path class="n" d="M-52 250V84H-44V250ZM44 250V84H52V250Z"/><path class="t" d="M-68 100H-28M28 100H68M-62 118H-34M34 118H62"/><path class="t" stroke-width="2.5" style="stroke-width:2.5" d="M-90 92Q-76 104 -64 100M-32 100Q0 124 32 100M64 100Q78 106 90 94"/><circle class="b" cx="-64" cy="96" r="5"/><circle class="b" cx="-32" cy="96" r="5"/><circle class="b" cx="32" cy="96" r="5"/><circle class="b" cx="64" cy="96" r="5"/>',
  lebon: [[-60, 0], [-36, -8], [-12, 2], [12, -8], [36, 0], [60, -6], [-48, 26], [-24, 22], [0, 28], [24, 22], [48, 28]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path class="${i === 3 ? 'j' : i % 3 === 1 ? 'm' : 'n'}" d="M-13 ${250 - y}V206C-13 188 13 188 13 206V${250 - y}Z"/><circle class="${i === 3 ? 'j' : i % 3 === 1 ? 'm' : 'n'}" cy="180" r="10"/></g>`).join('') + '<path class="t" d="M12 168V120"/><path class="b" d="M12 118H56L46 132 56 146H12Z"/>',
  masse: '<path class="n" d="M-5 90 -34 250H-24L-3 120 18 250H28L-1 90Z"/><path class="t" d="M-16 180H10M-22 214H16"/><circle class="j" cx="-3" cy="86" r="8"/><g class="ondeP"><path class="tb" d="M14 70a24 24 0 0 1 0 32M30 58a44 44 0 0 1 0 56M-20 70a24 24 0 0 0 0 32M-36 58a44 44 0 0 0 0 56"/></g><path class="n" d="M34 250V200H88V250Z"/><path class="c" d="M40 206H74V240H40Z"/><path class="t" style="stroke-width:3" d="M61 200 48 182M61 200 74 182"/>',
  theories: '<path class="n" d="M-80 250V228C-80 208 -64 204 -58 200 -72 180 -66 152 -42 152 -20 152 -14 170 -14 178L-8 190 -14 193V206H-26V214C-14 220 -14 236 -14 250Z"/><path class="m" d="M80 250V228C80 208 64 204 58 200 72 180 66 152 42 152 20 152 14 170 14 178L8 190 14 193V206H26V214C14 220 14 236 14 250Z"/><path class="tb" d="M-40 132C-30 98 30 98 40 126M42 128 30 122M42 128 46 114"/><path class="j" d="M-9 88H9V106H-9Z"/>',
  internet: '<path class="n" d="M-74 250V130H-22V250Z"/><path class="c" d="M-66 140H-30V152H-66ZM-66 160H-30V172H-66ZM-66 180H-30V192H-66Z"/><circle class="j" cx="-60" cy="222" r="5"/><circle class="j" cx="-46" cy="222" r="5"/><path class="t" d="M-22 200H6"/><path class="n" d="M8 250V120C8 112 12 108 20 108H62C70 108 74 112 74 120V250Z"/><path class="b" d="M16 124H66V240H16Z"/><path class="r" d="M22 132H60V160H22Z"/><path class="j" d="M22 166H60V194H22Z"/><path class="c" d="M22 200H60V228H22Z"/>',
  ia: '<path class="n" d="M-80 250 -68 234H68L80 250ZM-66 234V122H66V234Z"/><path class="b" d="M-56 132H56V224H-56Z"/><path class="t" style="stroke-width:7" d="M-40 152H18M-40 172H30M-40 192H-6"/><path class="r curseur" d="M4 184H14V204H4Z"/><path class="j" d="M34 96H92V130H60L48 144V130H34Z"/><path class="t" style="stroke-width:4" d="M48 113H78"/>'
};
function panorama() {
  const L = LECONS.slice(1, 11);
  return `<div class="pano"><svg viewBox="0 0 1760 330" role="group" aria-label="Dix lieux, de la grotte à l’IA. Chaque lieu ouvre une leçon.">
  <path class="m" opacity=".35" d="M0 210C160 120 300 190 470 150 640 110 760 190 940 150 1130 108 1290 190 1470 146 1600 116 1700 150 1760 130V330H0Z"/>
  <path class="n" d="M0 250C200 242 420 254 640 248S1100 252 1320 247 1640 252 1760 248V330H0Z"/>
  <path id="onde" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" d="M92 200C130 40 200 60 264 116S380 90 438 70 540 60 612 92 720 120 786 96 900 60 962 116 1080 60 1136 84 1250 110 1308 92 1420 60 1482 104 1600 70 1660 110"/>
  <g id="message"><circle r="11" class="j"/><circle r="19" fill="none" stroke="#ffd23f" stroke-width="3"/></g>
  ${L.map((l, i) => `<a href="#${l.id}" aria-label="Leçon ${i + 1} : ${l.titre}"><rect x="${i * 174 + 5}" y="30" width="174" height="300" fill="transparent"/><g transform="translate(${92 + i * 174} 0)">${DESSINS[l.id]}<text y="284"${(etat.notes[l.id] || 0) >= .8 ? ' class="fini"' : ''}>${l.court}</text><text y="309" style="font-size:14px;font-weight:400">${(etat.notes[l.id] || 0) >= .8 ? 'réussie' : l.epoque.replace('De ', 'de ')}</text></g></a>`).join('')}</svg></div>`;
}
const listeLecons = () => `<div class="liste">${LECONS.map(l => { const n = etat.notes[l.id]; return `<a href="#${l.id}"><span><b>${l.titre}</b><small>${l.epoque}</small></span>${AR(l.ar, 'span')}<span class="note ${n >= .8 ? 'ok' : ''}">${n === undefined ? 'à faire' : `quiz ${Math.round(n * 100)} %`}</span></a>`; }).join('')}</div>`;
function accueil() {
  const faites = LECONS.filter(l => (etat.notes[l.id] || 0) >= .8).length, suivante = LECONS.find(l => (etat.notes[l.id] || 0) < .8) || LECONS[0], sus = Object.values(etat.boites).filter(v => v >= 2).length;
  const plusLong = Math.max(0, ...Object.values(etat.brouillons).map(t => motsDe(t).length));
  vue.innerHTML = `<section class="affiche"><div class="texte"><h1>De la grotte à l’IA, un message traverse l’histoire</h1><div><p>Tout ton cours en français simple, en arabe, puis en français d’examen. Touche un lieu pour commencer.</p>${AR('درسك كاملا بفرنسية بسيطة، ثم بالعربية، ثم بلغة الامتحان. اختر مكانا لتبدأ.')}</div></div>${panorama()}</section>
  <section class="bande"><h2>Ton chemin vers l’essai</h2><div class="chemin">
  <div><h3>1. Comprendre</h3><strong>${faites} / ${LECONS.length}</strong><p>leçons réussies (quiz à 80 % ou plus).</p>${AR('افهم الدروس')}<a class="bouton fort" href="#${suivante.id}">${faites ? 'Continuer' : 'Commencer'} : ${suivante.court}</a></div>
  <div><h3>2. Retenir</h3><strong>${sus}</strong><p>cartes sues : mots, auteurs et dates.</p>${AR('احفظ الكلمات والمؤلفين والتواريخ')}<a class="bouton" href="#par-coeur">Réviser les cartes</a></div>
  <div><h3>3. Écrire</h3><strong>${plusLong}</strong><p>mots dans ton plus long essai.</p>${AR('اكتب مقالك')}<a class="bouton" href="#essai">Aller à l’atelier</a></div></div></section>
  <section class="bande ciel"><h2>Si tu n’as que peu de temps</h2><p class="fr">Fais trois leçons : <a href="#lebon">Le Bon</a>, <a href="#internet">Internet</a> et <a href="#synthese">les 5 constantes</a>. Elles contiennent les idées que tu peux utiliser dans presque tous les sujets. Ensuite, apprends un essai modèle avec la gomme.</p>${AR('إذا كان وقتك قصيرا، ادرس ثلاثة دروس: لوبون، والإنترنت، والثوابت الخمسة. ثم احفظ مقالا نموذجيا باستعمال الممحاة.')}</section>`;
  const c = $('#onde'), m = $('#message'), L = c.getTotalLength(); let p = .04;
  const pose = () => { const q = c.getPointAtLength(p * L); m.setAttribute('transform', `translate(${q.x} ${q.y})`); }; pose();
  boucle(m, (dt, t) => { p = (p + dt * .035) % 1; pose(); $('.semaphore').setAttribute('transform', `rotate(${Math.sin(t * 1.3) * 28} 0 74)`); $('.platine').setAttribute('transform', `translate(0 ${Math.max(0, Math.sin(t * 2.2)) * 30})`); $('.ondeP').setAttribute('opacity', .4 + .6 * Math.abs(Math.sin(t * 2.4))); $('.curseur').setAttribute('opacity', Math.sin(t * 5) > 0 ? 1 : 0); });
}

/* ---------- Leçon ---------- */
function lecon(l) {
  const i = LECONS.indexOf(l), av = LECONS[i - 1], ap = LECONS[i + 1];
  vue.innerHTML = `<section class="bande rouge entete"><div><p style="margin:0 0 8px;font-weight:600">${l.epoque}</p><h1>${l.titre}</h1>${AR(l.ar)}</div><div><p>${l.idee} ${son(l.idee)}</p>${AR(l.ideeAr)}</div></section>
  <section class="bande nuit">${l.scene.map(s => `<div class="scene"><header><div><h3>${SCENES[s].titre}</h3><p>${SCENES[s].aide}</p></div><div>${AR(SCENES[s].ar, 'h3')}${AR(SCENES[s].aideAr)}</div></header><div data-scene="${s}"></div></div>`).join('')}</section>
  <section class="bande"><h2>Les idées à connaître</h2><p class="intro2">Commence au niveau 1. Quand c’est facile, monte. Touche un mot souligné pour voir l’arabe.</p>
  <div class="niveaux" role="group" aria-label="Niveau de français"><button data-niv="1">1. Je comprends<small lang="ar">أفهم</small></button><button data-niv="2">2. Je lis seul<small lang="ar">أقرأ وحدي</small></button><button data-niv="3">3. J’écris<small lang="ar">أكتب</small></button></div><div id="points"></div>
  ${l.note ? `<div class="attention"><h3>Attention à l’examen</h3><p>${l.note}</p></div>` : ''}</section>
  <section class="bande ciel"><h2>Les mots de la leçon</h2><div class="vocab">${l.mots.map(([f, a]) => `<div>${son(f.split('|')[0])}<b>${f.split('|')[0]}</b><span lang="ar" dir="rtl">${a}</span></div>`).join('')}</div></section>
  <section class="bande exos"><div><h2>Vérifie</h2><div id="quiz" style="margin-top:18px"></div></div><div><h2>Construis la phrase</h2><div id="phr"></div></div></section>
  <section class="bande suite" style="padding-top:0">${av ? `<a class="bouton" href="#${av.id}">Avant : ${av.court}</a>` : '<span></span>'}${ap ? `<a class="bouton fort" href="#${ap.id}">Suite : ${ap.court}</a>` : '<a class="bouton fort" href="#essai">Écrire un essai</a>'}</section>`;
  $$('[data-scene]').forEach(b => SCENES[b.dataset.scene].monter(b));
  const pts = () => {
    $$('[data-niv]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.niv === etat.niveau)); const N = etat.niveau;
    $('#points').innerHTML = l.points.map((p, k) => `<article class="pt"><h3>${p.t}</h3>${N < 3 ? `<div class="duo"><p class="fr">${lie(p.s)} ${son(p.s)}</p>${N === 1 ? AR(p.a, 'p', 'arabe') : `<button class="cache" data-voir="${k}">Voir l’arabe</button>`}</div><p class="examen"><span><small>Pour l’examen</small>${lie(p.e)}</span>${son(p.e)}</p>`
      : `${AR(p.a, 'p', 'arabe')}<label style="display:block;margin-top:14px">Écris cette idée en français, avec tes mots.<textarea rows="3" id="ess-${k}" spellcheck="true" lang="fr" style="margin-top:8px"></textarea></label><div class="barre"><button data-cmp="${k}">Comparer avec les modèles</button></div><div data-res="${k}" aria-live="polite"></div>`}</article>`).join('');
    $$('[data-voir]').forEach(b => b.onclick = () => b.outerHTML = AR(l.points[+b.dataset.voir].a, 'p', 'arabe'));
    $$('[data-cmp]').forEach(b => b.onclick = () => { const p = l.points[+b.dataset.cmp], t = $('#ess-' + b.dataset.cmp).value, a = new Set(motsDe(t)); const vert = x => echap(x).replace(/\p{L}{4,}/gu, m => a.has(m.toLowerCase()) ? `<ins>${m}</ins>` : m); $(`[data-res="${b.dataset.cmp}"]`).innerHTML = `<p>En vert, les mots que tu as utilisés. Ta phrase peut être juste avec d’autres mots.</p><p class="fr">${vert(p.s)} ${son(p.s)}</p><p class="examen"><span><small>Pour l’examen</small>${vert(p.e)}</span>${son(p.e)}</p>`; });
  };
  $$('[data-niv]').forEach(b => b.onclick = () => { etat.niveau = +b.dataset.niv; garde(); pts(); }); pts();
  quiz($('#quiz'), l.quiz, n => { etat.notes[l.id] = Math.max(etat.notes[l.id] || 0, n); garde(); });
  let k = 0; const phr = () => { const [t, a] = l.phrases[k++ % l.phrases.length]; ordre($('#phr'), t.split('|'), { consigne: 'Touche les morceaux dans le bon ordre.', ar: a, suite: phr }); }; phr();
}

/* ---------- S'entraîner ---------- */
const autres = (tous, bon, n = 3) => melange([...new Set(tous)].filter(x => x !== bon)).slice(0, n);
const JEUX = {
  mix: ['Grand quiz', z => quiz(z, melange(LECONS.flatMap(l => l.quiz)).slice(0, 15))],
  auteurs: ['Qui a dit quoi ?', z => quiz(z, melange(AUTEURS).slice(0, 10).map(a => [a[3], [a[0], ...autres(AUTEURS.map(x => x[0]), a[0])], 0, `${a[0]}, ${a[1]}${a[2] ? ', ' + a[2] : ''}.`]))],
  mots: ['Mots en arabe', z => { const M = LECONS.flatMap(l => l.mots.map(m => [m[0].split('|')[0], m[1]])); quiz(z, melange(M).slice(0, 12).map(m => [m[1], [m[0], ...autres(M.map(x => x[0]), m[0])], 0, `${m[0]} = ${m[1]}`])); }],
  frise: ['Frise des dates', z => { const f = () => { const d = melange(DATES).slice(0, 5).sort((a, b) => a[0] - b[0]); ordre(z, d.map(x => x[2]), { consigne: 'Du plus ancien au plus récent.', suite: f, detail: `<table>${d.map(x => `<tr><td>${x[1]}</td><td>${x[2]}</td><td lang="ar" dir="rtl">${x[3]}</td></tr>`).join('')}</table>` }); }; f(); }],
  phrases: ['Phrases à construire', z => { const f = () => { const [t, a] = melange(LECONS.flatMap(l => l.phrases))[0]; ordre(z, t.split('|'), { consigne: 'Touche les morceaux dans le bon ordre.', ar: a, suite: f }); }; f(); }],
  dictee: ['Dictée', z => { const f = () => { const [t, a] = melange(LECONS.flatMap(l => l.phrases))[0], ph = t.split('|').join(' '); z.innerHTML = `<p>Écoute la phrase autant de fois que tu veux, puis écris-la.</p><div class="barre"><button class="fort" data-dire="${echap(ph)}">${HP.replace('<svg', '<svg width="22" fill="currentColor"')} Écouter</button><button data-aide>Aide en arabe</button></div><div class="aide"></div><textarea rows="3" id="dictee" lang="fr" spellcheck="false" aria-label="Ta dictée"></textarea><div class="barre"><button data-ok>Corriger</button><button data-s>Autre phrase</button></div><div class="res" aria-live="polite"></div>`;
    $('[data-aide]', z).onclick = () => $('.aide', z).innerHTML = AR(a, 'p', 'arabe'); $('[data-s]', z).onclick = f; $('[data-ok]', z).onclick = () => { const c = compare(ph, $('#dictee', z).value); $('.res', z).innerHTML = `<p class="fr">${c.html}</p><p class="verdict ${c.part === 1 ? 'o' : 'x'}">${c.part === 1 ? 'Aucune faute, bravo.' : `${Math.round(c.part * 100)} % des mots sont justes. Les mots en rouge manquent ou sont mal écrits.`}</p>`; }; }; f(); }]
};
let jeu = 'mix';
function entrainement() {
  vue.innerHTML = `<section class="bande rouge"><h1>S’entraîner</h1><p>Six exercices courts. Change souvent : la mémoire aime la variété.</p>${AR('ستة تمارين قصيرة. غيّر التمرين كثيرا، فالذاكرة تحب التنوّع.', 'p').replace('<p', '<p style="text-align:left"')}</section><section class="bande"><div class="onglets" style="margin-top:0">${Object.entries(JEUX).map(([k, j]) => `<button data-jeu="${k}">${j[0]}</button>`).join('')}</div><div class="zone"></div></section>`;
  const va = k => { jeu = k; $$('[data-jeu]').forEach(b => b.setAttribute('aria-pressed', b.dataset.jeu === k)); JEUX[k][1]($('.zone')); };
  $$('[data-jeu]').forEach(b => b.onclick = () => va(b.dataset.jeu)); va(jeu);
}

/* ---------- Par cœur : cartes à boîtes (une carte sue revient moins souvent) ---------- */
const PAQUETS = {
  mots: ['Mots', LECONS.flatMap(l => l.mots.map(m => ({ k: 'm:' + m[0].split('|')[0], r: AR(m[1], 'strong'), v: `<strong>${m[0].split('|')[0]}</strong>`, d: m[0].split('|')[0] })))],
  auteurs: ['Auteurs', AUTEURS.map(a => ({ k: 'a:' + a[0], r: `<strong>${a[0]}</strong><span>Quelle est son idée ?</span>`, v: `<strong style="font-size:22px">${a[3]}</strong>${AR(a[4], 'span')}<span>${a[1]}${a[2] ? ', ' + a[2] : ''}</span>`, d: a[3] }))],
  dates: ['Dates', DATES.map(d => ({ k: 'd:' + d[2], r: `<strong style="font-size:24px">${d[2]}</strong>${AR(d[3], 'span')}<span>Quand ?</span>`, v: `<strong>${d[1]}</strong><span>${d[2]}</span>` }))]
};
let paquet = 'auteurs';
function parCoeur() {
  vue.innerHTML = `<section class="bande rouge"><h1>Par cœur</h1><p>Dis la réponse à voix haute, puis retourne la carte. Une carte ratée revient vite. Une carte sue revient moins souvent.</p><p lang="ar" dir="rtl" style="text-align:left">قل الجواب بصوت مرتفع ثم اقلب البطاقة.</p></section>
  <section class="bande"><div class="onglets" style="margin-top:0">${Object.entries(PAQUETS).map(([k, p]) => `<button data-paq="${k}">${p[0]} (${p[1].length})</button>`).join('')}</div><div class="zone" id="cartes"></div></section>
  <section class="bande ciel"><h2>Tous les auteurs</h2><p>Si tu dois choisir, apprends d’abord McLuhan, Goody, Le Bon, Shannon, Watzlawick, Postman, Pariser et Harari.</p><table class="stack"><thead><tr><th>Auteur</th><th>Idée</th><th>Œuvre</th></tr></thead><tbody>${AUTEURS.map(a => `<tr><td>${a[0]}</td><td>${a[3]}${AR(a[4], 'div')}</td><td>${a[1]}${a[2] ? ', ' + a[2] : ''}</td></tr>`).join('')}</tbody></table></section>
  <section class="bande"><h2>Toutes les dates</h2><table><tbody>${DATES.map(d => `<tr><td style="white-space:nowrap">${d[1]}</td><td>${d[2]}</td><td lang="ar" dir="rtl">${d[3]}</td></tr>`).join('')}</tbody></table></section>`;
  let der = ''; const z = $('#cartes');
  const tire = () => {
    const P = PAQUETS[paquet][1], b = c => etat.boites[c.k] || 0, min = Math.min(...P.map(b)), choix = P.filter(c => b(c) === min && c.k !== der), c = melange(choix.length ? choix : P)[0]; der = c.k;
    const face = dos => {
      z.innerHTML = `<button class="carte entre ${dos ? 'dos' : ''}">${dos ? c.v : c.r}</button><div class="barre">${dos ? `<button data-n="0">À revoir</button><button class="fort" data-n="1">Je savais</button>${c.d ? son(c.d) : ''}` : '<button class="fort" data-t>Retourner la carte</button>'}<span>${P.filter(x => b(x) >= 2).length} cartes sues sur ${P.length}</span></div>`;
      $('.carte', z).onclick = () => face(!dos); if (!dos) $('[data-t]', z).onclick = () => face(true);
      $$('[data-n]', z).forEach(x => x.onclick = () => { etat.boites[c.k] = +x.dataset.n ? Math.min(5, b(c) + 1) : 0; garde(); tire(); });
    }; face(false);
  };
  const va = k => { paquet = k; $$('[data-paq]').forEach(b => b.setAttribute('aria-pressed', b.dataset.paq === k)); tire(); };
  $$('[data-paq]').forEach(b => b.onclick = () => va(b.dataset.paq)); va(paquet);
}

/* ---------- Atelier essai ---------- */
const OUTILS = { liens: ['d’abord', 'ensuite', 'enfin', 'de plus', 'cependant', 'en revanche', 'par ailleurs', 'en effet', 'car', 'donc', 'c’est pourquoi', 'grâce à', 'à cause de', 'par conséquent', 'mais', 'pourtant', 'ainsi', 'parce que', 'puis', 'alors que', 'bien que', 'malgré'], exemple: ['par exemple', 'c’est le cas', 'on le voit', 'comme le montre', 'notamment'], avis: ['à mon avis', 'je pense', 'selon moi', 'il me semble', 'pour ma part', 'je crois'], fin: ['en conclusion', 'pour conclure', 'en résumé', 'finalement', 'pour finir'], plan: ['nous verrons', 'nous étudierons', 'nous montrerons', 'nous expliquerons', 'nous présenterons', 'nous allons', 'je vais', 'on verra', 'dans un premier temps'] };
const NOMS = [...new Set(AUTEURS.flatMap(a => a[0].split(' et ').map(n => n.split(' ').at(-1))))].map(n => n === 'Bon' ? 'Le Bon' : n).concat('Gutenberg', 'Chappe', 'Morse', 'Welles', 'Berners-Lee', 'Weaver', 'Bateson', 'Jakobson', 'Adorno', 'Kahneman');
const contient = (t, m) => new RegExp('(?<!\\p{L})' + m.replace(/[’']/g, '[’\']').replace(/à $/, '') + '(?!\\p{L})', 'iu').test(t);
let gomme = 0, arabeEssai = false, chrono = { t: 45 * 60, marche: false };
function essai() {
  vue.innerHTML = `<section class="bande rouge entete"><div><h1>L’atelier de l’essai</h1><p lang="ar" dir="rtl">ورشة المقال</p></div><div><p>Un essai répond à une question avec des idées, des preuves et ton avis. Le modèle est toujours le même.</p>${AR('المقال يجيب عن سؤال بأفكار وأدلة ورأيك الشخصي. البناء دائما نفسه.')}</div></section>
  <section class="bande"><h2>Le plan qui marche toujours</h2><div class="maison5">
  ${[['intro', 'Introduction', 'Une phrase générale. La question du sujet. L’annonce du plan.', 'جملة عامة، ثم سؤال الموضوع، ثم الإعلان عن الخطة.'], ['idee', 'Idée', 'Commence chaque paragraphe par une seule idée claire.', 'ابدأ كل فقرة بفكرة واحدة واضحة.'], ['expl', 'Explication', 'Réponds à « pourquoi ? ». Commence par « En effet ».', 'أجب عن «لماذا؟» وابدأ بـ En effet.'], ['ex', 'Exemple du cours', 'Un auteur, une date ou une invention. C’est ici que tu gagnes la confiance du correcteur.', 'مؤلف أو تاريخ أو اختراع من الدرس.'], ['lien', 'Fin du paragraphe', 'Une phrase avec « donc ». Puis recommence : deux ou trois paragraphes suffisent.', 'جملة فيها donc، ثم فقرة أخرى: فقرتان أو ثلاث تكفي.'], ['concl', 'Conclusion', 'Ta réponse, ton avis, puis une ouverture vers une autre question.', 'جوابك، ثم رأيك، ثم سؤال مفتوح.']].map(r => `<div class="r-${r[0]}"><h3>${r[1]}</h3><p>${r[2]}</p>${AR(r[3])}</div>`).join('')}</div></section>
  <section class="bande" style="padding-top:0"><h2>Compose un essai modèle</h2><p class="intro2">Ces huit sujets sont des sujets d’entraînement, pas ceux du professeur. Choisis un sujet, puis trois idées.</p><div class="sujets">${SUJETS.map(s => `<button data-suj="${s.id}">${s.q}<span lang="ar" dir="rtl">${s.ar}</span></button>`).join('')}</div>
  <div class="atelier"><aside><h3>Tes trois idées</h3><div class="args"></div><label class="case"><input type="checkbox" id="arEssai" ${arabeEssai ? 'checked' : ''}> Montrer l’arabe</label><h3 style="margin-top:18px">La gomme</h3><p style="margin:6px 0">Efface les mots peu à peu et récite. Touche un trou pour voir le mot.</p>${AR('امحُ الكلمات تدريجيا واحفظ النص.')}<input type="range" id="gomme" min="0" max="4" value="${gomme}" aria-label="Quantité de mots effacés"><p id="gommeDit" style="margin:0;font-weight:600"></p><div class="barre"><button data-lire>Écouter</button><button data-copier>Copier</button></div></aside><div class="copie"></div></div></section>
  <section class="bande ciel"><h2>Les phrases prêtes à utiliser</h2><p>Remplace les points par tes idées. Apprends une phrase par ligne, c’est assez.</p><div class="boites">${BOITE.map(b => `<section><h3>${b[0]}<span lang="ar">${b[1]}</span></h3><ul>${b[2].map(p => `<li><b>${p[0]}</b>${AR(p[1], 'span')}</li>`).join('')}</ul></section>`).join('')}</div></section>
  <section class="bande"><h2>À toi d’écrire</h2><p class="intro2">Écris sans regarder le modèle. La page vérifie la structure et des fautes fréquentes. Elle ne comprend pas le sens et ne voit pas toutes les fautes.</p>
  <div class="ecrire"><div><p class="fr" id="sujetEcrit" style="font-weight:600;margin-top:0"></p><textarea id="copieEleve" lang="fr" spellcheck="true" aria-label="Ton essai" placeholder="Écris ici. Laisse une ligne vide entre les paragraphes."></textarea><p class="mini" style="color:var(--doux)">Ton texte reste dans ce navigateur.</p></div>
  <div><div class="chrono" role="timer"></div><div class="barre" style="margin-top:4px"><button data-chrono class="fort"></button><label class="case">Durée <select id="duree">${[20, 30, 45, 60, 90].map(m => `<option value="${m}" ${m === 45 ? 'selected' : ''}>${m} min</option>`).join('')}</select></label></div><label class="case">Objectif de mots <input id="objectif" type="number" min="50" max="1000" step="10" value="${etat.objectif}" style="width:100px"></label><h3 style="margin-top:20px">Ta structure</h3><ul class="bilan"></ul><h3 style="margin-top:24px">À relire</h3><div class="aRelire"></div></div></div></section>`;
  const suj = () => SUJETS.find(s => s.id === etat.sujet) || SUJETS[0], choisis = () => etat.args[suj().id] || suj().plan;
  const blocs = () => { const s = suj(); return [s.intro.map(p => ['intro', ...p]), ...choisis().map((a, i) => ARGUMENTS[a].p.map((p, j) => [['idee', 'expl', 'ex', 'lien'][j], (j ? '' : LIAISONS[i]) + p[0], (j ? '' : LIAISONS_AR[i]) + p[1]])), s.concl.map(p => ['concl', ...p])]; };
  const texte = () => blocs().map(b => b.map(p => p[1]).join(' ')).join('\n\n');
  const troue = t => { if (!gomme) return echap(t); const part = [0, .22, .48, .75, 1][gomme]; return t.split(/(\s+)/).map((m, i) => { const c = [...m].reduce((a, x) => (a * 31 + x.charCodeAt(0)) % 997, i * 53 + 7) / 997; return /\p{L}{3}/u.test(m) && c < part ? `<span class="trou ${gomme === 4 ? 'ini' : ''}" role="button" tabindex="0" style="${gomme === 4 ? 'display:inline-block;line-height:1.35' : ''}">${echap(m)}</span>` : echap(m); }).join(''); };
  const rend = () => {
    const s = suj(), ch = choisis(); $$('[data-suj]').forEach(b => b.setAttribute('aria-pressed', b.dataset.suj === s.id));
    $('.args').innerHTML = [...new Set([...s.plan, ...s.aussi])].map(a => `<button data-arg="${a}" aria-pressed="${ch.includes(a)}"><i>${ch.indexOf(a) + 1 || '+'}</i>${ARGUMENTS[a].n}</button>`).join('');
    $$('[data-arg]').forEach(b => b.onclick = () => { const a = b.dataset.arg; let c = [...ch]; if (c.includes(a)) { if (c.length < 3) return info(b, 'Garde au moins deux idées.'); c = c.filter(x => x !== a); } else { if (c.length > 2) return info(b, 'Trois idées au plus. Enlève d’abord une idée.'); c.push(a); } etat.args[s.id] = c; garde(); rend(); });
    $('.copie').innerHTML = `<h3 style="margin-bottom:14px">${s.q}</h3>` + blocs().map(b => `<div class="para">${b.map(p => `<p class="ph r-${p[0]}"><small>${ROLES[p[0]][0]}</small>${troue(p[1])}${arabeEssai ? AR(p[2], 'span') : ''}</p>`).join('')}</div>`).join('') + `<p class="intro2">${motsDe(texte()).length} mots environ</p>`;
    $('#gommeDit').textContent = ['Texte complet', 'Quelques mots effacés', 'La moitié est effacée', 'Presque tout est effacé', 'Seulement les premières lettres'][gomme];
    $('#sujetEcrit').textContent = s.q; const z = $('#copieEleve'); z.value = etat.brouillons[s.id] || ''; analyse();
  };
  const oui = '<svg viewBox="0 0 24 24" aria-label="fait"><circle cx="12" cy="12" r="11" fill="var(--juste)"/><path d="M6 12.5l4 4 8-9" fill="none" stroke="var(--fond)" stroke-width="3"/></svg>', non = '<svg viewBox="0 0 24 24" aria-label="à faire"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  function analyse() {
    const t = $('#copieEleve').value, n = motsDe(t.replace(/[’']/g, '’')).length, paras = t.split(/\n\s*\n|\n/).filter(x => x.trim().length > 20), a = k => OUTILS[k].filter(m => contient(t, m)), liens = a('liens'), noms = NOMS.filter(x => contient(t, x)), dates = [...new Set(t.match(/(?<!\d)(?:1\d{3}|20[0-2]\d)(?!\d)/g) || [])];
    const L = [[n >= etat.objectif * .9, `${n} mots sur ${etat.objectif}`, 'Regarde le nombre demandé dans la consigne.'], [paras.length >= 4, `${paras.length} paragraphe${paras.length > 1 ? 's' : ''}`, 'Vise quatre ou cinq paragraphes.'], [/\?/.test(paras[0] || '') || /se demander/.test(paras[0] || ''), 'Une question dans l’introduction', 'Écris la question du sujet.'], [a('plan').length, 'Une annonce du plan', '« Nous verrons d’abord…, puis… »'], [liens.length >= 5, `${liens.length} mots de liaison différents`, liens.length ? liens.slice(0, 8).join(', ') : 'Vise au moins cinq mots.'], [a('exemple').length, 'Un exemple annoncé', '« Par exemple, … »'], [noms.length >= 2, `${noms.length} nom${noms.length > 1 ? 's' : ''} du cours`, noms.join(', ') || 'Cite au moins deux auteurs.'], [dates.length, `${dates.length} date${dates.length > 1 ? 's' : ''}`, dates.join(', ') || 'Une date rend l’exemple précis.'], [a('avis').length, 'Ton avis', '« À mon avis, … »'], [a('fin').length, 'Une conclusion', '« En conclusion, … »']];
    $('.bilan').innerHTML = L.map(l => `<li>${l[0] ? oui : non}<span><b>${l[1]}</b><small>${echap(l[2])}</small></span></li>`).join('');
    const F = PIEGES.flatMap(([r, c, ar]) => { const m = [...t.matchAll(r)].slice(0, 3); return m.length ? [`<li><b>« ${m.map(x => echap(x[0].trim())).join(' », « ')} »</b><br>${c}${AR(ar, 'div')}</li>`] : []; });
    $('.aRelire').innerHTML = n < 5 ? '<p>Les conseils apparaissent quand tu écris.</p>' : F.length ? `<ul class="fautes">${F.join('')}</ul>` : '<p>Aucune des fautes fréquentes que je connais. Relis quand même les accords : sujet et verbe, nom et adjectif.</p>';
  }
  $$('[data-suj]').forEach(b => b.onclick = () => { etat.sujet = b.dataset.suj; garde(); rend(); });
  $('#arEssai').onchange = e => { arabeEssai = e.target.checked; rend(); }; $('#gomme').oninput = e => { gomme = +e.target.value; rend(); };
  $('[data-lire]').onclick = e => { if (window.speechSynthesis?.speaking) return speechSynthesis.cancel(); dire(texte(), e.target); };
  $('[data-copier]').onclick = async e => { try { await navigator.clipboard.writeText(suj().q + '\n\n' + texte()); info(e.target, 'Essai copié.'); } catch { info(e.target, 'La copie est bloquée ici. Sélectionne le texte à la main.'); } };
  $('#copieEleve').oninput = e => { etat.brouillons[suj().id] = e.target.value; garde(); analyse(); };
  $('#objectif').oninput = e => { etat.objectif = +e.target.value || 250; garde(); analyse(); };
  const aff = () => { const r = Math.max(0, chrono.marche ? Math.ceil((chrono.fin - Date.now()) / 1000) : chrono.t); $('.chrono').textContent = `${String(Math.floor(r / 60)).padStart(2, '0')}:${String(r % 60).padStart(2, '0')}`; $('[data-chrono]').textContent = chrono.marche ? 'Pause' : r ? 'Lancer le temps' : 'Temps terminé'; if (chrono.marche && !r) { chrono = { t: 0, marche: false }; bip(.5, 520); } return r; };
  $('[data-chrono]').onclick = () => { if (chrono.marche) chrono = { t: aff(), marche: false }; else if (chrono.t) chrono = { ...chrono, fin: Date.now() + chrono.t * 1000, marche: true }; aff(); };
  $('#duree').onchange = e => { chrono = { t: e.target.value * 60, marche: false }; aff(); };
  const bat = setInterval(() => $('.chrono') ? aff() : clearInterval(bat), 500); aff(); rend();
}

/* ---------- Chemins ---------- */
function route() {
  const h = location.hash.slice(1), l = LECONS.find(x => x.id === h); window.speechSynthesis?.cancel(); bul.hidden = true;
  if (l) lecon(l); else if (h === 'lecons') vue.innerHTML = `<section class="bande rouge"><h1>Les douze leçons</h1><p>Dans l’ordre, chaque leçon prépare la suivante.</p><p lang="ar" dir="rtl" style="text-align:left">اتبع الترتيب، فكل درس يهيّئ للدرس التالي.</p></section><section class="bande" style="padding-top:12px">${listeLecons()}</section>`;
  else if (h === 'entrainement') entrainement(); else if (h === 'par-coeur') parCoeur(); else if (h === 'essai') essai(); else accueil();
  const c = l ? 'lecons' : ['lecons', 'entrainement', 'par-coeur', 'essai'].includes(h) ? h : 'accueil';
  $$('.haut a').forEach(a => a.getAttribute('href') === '#' + c ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo(0, 0);
}
/* Les animations sont le cœur de la page : elles sont actives au départ, avec un bouton pour les couper. */
const animer = () => { mouvement = etat.anim; document.documentElement.classList.toggle('calme', !etat.anim); const b = $('#anim'); b.setAttribute('aria-pressed', etat.anim); b.textContent = etat.anim ? 'Animations activées' : 'Animations coupées'; };
$('#anim').onclick = () => { etat.anim = !etat.anim; garde(); animer(); };
const lenteur = () => $('#lent').setAttribute('aria-pressed', etat.lent); $('#lent').onclick = () => { etat.lent = !etat.lent; garde(); lenteur(); };
animer(); lenteur(); addEventListener('hashchange', route); route();
}
