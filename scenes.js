/* Les scènes animées. Chaque scène : { titre, ar, aide, aideAr, monter(boite) }.
   La boucle s'arrête seule quand la scène quitte la page. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const borne = (x, a, b) => Math.max(a, Math.min(b, x));
let mouvement = true;
function boucle(el, f) {
  let avant = performance.now(), attente = 0;
  const tour = t => {
    if (!el.isConnected) return;
    const dt = Math.min(.06, (t - avant) / 1000); avant = t;
    if (mouvement) f(dt, t / 1000);
    else { attente += dt; if (attente > .5) { f(.25, t / 1000); attente = 0; } }
    requestAnimationFrame(tour);
  };
  requestAnimationFrame(tour);
}
let audio;
function bip(duree, freq = 620, quand = 0) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + quand;
    o.frequency.value = freq; o.connect(g).connect(audio.destination);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .008);
    g.gain.setValueAtTime(.16, t + duree - .01); g.gain.linearRampToValueAtTime(0, t + duree);
    o.start(t); o.stop(t + duree + .02);
  } catch {}
}
const sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
const echap = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
/* Lettres phéniciennes : tracé simplifié, nom, lettre arabe */
const PHEN = {
  aleph: ['M18 5 4 12 18 19M12 2V22', 'أ'], beth: ['M14 22V3L5 8 14 12', 'ب', 'M14 22 8 20'], gimel: ['M14 22V4L5 11', 'ج'], daleth: ['M14 4 4 19H16Z', 'د'], he: ['M15 3V22M15 4 5 7M15 9 5 12M15 14 5 17', 'ه'], waw: ['M10 22V12M10 12C4 11 4 5 4 3M10 12C16 11 16 5 16 3', 'و'],
  zayin: ['M4 5H16M10 5V19M4 19H16', 'ز'], heth: ['M5 3V22M15 3V22M5 6 15 4M5 13 15 11M5 20 15 18', 'ح'], yodh: ['M15 3 6 7 13 11M6 7V14L15 21', 'ي'], kaph: ['M14 22V3M14 12 5 4M14 12 4 12', 'ك'], lamedh: ['M7 2V16C7 23 16 23 16 16', 'ل'], mem: ['M2 9 5 4 8 9 11 4 15 9V22', 'م'], nun: ['M4 9 8 3 13 10V22', 'ن'],
  samekh: ['M4 4H16M4 9H16M4 14H16M10 4V22', 'س'], pe: ['M5 9C5 2 14 2 14 9V22', 'ف'], qoph: ['M10 2A5 5 0 1 0 10.01 2M10 2V22', 'ق'], resh: ['M14 22V3L5 8 14 12', 'ر'], shin: ['M2 6 6 17 10 8 14 17 18 6', 'ش'], taw: ['M10 2V22M4 9H16', 'ت']
};
PHEN.beth[0] += PHEN.beth[2];
const VERS_PHEN = { B: 'beth', C: 'kaph', D: 'daleth', F: 'pe', G: 'gimel', H: 'he', J: 'gimel', K: 'kaph', L: 'lamedh', M: 'mem', N: 'nun', P: 'pe', Q: 'qoph', R: 'resh', S: 'samekh', T: 'taw', V: 'waw', W: 'waw', X: 'kaph', Y: 'yodh', Z: 'zayin' };
function phenicien(mot) {
  const m = sansAccent(mot).replace(/[^A-Z]/g, ''), out = [];
  for (let i = 0; i < m.length; i++) {
    const deux = m.slice(i, i + 2);
    if (deux === 'CH' || deux === 'SH') { out.push([deux, 'shin']); i++; continue; }
    if (deux === 'KH') { out.push([deux, 'heth']); i++; continue; }
    if (deux === 'PH') { out.push([deux, 'pe']); i++; continue; }
    if (i === 0 && 'AEIOU'.includes(m[0])) { out.push([m[0], 'aleph']); continue; }
    if (deux === 'OU' && i > 0) { out.push(['OU', 'waw']); i++; continue; }
    if (VERS_PHEN[m[i]] && m[i] !== m[i - 1]) out.push([m[i], VERS_PHEN[m[i]]]);
  }
  return out;
}
const tuilesPhen = mot => `<div class="tuiles">${phenicien(mot).map(([l, n]) => `<div><svg viewBox="0 0 20 24" aria-hidden="true"><path d="${PHEN[n][0]}"/></svg><b>${PHEN[n][1]}</b><span>${l}</span></div>`).join('') || '<p>Écris un mot avec des lettres.</p>'}</div>`;
/* Bras de Chappe : code simplifié, inventé pour la démonstration (le vrai code utilisait un livre de mots) */
const brasDe = c => { const n = c.charCodeAt(0) - 65; return [(n % 4) * 45, Math.floor(n / 4) * 45 + 45, (n * 3 % 8) * 45]; };
const tourChappe = (r, a, b) => `<g class="chappe"><path d="M-3 60V0H3V60Z"/><g class="regul" style="transform:rotate(${r}deg)"><path class="bras" d="M-26 0H26"/><g transform="translate(-26 0)"><path class="aile" style="transform:rotate(${a}deg)" d="M0 0V-17"/></g><g transform="translate(26 0)"><path class="aile" style="transform:rotate(${b}deg)" d="M0 0V-17"/></g></g></g>`;

const SCENES = {
machine: {
  titre: 'La machine à messages', ar: 'آلة الرسائل', aide: 'Écris un mot. Regarde comment chaque époque peut le transmettre.', aideAr: 'اكتب كلمة وشاهد كيف يمكن لكل عصر أن ينقلها.',
  monter(b) {
    b.innerHTML = `<label class="champ">Ton mot <input id="motMachine" maxlength="9" value="SALAM" autocomplete="off" spellcheck="false"></label><div class="medias"></div>`;
    const inp = $('input', b), z = $('.medias', b);
    const dessine = () => {
      const m = sansAccent(inp.value).replace(/[^A-Z]/g, '') || 'SALAM';
      z.innerHTML = `
      <div><h4>Alphabet phénicien <small>vers −1 500</small></h4>${tuilesPhen(m)}<p>On lit de droite à gauche, et on n’écrit presque pas les voyelles, comme en arabe.</p></div>
      <div><h4>Tours de Chappe <small>1794</small></h4><svg class="rangee" viewBox="0 0 ${m.length * 84} 104">${[...m].map((c, i) => `<g transform="translate(${i * 84 + 42} 44)">${tourChappe(...brasDe(c))}</g>`).join('')}</svg><p>Code simplifié pour la démonstration.</p></div>
      <div><h4>Code Morse <small>1837</small></h4><div class="morse">${[...m].map(c => `<span>${[...MORSE[c]].map(x => `<i class="${x === '.' ? 'pt' : 'tr'}"></i>`).join('')}<b>${c}</b></span>`).join('')}</div><button data-jouer>Écouter en Morse</button></div>
      <div><h4>Bits <small>depuis 1948</small></h4><div class="bits">${[...m].map(c => `<span>${c.charCodeAt(0).toString(2).padStart(8, '0').replace(/1/g, '<i class="un">1</i>').replace(/0(?![^<]*>)/g, '<i>0</i>')}<b>${c}</b></span>`).join('')}</div><p>${m.length} lettres = ${m.length * 8} bits.</p></div>`;
      $('[data-jouer]', z).onclick = () => jouerMorse(m);
    };
    inp.oninput = dessine; dessine();
  }
},
grotte: {
  titre: 'Entre dans la grotte', ar: 'ادخل الكهف', aide: 'Déplace la torche avec la souris ou le doigt. Trouve les cinq dessins.', aideAr: 'حرّك المشعل بالفأرة أو بالإصبع، وابحث عن الرسوم الخمسة.',
  monter(b) {
    const mains = 'M0 0C-9 -2 -12 -12 -11 -20L-19 -28C-22 -32 -17 -35 -14 -32L-8 -26 -11 -45C-11 -50 -5 -50 -4 -45L-2 -29 0 -49C1 -54 7 -53 6 -48L5 -29 11 -45C13 -49 18 -47 16 -42L10 -25 17 -34C20 -38 24 -34 22 -31L12 -13C10 -4 7 1 0 0Z';
    const dessins = [
      [160, 150, 'Une main : « j’étais là ». Le symbole laisse une trace.', 'يد: «كنتُ هنا». الرمز يترك أثرا.', `<path class="ocre" d="M-34 6C-44 -30 -30 -62 0 -64 34 -62 42 -28 32 4 20 18 -20 18 -34 6Z"/><path class="roche" d="${mains}"/>`],
      [400, 130, 'Un bison : où est la proie ? L’information aide le groupe à vivre.', 'ثور بيسون: أين الفريسة؟ المعلومة تساعد المجموعة على العيش.', '<path class="ocre" d="M-78 22C-82 -8 -62 -34 -30 -36 -8 -52 26 -50 42 -30 58 -30 72 -20 76 -4 80 10 70 20 60 18L52 12 46 24 48 52H38L32 28C12 34 -14 32 -34 26L-40 52H-50L-50 26 -62 18 -66 50H-75Z"/><path class="trait" d="M60 -24C66 -36 78 -38 82 -30M50 -28C54 -42 64 -46 70 -42M-78 14C-90 22 -88 36 -92 42"/><circle class="roche" cx="62" cy="-6" r="2.6"/>'],
      [640, 170, 'Un cheval : les dessins sont organisés, comme une grammaire.', 'حصان: الرسوم منظمة مثل قواعد اللغة.', '<path class="noir" d="M-62 8C-60 -16 -34 -22 -4 -18 14 -20 24 -34 34 -50L42 -58 44 -48C58 -42 66 -30 70 -20L62 -12 46 -20C44 -4 38 8 32 16L36 48H28L20 18C2 22 -20 22 -36 16L-40 48H-48L-50 14C-58 20 -66 34 -74 40 -74 24 -68 14 -62 8Z"/>'],
      [260, 300, 'Des traits et des points : compter, noter, se souvenir.', 'خطوط ونقاط: العدّ والتسجيل والتذكّر.', '<path class="trait" d="M-60 -20V16M-46 -22V14M-32 -20V16M-18 -22V14"/><circle class="ocre" cx="6" cy="-12" r="6"/><circle class="ocre" cx="26" cy="-6" r="6"/><circle class="ocre" cx="46" cy="-12" r="6"/><circle class="ocre" cx="16" cy="10" r="6"/><circle class="ocre" cx="38" cy="12" r="6"/>'],
      [540, 310, 'Un groupe qui danse : l’émotion partagée unit les hommes.', 'مجموعة ترقص: الشعور المشترك يوحّد الناس.', [-60, -20, 20, 60].map((x, i) => `<g transform="translate(${x} ${i % 2 * 6})"><circle class="ocre" cy="-34" r="7"/><path class="trait" d="M0 -27V0L-9 22M0 0 9 22M-18 -${i % 2 ? 30 : 12} 0 -20 18 -${i % 2 ? 12 : 30}"/></g>`).join('')]
    ];
    b.innerHTML = `<div class="grotte" tabindex="0" role="application" aria-label="Grotte. Utilise les flèches pour bouger la torche.">
      <svg viewBox="0 0 800 400"><defs><radialGradient id="lueur"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <mask id="torche"><rect width="800" height="400" fill="#1c1c1c"/><circle id="halo" cx="400" cy="200" r="150" fill="url(#lueur)"/></mask></defs>
      <rect width="800" height="400" fill="#140c14"/><g mask="url(#torche)"><rect width="800" height="400" fill="#e2a35c"/>
      <path d="M0 0H800V40C700 80 640 30 540 52 420 80 350 24 230 58 130 84 60 40 0 78Z" fill="#a8622f"/><path d="M0 400V350C120 330 190 372 320 356 460 338 560 374 680 352 740 344 780 356 800 348V400Z" fill="#a8622f"/><path d="M90 90C130 180 70 240 110 330M730 70C690 150 760 230 710 330" fill="none" stroke="#c4803f" stroke-width="9"/>
      ${dessins.map(([x, y, , , d], i) => `<g data-d="${i}" transform="translate(${x} ${y})">${d}</g>`).join('')}</g></svg></div>
      <p class="dit" aria-live="polite">Cherche dans le noir…</p><p class="compte">0 dessin trouvé sur 5</p>`;
    const g = $('.grotte', b), h = $('#halo', b), vus = new Set(); let x = 400, y = 200, cx = 400, cy = 225;
    const va = e => { const r = g.getBoundingClientRect(); cx = (e.clientX - r.left) / r.width * 800; cy = (e.clientY - r.top) / r.height * 400; };
    g.onpointermove = va; g.onpointerdown = va;
    g.onkeydown = e => { const d = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -40], ArrowDown: [0, 40] }[e.key]; if (d) { e.preventDefault(); cx = borne(cx + d[0], 0, 800); cy = borne(cy + d[1], 0, 400); } };
    let actuel = -1;
    boucle(b, (dt, t) => {
      x += (cx - x) * Math.min(1, dt * 9); y += (cy - y) * Math.min(1, dt * 9);
      h.setAttribute('cx', x); h.setAttribute('cy', y); h.setAttribute('r', 150 + (mouvement ? Math.sin(t * 9) * 3 + Math.sin(t * 23) * 2 : 0));
      const i = dessins.findIndex(d => Math.hypot(d[0] - x, d[1] - 15 - y) < 62);
      if (i >= 0 && i !== actuel) {
        actuel = i; vus.add(i); $('.dit', b).innerHTML = `${dessins[i][2]}<span lang="ar" dir="rtl">${dessins[i][3]}</span>`;
        $('.compte', b).textContent = vus.size === 5 ? 'Bravo, tu as trouvé les cinq dessins.' : `${vus.size} dessin${vus.size > 1 ? 's' : ''} trouvé${vus.size > 1 ? 's' : ''} sur 5`;
      }
    });
  }
},
quipu: {
  titre: 'Écris un nombre avec des nœuds', ar: 'اكتب عددا بالعُقد', aide: 'Choisis un nombre. Chaque étage de la corde est un chiffre : centaines, dizaines, unités.', aideAr: 'اختر عددا. كل مستوى من الحبل يمثّل رقما: المئات ثم العشرات ثم الآحاد.',
  monter(b) {
    b.innerHTML = `<label class="champ">Nombre <output>253</output><input id="nbQuipu" type="range" min="1" max="999" value="253"></label><svg viewBox="0 0 700 330" class="quipu"></svg><p class="dit"></p>`;
    const inp = $('input', b), svg = $('svg', b);
    const dessine = () => {
      const n = +inp.value, c = [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10], noms = ['centaine', 'dizaine', 'unité'];
      $('output', b).textContent = n;
      let s = '<path class="corde grosse" d="M20 34C200 20 500 48 680 32"/>';
      [90, 160, 560, 630].forEach((x, i) => s += `<path class="corde fine${i % 2}" d="M${x} 34C${x - 8} 120 ${x + 10} 200 ${x} ${270 + i * 8}"/>`);
      s += '<path class="corde" d="M350 34V315"/>';
      c.forEach((k, e) => {
        const y0 = 62 + e * 88;
        for (let j = 0; j < k; j++) s += `<ellipse class="noeud" cx="350" cy="${y0 + j * 8.4}" rx="${e === 2 ? 12 : 9}" ry="4.6"/>`;
        s += `<text x="385" y="${y0 + 30}"><tspan class="gros">${k}</tspan> ${noms[e]}${k > 1 ? 's' : ''}</text>`;
      });
      svg.innerHTML = s;
      $('.dit', b).innerHTML = `${c[0]} × 100 + ${c[1]} × 10 + ${c[2]} = <b>${n}</b>. Une corde garde donc une donnée, sans alphabet.<span lang="ar" dir="rtl">الحبل يحفظ معلومة بدون أبجدية.</span>`;
    };
    inp.oninput = dessine; dessine();
  }
},
phenicien: {
  titre: 'Ton prénom en phénicien', ar: 'اسمك بالفينيقية', aide: 'Compare la lettre phénicienne, sa cousine arabe et la lettre latine.', aideAr: 'قارن الحرف الفينيقي بقريبه العربي وبالحرف اللاتيني.',
  monter(b) {
    b.innerHTML = `<label class="champ">Ton prénom <input id="prenom" maxlength="14" value="Hannibal" autocomplete="off" spellcheck="false"></label><div class="grand"></div><p class="dit">Vingt-deux signes suffisent pour tout écrire. C’est pourquoi beaucoup plus de gens peuvent apprendre.<span lang="ar" dir="rtl">اثنتان وعشرون علامة تكفي لكتابة كل شيء، لذلك صار التعلّم أسهل بكثير.</span></p><p class="mini">Tracés simplifiés. Les voyelles à l’intérieur du mot ne s’écrivent pas.</p>`;
    const f = () => $('.grand', b).innerHTML = tuilesPhen($('input', b).value);
    $('input', b).oninput = f; f();
  }
},
papier: {
  titre: 'Le voyage du papier', ar: 'رحلة الورق', aide: 'Avance d’étape en étape.', aideAr: 'تقدّم مرحلة بعد مرحلة.',
  monter(b) {
    const E = [['Chine', '105', 'Cai Lun améliore le papier fait avec des plantes.', 'تساي لون يحسّن الورق المصنوع من النباتات.'], ['Samarcande', 'après 751', 'Après la bataille de Talas, le papier entre dans le monde arabo-musulman.', 'بعد معركة طلاس، يدخل الورق العالم العربي الإسلامي.'], ['Bagdad et Damas', 'ensuite', 'Le papier aide les savants à copier et à traduire.', 'يساعد الورق العلماء على النسخ والترجمة.'], ['Fès et Cordoue', 'ensuite', 'Il traverse le Maghreb et arrive en al-Andalus.', 'يعبر المغرب العربي ويصل إلى الأندلس.'], ['Europe', 'XIIe siècle', 'Il entre par al-Andalus et par la Sicile. Trois siècles plus tard, Gutenberg l’utilise.', 'يدخل عبر الأندلس وصقلية. وبعد ثلاثة قرون يستعمله غوتنبرغ.']];
    b.innerHTML = `<div class="route"><div class="fil"><i></i><svg class="feuille" viewBox="0 0 40 48" aria-hidden="true"><path d="M4 2H28L38 12V46H4Z" fill="#fff"/><path d="M28 2V12H38Z" fill="#9bd3f2"/><path d="M10 20H31M10 27H31M10 34H24" stroke="#241433" stroke-width="2.5"/></svg></div>${E.map((e, i) => `<button data-i="${i}"><b>${e[0]}</b><span>${e[1]}</span></button>`).join('')}</div><p class="dit" aria-live="polite"></p><div class="barre"><button data-suite class="fort">Étape suivante</button></div>`;
    let k = 0;
    const va = i => {
      k = i; $('.fil', b).style.setProperty('--p', k / 4);
      $$('[data-i]', b).forEach((x, j) => { x.classList.toggle('fait', j <= k); x.setAttribute('aria-current', j === k); });
      $('.dit', b).innerHTML = `<b>${E[k][0]}, ${E[k][1]}.</b> ${E[k][2]}<span lang="ar" dir="rtl">${E[k][3]}</span>`;
      $('[data-suite]', b).textContent = k === 4 ? 'Recommencer' : 'Étape suivante';
    };
    $$('[data-i]', b).forEach(x => x.onclick = () => va(+x.dataset.i)); $('[data-suite]', b).onclick = () => va((k + 1) % 5); va(0);
  }
},
chappe: {
  titre: 'De Paris à Lille, de tour en tour', ar: 'من باريس إلى ليل، من برج إلى برج', aide: 'Envoie un ordre. Puis ajoute du brouillard, ou cache le livre de code.', aideAr: 'أرسل أمرا، ثم أضف الضباب أو أخفِ كتاب الشفرة.',
  monter(b) {
    const mots = ['VICTOIRE', 'ATTENDEZ', 'ALERTE'];
    b.innerHTML = `<svg viewBox="0 0 800 270" class="vue"><path d="M0 200C100 150 170 190 260 178 380 160 450 200 560 176 660 158 730 184 800 166V270H0Z" fill="#5b2a4f"/><path d="M0 232C160 206 300 246 460 224 600 206 700 236 800 220V270H0Z" fill="#3b1c41"/>
      ${[80, 240, 400, 560, 720].map((x, i) => `<g transform="translate(${x} 96)"><path d="M-15 124V62H15V124Z" fill="#fff"/><path d="M-19 62H19L0 48Z" fill="#f0573f"/><path d="M-5 124V104H5V124Z" fill="#241433"/><g data-t="${i}">${tourChappe(0, 180, 180)}</g></g>`).join('')}
      <g class="brume" opacity="0"><ellipse cx="400" cy="110" rx="190" ry="60"/><ellipse cx="330" cy="150" rx="150" ry="48"/><ellipse cx="500" cy="150" rx="170" ry="50"/></g>
      <text x="80" y="256" text-anchor="middle">Paris</text><text x="720" y="256" text-anchor="middle">Lille</text></svg>
      <div class="barre">${mots.map(m => `<button data-m="${m}">${m[0] + m.slice(1).toLowerCase()}</button>`).join('')}<label class="case"><input type="checkbox" id="brume"> Brouillard</label><label class="case"><input type="checkbox" id="livre" checked> Lille a le livre de code</label></div><p class="dit" aria-live="polite">Paris attend ton ordre.</p>`;
    const tours = $$('[data-t]', b), dit = (f, a) => $('.dit', b).innerHTML = `${f}<span lang="ar" dir="rtl">${a}</span>`;
    const pose = (i, p) => { const g = tours[i]; $('.regul', g).style.transform = `rotate(${p[0]}deg)`; $$('.aile', g).forEach((a, j) => a.style.transform = `rotate(${p[j + 1]}deg)`); g.classList.toggle('actif', p !== REPOS); };
    const REPOS = [0, 180, 180]; let env = null;
    $('#brume', b).onchange = e => $('.brume', b).setAttribute('opacity', e.target.checked ? .93 : 0);
    $$('[data-m]', b).forEach(x => x.onclick = () => { env = { m: x.dataset.m, t: 0, k: -1 }; tours.forEach((_, i) => pose(i, REPOS)); dit('Le signal part de Paris…', 'تنطلق الإشارة من باريس…'); });
    boucle(b, dt => {
      if (!env) return; env.t += dt; const k = Math.floor(env.t / .7);
      if (k === env.k) return; env.k = k; const p = brasDe(env.m[0]).map((v, i) => v + env.m.length * i * 9);
      if (k === 2 && $('#brume', b).checked) { dit('La troisième tour est dans le brouillard. Le signal est perdu : c’est la faiblesse du système.', 'البرج الثالث في الضباب، فضاعت الإشارة: هذا ضعف النظام.'); env = null; return; }
      if (k < 5) pose(k, p);
      else { if ($('#livre', b).checked) dit(`Lille ouvre le livre de code et lit : « ${env.m} ». Une position suffit pour un mot entier.`, 'تفتح ليل كتاب الشفرة وتقرأ الكلمة. وضعية واحدة تكفي لكلمة كاملة.'); else dit('Lille voit la position, mais ne comprend rien. Sans code partagé, il n’y a pas de communication.', 'ترى ليل الوضعية لكنها لا تفهم شيئا. بدون شفرة مشتركة لا يوجد تواصل.'); env = null; }
    });
  }
},
presse: {
  titre: 'Copier ou imprimer ?', ar: 'النسخ أم الطباعة؟', aide: 'Lance le temps et compare les trois méthodes.', aideAr: 'شغّل الزمن وقارن بين الطرق الثلاث.',
  monter(b) {
    const L = [['Un copiste', 'ناسخ واحد', .5, 'Il écrit tout à la main.'], ['La pecia', 'نظام الكراسات', 2, 'Quatre copistes en parallèle.'], ['La presse', 'المطبعة', 26, 'Les lettres en métal servent encore et encore.']];
    b.innerHTML = `<div class="ateliers">${L.map((l, i) => `<div><h4>${l[0]} <span lang="ar">${l[1]}</span></h4><canvas data-c="${i}" height="170"></canvas><p><b data-n="${i}">0</b> livres. ${l[3]}</p></div>`).join('')}</div><div class="barre"><button class="fort" data-go>Lancer le temps</button></div><p class="mini">Ces vitesses donnent une image. Ce ne sont pas des mesures historiques.</p>`;
    let t = 0, marche = false; const go = $('[data-go]', b), couleurs = ['#f0573f', '#ffd23f', '#9bd3f2', '#fff'];
    const dessine = () => L.forEach((l, i) => {
      const c = $(`[data-c="${i}"]`, b), n = Math.floor(l[2] * t); $(`[data-n="${i}"]`, b).textContent = n;
      const w = c.clientWidth || 200; if (c.width !== w) c.width = w; const x = c.getContext('2d'); x.clearRect(0, 0, w, 170);
      const par = Math.floor(w / 11); for (let k = 0; k < n; k++) { const li = Math.floor(k / par); if (li > 7) break; x.fillStyle = couleurs[(k * 7 + li) % 4]; const h = 15 + (k * 5 % 4); x.fillRect((k % par) * 11, 168 - li * 21 - h, 9, h); }
      x.fillStyle = '#ffffff55'; x.fillRect(0, 168, w, 2);
    });
    go.onclick = () => { if (t >= 12) t = 0; marche = !marche; go.textContent = marche ? 'Pause' : 'Continuer'; };
    dessine(); boucle(b, dt => { if (!marche) return; t += dt; if (t >= 12) { t = 12; marche = false; go.textContent = 'Recommencer'; } dessine(); });
  }
},
morse: {
  titre: 'Tape en Morse', ar: 'اكتب بشفرة مورس', aide: 'Appui court = point. Appui long = trait. Essaie S.O.S : trois points, trois traits, trois points.', aideAr: 'ضغطة قصيرة = نقطة، ضغطة طويلة = خط. جرّب S.O.S.',
  monter(b) {
    b.innerHTML = `<div class="ecranMorse"><output class="lu" aria-live="polite"></output><div class="cours"></div></div><svg viewBox="0 0 800 90" class="ligne"><path d="M20 80V20M780 80V20M270 84V26M530 84V26" stroke="#fff" stroke-width="6"/><path id="fil" d="M20 26Q145 52 270 32Q400 56 530 32Q655 52 780 26" fill="none" stroke="#fff" stroke-width="2.5"/><g class="impuls"></g></svg><div class="barre"><button class="manip fort">Appuie ici</button><button data-eff>Effacer</button><button data-sos>Écouter S.O.S</button></div><div class="alphabet">${Object.entries(MORSE).map(([l, c]) => `<button data-l="${l}"><b>${l}</b> ${c.replace(/\./g, '•').replace(/-/g, '—')}</button>`).join('')}</div>`;
    const inv = Object.fromEntries(Object.entries(MORSE).map(([a, c]) => [c, a])), lu = $('.lu', b), co = $('.cours', b), fil = $('#fil', b), bt = $('.manip', b);
    let code = '', deb = 0, fini = 0, pulses = [];
    const montre = () => { co.textContent = code.replace(/\./g, '•').replace(/-/g, '—') || '…'; };
    const bas = () => { if (!deb) { deb = performance.now(); bt.classList.add('on'); bip(.09, 620); } };
    const haut = () => { if (!deb) return; const d = performance.now() - deb; deb = 0; bt.classList.remove('on'); code += d < 230 ? '.' : '-'; if (d >= 230) bip(.14, 620); pulses.push({ p: 0, l: d >= 230 }); fini = performance.now(); montre(); };
    bt.onpointerdown = e => { e.preventDefault(); bt.setPointerCapture(e.pointerId); bas(); }; bt.onpointerup = bt.onpointercancel = haut;
    bt.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); bas(); } }; bt.onkeyup = e => { if (e.key === ' ' || e.key === 'Enter') haut(); };
    $('[data-eff]', b).onclick = () => { lu.textContent = ''; code = ''; montre(); }; $('[data-sos]', b).onclick = () => jouerMorse('SOS');
    $$('[data-l]', b).forEach(x => x.onclick = () => { jouerMorse(x.dataset.l); [...MORSE[x.dataset.l]].forEach((c, i) => pulses.push({ p: -i * .07, l: c === '-' })); lu.textContent = (lu.textContent + x.dataset.l).slice(-14); });
    montre(); const long = fil.getTotalLength();
    boucle(b, dt => {
      if (code && !deb && performance.now() - fini > 750) { lu.textContent = (lu.textContent + (inv[code] || '?')).slice(-14); code = ''; montre(); }
      pulses.forEach(p => p.p += dt * .8); pulses = pulses.filter(p => p.p < 1);
      $('.impuls', b).innerHTML = pulses.filter(p => p.p > 0).map(p => { const q = fil.getPointAtLength(p.p * long); return `<rect x="${q.x - (p.l ? 15 : 5)}" y="${q.y - 5}" width="${p.l ? 30 : 10}" height="10" rx="5" fill="#ffd23f"/>`; }).join('');
    });
  }
},
foule: {
  titre: 'Fabrique une foule', ar: 'اصنع حشدا', aide: 'Chaque trait est une personne avec sa direction. Change les trois mécanismes et regarde l’unité mentale.', aideAr: 'كل سهم شخص له اتجاهه. غيّر الآليات الثلاث وراقب «الوحدة الذهنية».',
  monter(b) {
    b.innerHTML = `<canvas class="foule"></canvas><div class="jauge"><span>Unité mentale <b>0 %</b></span><i></i></div>
    <div class="reglages">${[['an', 'Anonymat', 'إخفاء الهوية', 10], ['co', 'Contagion', 'العدوى', 5], ['su', 'Suggestibilité', 'القابلية للإيحاء', 5]].map(r => `<label>${r[1]} <span lang="ar">${r[2]}</span><input type="range" id="f-${r[0]}" max="100" value="${r[3]}"></label>`).join('')}</div>
    <div class="barre"><button data-p="rue">Passants dans la rue</button><button data-p="foule">Foule psychologique</button><button data-p="num">Foule numérique, à distance</button><button data-meneur aria-pressed="false">Ajouter un meneur</button></div><p class="dit" aria-live="polite"></p><p class="mini">Modèle très simplifié, fait pour comprendre l’idée de Le Bon. Ce n’est pas une mesure scientifique.</p>`;
    const c = $('canvas', b), x = c.getContext('2d'), N = 130, va = id => +$('#f-' + id, b).value / 100;
    const G = Array.from({ length: N }, (_, i) => ({ x: Math.random(), y: Math.random(), a: Math.random() * 6.283, v: Math.random() * 6.283, amis: Array.from({ length: 7 }, () => Math.floor(Math.random() * N)) }));
    let meneur = false, loin = false, W = 0, H = 330, cible = 0, unite = 0;
    const DIT = { rue: ['Les gens marchent ensemble, mais chacun pense seul. Ce n’est pas une foule psychologique.', 'يمشي الناس معا لكن كل واحد يفكر وحده. هذا ليس حشدا نفسيا.'], foule: ['L’anonymat enlève la responsabilité. L’émotion passe de l’un à l’autre. Tout le monde prend la même direction.', 'إخفاء الهوية يزيل المسؤولية، وينتقل الشعور من شخص إلى آخر، فيتجه الجميع نفس الاتجاه.'], num: ['Les gens sont loin et ne bougent pas. Mais les liens du réseau suffisent : la foule existe à distance.', 'الناس بعيدون ولا يتحركون، لكن روابط الشبكة تكفي: يوجد الحشد عن بعد.'], men: ['Le meneur affirme et répète. La foule le suit, surtout si la suggestibilité est forte.', 'يؤكد القائد ويكرر، فيتبعه الحشد، خاصة إذا كانت القابلية للإيحاء قوية.'] };
    const dit = k => $('.dit', b).innerHTML = `${DIT[k][0]}<span lang="ar" dir="rtl">${DIT[k][1]}</span>`;
    const P = { rue: [10, 5, 5, false], foule: [90, 85, 60, false], num: [95, 90, 60, true] };
    const preset = k => { ['an', 'co', 'su'].forEach((id, i) => $('#f-' + id, b).value = P[k][i]); loin = P[k][3]; dit(k); G.forEach(g => g.a = g.v = Math.random() * 6.283); };
    $$('[data-p]', b).forEach(z => z.onclick = () => preset(z.dataset.p));
    $('[data-meneur]', b).onclick = e => { meneur = !meneur; e.target.setAttribute('aria-pressed', meneur); e.target.textContent = meneur ? 'Retirer le meneur' : 'Ajouter un meneur'; if (meneur) dit('men'); };
    preset('rue');
    const vers = (a, t, f) => a + Math.atan2(Math.sin(t - a), Math.cos(t - a)) * f;
    boucle(b, (dt, t) => {
      const r = Math.min(2, devicePixelRatio || 1), w = c.clientWidth; if (w !== W) { W = w; H = w < 500 ? 260 : 330; c.width = W * r; c.height = H * r; c.style.height = H + 'px'; }
      x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, W, H);
      const an = va('an'), co = va('co'), su = va('su'); cible = Math.sin(t * .25) * 1.1; let sx = 0, sy = 0;
      for (const g of G) {
        let mx = 0, my = 0, n = 0;
        if (loin) for (const j of g.amis) { mx += Math.cos(G[j].a); my += Math.sin(G[j].a); n++; }
        else for (const o of G) { const dx = (o.x - g.x) * W, dy = (o.y - g.y) * H; if (dx * dx + dy * dy < 5200) { mx += Math.cos(o.a); my += Math.sin(o.a); n++; } }
        g.v += (Math.random() - .5) * dt * 3;
        let a = vers(g.a, g.v, (1 - an) * dt * 3);
        if (n) a = vers(a, Math.atan2(my, mx), co * co * dt * 7);
        if (meneur) a = vers(a, cible, su * dt * 6);
        g.a = a + (Math.random() - .5) * dt * 4 * (1 - co * .7);
        if (!loin) { g.x = (g.x + Math.cos(g.a) * dt * 46 / W + 1) % 1; g.y = (g.y + Math.sin(g.a) * dt * 46 / H + 1) % 1; }
        sx += Math.cos(g.a); sy += Math.sin(g.a);
      }
      if (loin) { x.strokeStyle = '#ffffff1f'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i < N; i++) for (const j of G[i].amis.slice(0, 2)) { x.moveTo(G[i].x * W, G[i].y * H); x.lineTo(G[j].x * W, G[j].y * H); } x.stroke(); }
      const dir = Math.atan2(sy, sx); unite += (Math.hypot(sx, sy) / N - unite) * Math.min(1, dt * 4);
      for (const g of G) {
        const d = Math.abs(Math.atan2(Math.sin(g.a - dir), Math.cos(g.a - dir))); x.strokeStyle = unite > .45 && d < .7 ? '#ffd23f' : '#9bd3f2'; x.fillStyle = x.strokeStyle; x.lineWidth = 3.2; x.lineCap = 'round';
        const X = g.x * W, Y = g.y * H; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(g.a) * 13, Y + Math.sin(g.a) * 13); x.stroke(); x.beginPath(); x.arc(X, Y, 4.2, 0, 7); x.fill();
      }
      if (meneur) { const X = W / 2, Y = H / 2; x.fillStyle = '#f0573f'; x.strokeStyle = '#f0573f'; x.lineWidth = 8; x.beginPath(); x.arc(X, Y, 12, 0, 7); x.fill(); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(cible) * 40, Y + Math.sin(cible) * 40); x.stroke(); x.lineWidth = 2; x.globalAlpha = 1 - (t % 1.4) / 1.4; x.beginPath(); x.arc(X, Y, 12 + (t % 1.4) * 80, 0, 7); x.stroke(); x.globalAlpha = 1; }
      $('.jauge b', b).textContent = Math.round(unite * 100) + ' %'; $('.jauge i', b).style.setProperty('--v', unite);
    });
  }
},
diffusion: {
  titre: 'Un émetteur, des millions de foyers', ar: 'مُرسِل واحد وملايين البيوت', aide: 'Choisis un média et envoie une émotion.', aideAr: 'اختر وسيلة وأرسل شعورا.',
  monter(b) {
    const M = { radio: ['Radio', 'Le son arrive partout en même temps. Des inconnus se sentent ensemble : « communautés imaginées » (Anderson).', 'يصل الصوت إلى كل مكان في نفس الوقت، فيشعر الغرباء أنهم معا.'], cinema: ['Cinéma', 'Le public est réuni dans le noir. L’émotion est plus forte : « machine à rêves collectifs » (Morin).', 'يجتمع الجمهور في الظلام فتكون العاطفة أقوى.'], tele: ['Télévision', 'Le son et l’image entrent à la maison. L’émotion passe avant l’analyse (Postman).', 'يدخل الصوت والصورة إلى البيت، وتسبق العاطفة التحليل.'] };
    const maisons = Array.from({ length: 34 }, (_, i) => ({ x: 40 + (i % 12) * 65 + (Math.floor(i / 12) % 2) * 30, y: 150 + Math.floor(i / 12) * 56 })).filter(m => Math.abs(m.x - 400) > 50 && m.x < 780);
    b.innerHTML = `<svg viewBox="0 0 800 310" class="vue"><rect y="128" width="800" height="182" fill="#3b1c41"/><g class="ondes"></g>${maisons.map((m, i) => `<g data-h="${i}" class="maison" transform="translate(${m.x} ${m.y})"><path d="M-15 32V8L0 -5 15 8V32Z"/><path class="fen" d="M-7 12H7V23H-7Z"/></g>`).join('')}<path d="M400 40 372 296H380L400 110 420 296H428ZM384 190H416M380 236H420" fill="#fff" stroke="#fff" stroke-width="4"/><circle cx="400" cy="38" r="10" fill="#f0573f"/></svg>
    <div class="barre">${Object.entries(M).map(([k, m]) => `<button data-k="${k}">${m[0]}</button>`).join('')}</div><p class="dit" aria-live="polite"></p>`;
    let o = [], k = 'radio', el = $$('[data-h]', b), t = 0;
    const lance = z => { k = z; o = [0]; t = 0; el.forEach(e => e.classList.remove('on')); $$('[data-k]', b).forEach(e => e.setAttribute('aria-pressed', e.dataset.k === k)); $('.dit', b).innerHTML = `${M[k][1]}<span lang="ar" dir="rtl">${M[k][2]}</span>`; };
    $$('[data-k]', b).forEach(z => z.onclick = () => lance(z.dataset.k)); lance('radio');
    boucle(b, dt => {
      t += dt; if (o.length < 4 && t > o.length * .5) o.push(0); const max = k === 'cinema' ? 190 : 560;
      o = o.map(r => r + dt * 240); if (o.every(r => r > max + 200)) { o = [0]; t = 0; }
      $('.ondes', b).innerHTML = o.filter(r => r > 0 && r < max).map(r => `<circle cx="400" cy="38" r="${r}" fill="none" stroke="#ffd23f" stroke-width="4" opacity="${1 - r / max}"/>`).join('');
      const r0 = Math.max(...o); el.forEach((e, i) => { const d = Math.hypot(maisons[i].x - 400, maisons[i].y - 38); if (d < r0 && d < max) e.classList.add('on'); });
    });
  }
},
shannon: {
  titre: 'Le modèle de Shannon avec du bruit', ar: 'نموذج شانون مع التشويش', aide: 'Écris un message, augmente le bruit, puis active la répétition pour corriger les erreurs.', aideAr: 'اكتب رسالة، زد التشويش، ثم فعّل التكرار لتصحيح الأخطاء.',
  monter(b) {
    b.innerHTML = `<label class="champ">Message <input id="msgShannon" maxlength="20" value="RENDEZ-VOUS DEMAIN" autocomplete="off"></label>
    <div class="chaine">${[['Source', 'المصدر', 'a une idée'], ['Émetteur', 'المُرسِل', 'la transforme en signal'], ['Canal', 'القناة', 'transporte, avec du bruit'], ['Récepteur', 'المستقبِل', 'décode le signal'], ['Destinataire', 'المرسَل إليه', 'comprend']].map(e => `<div><b>${e[0]}</b><span lang="ar">${e[1]}</span><small>${e[2]}</small></div>`).join('')}<i class="point"></i></div>
    <div class="recu"><span>Message reçu</span><output aria-live="polite"></output></div>
    <div class="reglages"><label>Bruit <output class="pb"></output><input type="range" id="bruit" max="40" value="12"></label><label class="case"><input type="checkbox" id="corr"> Envoyer trois fois et garder la majorité</label></div><div class="barre"><button class="fort" data-env>Envoyer</button></div><p class="dit" aria-live="polite"></p>`;
    let p = 0, mot = ''; const lettres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', br = $('#bruit', b);
    const passe = c => c !== ' ' && Math.random() < br.value / 100 ? lettres[Math.floor(Math.random() * 26)] : c;
    const envoyer = () => { p = 0; mot = $('#msgShannon', b).value.toUpperCase(); $('.recu output', b).textContent = '…'; $('.dit', b).textContent = ''; };
    br.oninput = () => $('.pb', b).textContent = br.value + ' %'; br.oninput(); $('[data-env]', b).onclick = envoyer; envoyer();
    boucle(b, dt => {
      if (p >= 1) return; p = Math.min(1, p + dt / 2.4); $('.point', b).style.setProperty('--p', p); if (p < 1) return;
      const corr = $('#corr', b).checked; let faux = 0;
      $('.recu output', b).innerHTML = [...mot].map(c => { let r = passe(c); if (corr) { const v = [r, passe(c), passe(c)]; r = v[1] === v[2] ? v[1] : r; } if (r !== c) faux++; return r === c ? echap(r) : `<mark>${echap(r)}</mark>`; }).join('');
      $('.dit', b).innerHTML = faux ? `${faux} lettre${faux > 1 ? 's' : ''} abîmée${faux > 1 ? 's' : ''} par le bruit. ${corr ? 'La répétition aide, mais elle ne fait pas de miracle.' : 'Active la répétition : c’est l’idée des codes correcteurs.'}<span lang="ar" dir="rtl">أفسد التشويش بعض الحروف. التكرار يساعد على التصحيح.</span>` : 'Le message est arrivé sans erreur. Le niveau technique est réussi. Mais est-il compris ? C’est le niveau sémantique.<span lang="ar" dir="rtl">وصلت الرسالة دون خطأ. لكن هل فُهمت؟ هذا هو المستوى الدلالي.</span>';
    });
  }
},
thermostat: {
  titre: 'Le feedback de Wiener', ar: 'التغذية الراجعة عند فينر', aide: 'Choisis la température voulue. Ouvre la fenêtre. Puis coupe le feedback.', aideAr: 'اختر الحرارة المطلوبة، افتح النافذة، ثم أوقف التغذية الراجعة.',
  monter(b) {
    b.innerHTML = `<canvas class="courbe" height="190"></canvas><div class="reglages"><label>Objectif <output class="obj"></output><input type="range" id="obj" min="15" max="27" value="21"></label></div><div class="barre"><button data-f aria-pressed="false">Ouvrir la fenêtre</button><button data-b aria-pressed="true">Feedback actif</button></div><p class="dit"></p>`;
    const c = $('canvas', b), x = c.getContext('2d'), h = []; let T = 16, fen = false, fb = true, chauffe = .4, n = 0;
    $('[data-f]', b).onclick = e => { fen = !fen; e.target.setAttribute('aria-pressed', fen); e.target.textContent = fen ? 'Fermer la fenêtre' : 'Ouvrir la fenêtre'; };
    $('[data-b]', b).onclick = e => { fb = !fb; e.target.setAttribute('aria-pressed', fb); e.target.textContent = fb ? 'Feedback actif' : 'Feedback coupé'; };
    boucle(b, dt => {
      const o = +$('#obj', b).value; $('.obj', b).textContent = o + ' °C'; if (fb) chauffe = borne((o - T) * .5 + (o - 10) * .1 + (fen ? 1.2 : 0), 0, 4);
      T += dt * (chauffe * 1.6 - (T - 10) * (fen ? .3 : .16)); h.push(T); if (h.length > 420) h.shift();
      const w = c.clientWidth; if (c.width !== w) c.width = w; const Y = v => 180 - (v - 8) / 24 * 170; x.clearRect(0, 0, w, 190);
      x.strokeStyle = '#ffd23f'; x.setLineDash([7, 7]); x.lineWidth = 2; x.beginPath(); x.moveTo(0, Y(o)); x.lineTo(w, Y(o)); x.stroke(); x.setLineDash([]);
      x.strokeStyle = '#9bd3f2'; x.lineWidth = 4; x.beginPath(); h.forEach((v, i) => x.lineTo(i / 420 * (w - 74), Y(v))); x.stroke();
      x.fillStyle = '#fff'; x.font = '700 17px "Readex Pro", sans-serif'; x.fillText(T.toFixed(1) + ' °C', (h.length - 1) / 420 * (w - 74) + 8, Y(T) + 6);
      if (++n % 20 === 1) $('.dit', b).innerHTML = fb ? 'Le système mesure la température, compare avec l’objectif et corrige.<span lang="ar" dir="rtl">يقيس النظام الحرارة ويقارنها بالهدف ثم يصحّح.</span>' : 'Sans retour, le système ne sait pas s’il se trompe. Change l’objectif : rien ne se passe.<span lang="ar" dir="rtl">بدون رجوع، لا يعرف النظام أنه يخطئ. غيّر الهدف: لا يحدث شيء.</span>';
    });
  }
},
paquets: {
  titre: 'Un réseau qui résiste', ar: 'شبكة تصمد', aide: 'Envoie le message, puis clique sur des nœuds pour les couper.', aideAr: 'أرسل الرسالة ثم انقر على العُقد لتعطيلها.',
  monter(b) {
    const P = [[60, 150], [200, 60], [200, 240], [340, 150], [400, 40], [400, 262], [520, 150], [620, 60], [620, 240], [740, 150]], L = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 6], [3, 4], [3, 5], [4, 7], [5, 8], [6, 7], [6, 8], [7, 9], [8, 9]];
    b.innerHTML = `<svg viewBox="0 0 800 300" class="vue reseau">${L.map(([i, j]) => `<path data-l="${i}-${j}" d="M${P[i]}L${P[j]}"/>`).join('')}<g class="pk"></g>${P.map((p, i) => `<g data-n="${i}" transform="translate(${p})" ${i % 9 ? 'tabindex="0" role="button" aria-label="Nœud ' + i + '"' : ''}><circle r="${i % 9 ? 19 : 27}"/><text y="6">${i === 0 ? 'Toi' : i === 9 ? 'Ami' : i}</text></g>`).join('')}</svg><div class="recu"><span>Message reçu</span><output></output></div><div class="barre"><button class="fort" data-e>Envoyer « BONJOUR »</button><button data-r>Réparer le réseau</button></div><p class="dit" aria-live="polite">Le message est coupé en sept paquets. Chaque paquet choisit son chemin.<span lang="ar" dir="rtl">تُقسم الرسالة إلى سبع حزم، وكل حزمة تختار طريقها.</span></p>`;
    const mort = new Set(), M = 'BONJOUR'; let pk = [], recu = [];
    const chemin = (d) => { const f = [[d]], vu = new Set([d]); while (f.length) { const c = f.shift(), n = c.at(-1); if (n === 9) return c; L.flatMap(([i, j]) => i === n ? [j] : j === n ? [i] : []).filter(v => !vu.has(v) && !mort.has(v)).sort(() => Math.random() - .5).forEach(v => { vu.add(v); f.push([...c, v]); }); } return null; };
    const etat = () => { $$('[data-n]', b).forEach(g => g.classList.toggle('mort', mort.has(+g.dataset.n))); $$('[data-l]', b).forEach(l => l.classList.toggle('mort', l.dataset.l.split('-').some(n => mort.has(+n)))); };
    const dit = (f, a) => $('.dit', b).innerHTML = `${f}<span lang="ar" dir="rtl">${a}</span>`;
    const envoi = () => { recu = Array(7).fill('·'); $('.recu output', b).textContent = recu.join(' '); if (!chemin(0)) return dit('Aucun chemin n’est possible. Il faut couper beaucoup de nœuds pour arrêter ce réseau.', 'لا يوجد أي طريق. يجب تعطيل عُقد كثيرة لإيقاف هذه الشبكة.'); pk = [...M].map((c, i) => ({ c, i, ch: chemin(0), k: 0, p: -i * .55 })); dit('Les paquets prennent des chemins différents. À l’arrivée, on les remet dans l’ordre.', 'تأخذ الحزم طرقا مختلفة، وعند الوصول تُرتّب من جديد.'); };
    $$('[data-n]', b).forEach(g => { const n = +g.dataset.n; if (n % 9 === 0) return; const f = () => { mort.has(n) ? mort.delete(n) : mort.add(n); etat(); if (mort.size) dit(chemin(0) ? 'Un nœud est tombé, mais il reste un chemin. C’est la force d’un réseau décentralisé.' : 'Le réseau est coupé en deux.', chemin(0) ? 'سقطت عقدة لكن يبقى طريق. هذه قوة الشبكة اللامركزية.' : 'انقطعت الشبكة إلى قسمين.'); }; g.onclick = f; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; });
    $('[data-e]', b).onclick = envoi; $('[data-r]', b).onclick = () => { mort.clear(); etat(); }; envoi();
    boucle(b, dt => {
      if (!pk.length) return; let s = '';
      pk = pk.filter(p => {
        p.p += dt * 1.25; if (p.p >= 1) { p.k++; p.p = 0; if (p.k >= p.ch.length - 1) { recu[p.i] = p.c; $('.recu output', b).textContent = recu.join(' '); return false; } if (mort.has(p.ch[p.k + 1]) || mort.has(p.ch[p.k])) { const n = chemin(p.ch[p.k]); if (!n) return false; p.ch = n; p.k = 0; } }
        if (p.p >= 0) { const A = P[p.ch[p.k]], B = P[p.ch[p.k + 1]], X = A[0] + (B[0] - A[0]) * p.p, Y = A[1] + (B[1] - A[1]) * p.p; s += `<g transform="translate(${X} ${Y})"><rect x="-13" y="-13" width="26" height="26"/><text y="6">${p.c}</text></g>`; } return true;
      }); $('.pk', b).innerHTML = s;
    });
  }
},
bulle: {
  titre: 'Entre dans la bulle de filtres', ar: 'ادخل فقاعة الترشيح', aide: 'Aime les publications que tu veux, et regarde ton fil se fermer.', aideAr: 'أعجب بما تريد وشاهد كيف تنغلق صفحتك.',
  monter(b) {
    const S = [['Football', 'كرة القدم', '#ffd23f'], ['Politique', 'سياسة', '#f0573f'], ['Science', 'علوم', '#9bd3f2'], ['Musique', 'موسيقى', '#f6a6c1'], ['Cuisine', 'طبخ', '#fff'], ['Jeux vidéo', 'ألعاب', '#c3a5e8']]; let w, n;
    b.innerHTML = '<div class="fil6"></div><div class="parts"></div><p class="dit" aria-live="polite"></p><div class="barre"><button data-raz>Recommencer</button></div>';
    const tire = () => { let r = Math.random() * w.reduce((a, c) => a + c); return Math.max(0, w.findIndex(v => (r -= v) < 0)); };
    const rend = () => {
      const posts = n ? Array.from({ length: 6 }, tire) : [0, 1, 2, 3, 4, 5], tot = w.reduce((a, c) => a + c), mx = Math.max(...w) / tot;
      $('.fil6', b).innerHTML = posts.map(i => `<button data-s="${i}" style="--c:${S[i][2]}"><b>${S[i][0]}</b><span lang="ar">${S[i][1]}</span><small>J’aime</small></button>`).join('');
      $('.parts', b).innerHTML = S.map((s, i) => `<i style="flex:${w[i] / tot};background:${s[2]}" title="${s[0]}"></i>`).join('');
      $('.dit', b).innerHTML = !n ? 'Au début, le fil est varié : chaque sujet a la même place.<span lang="ar" dir="rtl">في البداية المحتوى متنوع: لكل موضوع نفس المكان.</span>' : `Après ${n} « j’aime », un seul sujet a <b>${Math.round(mx * 100)} %</b> de chances d’apparaître. ${mx > .6 ? 'Tu es dans la bulle : les autres sujets disparaissent.' : 'Le fil commence à se fermer.'}<span lang="ar" dir="rtl">${mx > .6 ? 'أنت داخل الفقاعة: بقية المواضيع تختفي.' : 'بدأت الصفحة تنغلق.'}</span>`;
      $$('[data-s]', b).forEach(z => z.onclick = () => { w[+z.dataset.s] *= 1.9; n++; rend(); });
    };
    const raz = () => { w = [1, 1, 1, 1, 1, 1]; n = 0; rend(); }; $('[data-raz]', b).onclick = raz; raz();
  }
},
modele: {
  titre: 'Un tout petit modèle de langage', ar: 'نموذج لغة صغير جدا', aide: 'Il a lu seulement ce cours. Clique sur le mot suivant, ou laisse la machine choisir.', aideAr: 'قرأ هذا الدرس فقط. اختر الكلمة التالية أو دع الآلة تختار.',
  monter(b) {
    const T = {}, ajoute = (a, c) => { (T[a] ??= {})[c] = (T[a][c] || 0) + 1; };
    const textes = [...LECONS.flatMap(l => [l.idee, ...l.points.flatMap(p => [p.s, p.e])]), ...Object.values(ARGUMENTS).flatMap(a => a.p.map(x => x[0]))];
    for (const t of textes) for (const ph of t.split(/(?<=[.!?])\s+/)) { const m = ph.toLowerCase().replace(/[«»“”(),;:.!?…]/g, ' ').trim().split(/\s+/).filter(Boolean); for (let i = 0; i < m.length; i++) ajoute(m[i], m[i + 1] || '.'); }
    let ph; const suite = () => T[ph.at(-1)] || { '.': 1 };
    b.innerHTML = '<p class="phrase" aria-live="polite"></p><div class="proba"></div><div class="barre"><button class="fort" data-auto>Laisser la machine écrire</button><button data-d="le médium">« Le médium »</button><button data-d="la foule">« La foule »</button><button data-d="les algorithmes">« Les algorithmes »</button></div><p class="dit">La machine ne comprend pas. Elle calcule quel mot arrive souvent après le mot précédent. Un vrai LLM fait cela avec des milliards de textes et une méthode beaucoup plus fine.<span lang="ar" dir="rtl">الآلة لا تفهم، بل تحسب الكلمة التي تأتي غالبا بعد الكلمة السابقة.</span></p>';
    const rend = () => {
      const f = ph.at(-1) === '.', e = Object.entries(suite()).sort((a, c) => c[1] - a[1]), tot = e.reduce((a, c) => a + c[1], 0); let t = ph.join(' ').replace(' .', '.'); $('.phrase', b).textContent = t[0].toUpperCase() + t.slice(1) + (f ? '' : ' …');
      $('.proba', b).innerHTML = f ? '<p>Phrase terminée. Est-elle vraie ? La machine n’en sait rien. C’est à toi de vérifier.</p>' : e.slice(0, 5).map(([m, n]) => `<button data-m="${echap(m)}" style="--v:${n / tot}"><b>${m === '.' ? '(fin de la phrase)' : echap(m)}</b><span>${Math.round(n / tot * 100)} %</span></button>`).join('');
      $$('[data-m]', b).forEach(z => z.onclick = () => { ph.push(z.dataset.m); rend(); });
    };
    const depart = d => { ph = d.split(' '); rend(); }; let auto = false, t = 0;
    $$('[data-d]', b).forEach(z => z.onclick = () => { auto = false; depart(z.dataset.d); }); $('[data-auto]', b).onclick = () => { if (ph.at(-1) === '.') depart('le médium'); auto = true; };
    depart('le médium');
    boucle(b, dt => { if (!auto || (t += dt) < .45) return; t = 0; const e = Object.entries(suite()); let r = Math.random() * e.reduce((a, c) => a + c[1], 0); ph.push(e.find(x => (r -= x[1]) < 0)[0]); if (ph.length > 26) ph.push('.'); if (ph.at(-1) === '.') auto = false; rend(); });
  }
},
balance: {
  titre: 'Libérer ou manipuler ? La balance des médias', ar: 'تحرير أم تلاعب؟ ميزان وسائل الاتصال', aide: 'Choisis un média. Tu obtiens un argument pour et un argument contre, prêts pour ton essai.', aideAr: 'اختر وسيلة لتحصل على حجة مع وحجة ضد، جاهزتين لمقالك.',
  monter(b) {
    const M = [['L’écriture', 'الكتابة', 'L’alphabet permet à plus de gens de lire et d’écrire.', 'الأبجدية تسمح لعدد أكبر بالقراءة والكتابة.', 'Les scribes gardent le savoir pour une élite.', 'يحتفظ الكتبة بالمعرفة لنخبة.'], ['L’imprimerie', 'الطباعة', 'Les livres diffusent le savoir partout.', 'الكتب تنشر المعرفة في كل مكان.', 'Les pamphlets propagent les mêmes émotions à des milliers de gens.', 'المنشورات تنشر نفس المشاعر بين الآلاف.'], ['La radio', 'الإذاعة', 'Elle informe tout un pays en même temps.', 'تُعلم بلدا كاملا في نفس الوقت.', 'La propagande utilise la répétition et la contagion.', 'تستعمل الدعاية التكرار والعدوى.'], ['La télévision', 'التلفزيون', 'Elle fait entrer le monde dans chaque foyer.', 'تُدخل العالم إلى كل بيت.', 'Elle remplace souvent l’analyse par le spectacle.', 'كثيرا ما تعوّض التحليل بالفرجة.'], ['Les réseaux sociaux', 'شبكات التواصل', 'Chaque individu peut s’exprimer et être lu.', 'كل فرد يستطيع أن يعبّر وأن يُقرأ له.', 'Les algorithmes enferment les usagers dans des bulles.', 'الخوارزميات تحبس المستعملين في فقاعات.'], ['L’IA', 'الذكاء الاصطناعي', 'Elle aide à écrire, à traduire et à apprendre.', 'يساعد على الكتابة والترجمة والتعلّم.', 'Les deepfakes détruisent la confiance.', 'الديب فيك يدمّر الثقة.']];
    b.innerHTML = `<div class="barre">${M.map((m, i) => `<button data-i="${i}">${m[0]}</button>`).join('')}</div><svg viewBox="0 0 800 150" class="vue bal"><path d="M392 150V34H408V150Z" fill="#fff"/><g class="fleau"><path d="M150 34H650" stroke="#fff" stroke-width="9"/><path d="M150 34 105 100H195ZM650 34 605 100H695Z" fill="none" stroke="#fff" stroke-width="3"/><path d="M92 100H208C200 128 100 128 92 100Z" fill="#9bd3f2"/><path d="M592 100H708C700 128 600 128 592 100Z" fill="#f0573f"/></g><circle cx="400" cy="34" r="13" fill="#ffd23f"/></svg><div class="deux"></div>`;
    let a = 0, v = 0; const va = i => { v = 1.6; $$('[data-i]', b).forEach((z, j) => z.setAttribute('aria-pressed', j === i)); const m = M[i]; $('.deux', b).innerHTML = `<div><h4>D’un côté, il libère</h4><p>${m[2]}<span lang="ar" dir="rtl">${m[3]}</span></p></div><div><h4>De l’autre, il manipule</h4><p>${m[4]}<span lang="ar" dir="rtl">${m[5]}</span></p></div>`; };
    $$('[data-i]', b).forEach(z => z.onclick = () => va(+z.dataset.i)); va(0);
    boucle(b, dt => { v += (-a * 14 - v * 1.6) * dt; a += v * dt; $('.fleau', b).setAttribute('transform', `rotate(${a * 14} 400 34)`); });
  }
}
};
function jouerMorse(m) { let t = 0; for (const c of m) { for (const s of MORSE[c]) { const d = s === '.' ? .08 : .24; bip(d, 620, t); t += d + .08; } t += .18; } }
