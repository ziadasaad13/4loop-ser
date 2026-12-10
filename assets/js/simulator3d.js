/* ==========================================================================
   PHARMASORT v3.0 — Hyper-Detailed CAD Studio 3D Simulator (Three.js)
   1 Three.js unit = 1 cm (Exact Updated Proportions)
   - Enclosed Lower Base & Electronics Cabinet: 140 × 55 × 10.0 cm
     Full 3D Electronics: 12V SMPS PSU, Buck Converter 5V/5A, L298N Driver,
     Arduino Mega/Uno, Terminal Busbar & 3D Color-Coded Wiring Harnesses!
   - Conveyor 1 (Input): 50 × 25 cm (Belt 23 cm), Height = 15.0 cm above base (25.0 cm total)
     + Overhead Scanner Camera 1 & 5000K LED + Servo 1 (MG996R 40x20mm) + Slip Lip 1
   - Turntable (Team 3): Ø 20 cm, Height = 14.8 cm above base (24.8 cm total, -2 mm)
     + Dual-Camera Arch + Servo 2 (Added, foam-tipped 20cm arm) + Slip Lip 2
   - Conveyor 2 (Output): 60 × 25 cm (Belt 23 cm), Height = 14.6 cm above base (24.6 cm total, -2 mm)
     + Servo 3 Diverter Gate + Green/Red 3mm Chutes landing on 140×55 cm base
   ========================================================================== */

(function () {
  'use strict';

  const PART_INFO = {
    all: 'النظام الكامل بمقياس حقيقي 1:1 سم: القاعدة المغلقة (140×55×10 سم) وفوقها السير 1 (50×25 سم، ارتفاع 15 سم) ← الصينية (14.8 سم) ← السير 2 (60×25 سم، ارتفاع 14.6 سم).',
    conv1:
      'السير 1 (الإدخال): طول 50 سم × عرض 25 سم (حزام 23 سم)، ارتفاعه 15.0 سم فوق القاعدة المغلقة (25.0 سم من الترابيزة) + حواف 1.5 سم + كاميرا المسح العلوية الأولى.',
    conv2:
      'السير 2 (الإخراج): طول 60 سم × عرض 25 سم (حزام 23 سم)، ارتفاعه 14.6 سم فوق القاعدة (24.6 سم من الترابيزة، -2 مم عن الصينية) ليعطي AI وقت الفرز.',
    turntable:
      'الصينية الدوارة وقوس الكاميرات (تيم 3): قطر 20 سم، ارتفاع 14.8 سم فوق القاعدة (24.8 سم إجمالي، -2 مم عن السير 1) مع كاميرا علوية وجانبية وإضاءة LED 5000K.',
    rollers:
      'البكرات العريضة والأعمدة: مواسير PVC 1.25 بوصة (Ø 4.0 سم × 23.2 سم) بفلانشتين داخليتين لسنترة عمود صلب 8 مم (طول 29 سم) داخل رولمان بلي 608ZZ.',
    motors:
      'المواتير والكابلنج: 2 موتور 12V DC جيربوكس GB37-520 مثبتان بزاوية L-Bracket خارج الهيكل وكابلنج 6→8 مم، متصلان بسلك طاقة مباشر من درايفر L298N.',
    servos:
      'السيرفوهات الـ 3 (MG996R): في فتحات 40×20 مم مع هورن 25T وأسلاك PWM ثلاثية؛ سيرفو 1 بنهاية السير 1، سيرفو 2 بجانب الصينية، وسيرفو 3 لبوابة الفرز.',
    lips:
      'شفاه الانزلاق والزحاليق: شفتان أكريليك شفاف 1.5 مم بعرض 22 سم لسد الفجوة الميتة (28 مم) + زحليقتان 3 مم (خضراء سليم / حمراء منتهي) تنحدران لسطح القاعدة.',
    tensioner:
      'نظام الشدّاد (M5 Tensioner): مجرى بيضاوي 15 مم في طرف البكرة الحرة مع بلوك شدّاد وبلي 608ZZ ومسمار M5 طويل لضبط استقامة الحزام العريض (23 سم).',
    electronics:
      'القاعدة والكنترول (تيم 4 أمير + زياد): 12V 20A SMPS + Raspberry Pi 5 (8GB) بمبرد نشط + Arduino Mega 2560 + Buck 5V/5A + L298N + زر طوارئ E-STOP.',
  };

  function createBeltTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#12151c';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#1b202b';
    for (let x = 0; x < 512; x += 20) {
      ctx.fillRect(x, 0, 7, 256);
    }
    // Fine longitudinal ribs for wide 23cm industrial PVC belt
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    for (let y = 0; y < 256; y += 8) {
      ctx.fillRect(0, y, 512, 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 2);
    return tex;
  }

  function createTurntableTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.5)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 256, 244, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * 195, 256 + Math.sin(a) * 195);
      ctx.lineTo(256 + Math.cos(a) * 238, 256 + Math.sin(a) * 238);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(14, 165, 233, 0.38)';
    ctx.beginPath();
    ctx.moveTo(215, 256);
    ctx.lineTo(297, 256);
    ctx.moveTo(256, 215);
    ctx.lineTo(256, 297);
    ctx.stroke();
    return new THREE.CanvasTexture(canvas);
  }

  function createBoxLabelTexture(isExpired) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = isExpired ? '#dc2626' : '#059669';
    ctx.fillRect(0, 0, 256, 44);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 23px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isExpired ? 'EXP: 01/24' : 'EXP: 12/28', 128, 30);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('PHARMA BOX', 128, 92);
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(isExpired ? 'REJECT -> RED' : 'VALID -> GREEN', 128, 128);
    return new THREE.CanvasTexture(canvas);
  }

  function createVoltDisplayTexture(text, color) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#05080f';
    ctx.fillRect(0, 0, 128, 64);
    ctx.fillStyle = color;
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, 64, 44);
    return new THREE.CanvasTexture(canvas);
  }

  function createCalloutSprite(title, sub) {
    const canvas = document.createElement('canvas');
    canvas.width = 390;
    canvas.height = 98;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(11, 18, 32, 0.9)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(4, 4, 382, 90, 14);
    ctx.fill();
    ctx.stroke();

    ctx.direction = 'rtl';
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 23px Cairo, Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 195, 42);

    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 18.5px Cairo, Tahoma, sans-serif';
    ctx.fillText(sub, 195, 74);

    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(18.5, 4.7, 1);
    return sprite;
  }

  // Extruded Laser-Cut Side Plate (Height = 15.0cm body + 1.5cm rail = 16.5cm)
  // With Ø22mm bearing hole, 15mm oval tensioner slot, 3 Support Bed slots, and Truss Cutouts!
  function createSidePlateGeometry(length, bodyHeight, railHeight, thickness) {
    const totalH = bodyHeight + railHeight; // 16.5cm (Conv1) or 16.1cm (Conv2)
    const halfL = length / 2;
    const r = 1.6;
    const shape = new THREE.Shape();

    shape.moveTo(-halfL + r, 0);
    shape.lineTo(halfL - r, 0);
    shape.quadraticCurveTo(halfL, 0, halfL, r);
    shape.lineTo(halfL, totalH - 0.8);
    shape.quadraticCurveTo(halfL, totalH, halfL - 0.8, totalH);
    shape.lineTo(-halfL + 0.8, totalH);
    shape.quadraticCurveTo(-halfL, totalH, -halfL, totalH - 0.8);
    shape.lineTo(-halfL, r);
    shape.quadraticCurveTo(-halfL, 0, -halfL + r, 0);

    const rollerCenterY = bodyHeight - 2.0; // roller radius 2.0cm -> belt top at bodyHeight!
    const driveX = halfL - 3.2;
    const idlerX = -halfL + 3.2;

    // 1. Drive Side 22mm Bearing Hole (r = 1.1cm)
    const driveHole = new THREE.Path();
    driveHole.absarc(driveX, rollerCenterY, 1.1, 0, Math.PI * 2, true);
    shape.holes.push(driveHole);

    // 2. Idler Side 15mm Oval Tensioner Slot
    const slotHalfSpan = 0.75;
    const slotR = 1.1;
    const slotHole = new THREE.Path();
    slotHole.moveTo(idlerX - slotHalfSpan, rollerCenterY - slotR);
    slotHole.lineTo(idlerX + slotHalfSpan, rollerCenterY - slotR);
    slotHole.absarc(idlerX + slotHalfSpan, rollerCenterY, slotR, -Math.PI / 2, Math.PI / 2, false);
    slotHole.lineTo(idlerX - slotHalfSpan, rollerCenterY + slotR);
    slotHole.absarc(idlerX - slotHalfSpan, rollerCenterY, slotR, Math.PI / 2, (Math.PI * 3) / 2, false);
    shape.holes.push(slotHole);

    // 3. Support Bed Tab Slots (5mm x 20mm)
    [-length * 0.28, 0, length * 0.28].forEach((sx) => {
      const tabHole = new THREE.Path();
      const ty = bodyHeight - 0.85;
      tabHole.moveTo(sx - 1.0, ty);
      tabHole.lineTo(sx + 1.0, ty);
      tabHole.lineTo(sx + 1.0, ty + 0.5);
      tabHole.lineTo(sx - 1.0, ty + 0.5);
      tabHole.closePath();
      shape.holes.push(tabHole);
    });

    // 4. Truss / Lightening Architectural Cutouts in the 15cm Tall Frame!
    const bayCount = length > 55 ? 4 : 3;
    const baySpan = (length - 16) / bayCount;
    for (let i = 0; i < bayCount; i++) {
      const cx = -length / 2 + 8 + baySpan * (i + 0.5);
      const bw = baySpan - 3.6;
      const bh = 6.2;
      const by = 2.6;
      const cut = new THREE.Path();
      const cr = 0.9;
      cut.moveTo(cx - bw / 2 + cr, by);
      cut.lineTo(cx + bw / 2 - cr, by);
      cut.quadraticCurveTo(cx + bw / 2, by, cx + bw / 2, by + cr);
      cut.lineTo(cx + bw / 2, by + bh - cr);
      cut.quadraticCurveTo(cx + bw / 2, by + bh, cx + bw / 2 - cr, by + bh);
      cut.lineTo(cx - bw / 2 + cr, by + bh);
      cut.quadraticCurveTo(cx - bw / 2, by + bh, cx - bw / 2, by + bh - cr);
      cut.lineTo(cx - bw / 2, by + cr);
      cut.quadraticCurveTo(cx - bw / 2, by, cx - bw / 2 + cr, by);
      shape.holes.push(cut);
    }

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
      curveSegments: 24,
    });
    geo.translate(0, 0, -thickness / 2);
    return geo;
  }

  function makeWireCurve(points, radius, material) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const geo = new THREE.TubeGeometry(curve, 32, radius, 8, false);
    return new THREE.Mesh(geo, material);
  }

  window.initPharmaSort3D = function initPharmaSort3D(containerId, uiHooks) {
    const container = document.getElementById(containerId);
    if (!container || typeof THREE === 'undefined') {
      return null;
    }

    const state = {
      playing: true,
      autoRotate: false,
      showLabels: true,
      showBaseInterior: false,
      materialMode: 'acrylic',
      explode: 0,
      tension: 0.55,
      boxOutcomeMode: 'alternate',
      nextIsExpired: false,
      cycleTime: 0,
    };

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x09101d);

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 540;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.5, 600);
    camera.position.set(16, 72, 134);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch (e) {
      container.innerHTML =
        '<div style="padding:32px;color:#cbd5e1;text-align:center;">تعذر تفعيل WebGL على هذا المتصفح، يمكنك مراجعة المخططات الهندسية أدناه.</div>';
      return null;
    }
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 17, 0);
    controls.minDistance = 30;
    controls.maxDistance = 220;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;

    // Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x0f172a, 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(42, 105, 75);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 10;
    keyLight.shadow.camera.far = 280;
    keyLight.shadow.camera.left = -95;
    keyLight.shadow.camera.right = 95;
    keyLight.shadow.camera.top = 75;
    keyLight.shadow.camera.bottom = -75;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.48);
    fillLight.position.set(-75, 55, -55);
    scene.add(fillLight);

    // Lab Table & Metric Grid
    const tableMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 150),
      new THREE.MeshStandardMaterial({ color: 0x0d1524, roughness: 0.88, metalness: 0.08 })
    );
    tableMesh.rotation.x = -Math.PI / 2;
    tableMesh.receiveShadow = true;
    scene.add(tableMesh);

    const grid = new THREE.GridHelper(220, 44, 0x1e3a5f, 0x132038);
    grid.position.y = 0.02;
    scene.add(grid);

    // Materials
    const mats = {
      frame: new THREE.MeshStandardMaterial({ color: 0x151922, roughness: 0.56, metalness: 0.14 }),
      supportBed: new THREE.MeshStandardMaterial({ color: 0x1f2532, roughness: 0.72, metalness: 0.1 }),
      baseShell: new THREE.MeshStandardMaterial({
        color: 0x1b2434,
        roughness: 0.62,
        metalness: 0.25,
        transparent: false,
        opacity: 1,
      }),
      baseTopDeck: new THREE.MeshStandardMaterial({
        color: 0x222d40,
        roughness: 0.5,
        metalness: 0.28,
        transparent: false,
        opacity: 1,
      }),
      aluminumTrim: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.85 }),
      pvc: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.06 }),
      centeringDisc: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65 }),
      steel: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.9 }),
      bearingOuter: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.88 }),
      bearingShield: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.82 }),
      coupler: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.32, metalness: 0.72 }),
      motorBody: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.72 }),
      motorGearbox: new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.3, metalness: 0.85 }),
      brass: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.85 }),
      copper: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.75 }),
      bracket: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, metalness: 0.45 }),
      servoBody: new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5, metalness: 0.15 }),
      servoHorn: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.85 }),
      foamTip: new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.92 }),
      slipLip: new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.58,
        roughness: 0.08,
        metalness: 0.05,
      }),
      chuteGreen: new THREE.MeshStandardMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.8,
        roughness: 0.24,
      }),
      chuteRed: new THREE.MeshStandardMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.8,
        roughness: 0.24,
      }),
      turntableDisc: new THREE.MeshStandardMaterial({
        map: createTurntableTexture(),
        color: 0xcbd5e1,
        transparent: true,
        opacity: 0.74,
        roughness: 0.16,
        metalness: 0.18,
      }),
      belt1: new THREE.MeshStandardMaterial({ map: createBeltTexture(), roughness: 0.92, metalness: 0.02 }),
      belt2: new THREE.MeshStandardMaterial({ map: createBeltTexture(), roughness: 0.92, metalness: 0.02 }),
      wireRed: new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 }),
      wireBlack: new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.6 }),
      wireOrange: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 }),
      wireSignal: new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45 }),
      pcbBlue: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45, metalness: 0.2 }),
      pcbRed: new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45, metalness: 0.2 }),
      pcbTeal: new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.45, metalness: 0.2 }),
    };

    const explodables = [];
    function registerExplode(obj, offsetVec) {
      explodables.push({ obj, base: obj.position.clone(), offset: offsetVec });
    }

    // =========================================================================
    // 1. ENCLOSED LOWER BASE & FULL 3D ELECTRONICS (140 x 55 x 10.0 cm)
    // =========================================================================
    const baseGroup = new THREE.Group();
    const baseW = 140;
    const baseD = 55;

    // 4 Heavy Rubber Feet (Y: 0 -> 0.4 cm)
    [
      [-64, -23],
      [64, -23],
      [-64, 23],
      [64, 23],
    ].forEach(([fx, fz]) => {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.0, 0.4, 20), mats.servoBody);
      foot.position.set(fx, 0.2, fz);
      baseGroup.add(foot);
    });

    // Enclosed Cabinet Shell (Y: 0.4 -> 9.6 cm)
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(baseW, 9.2, baseD), mats.baseShell);
    cabinet.position.set(0, 5.0, 0);
    cabinet.castShadow = true;
    cabinet.receiveShadow = true;
    baseGroup.add(cabinet);

    // Top Deck Plate (Y: 9.6 -> 10.0 cm exact!)
    const topDeck = new THREE.Mesh(
      new THREE.BoxGeometry(baseW + 0.5, 0.4, baseD + 0.5),
      mats.baseTopDeck
    );
    topDeck.position.set(0, 9.8, 0);
    topDeck.receiveShadow = true;
    baseGroup.add(topDeck);

    // Brushed Aluminum Corner Profiles
    [
      [-69.5, -27.0],
      [69.5, -27.0],
      [-69.5, 27.0],
      [69.5, 27.0],
    ].forEach(([px, pz]) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 9.2, 1.1), mats.aluminumTrim);
      pillar.position.set(px, 5.0, pz);
      baseGroup.add(pillar);
    });

    // Front Control & Telemetry Panel (+Z = 27.5 cm)
    const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(38, 6.4, 0.4), mats.frame);
    frontPanel.position.set(-10, 5.0, baseD / 2 + 0.15);
    baseGroup.add(frontPanel);

    // Main Power Rocker Switch (Green Glow) + Digital Voltmeter Screens
    const pwrSwitch = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.6, 0.4),
      new THREE.MeshBasicMaterial({ color: 0x10b981 })
    );
    pwrSwitch.position.set(-25, 5.0, baseD / 2 + 0.35);

    const volt12Screen = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 2.2),
      new THREE.MeshBasicMaterial({ map: createVoltDisplayTexture('12.0V', '#38bdf8') })
    );
    volt12Screen.position.set(-18, 5.8, baseD / 2 + 0.38);

    const volt5Screen = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 2.2),
      new THREE.MeshBasicMaterial({ map: createVoltDisplayTexture('5.5V', '#fb923c') })
    );
    volt5Screen.position.set(-18, 3.4, baseD / 2 + 0.38);

    // 40x40mm Cooling Fan Grille on front panel
    const fanFrame = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.2, 0.35), mats.motorBody);
    fanFrame.position.set(3, 5.0, baseD / 2 + 0.32);
    const fanHub = new THREE.Mesh(
      new THREE.CylinderGeometry(1.7, 1.7, 0.4, 20).rotateX(Math.PI / 2),
      mats.servoBody
    );
    fanHub.position.set(3, 5.0, baseD / 2 + 0.36);

    baseGroup.add(pwrSwitch, volt12Screen, volt5Screen, fanFrame, fanHub);

    for (let i = 0; i < 6; i++) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(1.0, 4.2, 0.22), mats.aluminumTrim);
      vent.position.set(-11 + i * 1.9, 5.0, baseD / 2 + 0.32);
      baseGroup.add(vent);
    }

    // E-STOP Emergency Mushroom Button on top-front-left of 140x55 Base!
    const estopGroup = new THREE.Group();
    estopGroup.position.set(-58, 10.0, 22.5);
    const estopBox = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.2, 5.2), mats.servoBody);
    estopBox.position.y = 1.1;
    const estopYellow = new THREE.Mesh(
      new THREE.CylinderGeometry(2.1, 2.2, 0.4, 24),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
    );
    estopYellow.position.y = 2.3;
    const estopRedBtn = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.2, 1.1, 24),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 })
    );
    estopRedBtn.position.y = 3.0;
    estopGroup.add(estopBox, estopYellow, estopRedBtn);
    baseGroup.add(estopGroup);

    // -------------------------------------------------------------------------
    // FULL 3D ELECTRONICS & WIRING HARNESSES INSIDE THE 140x55x10cm BASE!
    // -------------------------------------------------------------------------
    const electronicsGroup = new THREE.Group();

    // A) 12V 20A Perforated Metal SMPS Power Supply (-45, Y, +6)
    const psuGroup = new THREE.Group();
    psuGroup.position.set(-45, 2.8, 6);
    const psuBody = new THREE.Mesh(new THREE.BoxGeometry(20.0, 4.8, 11.0), mats.aluminumTrim);
    const psuTerm = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.8, 9.5), mats.chuteGreen);
    psuTerm.position.set(10.3, -0.8, 0);
    const psuLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.4, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    psuLed.position.set(10.0, 1.5, 3.4);
    psuGroup.add(psuBody, psuTerm, psuLed);
    electronicsGroup.add(psuGroup);

    // B) 5V-6V / 5A Buck Converter (XL4015 Step-Down) (-18, Y, +8)
    const buckGroup = new THREE.Group();
    buckGroup.position.set(-18, 1.2, 8);
    const buckPcb = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.4, 5.2), mats.pcbBlue);
    const buckCoil = new THREE.Mesh(
      new THREE.TorusGeometry(1.0, 0.42, 12, 24).rotateX(Math.PI / 2),
      mats.copper
    );
    buckCoil.position.set(-1.8, 0.9, 0);
    const buckSink = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 2.4), mats.aluminumTrim);
    buckSink.position.set(1.2, 1.1, -0.6);
    const buckCap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 1.8, 16), mats.servoBody);
    buckCap1.position.set(-3.4, 1.1, 1.4);
    const buckCap2 = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 1.8, 16), mats.servoBody);
    buckCap2.position.set(3.2, 1.1, 1.4);
    const buckTrimPot = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 0.8), mats.coupler);
    buckTrimPot.position.set(1.2, 0.7, 1.6);
    buckGroup.add(buckPcb, buckCoil, buckSink, buckCap1, buckCap2, buckTrimPot);
    electronicsGroup.add(buckGroup);

    // C) L298N Dual H-Bridge Motor Driver (+2, Y, +8)
    const l298Group = new THREE.Group();
    l298Group.position.set(2, 1.2, 8);
    const l298Pcb = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.4, 6.8), mats.pcbRed);
    const l298Sink = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.8, 2.0), mats.servoBody);
    l298Sink.position.set(0, 1.6, -1.6);
    const l298TermL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 2.4), mats.coupler);
    l298TermL.position.set(-2.7, 0.8, 0.5);
    const l298TermR = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 2.4), mats.coupler);
    l298TermR.position.set(2.7, 0.8, 0.5);
    l298Group.add(l298Pcb, l298Sink, l298TermL, l298TermR);
    electronicsGroup.add(l298Group);

    // D) Arduino Mega 2560 Controller (+20, Y, +8)
    const ardGroup = new THREE.Group();
    ardGroup.position.set(20, 1.2, 8);
    const ardPcb = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.4, 5.8), mats.pcbTeal);
    const ardUsb = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.3, 1.6), mats.aluminumTrim);
    ardUsb.position.set(-4.8, 0.85, -1.5);
    const ardChip = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.4, 2.0), mats.servoBody);
    ardChip.position.set(0, 0.4, 0);
    const ardMegaHeader = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.7, 4.8), mats.servoBody);
    ardMegaHeader.position.set(4.5, 0.55, 0);
    const ardLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x10b981 })
    );
    ardLed.position.set(3.0, 0.5, 1.5);
    ardGroup.add(ardPcb, ardUsb, ardChip, ardMegaHeader, ardLed);
    electronicsGroup.add(ardGroup);

    // E) Raspberry Pi 5 (8GB) + Active Cooler Fan & Heatsink (+38, Y, -5)
    const piGroup = new THREE.Group();
    piGroup.position.set(38, 1.3, -5);
    const piPcb = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.38, 5.8), mats.chuteGreen);
    const piCooler = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.4, 4.2), mats.aluminumTrim);
    piCooler.position.set(-0.5, 0.9, 0);
    const piFan = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.5, 0.3, 20),
      mats.servoBody
    );
    piFan.position.set(0.2, 1.65, 0);
    const piUsbPorts = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.5, 4.8), mats.aluminumTrim);
    piUsbPorts.position.set(3.8, 0.95, 0);
    piGroup.add(piPcb, piCooler, piFan, piUsbPorts);
    electronicsGroup.add(piGroup);

    // F) Common GND Busbar (-6, Y, +18) + USB Serial Cable (Pi 5 <-> Mega 2560)
    const busGroup = new THREE.Group();
    busGroup.position.set(-6, 1.4, 18);
    const busBar = new THREE.Mesh(new THREE.BoxGeometry(14.0, 1.4, 2.4), mats.servoBody);
    busGroup.add(busBar);
    for (let i = -5; i <= 5; i += 2) {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.6, 10), mats.brass);
      screw.position.set(i, 0.8, 0);
      busGroup.add(screw);
    }
    electronicsGroup.add(busGroup);

    // USB Serial Link (Mega USB -> Pi 5 USB) + 22-pin CSI Ribbon (Pi 5 -> Side Camera)
    electronicsGroup.add(
      makeWireCurve([[15, 1.8, 6.5], [22, 2.0, -1], [34, 1.8, -5]], 0.2, mats.wireSignal),
      makeWireCurve([[36, 1.6, -2], [12, 3.0, 6], [-8.5, 10.2, 12.2]], 0.16, mats.wireOrange)
    );

    // F) 3D Color-Coded Wiring Harnesses connecting PSU -> Buck/L298N -> Motors & Servos!
    // 12V Red Bus: PSU -> L298N & Buck Converter
    electronicsGroup.add(
      makeWireCurve([[-35, 2.5, 6], [-28, 1.8, 8], [-22, 1.6, 8]], 0.22, mats.wireRed),
      makeWireCurve([[-35, 2.5, 7], [-12, 1.8, 14], [4, 1.8, 11]], 0.22, mats.wireRed),
      // Common GND Black Bus
      makeWireCurve([[-35, 2.2, 9], [-18, 1.6, 12], [-6, 1.6, 18], [24, 1.6, 11]], 0.22, mats.wireBlack),
      // 12V Motor 1 Wires (L298N -> Motor 1 at X=-22, Z=18)
      makeWireCurve([[1.5, 1.8, 8], [-12, 3.0, 18], [-22, 10.0, 20], [-22, 23.0, 22]], 0.18, mats.wireRed),
      makeWireCurve([[1.5, 1.6, 9], [-12, 2.6, 19], [-22, 10.0, 21], [-22, 23.0, 23]], 0.18, mats.wireBlack),
      // 12V Motor 2 Wires (L298N -> Motor 2 at X=+58, Z=20)
      makeWireCurve([[6.5, 1.8, 8], [32, 2.4, 19], [58, 10.0, 20], [58, 22.6, 22]], 0.18, mats.wireRed),
      makeWireCurve([[6.5, 1.6, 9], [32, 2.0, 20], [58, 10.0, 21], [58, 22.6, 23]], 0.18, mats.wireBlack),
      // 5.5V Buck Orange Power -> Servos 1, 2, 3!
      makeWireCurve([[-14, 1.6, 8], [-22, 2.0, -4], [-26, 10.0, -16], [-26, 22.0, -16]], 0.18, mats.wireOrange),
      makeWireCurve([[-14, 1.6, 7], [-8, 2.0, -8], [-8, 10.0, -18], [-8, 22.0, -18]], 0.18, mats.wireOrange),
      makeWireCurve([[-14, 1.6, 6], [28, 2.0, -10], [59, 10.0, -15], [59, 24.0, -15]], 0.18, mats.wireOrange),
      // Arduino PWM Signal Wires (Cyan) -> L298N + Servos 1, 2, 3
      makeWireCurve([[20, 1.8, 8], [12, 2.2, 8], [7, 2.0, 8]], 0.14, mats.wireSignal),
      makeWireCurve([[24, 1.8, 5], [5, 2.4, -8], [-26, 10.0, -15], [-26, 22.0, -15]], 0.14, mats.wireSignal),
      makeWireCurve([[24, 1.8, 5], [8, 2.2, -12], [-8, 10.0, -17], [-8, 22.0, -17]], 0.14, mats.wireSignal),
      makeWireCurve([[24, 1.8, 5], [44, 2.2, -12], [59, 10.0, -14], [59, 24.0, -14]], 0.14, mats.wireSignal)
    );

    electronicsGroup.visible = false;
    baseGroup.add(electronicsGroup);
    scene.add(baseGroup);

    // =========================================================================
    // 2. CONVEYOR BUILDER (Width = 25 cm, Belt = 23 cm, Height = 15 cm above Base)
    // =========================================================================
    function buildConveyor(opts) {
      const { length, topY, centerX, beltMat } = opts;
      const group = new THREE.Group();
      const baseTopY = 10.0;
      const bodyHeight = topY - baseTopY; // 15.0cm (Conv1) or 14.6cm (Conv2)
      const railHeight = 1.5;
      const plateThickness = 0.5; // 5mm
      const innerWidth = 24.0; // + 2*0.5cm = 25.0cm exact outer width!
      const halfSpanZ = innerWidth / 2 + plateThickness / 2; // 12.25cm
      const rollerRadius = 2.0; // Ø 4.0cm (1.25" PVC)
      const rollerY = topY - rollerRadius;
      const driveX = centerX + length / 2 - 3.2;
      const idlerX = centerX - length / 2 + 3.2;

      const plateGeo = createSidePlateGeometry(length, bodyHeight, railHeight, plateThickness);

      const sideFront = new THREE.Mesh(plateGeo, mats.frame);
      sideFront.position.set(centerX, baseTopY, halfSpanZ);
      sideFront.castShadow = true;
      sideFront.receiveShadow = true;
      group.add(sideFront);
      registerExplode(sideFront, new THREE.Vector3(0, 0, 11));

      const sideBack = new THREE.Mesh(plateGeo, mats.frame);
      sideBack.position.set(centerX, baseTopY, -halfSpanZ);
      sideBack.castShadow = true;
      sideBack.receiveShadow = true;
      group.add(sideBack);
      registerExplode(sideBack, new THREE.Vector3(0, 0, -11));

      // Lower Cross-Braces + Bottom M4 Mounting Flanges on Base
      [-length * 0.3, length * 0.3].forEach((bx) => {
        const brace = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, innerWidth), mats.frame);
        brace.position.set(centerX + bx, baseTopY + 0.3, 0);
        group.add(brace);
      });

      // End Tensioner Backing Plate at Idler End (holds M5 bolts)
      const endPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, bodyHeight - 0.8, innerWidth),
        mats.frame
      );
      endPlate.position.set(centerX - length / 2 + 0.25, baseTopY + (bodyHeight - 0.8) / 2, 0);
      group.add(endPlate);
      registerExplode(endPlate, new THREE.Vector3(-6, 0, 0));

      // Support Bed (1mm under 23cm wide belt)
      const bedLen = length - 8.0;
      const bedMesh = new THREE.Mesh(new THREE.BoxGeometry(bedLen, 0.5, 23.2), mats.supportBed);
      bedMesh.position.set(centerX, topY - 0.55, 0);
      group.add(bedMesh);
      registerExplode(bedMesh, new THREE.Vector3(0, -4, 0));

      function makeRollerAssembly(xPos, isIdler) {
        const rGroup = new THREE.Group();
        rGroup.position.set(xPos, rollerY, 0);

        // PVC Pipe 23.2 cm long!
        const pvcGeo = new THREE.CylinderGeometry(rollerRadius, rollerRadius, 23.2, 32).rotateX(
          Math.PI / 2
        );
        const pvcMesh = new THREE.Mesh(pvcGeo, mats.pvc);
        pvcMesh.castShadow = true;
        rGroup.add(pvcMesh);

        // Centering Discs flush at PVC ends
        const discGeo = new THREE.CylinderGeometry(1.74, 1.74, 0.5, 28).rotateX(Math.PI / 2);
        const discF = new THREE.Mesh(discGeo, mats.centeringDisc);
        discF.position.z = 11.45;
        const discB = new THREE.Mesh(discGeo, mats.centeringDisc);
        discB.position.z = -11.45;
        rGroup.add(discF, discB);
        registerExplode(discF, new THREE.Vector3(0, 0, 5));
        registerExplode(discB, new THREE.Vector3(0, 0, -5));

        // 8mm Stainless Steel Shaft (29.0 cm long!)
        const shaftGeo = new THREE.CylinderGeometry(0.4, 0.4, 29.0, 20).rotateX(Math.PI / 2);
        const shaftMesh = new THREE.Mesh(shaftGeo, mats.steel);
        rGroup.add(shaftMesh);
        registerExplode(shaftMesh, new THREE.Vector3(0, 4.5, 0));

        // 608ZZ Ball Bearings (22mm OD)
        [halfSpanZ, -halfSpanZ].forEach((bz) => {
          const bGroup = new THREE.Group();
          bGroup.position.z = bz;
          const outer = new THREE.Mesh(
            new THREE.CylinderGeometry(1.08, 1.08, 0.7, 24).rotateX(Math.PI / 2),
            mats.bearingOuter
          );
          const shield = new THREE.Mesh(
            new THREE.CylinderGeometry(0.88, 0.88, 0.72, 24).rotateX(Math.PI / 2),
            mats.bearingShield
          );
          const inner = new THREE.Mesh(
            new THREE.CylinderGeometry(0.55, 0.55, 0.74, 20).rotateX(Math.PI / 2),
            mats.bearingOuter
          );
          bGroup.add(outer, shield, inner);
          rGroup.add(bGroup);
          registerExplode(bGroup, new THREE.Vector3(0, 0, bz > 0 ? 14 : -14));
        });

        // M5 Tension Bolt + Nut on Idler End
        if (isIdler) {
          [halfSpanZ - 0.6, -halfSpanZ + 0.6].forEach((tz) => {
            const bolt = new THREE.Group();
            bolt.position.set(-2.2, 0, tz);
            const rod = new THREE.Mesh(
              new THREE.CylinderGeometry(0.24, 0.24, 4.6, 12).rotateZ(Math.PI / 2),
              mats.steel
            );
            const hex = new THREE.Mesh(
              new THREE.CylinderGeometry(0.45, 0.45, 0.45, 6).rotateZ(Math.PI / 2),
              mats.steel
            );
            hex.position.x = -2.3;
            bolt.add(rod, hex);
            rGroup.add(bolt);
            registerExplode(bolt, new THREE.Vector3(-5.5, 0, tz > 0 ? 8 : -8));
          });
        }

        group.add(rGroup);
        return { rGroup, baseX: xPos };
      }

      const driveRoller = makeRollerAssembly(driveX, false);
      const idlerRoller = makeRollerAssembly(idlerX, true);

      // Matte Black Rubber Conveyor Belt (23.0 cm wide!)
      const beltGroup = new THREE.Group();
      const spanLen = driveX - idlerX;
      const topBelt = new THREE.Mesh(new THREE.BoxGeometry(spanLen, 0.22, 23.0), beltMat);
      topBelt.position.set((driveX + idlerX) / 2, topY - 0.08, 0);
      topBelt.receiveShadow = true;

      const botBelt = new THREE.Mesh(new THREE.BoxGeometry(spanLen, 0.22, 23.0), beltMat);
      botBelt.position.set((driveX + idlerX) / 2, rollerY - rollerRadius - 0.08, 0);

      const wrapDrive = new THREE.Mesh(
        new THREE.CylinderGeometry(rollerRadius + 0.12, rollerRadius + 0.12, 23.0, 28, 1, false, 0, Math.PI).rotateX(
          Math.PI / 2
        ),
        beltMat
      );
      wrapDrive.position.set(driveX, rollerY, 0);

      const wrapIdler = new THREE.Mesh(
        new THREE.CylinderGeometry(
          rollerRadius + 0.12,
          rollerRadius + 0.12,
          23.0,
          28,
          1,
          false,
          Math.PI,
          Math.PI
        ).rotateX(Math.PI / 2),
        beltMat
      );
      wrapIdler.position.set(idlerX, rollerY, 0);

      beltGroup.add(topBelt, botBelt, wrapDrive, wrapIdler);
      group.add(beltGroup);
      registerExplode(beltGroup, new THREE.Vector3(0, 7.5, 0));

      // External 12V DC Geared Motor (GB37-520) + L-Bracket + Coupler (+Z Side)
      const motorUnit = new THREE.Group();
      motorUnit.position.set(driveX, rollerY, halfSpanZ);

      const coupler = new THREE.Mesh(
        new THREE.CylinderGeometry(0.74, 0.74, 2.3, 20).rotateX(Math.PI / 2),
        mats.coupler
      );
      coupler.position.z = 3.0;
      motorUnit.add(coupler);
      registerExplode(coupler, new THREE.Vector3(0, 0, 14.5));

      const brkV = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4.6, 0.35), mats.bracket);
      brkV.position.set(0, 0, 4.7);
      const brkH = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.35, 3.8), mats.bracket);
      brkH.position.set(0, -2.15, 2.9);
      motorUnit.add(brkV, brkH);
      registerExplode(brkV, new THREE.Vector3(0, 0, 17.5));
      registerExplode(brkH, new THREE.Vector3(0, 0, 17.5));

      const gearbox = new THREE.Mesh(
        new THREE.CylinderGeometry(1.85, 1.85, 2.6, 24).rotateX(Math.PI / 2),
        mats.motorGearbox
      );
      gearbox.position.z = 6.2;
      const motorCan = new THREE.Mesh(
        new THREE.CylinderGeometry(1.72, 1.72, 4.2, 24).rotateX(Math.PI / 2),
        mats.motorBody
      );
      motorCan.position.z = 9.6;
      const term1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.7, 0.6), mats.brass);
      term1.position.set(0.7, 0, 11.8);
      const term2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.7, 0.6), mats.brass);
      term2.position.set(-0.7, 0, 11.8);
      motorUnit.add(gearbox, motorCan, term1, term2);
      registerExplode(gearbox, new THREE.Vector3(0, 0, 21));
      registerExplode(motorCan, new THREE.Vector3(0, 0, 24));
      registerExplode(term1, new THREE.Vector3(0, 0, 24));
      registerExplode(term2, new THREE.Vector3(0, 0, 24));

      group.add(motorUnit);
      scene.add(group);

      return { group, idlerRoller, driveRoller, topY };
    }

    // Exact X positions inside 140 cm (-70 .. +70):
    // Conv 1: 50 cm (-69.0 .. -19.0, center = -44.0)
    // Turntable Bay: 21 cm (-19.0 .. +2.0, center = -8.5, Ø20cm -> -18.5 .. +1.5)
    // Conv 2: 60 cm (+2.0 .. +62.0, center = +32.0)
    // Chutes Bay: +62.0 .. +70.0 + lateral Z (±12.5 .. ±26.5) inside 140×55 base!
    const conv1 = buildConveyor({
      length: 50.0,
      topY: 25.0, // 10.0 base + 15.0 conveyor!
      centerX: -44.0,
      beltMat: mats.belt1,
    });

    const conv2 = buildConveyor({
      length: 60.0,
      topY: 24.6, // 10.0 base + 14.6 conveyor (-2mm step-down)!
      centerX: 32.0,
      beltMat: mats.belt2,
    });

    // =========================================================================
    // 3. OVERHEAD CAMERA 1 ARCH ON CONVEYOR 1 (Width > 25cm, Height = 39cm)
    // =========================================================================
    const cam1Arch = new THREE.Group();
    cam1Arch.position.set(-50.0, 10.0, 0);

    const c1PostF = new THREE.Mesh(new THREE.BoxGeometry(1.3, 28.5, 1.3), mats.frame);
    c1PostF.position.set(0, 14.25, 14.0);
    const c1PostB = new THREE.Mesh(new THREE.BoxGeometry(1.3, 28.5, 1.3), mats.frame);
    c1PostB.position.set(0, 14.25, -14.0);
    const c1TopBar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 29.3), mats.frame);
    c1TopBar.position.set(0, 28.5, 0);

    const c1Body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 3.2), mats.servoBody);
    c1Body.position.set(0, 27.1, 0);
    const c1Lens = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.75, 1.2, 20), mats.motorGearbox);
    c1Lens.position.set(0, 25.6, 0);
    const c1Glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.62, 0.15, 18),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9 })
    );
    c1Glass.position.set(0, 24.98, 0);

    const c1LedBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.35, 22.0),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    c1LedBar.position.set(2.0, 27.8, 0);

    cam1Arch.add(c1PostF, c1PostB, c1TopBar, c1Body, c1Lens, c1Glass, c1LedBar);
    scene.add(cam1Arch);
    registerExplode(cam1Arch, new THREE.Vector3(0, 6, 0));

    // =========================================================================
    // 4. SLIP LIPS 1 & 2 (1.5mm Clear Bevelled Acrylic bridging 28mm dead zone)
    // =========================================================================
    const lipGeo = new THREE.BoxGeometry(4.4, 0.18, 21.5);
    const lip1 = new THREE.Mesh(lipGeo, mats.slipLip);
    lip1.position.set(-19.5, 24.95, 0);
    lip1.rotation.z = -0.05;
    scene.add(lip1);
    registerExplode(lip1, new THREE.Vector3(0, 6, 0));

    const lip2 = new THREE.Mesh(lipGeo, mats.slipLip);
    lip2.position.set(2.8, 24.72, 0);
    lip2.rotation.z = -0.05;
    scene.add(lip2);
    registerExplode(lip2, new THREE.Vector3(0, 6, 0));

    // IR Detection Sensor (Team 2) at end of Conveyor 1 before Servo 1 Push Point!
    const irSensorGroup = new THREE.Group();
    irSensorGroup.position.set(-25.0, 26.8, 12.6);
    const irPcb = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 0.4), mats.pcbBlue);
    const irEmit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.8, 12).rotateX(Math.PI / 2),
      mats.servoBody
    );
    irEmit.position.set(-0.5, 0, -0.5);
    const irRecv = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.8, 12).rotateX(Math.PI / 2),
      mats.slipLip
    );
    irRecv.position.set(0.5, 0, -0.5);
    const irLedMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
    const irStatusLed = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), irLedMat);
    irStatusLed.position.set(0, 0.85, 0);
    irSensorGroup.add(irPcb, irEmit, irRecv, irStatusLed);
    scene.add(irSensorGroup);

    // =========================================================================
    // 5. TURNTABLE (Team 3: Ø 20 cm, H = 24.8 cm) + DUAL-CAMERA ARCH (C920 + Pi Cam 3)
    // =========================================================================
    const turntableGroup = new THREE.Group();
    turntableGroup.position.set(-8.5, 10.0, 0);

    const ttBasePlate = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.4, 1.4, 24), mats.frame);
    ttBasePlate.position.y = 0.7;
    const ttStem = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.0, 13.2, 24), mats.motorBody);
    ttStem.position.y = 8.0;
    const ttDisc = new THREE.Mesh(new THREE.CylinderGeometry(10.0, 10.0, 0.4, 48), mats.turntableDisc);
    ttDisc.position.y = 14.6; // 10.0 + 14.6 + 0.2 = 24.8 cm!
    ttDisc.receiveShadow = true;

    const ttHub = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.5, 24), mats.aluminumTrim);
    ttHub.position.y = 14.65;
    ttDisc.add(ttHub);

    // Camera Arch over Turntable
    const ttPostF = new THREE.Mesh(new THREE.BoxGeometry(1.4, 29.0, 1.4), mats.frame);
    ttPostF.position.set(0, 14.5, 14.2);
    const ttPostB = new THREE.Mesh(new THREE.BoxGeometry(1.4, 29.0, 1.4), mats.frame);
    ttPostB.position.set(0, 14.5, -14.2);
    const ttTopBar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 29.8), mats.frame);
    ttTopBar.position.set(0, 29.0, 0);

    // Top Camera: Logitech C920 / C922 Pro HD (wide horizontal body + Zeiss ring)
    const ttCamTop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 5.4), mats.servoBody);
    ttCamTop.position.set(0, 27.6, 0);
    const ttCamLens = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.85, 0.9, 20), mats.motorGearbox);
    ttCamLens.position.set(0, 26.4, 0);
    const ttCamBlueLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.25, 1.8),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    ttCamBlueLed.position.set(1.25, 27.6, 0);

    // Side/Angled Camera: Raspberry Pi Camera Module 3 (12MP IMX708) + 22-pin CSI Ribbon
    const ttCamSide = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.5, 0.6), mats.chuteGreen);
    ttCamSide.position.set(0, 19.5, 12.6);
    ttCamSide.rotation.x = 0.25;
    const ttSideLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.65, 0.9, 16).rotateX(Math.PI / 2),
      mats.servoBody
    );
    ttSideLens.position.set(0, 19.5, 11.9);
    ttSideLens.rotation.x = 0.25;

    const ttLed = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.35, 22.0),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    ttLed.position.set(1.6, 28.3, 0);

    turntableGroup.add(
      ttBasePlate,
      ttStem,
      ttDisc,
      ttPostF,
      ttPostB,
      ttTopBar,
      ttCamTop,
      ttCamLens,
      ttCamBlueLed,
      ttCamSide,
      ttSideLens,
      ttLed
    );
    scene.add(turntableGroup);

    // =========================================================================
    // 6. REALISTIC MG996R SERVOS (40x20mm Cutout Bracket + Ears + 25T Horn + PWM)
    // =========================================================================
    function createAcrylicServoBracketGeo() {
      const s = new THREE.Shape();
      s.moveTo(-3.2, -1.9);
      s.lineTo(3.2, -1.9);
      s.lineTo(3.2, 1.9);
      s.lineTo(-3.2, 1.9);
      s.closePath();
      const cutout = new THREE.Path();
      cutout.moveTo(-2.0, -1.0);
      cutout.lineTo(2.0, -1.0);
      cutout.lineTo(2.0, 1.0);
      cutout.lineTo(-2.0, 1.0);
      cutout.closePath();
      s.holes.push(cutout);
      [
        [-2.45, -0.5],
        [-2.45, 0.5],
        [2.45, -0.5],
        [2.45, 0.5],
      ].forEach(([hx, hy]) => {
        const mh = new THREE.Path();
        mh.absarc(hx, hy, 0.16, 0, Math.PI * 2, true);
        s.holes.push(mh);
      });
      const geo = new THREE.ExtrudeGeometry(s, {
        depth: 0.5,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
      });
      geo.rotateX(Math.PI / 2);
      geo.translate(0, 0.25, 0);
      return geo;
    }

    const servoBracketGeo = createAcrylicServoBracketGeo();

    function createServoAssembly(x, y, z, armLen, withFoam, riserH) {
      const sGroup = new THREE.Group();
      sGroup.position.set(x, y, z);

      if (riserH > 0) {
        const legL = new THREE.Mesh(new THREE.BoxGeometry(0.5, riserH, 3.8), mats.frame);
        legL.position.set(-2.95, -riserH / 2 + 0.6, 0);
        const legR = new THREE.Mesh(new THREE.BoxGeometry(0.5, riserH, 3.8), mats.frame);
        legR.position.set(2.95, -riserH / 2 + 0.6, 0);
        const legBack = new THREE.Mesh(new THREE.BoxGeometry(6.4, riserH, 0.5), mats.frame);
        legBack.position.set(0, -riserH / 2 + 0.6, z < 0 ? -1.65 : 1.65);
        sGroup.add(legL, legR, legBack);
      }

      const bracketPlate = new THREE.Mesh(servoBracketGeo, mats.frame);
      bracketPlate.position.set(0, 0.85, 0);
      bracketPlate.castShadow = true;
      sGroup.add(bracketPlate);

      const bodyLower = new THREE.Mesh(new THREE.BoxGeometry(3.96, 2.2, 1.96), mats.servoBody);
      bodyLower.position.set(0, -0.1, 0);
      const flangeEars = new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.28, 1.96), mats.servoBody);
      flangeEars.position.set(0, 1.02, 0);
      [
        [-2.45, -0.5],
        [-2.45, 0.5],
        [2.45, -0.5],
        [2.45, 0.5],
      ].forEach(([bx, bz]) => {
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.9, 8), mats.steel);
        bolt.position.set(bx, 0.95, bz);
        sGroup.add(bolt);
      });
      const bodyUpper = new THREE.Mesh(new THREE.BoxGeometry(3.96, 0.95, 1.96), mats.servoBody);
      bodyUpper.position.set(0, 1.62, 0);
      const gearDome = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.35, 22), mats.servoBody);
      gearDome.position.set(0.95, 2.22, 0);
      const brassSpline = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.45, 16), mats.brass);
      brassSpline.position.set(0.95, 2.52, 0);

      [0x78350f, 0xdc2626, 0xf97316].forEach((wc, idx) => {
        const wire = new THREE.Mesh(
          new THREE.BoxGeometry(1.6, 0.14, 0.16),
          new THREE.MeshStandardMaterial({ color: wc, roughness: 0.6 })
        );
        wire.position.set(-2.5, -0.85, (idx - 1) * 0.22);
        sGroup.add(wire);
      });

      sGroup.add(bodyLower, flangeEars, bodyUpper, gearDome, brassSpline);

      const pivot = new THREE.Group();
      pivot.position.set(0.95, 2.68, 0);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.42, 20), mats.servoHorn);
      const centerScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.48, 12), mats.steel);
      const hornBlade = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 0.72), mats.servoHorn);
      hornBlade.position.set(1.1, 0, 0);
      pivot.add(hub, centerScrew, hornBlade);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(armLen, 0.36, 1.05), mats.aluminumTrim);
      arm.position.set(armLen / 2 + 0.3, 0.28, 0);
      pivot.add(arm);

      if (withFoam) {
        const foam = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.68, 1.35), mats.foamTip);
        foam.position.set(armLen - 0.6, 0.28, 0);
        pivot.add(foam);
      }

      sGroup.add(pivot);
      scene.add(sGroup);
      registerExplode(sGroup, new THREE.Vector3(0, 5.5, z > 0 ? 6 : -6));
      return { sGroup, pivot };
    }

    // Servo 1: Last 8cm of Conveyor 1 (X=-25, Z=-15.5) sitting cleanly on base (Y=10 -> Y=24.5)
    const servo1 = createServoAssembly(-25.0, 24.5, -15.5, 17.5, false, 13.0);
    servo1.pivot.rotation.y = Math.PI;

    // Servo 2 (ADDED): Beside Turntable on closed base (X=-8.5, Z=-17.5)
    const servo2 = createServoAssembly(-8.5, 24.3, -17.5, 21.0, true, 12.8);
    servo2.pivot.rotation.y = Math.PI;

    // Servo 3 (Diverter Gate): End of Conveyor 2 (X=+59.5, Z=-14.5)
    const servo3 = createServoAssembly(59.5, 26.2, -14.5, 17.5, false, 14.7);
    servo3.pivot.rotation.y = -Math.PI / 2;

    // =========================================================================
    // 7. GREEN & RED 3mm ACRYLIC CHUTES (Inside 140×55 cm Base, 24.6 -> 10.2 cm)
    // =========================================================================
    function buildChute(zSign, mat) {
      const cGroup = new THREE.Group();
      cGroup.position.set(60.5, 17.4, zSign * 17.5);
      cGroup.rotation.z = -0.68;
      cGroup.rotation.y = -zSign * 0.42;

      const floor = new THREE.Mesh(new THREE.BoxGeometry(19.5, 0.35, 12.0), mat);
      const wallL = new THREE.Mesh(new THREE.BoxGeometry(19.5, 2.2, 0.35), mat);
      wallL.position.set(0, 1.1, 5.82);
      const wallR = new THREE.Mesh(new THREE.BoxGeometry(19.5, 2.2, 0.35), mat);
      wallR.position.set(0, 1.1, -5.82);
      cGroup.add(floor, wallL, wallR);

      scene.add(cGroup);
      registerExplode(cGroup, new THREE.Vector3(6, 2.5, zSign * 5));
      return cGroup;
    }

    buildChute(-1, mats.chuteGreen);
    buildChute(1, mats.chuteRed);

    // =========================================================================
    // 8. 3D METRIC DIMENSION CALLOUTS (Updated: 140x55, 50x25, 60x25, H=15cm)
    // =========================================================================
    const labelsGroup = new THREE.Group();
    const lConv1 = createCalloutSprite('السير 1: 50 × 25 سم', 'ارتفاع 15 سم فوق القاعدة (25.0 سم)');
    lConv1.position.set(-44, 44, 0);
    const lTT = createCalloutSprite('الصينية الدوارة: قطر 20 سم', 'ارتفاع 14.8 سم فوق القاعدة (فرق 2 مم)');
    lTT.position.set(-8.5, 45, 0);
    const lConv2 = createCalloutSprite('السير 2: 60 × 25 سم', 'ارتفاع 14.6 سم فوق القاعدة (فرق 2 مم)');
    lConv2.position.set(32, 33.5, 0);
    const lBase = createCalloutSprite('القاعدة المغلقة والكهرباء', '140 × 55 × ارتفاع 10.0 سم');
    lBase.position.set(0, 5.2, 31);
    const lChute = createCalloutSprite('بوابة الفرز والزحاليق 3 مم', 'أخضر سليم / أحمر منتهي');
    lChute.position.set(57, 31, 0);

    labelsGroup.add(lConv1, lTT, lConv2, lBase, lChute);
    scene.add(labelsGroup);

    // =========================================================================
    // 9. ANIMATED MEDICINE BOX
    // =========================================================================
    const validTex = createBoxLabelTexture(false);
    const expiredTex = createBoxLabelTexture(true);
    const boxMat = new THREE.MeshStandardMaterial({ map: validTex, roughness: 0.42 });
    const medBox = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.2, 4.4), boxMat);
    medBox.castShadow = true;
    scene.add(medBox);

    function setNextBoxAppearance() {
      if (state.boxOutcomeMode === 'valid') state.nextIsExpired = false;
      else if (state.boxOutcomeMode === 'expired') state.nextIsExpired = true;
      else state.nextIsExpired = !state.nextIsExpired;
      boxMat.map = state.nextIsExpired ? expiredTex : validTex;
      boxMat.needsUpdate = true;
    }

    const PRESETS = {
      iso: { pos: [16, 72, 134], target: [0, 17, 0] },
      top: { pos: [0, 165, 0.1], target: [0, 16, 0] },
      side: { pos: [0, 22, 125], target: [0, 17, 0] },
      detailA: { pos: [-8, 36, 36], target: [-10, 24, 0] },
      detailB: { pos: [-52, 32, 48], target: [-40, 20, 10] },
      electronics: { pos: [0, 55, 78], target: [0, 4, 8] },
    };

    function applyCameraPreset(key) {
      const p = PRESETS[key];
      if (!p) return;
      camera.position.set(p.pos[0], p.pos[1], p.pos[2]);
      controls.target.set(p.target[0], p.target[1], p.target[2]);
      controls.update();
    }

    function updateMaterialMode(mode) {
      state.materialMode = mode;
      if (mode === 'mdf') {
        mats.frame.color.setHex(0x4f3827);
        mats.frame.roughness = 0.88;
        mats.frame.metalness = 0.04;
        mats.supportBed.color.setHex(0x614632);
      } else {
        mats.frame.color.setHex(0x151922);
        mats.frame.roughness = 0.56;
        mats.frame.metalness = 0.14;
        mats.supportBed.color.setHex(0x1f2532);
      }
      mats.frame.needsUpdate = true;
      mats.supportBed.needsUpdate = true;
    }

    function updateTension(val) {
      state.tension = val;
      const shiftX = (0.5 - val) * 1.5;
      conv1.idlerRoller.rGroup.position.x = conv1.idlerRoller.baseX + shiftX;
      conv2.idlerRoller.rGroup.position.x = conv2.idlerRoller.baseX + shiftX;
    }

    function updateExplode(val) {
      state.explode = val;
      for (let i = 0; i < explodables.length; i++) {
        const item = explodables[i];
        item.obj.position.copy(item.base).addScaledVector(item.offset, val);
      }
      if (val > 0.01) updateTension(state.tension);
    }

    const CYCLE_DURATION = 12.0;

    function updateSimulation(dt) {
      if (state.playing) {
        state.cycleTime += dt;
        if (state.cycleTime >= CYCLE_DURATION) {
          state.cycleTime = 0;
          setNextBoxAppearance();
        }
      }

      const t = state.cycleTime;
      let statusLabel = '';

      let s1Angle = Math.PI;
      let s2Angle = Math.PI;
      let s3Angle = -Math.PI / 2;
      let ttAngle = 0;
      let belt1Moving = false;
      let belt2Moving = false;

      if (t < 2.8) {
        // Stage 1: Travel along 50cm Conveyor 1 -> IR Sensor Detection at Push Point
        const p = Math.min(t / 2.2, 1);
        medBox.position.set(-64.0 + p * 39.0, 26.6, 0);
        medBox.rotation.set(0, 0, 0);
        belt1Moving = p < 1;
        irLedMat.color.setHex(p >= 0.92 ? 0xef4444 : 0x10b981);
        statusLabel =
          p < 0.92
            ? '1/5: إدخال العلبة على السير 1 (50×25 سم • ارتفاع 15 سم)'
            : '2/5: حساس IR اكتشف العلبة وأوقف السير 1 أمام سيرفو الزق';
      } else if (t < 4.5) {
        // Stage 2: Servo 1 sweeps across Slip Lip 1 onto Turntable (-2mm)
        irLedMat.color.setHex(0xef4444);
        const p = (t - 2.8) / 1.7;
        const push = Math.sin(Math.min(p * 1.35, 1) * Math.PI);
        s1Angle = Math.PI - push * (Math.PI * 0.54);
        const moveP = Math.min(p * 1.25, 1);
        medBox.position.set(-25.0 + moveP * 16.5, 26.6 - moveP * 0.2, 0);
        medBox.rotation.set(0, 0, 0);
        statusLabel = '2/5: سيرفو 1 يدفع العلبة فوق شفة 1 نحو المنصة الدوارة (-2 مم)';
      } else if (t < 6.6) {
        // Stage 3: Turntable rotates 360° under Dual Cameras (C920 + Pi Cam 3)
        irLedMat.color.setHex(0x10b981);
        const p = (t - 4.5) / 2.1;
        ttAngle = p * Math.PI * 2;
        medBox.position.set(-8.5, 26.4, 0);
        medBox.rotation.set(0, ttAngle, 0);
        statusLabel = '3/5: فحص 360° (Logitech C920 + Pi Cam 3) + YOLOv8n & PaddleOCR';
      } else if (t < 8.2) {
        // Stage 4: Servo 2 sweeps onto 60cm Conveyor 2 (-2mm)
        const p = (t - 6.6) / 1.6;
        const push = Math.sin(Math.min(p * 1.35, 1) * Math.PI);
        s2Angle = Math.PI - push * (Math.PI * 0.54);
        const moveP = Math.min(p * 1.25, 1);
        medBox.position.set(-8.5 + moveP * 17.5, 26.4 - moveP * 0.2, 0);
        medBox.rotation.set(0, 0, 0);
        belt2Moving = true;
        statusLabel = '4/5: سيرفو 2 المُضاف يدفع العلبة فوق شفة 2 نحو السير 2 (-2 مم)';
      } else if (t < 10.6) {
        // Stage 5a: Travel along 60cm Conveyor 2 (H=14.6cm above base)
        const p = (t - 8.2) / 2.4;
        belt2Moving = true;
        medBox.position.set(9.0 + p * 49.0, 26.2, 0);
        const gateDir = state.nextIsExpired ? 0.55 : -0.55;
        s3Angle = -Math.PI / 2 + gateDir;
        statusLabel = state.nextIsExpired
          ? '5/5: سيرفو 3 يفتح مسار اليمين (أحمر — منتهي الصلاحية)'
          : '5/5: سيرفو 3 يفتح مسار اليسار (أخضر — سليم)';
      } else {
        // Stage 5b: Slide down corresponding chute onto 140x55cm Base
        const p = (t - 10.6) / 1.4;
        const zSign = state.nextIsExpired ? 1 : -1;
        const gateDir = state.nextIsExpired ? 0.55 : -0.55;
        s3Angle = -Math.PI / 2 + gateDir;
        medBox.position.set(57.5 + p * 8.0, 26.2 - p * 12.0, zSign * (4.0 + p * 17.0));
        medBox.rotation.set(0, -zSign * 0.42, -0.65);
        statusLabel = state.nextIsExpired
          ? 'النتيجة: نزول العلبة في الزحليقة الحمراء على القاعدة (10 سم)'
          : 'النتيجة: نزول العلبة في الزحليقة الخضراء على القاعدة (10 سم)';
      }

      servo1.pivot.rotation.y = s1Angle;
      servo2.pivot.rotation.y = s2Angle;
      servo3.pivot.rotation.y = s3Angle;
      ttDisc.rotation.y = ttAngle;

      if (belt1Moving && state.playing) mats.belt1.map.offset.x -= dt * 0.65;
      if (belt2Moving && state.playing) mats.belt2.map.offset.x -= dt * 0.65;

      if (uiHooks && typeof uiHooks.onStatus === 'function') {
        uiHooks.onStatus(statusLabel);
      }
    }

    let lastTime = performance.now();
    let rafId = 0;

    function animate(now) {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      updateSimulation(dt);
      controls.autoRotate = state.autoRotate;
      controls.autoRotateSpeed = 1.25;
      controls.update();
      renderer.render(scene, camera);
    }

    rafId = requestAnimationFrame(animate);

    function onResize() {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    }
    window.addEventListener('resize', onResize);
    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(container);
    }

    return {
      setPlaying(flag) {
        state.playing = !!flag;
      },
      isPlaying() {
        return state.playing;
      },
      stepForward() {
        state.playing = false;
        state.cycleTime = (state.cycleTime + 1.8) % CYCLE_DURATION;
        updateSimulation(0);
      },
      setAutoRotate(flag) {
        state.autoRotate = !!flag;
      },
      setShowLabels(flag) {
        state.showLabels = !!flag;
        labelsGroup.visible = state.showLabels;
      },
      setShowBaseInterior(flag) {
        state.showBaseInterior = !!flag;
        electronicsGroup.visible = state.showBaseInterior;
        mats.baseShell.transparent = state.showBaseInterior;
        mats.baseShell.opacity = state.showBaseInterior ? 0.16 : 1;
        mats.baseShell.needsUpdate = true;
        mats.baseTopDeck.transparent = state.showBaseInterior;
        mats.baseTopDeck.opacity = state.showBaseInterior ? 0.14 : 1;
        mats.baseTopDeck.needsUpdate = true;
      },
      setMaterial(mode) {
        updateMaterialMode(mode);
      },
      setExplode(val) {
        updateExplode(val);
      },
      setTension(val) {
        updateTension(val);
      },
      setOutcomeMode(mode) {
        state.boxOutcomeMode = mode;
        setNextBoxAppearance();
      },
      setCameraPreset(key) {
        applyCameraPreset(key);
      },
      getPartDescription(key) {
        return PART_INFO[key] || PART_INFO.all;
      },
      destroy() {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', onResize);
        if (resizeObserver) resizeObserver.disconnect();
        renderer.dispose();
      },
    };
  };
})();
