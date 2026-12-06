/* ==========================================================================
   PHARMASORT v3.0 — UI Application Logic, SVG Blueprints & Calculator
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.PHARMASORT_DATA;
  if (!DATA) return;

  // ---------- 1. Mobile Nav Toggle ----------
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---------- 2. 3D Simulator Integration ----------
  let sim = null;
  const statusEl = document.getElementById('sim-status-text');
  const partDescEl = document.getElementById('sim-part-desc');

  if (typeof window.initPharmaSort3D === 'function') {
    sim = window.initPharmaSort3D('three-container', {
      onStatus(text) {
        if (statusEl && statusEl.textContent !== text) {
          statusEl.textContent = text;
        }
      },
    });
  }

  const playBtn = document.getElementById('btn-sim-play');
  const stepBtn = document.getElementById('btn-sim-step');
  const autoRotateBtn = document.getElementById('btn-sim-autorotate');
  const labelsBtn = document.getElementById('btn-sim-labels');
  const xrayBtn = document.getElementById('btn-sim-xray');
  const explodeSlider = document.getElementById('slider-explode');
  const explodeVal = document.getElementById('val-explode');
  const tensionSlider = document.getElementById('slider-tension');
  const tensionVal = document.getElementById('val-tension');

  if (playBtn && sim) {
    playBtn.addEventListener('click', () => {
      const next = !sim.isPlaying();
      sim.setPlaying(next);
      playBtn.textContent = next ? '⏸ إيقاف مؤقت' : '▶ تشغيل الدورة';
    });
  }

  if (stepBtn && sim) {
    stepBtn.addEventListener('click', () => {
      sim.stepForward();
      if (playBtn) playBtn.textContent = '▶ تشغيل الدورة';
    });
  }

  if (autoRotateBtn && sim) {
    let autoRot = false;
    autoRotateBtn.addEventListener('click', () => {
      autoRot = !autoRot;
      sim.setAutoRotate(autoRot);
      autoRotateBtn.classList.toggle('active', autoRot);
    });
  }

  if (labelsBtn && sim) {
    let showLabels = true;
    labelsBtn.addEventListener('click', () => {
      showLabels = !showLabels;
      sim.setShowLabels(showLabels);
      labelsBtn.classList.toggle('active', showLabels);
    });
  }

  if (xrayBtn && sim) {
    let showInterior = false;
    xrayBtn.addEventListener('click', () => {
      showInterior = !showInterior;
      sim.setShowBaseInterior(showInterior);
      xrayBtn.classList.toggle('active', showInterior);
    });
  }

  if (explodeSlider && sim) {
    explodeSlider.addEventListener('input', (e) => {
      const pct = Number(e.target.value);
      if (explodeVal) explodeVal.textContent = pct + '%';
      sim.setExplode(pct / 100);
    });
  }

  if (tensionSlider && sim) {
    tensionSlider.addEventListener('input', (e) => {
      const pct = Number(e.target.value);
      const mmTravel = ((pct / 100) * 15).toFixed(1);
      if (tensionVal) tensionVal.textContent = mmTravel + ' مم / 15 مم';
      sim.setTension(pct / 100);
    });
  }

  document.querySelectorAll('[data-cam-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-cam-preset]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (sim) sim.setCameraPreset(btn.dataset.camPreset);
    });
  });

  document.querySelectorAll('[data-sim-mat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-sim-mat]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (sim) sim.setMaterial(btn.dataset.simMat);
    });
  });

  document.querySelectorAll('[data-sim-outcome]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-sim-outcome]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (sim) sim.setOutcomeMode(btn.dataset.simOutcome);
    });
  });

  document.querySelectorAll('[data-part-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-part-key]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (sim && partDescEl) {
        partDescEl.textContent = sim.getPartDescription(btn.dataset.partKey);
      }
    });
  });

  // ---------- 3. Interactive SVG Engineering Blueprints ----------
  const BLUEPRINTS = {
    top: {
      caption:
        'المسقط الأفقي الكامل (120 × 45 سم): يوضح السير 1 (35 سم)، منطقة الصينية الدوارة (22 سم)، السير 2 (45 سم)، سيرفو 1 و2 و3، وشفتَي الانزلاق 1.5 مم.',
      svg: `
        <svg viewBox="0 0 920 340" direction="ltr" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="المسقط الأفقي الكامل 120 في 45 سم">
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#18243b" stroke-width="0.8"/>
            </pattern>
          </defs>
          <rect width="920" height="340" fill="#09101d"/>
          <rect width="920" height="340" fill="url(#grid)"/>
          <!-- Outer Base 120 x 45 cm -->
          <rect x="60" y="45" width="760" height="240" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="6 4"/>
          <text x="440" y="32" fill="#7dd3fc" font-size="13" text-anchor="middle" font-family="monospace">TOTAL LENGTH = 120 cm  |  BASE WIDTH = 45 cm</text>
          <!-- Conveyor 1 (35cm) + Overhead Camera 1 -->
          <rect x="75" y="100" width="220" height="100" rx="4" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>
          <rect x="85" y="110" width="200" height="80" fill="#0f172a" stroke="#475569"/>
          <rect x="115" y="88" width="28" height="124" rx="3" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 3"/>
          <circle cx="129" cy="150" r="9" fill="#0284c7" stroke="#bae6fd" stroke-width="1.5"/>
          <text x="129" y="78" fill="#7dd3fc" font-size="10" font-weight="bold" text-anchor="middle">Camera 1 (Scan)</text>
          <text x="218" y="144" fill="#f8fafc" font-size="12" font-weight="bold" text-anchor="middle">CONV 1 (35 × 12 cm)</text>
          <text x="218" y="164" fill="#38bdf8" font-size="10.5" text-anchor="middle">H = 18.0 cm (+8.0 cm Base)</text>
          <!-- Motor 1 + Coupler -->
          <rect x="255" y="210" width="34" height="44" rx="4" fill="#475569" stroke="#cbd5e1"/>
          <rect x="266" y="198" width="12" height="14" fill="#3b82f6"/>
          <text x="272" y="270" fill="#94a3b8" font-size="10" text-anchor="middle">12V Motor 1 + Coupler</text>
          <!-- Servo 1 -->
          <rect x="225" y="64" width="52" height="28" rx="4" fill="#dc2626"/>
          <text x="251" y="82" fill="#fff" font-size="10" font-weight="bold" text-anchor="middle">Servo 1</text>
          <!-- Slip Lip 1 -->
          <rect x="296" y="116" width="22" height="68" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="1.5"/>
          <text x="307" y="96" fill="#bae6fd" font-size="10" text-anchor="middle">Lip 1</text>
          <!-- Turntable (Ø 20cm) -->
          <circle cx="385" cy="150" r="64" fill="rgba(148,163,184,0.18)" stroke="#38bdf8" stroke-width="2"/>
          <text x="385" y="146" fill="#f8fafc" font-size="12" font-weight="bold" text-anchor="middle">TURNTABLE (Team 3)</text>
          <text x="385" y="164" fill="#7dd3fc" font-size="11" text-anchor="middle">Ø 20 cm | H = 17.8 cm</text>
          <!-- Servo 2 (ADDED) -->
          <rect x="355" y="224" width="62" height="28" rx="4" fill="#e11d48" stroke="#fda4af" stroke-width="1.5"/>
          <text x="386" y="242" fill="#fff" font-size="10" font-weight="bold" text-anchor="middle">Servo 2 (ADDED)</text>
          <!-- Slip Lip 2 -->
          <rect x="451" y="116" width="22" height="68" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="1.5"/>
          <text x="462" y="96" fill="#bae6fd" font-size="10" text-anchor="middle">Lip 2</text>
          <!-- Conveyor 2 (45cm) -->
          <rect x="474" y="100" width="276" height="100" rx="4" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>
          <rect x="484" y="110" width="256" height="80" fill="#0f172a" stroke="#475569"/>
          <text x="612" y="146" fill="#f8fafc" font-size="13" font-weight="bold" text-anchor="middle">CONVEYOR 2 (45 × 12 cm)</text>
          <text x="612" y="166" fill="#34d399" font-size="11" text-anchor="middle">H = 17.6 cm | Rail +1.5 cm</text>
          <!-- Motor 2 + Coupler -->
          <rect x="706" y="210" width="34" height="44" rx="4" fill="#475569" stroke="#cbd5e1"/>
          <rect x="717" y="198" width="12" height="14" fill="#3b82f6"/>
          <text x="723" y="270" fill="#94a3b8" font-size="10" text-anchor="middle">12V Motor 2 + Coupler</text>
          <!-- Servo 3 Diverter Gate -->
          <rect x="752" y="136" width="28" height="28" rx="4" fill="#f59e0b"/>
          <line x1="752" y1="150" x2="725" y2="122" stroke="#fcd34d" stroke-width="4" stroke-linecap="round"/>
          <text x="766" y="122" fill="#fcd34d" font-size="10" font-weight="bold" text-anchor="middle">Servo 3</text>
          <!-- Chutes -->
          <polygon points="782,140 875,78 875,134 782,150" fill="rgba(16,185,129,0.28)" stroke="#10b981" stroke-width="2"/>
          <text x="835" y="112" fill="#6ee7b7" font-size="11" font-weight="bold" text-anchor="middle">VALID (سليم)</text>
          <polygon points="782,160 875,222 875,166 782,150" fill="rgba(239,68,68,0.28)" stroke="#ef4444" stroke-width="2"/>
          <text x="835" y="196" fill="#fca5a5" font-size="11" font-weight="bold" text-anchor="middle">REJECT (منتهي)</text>
        </svg>`,
    },
    side: {
      caption:
        'المسقط الجانبي — نظام السلم الناعم (فرق 2 مم في كل خطوة): القاعدة (10.0 سم) ← السير 1 (18.0 سم) ← الصينية (17.8 سم) ← السير 2 (17.6 سم) ← الزحاليق حتى 10.0 سم.',
      svg: `
        <svg viewBox="0 0 920 310" direction="ltr" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="المسقط الجانبي ونظام السلم الناعم">
          <rect width="920" height="310" fill="#09101d"/>
          <!-- Table line -->
          <line x1="40" y1="265" x2="880" y2="265" stroke="#475569" stroke-width="2"/>
          <text x="860" y="284" fill="#94a3b8" font-size="11" text-anchor="end">Table Surface (0.0 cm)</text>
          <!-- Lower Base H=10.0 cm -->
          <rect x="70" y="185" width="760" height="80" fill="#131e33" stroke="#38bdf8" stroke-width="1.5"/>
          <text x="450" y="230" fill="#bae6fd" font-size="13" font-weight="bold" text-anchor="middle">LOWER BASE &amp; ELECTRONICS ENCLOSURE (Team 4) — H = 10.0 cm</text>
          <!-- Conveyor 1 H=18.0 cm + Camera 1 Arch -->
          <rect x="80" y="105" width="220" height="80" fill="#1e293b" stroke="#cbd5e1" stroke-width="2"/>
          <rect x="80" y="92" width="220" height="13" fill="none" stroke="#38bdf8" stroke-dasharray="4 3"/>
          <rect x="135" y="34" width="32" height="18" rx="3" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/>
          <line x1="151" y1="52" x2="151" y2="105" stroke="#38bdf8" stroke-dasharray="3 3"/>
          <text x="151" y="25" fill="#bae6fd" font-size="10" font-weight="bold" text-anchor="middle">Camera 1</text>
          <text x="200" y="76" fill="#7dd3fc" font-size="12.5" font-weight="bold" text-anchor="middle">Conv 1: 18.0 cm (+8.0 cm)</text>
          <text x="190" y="148" fill="#cbd5e1" font-size="11" text-anchor="middle">L = 35 cm | Rail +1.5 cm</text>
          <!-- Slip Lip 1 -->
          <line x1="298" y1="105" x2="324" y2="112" stroke="#38bdf8" stroke-width="3"/>
          <!-- Turntable H=17.8 cm -->
          <rect x="325" y="111" width="125" height="8" fill="#94a3b8" stroke="#38bdf8" stroke-width="1.5"/>
          <rect x="378" y="119" width="18" height="66" fill="#475569"/>
          <text x="387" y="76" fill="#fde047" font-size="12.5" font-weight="bold" text-anchor="middle">Turntable: 17.8 cm (-2 mm)</text>
          <!-- Slip Lip 2 -->
          <line x1="450" y1="111" x2="476" y2="117" stroke="#38bdf8" stroke-width="3"/>
          <!-- Conveyor 2 H=17.6 cm -->
          <rect x="478" y="117" width="275" height="68" fill="#1e293b" stroke="#cbd5e1" stroke-width="2"/>
          <rect x="478" y="104" width="275" height="13" fill="none" stroke="#34d399" stroke-dasharray="4 3"/>
          <text x="615" y="76" fill="#6ee7b7" font-size="12.5" font-weight="bold" text-anchor="middle">Conv 2: 17.6 cm (-2 mm)</text>
          <text x="615" y="155" fill="#cbd5e1" font-size="11" text-anchor="middle">7.6 cm above base | Rail +1.5 cm</text>
          <!-- Chute -->
          <polygon points="753,117 830,185 830,192 753,125" fill="#10b981"/>
          <text x="805" y="148" fill="#6ee7b7" font-size="11" text-anchor="middle">Chutes (17.6→10 cm)</text>
        </svg>`,
    },
    detailA: {
      caption:
        'التفصيلة A — منطقة الانتقال السلس (بالمليمتر): إغلاق الفجوة الميتة (28 mm) بشفة أكريليك مشطوفة 1.5 mm مع خلوص 1–2 mm وهبوط 2 mm لمنع انقلاب علب الدواء الصغيرة.',
      svg: `
        <svg viewBox="0 0 920 300" direction="ltr" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="التفصيلة A لمنطقة الانتقال السلس بالمليمتر">
          <rect width="920" height="300" fill="#09101d"/>
          <!-- Conveyor 1 Belt + Support Bed + PVC Roller -->
          <rect x="60" y="112" width="300" height="10" fill="#334155"/>
          <text x="170" y="104" fill="#cbd5e1" font-size="12" text-anchor="middle">Belt Top: 18.0 cm (180 mm)</text>
          <rect x="60" y="125" width="260" height="12" fill="#1e293b" stroke="#475569"/>
          <text x="170" y="156" fill="#94a3b8" font-size="11" text-anchor="middle">Support Bed (-1 mm gap)</text>
          <circle cx="360" cy="162" r="50" fill="#64748b" stroke="#cbd5e1" stroke-width="2"/>
          <circle cx="360" cy="162" r="10" fill="#e2e8f0"/>
          <text x="360" y="232" fill="#cbd5e1" font-size="12" text-anchor="middle">PVC Roller Ø32–40 mm</text>
          <!-- Medicine Box -->
          <rect x="275" y="54" width="96" height="56" rx="4" fill="#0284c7" stroke="#bae6fd" stroke-width="2"/>
          <text x="323" y="86" fill="#fff" font-size="12" font-weight="bold" text-anchor="middle">Medicine Box</text>
          <!-- Smooth Slip Lip 1.5mm -->
          <polygon points="360,110 492,118 492,123 360,116" fill="rgba(56,189,248,0.55)" stroke="#38bdf8" stroke-width="1.5"/>
          <text x="435" y="42" fill="#7dd3fc" font-size="12" font-weight="bold" text-anchor="middle">Smooth Acrylic Lip (1.5mm bevelled)</text>
          <line x1="435" y1="48" x2="435" y2="112" stroke="#38bdf8" stroke-dasharray="3 3"/>
          <!-- Dead zone bracket -->
          <line x1="360" y1="260" x2="510" y2="260" stroke="#f59e0b" stroke-width="2"/>
          <text x="435" y="280" fill="#fcd34d" font-size="12" font-weight="bold" text-anchor="middle">Bridges ~28 mm Dead Zone</text>
          <!-- Turntable Top 178mm -->
          <rect x="510" y="128" width="330" height="16" fill="#475569" stroke="#38bdf8" stroke-width="2"/>
          <text x="675" y="168" fill="#6ee7b7" font-size="12" font-weight="bold" text-anchor="middle">Turntable Top: 17.8 cm (178 mm | -2 mm Drop)</text>
          <text x="515" y="96" fill="#fca5a5" font-size="11">Clearance: 1–2 mm (No snagging)</text>
        </svg>`,
    },
    detailB: {
      caption:
        'التفصيلة B — اللوح الجانبي لتقطيع الليزر DXF (بالمليمتر): طول 350 mm للسير 1 أو 450 mm للسير 2، ارتفاع كلي 95 mm، فتحة 22 mm لرولمان البلي 608ZZ، ومجرى شد بيضاوي بطول حركة 15 mm.',
      svg: `
        <svg viewBox="0 0 920 300" direction="ltr" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="التفصيلة B أبعاد اللوح الجانبي لتقطيع الليزر ومجرى الشد">
          <rect width="920" height="300" fill="#09101d"/>
          <!-- Side plate outline -->
          <rect x="80" y="75" width="760" height="160" rx="6" fill="#161d2d" stroke="#38bdf8" stroke-width="2"/>
          <!-- Integrated 15mm guide rail zone -->
          <line x1="80" y1="105" x2="840" y2="105" stroke="#64748b" stroke-dasharray="6 4"/>
          <text x="460" y="94" fill="#7dd3fc" font-size="12" font-weight="bold" text-anchor="middle">INTEGRATED GUIDE RAIL (+15 mm above belt)</text>
          <!-- Support Bed Slots 5x20mm -->
          <rect x="200" y="122" width="44" height="11" rx="2" fill="#09101d" stroke="#94a3b8"/>
          <rect x="440" y="122" width="44" height="11" rx="2" fill="#09101d" stroke="#94a3b8"/>
          <rect x="680" y="122" width="44" height="11" rx="2" fill="#09101d" stroke="#94a3b8"/>
          <text x="462" y="150" fill="#cbd5e1" font-size="11" text-anchor="middle">Support Bed Slots (5 mm × 20 mm)</text>
          <!-- Drive Side 22mm Bearing Hole -->
          <circle cx="155" cy="182" r="24" fill="#09101d" stroke="#34d399" stroke-width="2.5"/>
          <text x="155" y="224" fill="#6ee7b7" font-size="11" font-weight="bold" text-anchor="middle">Drive Side: Ø22 mm (608ZZ)</text>
          <!-- Idler Oval Tensioner Slot (15mm travel) -->
          <rect x="715" y="160" width="72" height="44" rx="22" fill="#09101d" stroke="#f59e0b" stroke-width="2.5"/>
          <circle cx="751" cy="182" r="16" fill="#334155" stroke="#fcd34d" stroke-width="1.5"/>
          <!-- M5 Tension Bolt -->
          <rect x="787" y="176" width="68" height="12" fill="#cbd5e1"/>
          <rect x="844" y="168" width="14" height="28" rx="2" fill="#94a3b8"/>
          <text x="750" y="224" fill="#fcd34d" font-size="11" font-weight="bold" text-anchor="middle">Slot: 15 mm Travel + M5 Tension Bolt</text>
          <!-- Outer Dimensions -->
          <text x="460" y="55" fill="#fff" font-size="13" font-weight="bold" text-anchor="middle">350 mm (Conv 1)  |  450 mm (Conv 2)</text>
          <text x="42" y="160" fill="#7dd3fc" font-size="12" font-weight="bold" text-anchor="middle" transform="rotate(-90 42 160)">95 mm Total</text>
        </svg>`,
    },
  };

  const bpStage = document.getElementById('blueprint-stage');
  const bpCaption = document.getElementById('blueprint-caption');

  function renderBlueprint(key) {
    const bp = BLUEPRINTS[key];
    if (!bp || !bpStage || !bpCaption) return;
    bpStage.innerHTML = bp.svg;
    bpCaption.textContent = bp.caption;
  }

  document.querySelectorAll('[data-bp-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-bp-tab]').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      renderBlueprint(btn.dataset.bpTab);
    });
  });
  renderBlueprint('top');

  // ---------- 4. Components Catalog with Real Photos & Lightbox ----------
  const compGrid = document.getElementById('components-grid');
  const compSearch = document.getElementById('comp-search');
  const lightbox = document.getElementById('img-lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbTitle = document.getElementById('lightbox-title');
  const lbCap = document.getElementById('lightbox-caption');
  const lbClose = document.getElementById('lightbox-close');
  let activeCategory = 'all';

  function renderComponents() {
    if (!compGrid) return;
    const query = (compSearch ? compSearch.value : '').trim().toLowerCase();
    const filtered = DATA.components.filter((c) => {
      const catOk = activeCategory === 'all' || c.category === activeCategory;
      const textOk =
        !query ||
        c.nameAr.toLowerCase().includes(query) ||
        c.nameEn.toLowerCase().includes(query) ||
        c.benefit.toLowerCase().includes(query) ||
        c.sayToSeller.toLowerCase().includes(query);
      return catOk && textOk;
    });

    if (filtered.length === 0) {
      compGrid.innerHTML =
        '<div class="info-card" style="grid-column:1/-1;text-align:center;">لا توجد مكونات مطابقة لبحثك. جرّب مسح البحث أو اختيار «الكل».</div>';
      return;
    }

    compGrid.innerHTML = filtered
      .map(
        (c) => `
      <article class="comp-card">
        <div class="comp-media">
          <img src="${c.img}" alt="${c.nameAr}" loading="lazy">
          <span class="comp-qty-badge tabular-nums">${c.qty}</span>
          <button type="button" class="comp-zoom-btn" data-zoom-id="${c.id}">تكبير الصورة</button>
        </div>
        <div class="comp-body">
          <div class="comp-header">
            <div>
              <h3 class="comp-title">${c.nameAr}</h3>
              <span class="comp-subtitle ltr-inline">${c.nameEn}</span>
            </div>
            <span class="comp-price-pill tabular-nums">${c.priceMin}–${c.priceMax} ج.م</span>
          </div>
          <div class="comp-detail-block">
            <strong>فايدتها وبتعمل إيه؟</strong>
            <span>${c.benefit}</span>
          </div>
          <div class="comp-detail-block">
            <strong>طريقة التركيب في السير:</strong>
            <span>${c.assembly}</span>
          </div>
          <div class="comp-say-box">
            <div class="comp-say-top">
              <span>تقول للراجل إيه لما تشتري؟</span>
              <button type="button" class="copy-btn" data-copy-text="${c.sayToSeller.replace(/"/g, '&quot;')}">نسخ الجملة</button>
            </div>
            <p class="comp-say-text">«${c.sayToSeller}»</p>
          </div>
        </div>
      </article>`
      )
      .join('');
  }

  document.querySelectorAll('[data-comp-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-comp-cat]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.compCat;
      renderComponents();
    });
  });

  if (compSearch) {
    compSearch.addEventListener('input', renderComponents);
  }

  if (compGrid) {
    compGrid.addEventListener('click', (e) => {
      const zoomBtn = e.target.closest('[data-zoom-id]');
      if (zoomBtn && lightbox) {
        const comp = DATA.components.find((c) => c.id === zoomBtn.dataset.zoomId);
        if (comp) {
          lbImg.src = comp.img;
          lbImg.alt = comp.nameAr;
          lbTitle.textContent = comp.nameAr;
          lbCap.textContent = `${comp.qty} — ${comp.priceNote} | «${comp.sayToSeller}»`;
          lightbox.showModal();
        }
        return;
      }

      const copyBtn = e.target.closest('[data-copy-text]');
      if (copyBtn) {
        const txt = copyBtn.dataset.copyText;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(txt).then(() => {
            const orig = copyBtn.textContent;
            copyBtn.textContent = 'تم النسخ ✓';
            setTimeout(() => {
              copyBtn.textContent = orig;
            }, 1400);
          });
        }
      }
    });
  }

  if (lbClose && lightbox) {
    lbClose.addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.close();
    });
  }

  renderComponents();

  // ---------- 5. Workflow Cycle & Assembly Checklist ----------
  const workflowEl = document.getElementById('workflow-list');
  if (workflowEl) {
    workflowEl.innerHTML = DATA.workflowCycle
      .map(
        (w) => `
      <div class="step-card">
        <div class="step-num tabular-nums">${w.step}</div>
        <div class="step-content">
          <h3>${w.title}</h3>
          <p>${w.desc}</p>
        </div>
      </div>`
      )
      .join('');
  }

  const assemblyEl = document.getElementById('assembly-steps-list');
  const progressText = document.getElementById('assembly-progress-text');
  const STORAGE_KEY = 'pharmasort_v3_assembly_done';
  let doneSteps = {};
  try {
    doneSteps = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch (e) {
    doneSteps = {};
  }

  function updateAssemblyProgress() {
    const total = DATA.assemblySteps.length;
    const count = DATA.assemblySteps.filter((s) => doneSteps[s.id]).length;
    if (progressText) {
      progressText.textContent = `أنجزت ${count} من ${total} خطوات تركيب`;
    }
  }

  if (assemblyEl) {
    assemblyEl.innerHTML = DATA.assemblySteps
      .map(
        (s, idx) => `
      <div class="step-card ${doneSteps[s.id] ? 'completed' : ''}" data-step-card="${s.id}">
        <div class="step-num tabular-nums">${idx + 1}</div>
        <div class="step-content">
          <h3>${s.title}</h3>
          <p>${s.text}</p>
          <label class="step-check-label">
            <input type="checkbox" data-step-check="${s.id}" ${doneSteps[s.id] ? 'checked' : ''}>
            <span>تم تنفيذ هذه الخطوة</span>
          </label>
        </div>
      </div>`
      )
      .join('');

    assemblyEl.addEventListener('change', (e) => {
      const cb = e.target.closest('[data-step-check]');
      if (!cb) return;
      const id = cb.dataset.stepCheck;
      doneSteps[id] = cb.checked;
      const card = assemblyEl.querySelector(`[data-step-card="${id}"]`);
      if (card) card.classList.toggle('completed', cb.checked);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(doneSteps));
      } catch (err) {}
      updateAssemblyProgress();
    });
    updateAssemblyProgress();
  }

  // ---------- 6. Seven Critical Corrections ----------
  const corrGrid = document.getElementById('corrections-grid');
  if (corrGrid) {
    corrGrid.innerHTML = DATA.corrections
      .map(
        (c) => `
      <article class="correction-card ${c.type === 'electrical' ? 'electrical' : ''}">
        <span class="correction-tag tabular-nums">${
          c.type === 'electrical' ? 'تنبيه كهربائي لتيم 4 — #' + c.num : 'تصحيح هندسي حاسم #' + c.num
        }</span>
        <h3>${c.title}</h3>
        <p>${c.desc}</p>
      </article>`
      )
      .join('');
  }

  // ---------- 7. Interactive Budget & Compatibility Calculator + Suppliers ----------
  const selFrame = document.getElementById('calc-frame');
  const selMotor = document.getElementById('calc-motor');
  const selBelt = document.getElementById('calc-belt');
  const calcTotalEl = document.getElementById('calc-total-value');
  const compatNoteEl = document.getElementById('calc-compat-note');

  function updateCalculator() {
    if (!selFrame || !selMotor || !selBelt || !calcTotalEl || !compatNoteEl) return;
    const frameCost = selFrame.value === 'mdf' ? 350 : 880;
    const motorCost = selMotor.value === '370' ? 520 : 760;
    const beltCost = selBelt.value === 'alt' ? 280 : 520;
    // Fixed remaining hardware aligned with 2,530–3,670 EGP guide
    const fixedMin = 65 + 120 + 160 + 120 + 100 + 480 + 115 + 100; // 1,260 EGP
    const fixedMax = 80 + 140 + 200 + 140 + 120 + 540 + 150 + 140; // 1,510 EGP
    const low = frameCost + motorCost + beltCost + fixedMin - (selBelt.value === 'pvc' ? 120 : 0);
    const high = frameCost + motorCost + beltCost + fixedMax;

    calcTotalEl.textContent = `${low.toLocaleString('en-US')} – ${high.toLocaleString('en-US')} ج.م`;

    if (selMotor.value === '370') {
      compatNoteEl.textContent =
        'تنبيه التوافق لموتور JGA25-370: اطلب كابلنج 4 مم → 8 مم، وبراكت L-Bracket مقاس 25 مم.';
    } else {
      compatNoteEl.textContent =
        'تنبيه التوافق لموتور GB37-520: اطلب كابلنج 6 مم → 8 مم، وبراكت L-Bracket مقاس 37 مم.';
    }
  }

  [selFrame, selMotor, selBelt].forEach((el) => {
    if (el) el.addEventListener('change', updateCalculator);
  });
  updateCalculator();

  const suppliersBody = document.getElementById('suppliers-tbody');
  if (suppliersBody) {
    suppliersBody.innerHTML = DATA.suppliers
      .map(
        (s) => `
      <tr>
        <td><strong>${s.group}</strong></td>
        <td>${s.places}</td>
        <td>${s.notes}</td>
      </tr>`
      )
      .join('');
  }

  const printBtn = document.getElementById('btn-print-guide');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  // ---------- 8. Second 3D Studio: Part Inspector & Installation ----------
  const partTitleEl = document.getElementById('inspector-part-title');
  const partSummaryEl = document.getElementById('inspector-part-summary');
  const subPartsEl = document.getElementById('inspector-subparts');
  const installStepsEl = document.getElementById('inspector-install-steps');
  const partExplodeSlider = document.getElementById('part-explode-slider');
  const partExplodeVal = document.getElementById('part-explode-val');
  const assembleBtn = document.getElementById('btn-part-assemble');

  let partInspector = null;
  if (typeof window.initPartInspector3D === 'function') {
    partInspector = window.initPartInspector3D('part-inspector-canvas');
  }

  function renderPartDetails(meta) {
    if (!meta) return;
    if (partTitleEl) partTitleEl.textContent = meta.title;
    if (partSummaryEl) partSummaryEl.textContent = meta.summary;
    if (subPartsEl) {
      subPartsEl.innerHTML = meta.subParts
        .map(
          (sp) => `
        <button type="button" class="subpart-btn" data-subpart-id="${sp.id}">
          <strong>${sp.name}</strong>
          <small>${sp.spec}</small>
          <span>${sp.role}</span>
        </button>`
        )
        .join('');
    }
    if (installStepsEl) {
      installStepsEl.innerHTML = meta.installSteps.map((st) => `<li>${st}</li>`).join('');
    }
  }

  if (partInspector) {
    renderPartDetails(partInspector.getPartData('servo'));

    document.querySelectorAll('[data-inspect-part]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-inspect-part]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const meta = partInspector.selectPart(btn.dataset.inspectPart);
        renderPartDetails(meta);
      });
    });

    if (subPartsEl) {
      subPartsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-subpart-id]');
        if (!btn) return;
        const activeId = partInspector.highlightSubPart(btn.dataset.subpartId);
        subPartsEl.querySelectorAll('.subpart-btn').forEach((b) => {
          b.classList.toggle('active', b.dataset.subpartId === activeId);
        });
      });
    }

    if (partExplodeSlider) {
      partExplodeSlider.addEventListener('input', (e) => {
        const v = Number(e.target.value);
        if (partExplodeVal) partExplodeVal.textContent = v + '%';
        partInspector.setExplode(v);
      });
    }

    if (assembleBtn) {
      assembleBtn.addEventListener('click', () => {
        partInspector.playAssemblyAnimation();
      });
    }
  }

  // ---------- 9. CAD Export Studio (.STL 3D Print & .DXF Laser Cut) ----------
  const stlFilenameEl = document.getElementById('stl-filename-badge');
  const stlTitleEl = document.getElementById('stl-part-title');
  const stlDescEl = document.getElementById('stl-part-desc');
  const stlDimsEl = document.getElementById('stl-spec-dims');
  const stlMatEl = document.getElementById('stl-spec-mat');
  const stlInfillEl = document.getElementById('stl-spec-infill');
  const stlLayerEl = document.getElementById('stl-spec-layer');
  const btnDownloadStl = document.getElementById('btn-download-stl');
  const cadStatusEl = document.getElementById('cad-dl-status');

  let cadStudio = null;
  if (typeof window.initCadExportStudio === 'function') {
    cadStudio = window.initCadExportStudio('stl-preview-canvas');
  }

  function renderPrintMeta(meta) {
    if (!meta) return;
    if (stlFilenameEl) stlFilenameEl.textContent = meta.filename;
    if (stlTitleEl) stlTitleEl.textContent = meta.title;
    if (stlDescEl) stlDescEl.textContent = meta.desc;
    if (stlDimsEl) stlDimsEl.textContent = meta.dims;
    if (stlMatEl) stlMatEl.textContent = meta.material;
    if (stlInfillEl) stlInfillEl.textContent = meta.infill;
    if (stlLayerEl) stlLayerEl.textContent = `${meta.layer} • ${meta.supports}`;
  }

  if (cadStudio) {
    renderPrintMeta(cadStudio.getPartMeta('servoBracket'));

    document.querySelectorAll('[data-stl-part]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-stl-part]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const meta = cadStudio.selectPart(btn.dataset.stlPart);
        renderPrintMeta(meta);
      });
    });

    if (btnDownloadStl) {
      btnDownloadStl.addEventListener('click', () => {
        const fname = cadStudio.downloadActiveSTL();
        if (cadStatusEl) cadStatusEl.textContent = `✓ تم توليد وتحميل ملف الطباعة 3D: ${fname}`;
      });
    }

    document.querySelectorAll('[data-dxf-dl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fname = cadStudio.downloadDXF(btn.dataset.dxfDl);
        if (cadStatusEl) cadStatusEl.textContent = `✓ تم توليد وتحميل ملف تقطيع الليزر: ${fname}`;
      });
    });
  }
})();
