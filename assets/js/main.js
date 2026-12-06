/* TECHBAT SUCCÈS SARL — interactions du site */
(() => {
  'use strict';

  // Numéro WhatsApp au format international, sans « + » ni espaces (ex. "2250700000000").
  // Tant qu'il est vide, les boutons WhatsApp mènent au formulaire de contact.
  const CONFIG = { whatsapp: '' };

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const waLink = (text) => `https://wa.me/${CONFIG.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

  // La pastille « Maquette » disparaît dès qu'un vrai numéro est configuré
  if (CONFIG.whatsapp) { const d = $('[data-demo]'); if (d) d.remove(); }

  /* ---------- Liens WhatsApp ---------- */
  if (CONFIG.whatsapp) {
    $$('[data-wa]').forEach((a) => {
      a.href = waLink('Bonjour TECHBAT SUCCÈS, je souhaite des informations.');
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* ---------- En-tête et bouton flottant ---------- */
  const header = $('[data-header]');
  const hero = $('.hero');
  const waFloat = $('.wa-float');
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-solid', y > 40);
    if (waFloat) waFloat.classList.toggle('is-visible', y > (hero ? hero.offsetHeight * 0.7 : 400));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  // Le bouton flottant s'efface quand le formulaire de contact est à l'écran
  const contactSec = $('#contact');
  if (waFloat && contactSec && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => waFloat.classList.toggle('is-tucked', en.isIntersecting), { threshold: 0.15 }).observe(contactSec);
  }

  /* ---------- Menu mobile ---------- */
  const burger = $('.burger');
  const nav = $('#nav');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    document.body.classList.toggle('no-scroll', open);
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => nav.classList.contains('is-open') && setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); burger.focus(); }
  });
  window.matchMedia('(min-width: 961px)').addEventListener('change', (m) => m.matches && setMenu(false));

  /* ---------- Section active dans la navigation ---------- */
  const navLinks = $$('.nav ul a');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navLinks.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === `#${en.target.id}`)));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach((s) => io.observe(s));
  }

  /* ---------- Courbes de niveau ---------- */
  $$('[data-contours]').forEach((svg) => {
    const key = svg.dataset.contours;
    const data = window.CONTOURS && window.CONTOURS[key];
    if (!data) return;
    svg.setAttribute('viewBox', `0 0 ${data.w} ${data.h}`);
    const frag = document.createDocumentFragment();
    data.paths.forEach((p, i) => {
      const path = svgEl('path', { d: p.d });
      if (p.major) path.classList.add('major');
      if (key === 'hero') {
        path.setAttribute('pathLength', '1');
        path.style.setProperty('--d', `${(0.15 + (i % 11) * 0.11).toFixed(2)}s`);
      }
      frag.appendChild(path);
    });
    svg.appendChild(frag);
  });

  /* ---------- Lunette de la station totale (hero) ---------- */
  const ret = $('[data-reticle]');
  if (ret && hero) {
    const targets = [
      { x: 0.70, y: 0.36, label: 'Borne B-07', n: 'N 05°29′41″', o: 'O 04°04′12″', z: 'Alt. 58 m' },
      { x: 0.79, y: 0.58, label: 'Borne B-12', n: 'N 05°29′36″', o: 'O 04°04′05″', z: 'Alt. 61 m' },
      { x: 0.62, y: 0.64, label: 'Borne B-15', n: 'N 05°29′33″', o: 'O 04°04′18″', z: 'Alt. 55 m' },
    ];
    const read = { label: $('[data-r-label]', ret), n: $('[data-r-n]', ret), o: $('[data-r-o]', ret), z: $('[data-r-z]', ret) };
    let i = 0;
    const place = () => {
      const t = targets[i];
      ret.style.setProperty('--x', `${hero.clientWidth * t.x}px`);
      ret.style.setProperty('--y', `${hero.clientHeight * t.y}px`);
    };
    const show = () => {
      const t = targets[i];
      Object.keys(read).forEach((k) => { read[k].textContent = t[k]; });
      ret.classList.remove('is-moving');
    };
    place(); show();
    window.addEventListener('resize', place);
    if (!reduce) {
      setInterval(() => {
        if (document.hidden || window.scrollY > hero.offsetHeight) return;
        i = (i + 1) % targets.length;
        ret.classList.add('is-moving');
        place();
        setTimeout(show, 1500);
      }, 4600);
    }
  }

  /* ---------- Métiers : onglets (bureau) / accordéon (mobile) ---------- */
  const svcs = $$('.svc');
  const mobileSvc = window.matchMedia('(max-width: 900px)');
  svcs.forEach((svc) => {
    const btn = $('.svc-head button', svc);
    btn.addEventListener('click', () => {
      const wasActive = svc.classList.contains('is-active');
      if (mobileSvc.matches && wasActive) {
        svc.classList.remove('is-active');
        btn.setAttribute('aria-expanded', 'false');
        return;
      }
      svcs.forEach((s) => {
        const on = s === svc;
        s.classList.toggle('is-active', on);
        $('.svc-head button', s).setAttribute('aria-expanded', String(on));
      });
      if (mobileSvc.matches) {
        const top = btn.getBoundingClientRect().top;
        if (top < 80) btn.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
      }
    });
  });

  /* ---------- Parcours : progression au défilement ---------- */
  const track = $('[data-track]');
  if (track) {
    const stations = $$('.station', track);
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = track.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.82;
      const end = vh * 0.42;
      let p = (start - r.top) / (r.height + (start - end));
      p = Math.max(0, Math.min(1, p));
      track.style.setProperty('--p', p.toFixed(4));
      const vertical = window.matchMedia('(max-width: 960px)').matches;
      stations.forEach((s, k) => {
        const at = vertical ? (s.offsetTop / r.height) : k / (stations.length - 1);
        s.classList.toggle('is-reached', p >= at - 0.001);
      });
    };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    update();
  }

  /* ---------- Terrains : plan de lotissement interactif ---------- */
  const plan = $('[data-plan]');
  const panel = $('[data-panel]');
  const form = $('[data-form]');
  if (plan && panel) {
    const DEPTH = 100;           // 25 m
    const PX_PER_M = 4;
    const statuses = 'VVDRDV' + 'VDDVDD' + 'DVRDDV' + 'DDVVDR' + 'VDDV' + 'DRVD' + 'DDVD';
    const blocks = [
      { id: 'A', x: 40,  y: 60,  cols: 6, rows: 2, w: 80 },
      { id: 'B', x: 40,  y: 308, cols: 6, rows: 2, w: 80 },
      { id: 'C', x: 568, y: 60,  cols: 4, rows: 2, w: 96 },
      { id: 'D', x: 568, y: 308, cols: 4, rows: 1, w: 96 },
    ];
    // Voies desservant chaque lot (largeur en mètres)
    const roadsFor = (b, r, c) => {
      const out = [];
      if (b.id === 'A') { out.push(r === 0 ? 10 : 12); if (c === b.cols - 1) out.push(12); }
      if (b.id === 'B') { out.push(12); if (c === b.cols - 1) out.push(12); }
      if (b.id === 'C') { out.push(r === 0 ? 10 : 12); if (c === 0) out.push(12); }
      if (b.id === 'D') { out.push(12); if (c === 0) out.push(12); }
      return out;
    };
    const LABEL = { D: 'Disponible', R: 'Réservé', V: 'Vendu' };

    // Définitions : hachures de l'espace vert, zone de découpe des courbes
    const defs = svgEl('defs', {}, plan);
    const hatch = svgEl('pattern', { id: 'hatch', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    svgEl('rect', { width: 8, height: 8, fill: 'rgba(0,158,96,.08)' }, hatch);
    svgEl('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: 'rgba(0,158,96,.45)', 'stroke-width': 1.5 }, hatch);
    const clip = svgEl('clipPath', { id: 'planClip' }, defs);
    svgEl('rect', { x: 14, y: 14, width: 972, height: 548 }, clip);

    // Courbes de niveau
    const gC = svgEl('g', { class: 'p-contours', 'clip-path': 'url(#planClip)' }, plan);
    const pc = window.CONTOURS && window.CONTOURS.plan;
    if (pc) pc.paths.forEach((p) => { const el = svgEl('path', { d: p.d }, gC); if (p.major) el.classList.add('major'); });

    // Voirie
    const gR = svgEl('g', {}, plan);
    const roads = [
      { x: 20, y: 20, w: 960, h: 40 },
      { x: 20, y: 260, w: 960, h: 48 },
      { x: 20, y: 508, w: 960, h: 48 },
      { x: 520, y: 20, w: 48, h: 536 },
    ];
    roads.forEach((r) => svgEl('rect', { class: 'p-road', x: r.x, y: r.y, width: r.w, height: r.h }, gR));
    svgEl('path', { class: 'p-axis', d: 'M20 40H980M20 284H980M20 532H980M544 20V556' }, gR);
    const roadLabel = (txt, x, y, rot) => {
      const t = svgEl('text', { class: 'p-road-label', x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'paint-order': 'stroke', stroke: '#E4EBE6', 'stroke-width': 8 }, gR);
      if (rot) t.setAttribute('transform', `rotate(-90 ${x} ${y})`);
      t.textContent = txt;
    };
    roadLabel('Voie de 10 m', 280, 40);
    roadLabel('Voie de 12 m', 280, 284);
    roadLabel('Voie de 12 m', 280, 532);
    roadLabel('Voie de 12 m', 760, 284);
    roadLabel('Voie de 12 m', 544, 420, true);

    // Espace vert et équipement
    svgEl('rect', { class: 'p-green', x: 568, y: 408, width: 192, height: 100 }, gR);
    svgEl('rect', { class: 'p-equip', x: 760, y: 408, width: 192, height: 100 }, gR);
    const zl = (txt, x, y) => { const t = svgEl('text', { class: 'p-zone-label', x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, gR); t.textContent = txt; };
    zl('Espace vert', 664, 458);
    zl('Équipement', 856, 458);

    // Limite du lotissement
    svgEl('rect', { class: 'p-boundary', x: 14, y: 14, width: 972, height: 548 }, gR);

    // Lots
    const gL = svgEl('g', {}, plan);
    const lots = [];
    let n = 0;
    blocks.forEach((b) => {
      for (let r = 0; r < b.rows; r++) {
        for (let c = 0; c < b.cols; c++) {
          const s = statuses[n];
          n += 1;
          const num = String(n).padStart(2, '0');
          const x = b.x + c * b.w;
          const y = b.y + r * DEPTH;
          const wm = b.w / PX_PER_M;
          const hm = DEPTH / PX_PER_M;
          const rd = roadsFor(b, r, c);
          const lot = {
            num, block: b.id, status: s, area: wm * hm, dims: `${wm} × ${hm} m`,
            situation: rd.length > 1 ? 'Lot d’angle · 2 façades' : `Façade sur voie de ${rd[0]} m`,
          };
          const g = svgEl('g', { class: `lot is-${s}`, role: 'button', 'aria-label': `Lot ${num}, îlot ${b.id}, ${lot.area} m², ${LABEL[s].toLowerCase()}` }, gL);
          if (s !== 'V') g.setAttribute('tabindex', '0');
          svgEl('rect', { x: x + 2, y: y + 2, width: b.w - 4, height: DEPTH - 4 }, g);
          const t = svgEl('text', { x: x + b.w / 2, y: y + DEPTH / 2 }, g);
          t.textContent = num;
          lot.g = g;
          lots.push(lot);
        }
      }
    });

    // Bornes aux angles des îlots
    const gM = svgEl('g', {}, plan);
    const corners = [];
    blocks.forEach((b) => {
      const x2 = b.x + b.cols * b.w;
      const y2 = b.y + (b.id === 'D' ? 2 : b.rows) * DEPTH;
      corners.push([b.x, b.y], [x2, b.y], [b.x, y2], [x2, y2]);
    });
    corners.forEach(([x, y]) => svgEl('rect', { class: 'p-borne', x: x - 4, y: y - 4, width: 8, height: 8 }, gM));

    // Échelle et nord
    const sc = svgEl('g', { class: 'p-scale', transform: 'translate(40 592)' }, plan);
    svgEl('rect', { x: 0, y: 0, width: 40, height: 6, fill: '#0A3D2C', 'stroke-width': 1 }, sc);
    svgEl('rect', { x: 40, y: 0, width: 40, height: 6, fill: '#fff', 'stroke-width': 1 }, sc);
    [['0', 0], ['10', 40], ['20 m', 80]].forEach(([txt, x]) => {
      const t = svgEl('text', { x, y: 24, 'text-anchor': x === 0 ? 'start' : 'middle' }, sc);
      t.textContent = txt;
    });
    const no = svgEl('g', { class: 'p-north', transform: 'translate(960 600)' }, plan);
    svgEl('path', { d: 'M0 -22L8 6L0 0L-8 6Z' }, no);
    const nt = svgEl('text', { x: -22, y: 0, 'text-anchor': 'end', 'dominant-baseline': 'central' }, no);
    nt.textContent = 'N';

    // Légende et compteurs
    const counts = lots.reduce((acc, l) => { acc[l.status] = (acc[l.status] || 0) + 1; return acc; }, {});
    $$('[data-count]').forEach((b) => { b.textContent = `(${counts[b.dataset.count] || 0})`; });
    const ct = $('[data-count-text]');
    if (ct) ct.textContent = `${counts.D || 0} lots disponibles sur ${lots.length}.`;

    // Sélection d'un lot
    let current = null;
    const renderPanel = (lot) => {
      let action;
      if (lot.status === 'D') action = '<button class="btn btn--orange" type="button" data-ask>Demander ce lot</button>';
      else if (lot.status === 'R') action = '<button class="btn btn--ghost" type="button" data-ask>Être prévenu s’il se libère</button>';
      else action = '<p class="lp-msg">Ce lot est vendu. Choisissez un lot vert sur le plan.</p>';
      panel.innerHTML = `
        <div class="lp-lot">
          <p class="lp-code">Îlot ${lot.block} · Lot ${lot.num}</p>
          <p class="lp-area">${lot.area}<span>m²</span></p>
          <dl class="lp-specs">
            <div><dt>Dimensions</dt><dd>${lot.dims}</dd></div>
            <div><dt>Situation</dt><dd>${lot.situation}</dd></div>
            <div><dt>Statut</dt><dd><span class="chip chip--${lot.status}">${LABEL[lot.status]}</span></dd></div>
            <div><dt>Prix</dt><dd>Sur demande</dd></div>
          </dl>
          ${action}
        </div>`;
      const ask = $('[data-ask]', panel);
      if (ask) ask.addEventListener('click', () => requestLot(lot));
    };
    const select = (lot) => {
      if (current) current.g.classList.remove('is-selected');
      lot.g.classList.add('is-selected');
      current = lot;
      renderPanel(lot);
    };
    lots.forEach((lot) => {
      lot.g.addEventListener('click', () => select(lot));
      lot.g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(lot); }
      });
    });

    const requestLot = (lot) => {
      if (!form) return;
      form.elements.projet.value = 'Acheter un terrain';
      const lotField = $('[data-lot-field]', form);
      lotField.hidden = false;
      form.elements.lot.value = `Îlot ${lot.block} · Lot ${lot.num} (${lot.area} m²)${lot.status === 'R' ? ' · prévenir s’il se libère' : ''}`;
      showFields();
      $('#contact').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      setTimeout(() => form.elements.nom.focus({ preventScroll: true }), reduce ? 0 : 700);
    };

    /* ---------- Formulaire ---------- */
    const fields = form && $('.form-fields', form);
    const success = form && $('[data-success]', form);
    function showFields() {
      if (!form) return;
      fields.hidden = false;
      success.hidden = true;
    }
    if (form) {
      const rules = [
        ['nom', 'Indiquez votre nom.'],
        ['tel', 'Indiquez un numéro où vous joindre.'],
      ];
      rules.forEach(([name]) => {
        form.elements[name].addEventListener('input', (e) => {
          if (e.target.value.trim()) {
            e.target.removeAttribute('aria-invalid');
            $(`#err-${name}`).textContent = '';
          }
        });
      });
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        let firstBad = null;
        rules.forEach(([name, msg]) => {
          const f = form.elements[name];
          const bad = !f.value.trim();
          if (bad) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid');
          $(`#err-${name}`).textContent = bad ? msg : '';
          if (bad && !firstBad) firstBad = f;
        });
        if (firstBad) { firstBad.focus(); return; }

        const d = new FormData(form);
        const nom = String(d.get('nom')).trim();
        const tel = String(d.get('tel')).trim();
        if (CONFIG.whatsapp) {
          const lines = [
            'Bonjour TECHBAT SUCCÈS,',
            `Je m'appelle ${nom}.`,
            `Projet : ${d.get('projet')}`,
            d.get('lot') ? `Lot : ${d.get('lot')}` : '',
            d.get('message') ? String(d.get('message')).trim() : '',
            `Téléphone : ${tel}`,
          ].filter(Boolean);
          window.open(waLink(lines.join('\n')), '_blank', 'noopener');
        }
        const prenom = nom.split(' ')[0];
        $('[data-success-label]', form).textContent = CONFIG.whatsapp ? 'Demande envoyée' : 'Démonstration';
        $('[data-success-text]', form).textContent = CONFIG.whatsapp
          ? `Merci ${prenom}. Un conseiller vous rappelle au ${tel}.`
          : `Merci ${prenom}. Ceci est une maquette : dans la version finale, votre demande arrivera directement chez TECHBAT SUCCÈS.`;
        fields.hidden = true;
        success.hidden = false;
        success.focus();
      });
      $('[data-reset]', form).addEventListener('click', () => {
        form.reset();
        $('[data-lot-field]', form).hidden = true;
        showFields();
        form.elements.nom.focus();
      });
    }
  }

  /* ---------- Apparitions au défilement ---------- */
  const reveals = $$('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); obs.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  }
})();
