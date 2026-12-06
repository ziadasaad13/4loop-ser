/* ==========================================================================
   PHARMASORT v3.0 — Precision CAD Studio 3D Simulator (Three.js)
   1 Three.js unit = 1 cm (Exact Real Proportions)
   - Solid Enclosed Lower Base (Team 4): 120 × 45 × 10.0 cm (Y: 0 -> 10.0)
   - Conveyor 1 (Input): 35 × 14 cm, Belt 12 cm, Top = 18.0 cm (+8.0 cm above base)
     + Overhead Scanner Camera 1 & 5000K Diffused LED Arch
     + Servo 1 (MG996R) + Slip Lip 1 (1.5mm bevelled bridging 28mm dead zone)
   - Turntable (Team 3): Ø 20 cm, Top = 17.8 cm (-2 mm) + Camera Arch
     + Servo 2 (Added in Revised Blueprint, 17cm foam-tipped arm) + Slip Lip 2
   - Conveyor 2 (Output): 45 × 14 cm, Belt 12 cm, Top = 17.6 cm (-2 mm, +7.6 cm above base)
     + Servo 3 Diverter Gate + Green (Valid) & Red (Expired) 3mm Acrylic Chutes
   ========================================================================== */

(function () {
  'use strict';

  const PART_INFO = {
    all: 'النظام الكامل بمقياس حقيقي 1:1 سم: القاعدة المغلقة (10 سم) وفوقها السير 1 وكاميرا المسح الأولى (18.0 سم) ← الصينية (17.8 سم) ← السير 2 (17.6 سم) ← الزحاليق.',
    conv1:
      'السير 1 (الإدخال): طول 35 سم × عرض 14 سم (حزام 12 سم)، يرتفع 8.0 سم فوق القاعدة المغلقة (الإجمالي 18.0 سم) مع حواف 1.5 سم وكاميرا المسح العلوية الأولى في بدايته.',
    conv2:
      'السير 2 (الإخراج): طول 45 سم × عرض 14 سم (حزام 12 سم)، يرتفع 7.6 سم فوق القاعدة المغلقة (الإجمالي 17.6 سم، بفارق -2 مم عن الصينية) ليعطي وقتاً لقرار الفرز.',
    turntable:
      'الصينية الدوارة + قوس الكاميرات (تيم 3): قطر 20 سم، ارتفاع 17.8 سم (-2 مم عن السير 1)، تدور 360° لتصوير تاريخ الصلاحية تحت إضاءة LED 5000K.',
    rollers:
      'البكرات والأعمدة: مواسير PVC 1.25 بوصة (Ø 4.0 سم × 12.2 سم) بفلانشتين داخليتين لسنترة عمود صلب 8 مم (طول 18 سم) داخل رولمان بلي 608ZZ.',
    motors:
      'المواتير والكابلنج: 2 موتور 12V DC جيربوكس GB37-520 (60–100 RPM) مثبتان بزاوية L-Bracket خارج الهيكل وكابلنج ألومنيوم (6→8 مم أو 4→8 مم).',
    servos:
      'السيرفوهات الـ 3 (MG996R): سيرفو 1 في آخر 8 سم من السير 1، سيرفو 2 المُضاف بجانب الصينية (ذراع 17 سم بفوم)، وسيرفو 3 كبوابة فرز بنهاية السير 2.',
    lips:
      'شفتا الانزلاق والزحاليق: شفتا أكريليك شفاف 1.5 مم بحافة مشطوفة لسد الفجوة الميتة (28 مم) + زحليقتان 3 مم (خضراء سليم / حمراء منتهي) تنحدران لسطح القاعدة (10 سم).',
    tensioner:
      'نظام الشدّاد (M5 Tensioner): مجرى بيضاوي مفرّغ بطول حركة 15 مم في طرف البكرة الحرة، يتحرك فيه البلي 608ZZ بمسمار M5 لضبط شد وتوسيط الحزام.',
  };

  function createBeltTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#12151c';
    ctx.fillRect(0, 0, 512, 256);
    // Fine industrial PVC chevron/rib grip texture (non-glossy matte)
    ctx.fillStyle = '#1b202b';
    for (let x = 0; x < 512; x += 20) {
      ctx.fillRect(x, 0, 7, 256);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.025)';
    for (let y = 0; y < 256; y += 6) {
      ctx.fillRect(0, y, 512, 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 1);
    return tex;
  }

  function createTurntableTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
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
    // Crosshair center target
    ctx.strokeStyle = 'rgba(14, 165, 233, 0.32)';
    ctx.beginPath();
    ctx.moveTo(220, 256);
    ctx.lineTo(292, 256);
    ctx.moveTo(256, 220);
    ctx.lineTo(256, 292);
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

  function createCalloutSprite(title, sub) {
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(11, 18, 32, 0.88)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(4, 4, 352, 88, 14);
    ctx.fill();
    ctx.stroke();

    ctx.direction = 'rtl';
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 24px Cairo, Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 180, 42);

    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 19px Cairo, Tahoma, sans-serif';
    ctx.fillText(sub, 180, 74);

    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(16.5, 4.4, 1);
    return sprite;
  }

  // Build real extruded laser-cut side plate with 22mm bearing hole + 15mm oval tensioner slot
  function createSidePlateGeometry(length, bodyHeight, railHeight, thickness) {
    const totalH = bodyHeight + railHeight; // 9.5cm (conv1) or 9.1cm (conv2)
    const halfL = length / 2;
    const r = 1.6;
    const shape = new THREE.Shape();

    // Outer profile (centered X = 0, Y = 0 at bottom of plate)
    shape.moveTo(-halfL + r, 0);
    shape.lineTo(halfL - r, 0);
    shape.quadraticCurveTo(halfL, 0, halfL, r);
    shape.lineTo(halfL, totalH - 0.8);
    shape.quadraticCurveTo(halfL, totalH, halfL - 0.8, totalH);
    shape.lineTo(-halfL + 0.8, totalH);
    shape.quadraticCurveTo(-halfL, totalH, -halfL, totalH - 0.8);
    shape.lineTo(-halfL, r);
    shape.quadraticCurveTo(-halfL, 0, -halfL + r, 0);

    const rollerCenterY = bodyHeight - 2.0; // roller radius 2.0cm -> top at bodyHeight!
    const driveX = halfL - 3.0;
    const idlerX = -halfL + 3.0;

    // 1. Drive Side 22mm circular hole (radius 1.1cm)
    const driveHole = new THREE.Path();
    driveHole.absarc(driveX, rollerCenterY, 1.1, 0, Math.PI * 2, true);
    shape.holes.push(driveHole);

    // 2. Idler Side 15mm travel oval slot (width 3.7cm total, height 2.2cm -> radius 1.1cm)
    const slotHalfSpan = 0.75; // 1.5cm travel
    const slotR = 1.1;
    const slotHole = new THREE.Path();
    slotHole.moveTo(idlerX - slotHalfSpan, rollerCenterY - slotR);
    slotHole.lineTo(idlerX + slotHalfSpan, rollerCenterY - slotR);
    slotHole.absarc(idlerX + slotHalfSpan, rollerCenterY, slotR, -Math.PI / 2, Math.PI / 2, false);
    slotHole.lineTo(idlerX - slotHalfSpan, rollerCenterY + slotR);
    slotHole.absarc(idlerX - slotHalfSpan, rollerCenterY, slotR, Math.PI / 2, (Math.PI * 3) / 2, false);
    shape.holes.push(slotHole);

    // 3. Support Bed tab slots (5mm x 20mm -> 0.5cm x 2.0cm)
    const slotPositions = [-length * 0.25, 0, length * 0.25];
    slotPositions.forEach((sx) => {
      const tabHole = new THREE.Path();
      const ty = bodyHeight - 0.85;
      tabHole.moveTo(sx - 1.0, ty);
      tabHole.lineTo(sx + 1.0, ty);
      tabHole.lineTo(sx + 1.0, ty + 0.5);
      tabHole.lineTo(sx - 1.0, ty + 0.5);
      tabHole.closePath();
      shape.holes.push(tabHole);
    });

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

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.5, 500);
    camera.position.set(14, 60, 108);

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
    controls.target.set(2, 14, 0);
    controls.minDistance = 26;
    controls.maxDistance = 175;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;

    // Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xe2e8f0, 0x0f172a, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(35, 92, 62);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 10;
    keyLight.shadow.camera.far = 240;
    keyLight.shadow.camera.left = -80;
    keyLight.shadow.camera.right = 80;
    keyLight.shadow.camera.top = 60;
    keyLight.shadow.camera.bottom = -60;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.45);
    fillLight.position.set(-65, 45, -45);
    scene.add(fillLight);

    // Lab Bench Surface
    const tableGeo = new THREE.PlaneGeometry(210, 130);
    const tableMat = new THREE.MeshStandardMaterial({ color: 0x0d1524, roughness: 0.88, metalness: 0.08 });
    const tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.rotation.x = -Math.PI / 2;
    tableMesh.position.y = 0;
    tableMesh.receiveShadow = true;
    scene.add(tableMesh);

    const grid = new THREE.GridHelper(200, 40, 0x1e3a5f, 0x132038);
    grid.position.y = 0.02;
    scene.add(grid);

    // Shared Materials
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
      baseTopDeck: new THREE.MeshStandardMaterial({ color: 0x222d40, roughness: 0.5, metalness: 0.28 }),
      aluminumTrim: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.85 }),
      pvc: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.06 }),
      centeringDisc: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65 }),
      steel: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.9 }),
      bearingOuter: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.88 }),
      bearingShield: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.82 }),
      coupler: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.32, metalness: 0.72 }),
      motorBody: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.72 }),
      motorGearbox: new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.3, metalness: 0.85 }),
      brass: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.85 }),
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
        opacity: 0.72,
        roughness: 0.16,
        metalness: 0.18,
      }),
      belt1: new THREE.MeshStandardMaterial({ map: createBeltTexture(), roughness: 0.92, metalness: 0.02 }),
      belt2: new THREE.MeshStandardMaterial({ map: createBeltTexture(), roughness: 0.92, metalness: 0.02 }),
    };

    const explodables = [];
    function registerExplode(obj, offsetVec) {
      explodables.push({ obj, base: obj.position.clone(), offset: offsetVec });
    }

    // =========================================================================
    // 1. SOLID ENCLOSED LOWER BASE & ELECTRONICS ENCLOSURE (120 x 45 x 10.0 cm)
    // =========================================================================
    const baseGroup = new THREE.Group();
    const baseW = 120;
    const baseD = 45;
    const baseH = 9.6; // + 0.4cm rubber feet = 10.0cm exact top deck!

    // 4 Rubber isolation feet (Y: 0 -> 0.4)
    [
      [-55, -19],
      [55, -19],
      [-55, 19],
      [55, 19],
    ].forEach(([fx, fz]) => {
      const foot = new THREE.Mesh(
        new THREE.CylinderGeometry(1.4, 1.6, 0.4, 18),
        mats.servoBody
      );
      foot.position.set(fx, 0.2, fz);
      baseGroup.add(foot);
    });

    // Solid enclosed cabinet body (Y: 0.4 -> 9.6)
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(baseW, 9.2, baseD), mats.baseShell);
    cabinet.position.set(0, 5.0, 0);
    cabinet.castShadow = true;
    cabinet.receiveShadow = true;
    baseGroup.add(cabinet);

    // Closed Top Deck Plate (Y: 9.6 -> 10.0 cm exact!)
    const topDeckMat = mats.baseTopDeck.clone();
    const topDeck = new THREE.Mesh(new THREE.BoxGeometry(baseW + 0.4, 0.4, baseD + 0.4), topDeckMat);
    topDeck.position.set(0, 9.8, 0);
    topDeck.receiveShadow = true;
    baseGroup.add(topDeck);

    // Aluminum corner pillars & front service details
    [
      [-59.6, -22.1],
      [59.6, -22.1],
      [-59.6, 22.1],
      [59.6, 22.1],
    ].forEach(([px, pz]) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.0, 9.2, 1.0), mats.aluminumTrim);
      pillar.position.set(px, 5.0, pz);
      baseGroup.add(pillar);
    });

    // Front Electronics Service Panel (Team 4: Power Switch + Vents + Status LEDs)
    const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(26, 5.8, 0.35), mats.frame);
    frontPanel.position.set(-10, 5.0, baseD / 2 + 0.15);
    baseGroup.add(frontPanel);

    const pwrSwitch = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 1.4, 0.4),
      new THREE.MeshBasicMaterial({ color: 0x10b981 })
    );
    pwrSwitch.position.set(-19, 5.0, baseD / 2 + 0.35);
    baseGroup.add(pwrSwitch);

    const led12v = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    led12v.position.set(-14, 5.8, baseD / 2 + 0.35);
    const led5v = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    led5v.position.set(-14, 4.3, baseD / 2 + 0.35);
    baseGroup.add(led12v, led5v);

    // Ventilation louver strips on front panel
    for (let i = 0; i < 6; i++) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.6, 0.2), mats.aluminumTrim);
      vent.position.set(-8 + i * 2.1, 5.0, baseD / 2 + 0.3);
      baseGroup.add(vent);
    }

    // Internal Team 4 Electronics (visible when "داخل القاعدة" is toggled)
    const interiorGroup = new THREE.Group();
    const psu12v = new THREE.Mesh(
      new THREE.BoxGeometry(18, 4.4, 10.0),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.8 })
    );
    psu12v.position.set(-32, 2.8, 0);
    const buck5v = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 2.6, 5.5),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x1d4ed8, emissiveIntensity: 0.35 })
    );
    buck5v.position.set(-10, 2.0, 0);
    const mcuBoard = new THREE.Mesh(
      new THREE.BoxGeometry(10.0, 1.8, 7.0),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x047857, emissiveIntensity: 0.35 })
    );
    mcuBoard.position.set(8, 1.6, 0);
    interiorGroup.add(psu12v, buck5v, mcuBoard);
    interiorGroup.visible = false;
    baseGroup.add(interiorGroup);

    scene.add(baseGroup);

    // =========================================================================
    // 2. CONVEYOR BUILDER (Sitting flush on Y = 10.0 cm Base)
    // =========================================================================
    function buildConveyor(opts) {
      const { length, topY, centerX, beltMat } = opts;
      const group = new THREE.Group();
      const baseTopY = 10.0;
      const bodyHeight = topY - baseTopY; // 8.0cm for Conv1, 7.6cm for Conv2!
      const railHeight = 1.5; // +1.5cm Guide Rails!
      const plateThickness = 0.5; // 5mm laser-cut plate
      const innerWidth = 13.0;
      const halfSpanZ = innerWidth / 2 + plateThickness / 2; // 6.75cm (total outer width = 14.0cm!)
      const rollerRadius = 2.0; // 40mm OD (1.25" PVC)
      const rollerY = topY - rollerRadius;
      const driveX = centerX + length / 2 - 3.0;
      const idlerX = centerX - length / 2 + 3.0;

      // Extruded laser-cut side plates with real cutouts
      const plateGeo = createSidePlateGeometry(length, bodyHeight, railHeight, plateThickness);

      const sideFront = new THREE.Mesh(plateGeo, mats.frame);
      sideFront.position.set(centerX, baseTopY, halfSpanZ);
      sideFront.castShadow = true;
      sideFront.receiveShadow = true;
      group.add(sideFront);
      registerExplode(sideFront, new THREE.Vector3(0, 0, 10));

      const sideBack = new THREE.Mesh(plateGeo, mats.frame);
      sideBack.position.set(centerX, baseTopY, -halfSpanZ);
      sideBack.castShadow = true;
      sideBack.receiveShadow = true;
      group.add(sideBack);
      registerExplode(sideBack, new THREE.Vector3(0, 0, -10));

      // End Tensioner Backing Plate at Idler End (holds M5 tension bolts)
      const endPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, bodyHeight - 0.6, innerWidth),
        mats.frame
      );
      endPlate.position.set(centerX - length / 2 + 0.25, baseTopY + (bodyHeight - 0.6) / 2, 0);
      group.add(endPlate);
      registerExplode(endPlate, new THREE.Vector3(-6, 0, 0));

      // Support Bed (1mm under belt) + Cross Braces
      const bedLen = length - 7.5;
      const bedMesh = new THREE.Mesh(new THREE.BoxGeometry(bedLen, 0.5, 12.2), mats.supportBed);
      bedMesh.position.set(centerX, topY - 0.55, 0);
      group.add(bedMesh);
      registerExplode(bedMesh, new THREE.Vector3(0, -3.5, 0));

      // Helper for Rollers + Centering Discs + 8mm Shaft + 608ZZ Bearings + M5 Tension Bolts
      function makeRollerAssembly(xPos, isIdler) {
        const rGroup = new THREE.Group();
        rGroup.position.set(xPos, rollerY, 0);

        // PVC Pipe 12.2cm
        const pvcGeo = new THREE.CylinderGeometry(rollerRadius, rollerRadius, 12.2, 32);
        pvcGeo.rotateX(Math.PI / 2);
        const pvcMesh = new THREE.Mesh(pvcGeo, mats.pvc);
        pvcMesh.castShadow = true;
        rGroup.add(pvcMesh);

        // 2 Centering Discs flush at PVC ends
        const discGeo = new THREE.CylinderGeometry(1.74, 1.74, 0.5, 28);
        discGeo.rotateX(Math.PI / 2);
        const discF = new THREE.Mesh(discGeo, mats.centeringDisc);
        discF.position.z = 5.95;
        rGroup.add(discF);
        registerExplode(discF, new THREE.Vector3(0, 0, 4.5));

        const discB = new THREE.Mesh(discGeo, mats.centeringDisc);
        discB.position.z = -5.95;
        rGroup.add(discB);
        registerExplode(discB, new THREE.Vector3(0, 0, -4.5));

        // 8mm Steel Shaft (18cm)
        const shaftGeo = new THREE.CylinderGeometry(0.4, 0.4, 18.0, 20);
        shaftGeo.rotateX(Math.PI / 2);
        const shaftMesh = new THREE.Mesh(shaftGeo, mats.steel);
        rGroup.add(shaftMesh);
        registerExplode(shaftMesh, new THREE.Vector3(0, 3.8, 0));

        // 608ZZ Ball Bearings (22mm OD) mounted in side-plate cutouts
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
          registerExplode(bGroup, new THREE.Vector3(0, 0, bz > 0 ? 13.5 : -13.5));
        });

        // M5 Tension Bolt + Hex Head on Idler End
        if (isIdler) {
          [halfSpanZ - 0.5, -halfSpanZ + 0.5].forEach((tz) => {
            const bolt = new THREE.Group();
            bolt.position.set(-2.2, 0, tz);
            const rod = new THREE.Mesh(
              new THREE.CylinderGeometry(0.24, 0.24, 4.4, 12).rotateZ(Math.PI / 2),
              mats.steel
            );
            const hex = new THREE.Mesh(
              new THREE.CylinderGeometry(0.45, 0.45, 0.45, 6).rotateZ(Math.PI / 2),
              mats.steel
            );
            hex.position.x = -2.2;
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

      // Matte Black Rubber Conveyor Belt
      const beltGroup = new THREE.Group();
      const spanLen = driveX - idlerX;
      const topBelt = new THREE.Mesh(new THREE.BoxGeometry(spanLen, 0.22, 12.0), beltMat);
      topBelt.position.set((driveX + idlerX) / 2, topY - 0.08, 0);
      topBelt.receiveShadow = true;
      beltGroup.add(topBelt);

      const botBelt = new THREE.Mesh(new THREE.BoxGeometry(spanLen, 0.22, 12.0), beltMat);
      botBelt.position.set((driveX + idlerX) / 2, rollerY - rollerRadius - 0.08, 0);
      beltGroup.add(botBelt);

      const wrapDrive = new THREE.Mesh(
        new THREE.CylinderGeometry(rollerRadius + 0.12, rollerRadius + 0.12, 12.0, 28, 1, false, 0, Math.PI).rotateX(
          Math.PI / 2
        ),
        beltMat
      );
      wrapDrive.position.set(driveX, rollerY, 0);
      beltGroup.add(wrapDrive);

      const wrapIdler = new THREE.Mesh(
        new THREE.CylinderGeometry(
          rollerRadius + 0.12,
          rollerRadius + 0.12,
          12.0,
          28,
          1,
          false,
          Math.PI,
          Math.PI
        ).rotateX(Math.PI / 2),
        beltMat
      );
      wrapIdler.position.set(idlerX, rollerY, 0);
      beltGroup.add(wrapIdler);

      group.add(beltGroup);
      registerExplode(beltGroup, new THREE.Vector3(0, 7.2, 0));

      // External 12V DC Geared Motor (GB37-520) + L-Bracket + Anodized Coupler (+Z Side)
      const motorUnit = new THREE.Group();
      motorUnit.position.set(driveX, rollerY, halfSpanZ);

      const coupler = new THREE.Mesh(
        new THREE.CylinderGeometry(0.72, 0.72, 2.3, 20).rotateX(Math.PI / 2),
        mats.coupler
      );
      coupler.position.z = 3.0;
      motorUnit.add(coupler);
      registerExplode(coupler, new THREE.Vector3(0, 0, 14.5));

      const brkV = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.4, 0.35), mats.bracket);
      brkV.position.set(0, 0, 4.7);
      const brkH = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.35, 3.8), mats.bracket);
      brkH.position.set(0, -2.05, 2.9);
      motorUnit.add(brkV, brkH);
      registerExplode(brkV, new THREE.Vector3(0, 0, 17.5));
      registerExplode(brkH, new THREE.Vector3(0, 0, 17.5));

      const gearbox = new THREE.Mesh(
        new THREE.CylinderGeometry(1.85, 1.85, 2.6, 24).rotateX(Math.PI / 2),
        mats.motorGearbox
      );
      gearbox.position.z = 6.2;
      const motorCan = new THREE.Mesh(
        new THREE.CylinderGeometry(1.72, 1.72, 4.1, 24).rotateX(Math.PI / 2),
        mats.motorBody
      );
      motorCan.position.z = 9.5;
      const term1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.7, 0.6), mats.brass);
      term1.position.set(0.7, 0, 11.7);
      const term2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.7, 0.6), mats.brass);
      term2.position.set(-0.7, 0, 11.7);
      motorUnit.add(gearbox, motorCan, term1, term2);
      registerExplode(gearbox, new THREE.Vector3(0, 0, 21));
      registerExplode(motorCan, new THREE.Vector3(0, 0, 24));
      registerExplode(term1, new THREE.Vector3(0, 0, 24));
      registerExplode(term2, new THREE.Vector3(0, 0, 24));

      group.add(motorUnit);
      scene.add(group);

      return { group, idlerRoller, driveRoller, topY };
    }

    // Exact X layout inside 120 cm (-60 .. +60):
    // Conv 1: 35 cm (-57.5 .. -22.5, center = -40.0)
    // Turntable Bay: 22 cm (-22.5 .. -0.5, center = -11.5, Ø20cm -> -21.5 .. -1.5)
    // Conv 2: 45 cm (-0.5 .. +44.5, center = +22.0)
    // Chutes Bay: ~15.5 cm (+44.5 .. +60.0)
    const conv1 = buildConveyor({
      length: 35.0,
      topY: 18.0,
      centerX: -40.0,
      beltMat: mats.belt1,
    });

    const conv2 = buildConveyor({
      length: 45.0,
      topY: 17.6,
      centerX: 22.0,
      beltMat: mats.belt2,
    });

    // =========================================================================
    // 3. OVERHEAD CAMERA 1 ON CONVEYOR 1 (Initial Barcode/Data Scan Station!)
    // =========================================================================
    const cam1Arch = new THREE.Group();
    cam1Arch.position.set(-44.0, 10.0, 0); // On top of closed base over Conveyor 1!

    const c1PostF = new THREE.Mesh(new THREE.BoxGeometry(1.2, 20.5, 1.2), mats.frame);
    c1PostF.position.set(0, 10.25, 8.2);
    const c1PostB = new THREE.Mesh(new THREE.BoxGeometry(1.2, 20.5, 1.2), mats.frame);
    c1PostB.position.set(0, 10.25, -8.2);
    const c1TopBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 17.6), mats.frame);
    c1TopBar.position.set(0, 20.5, 0);

    // Camera 1 body + lens facing downward toward Conveyor 1 belt
    const c1Body = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.0, 3.0), mats.servoBody);
    c1Body.position.set(0, 19.3, 0);
    const c1Lens = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.7, 1.1, 20), mats.motorGearbox);
    c1Lens.position.set(0, 17.9, 0);
    const c1Glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 0.6, 0.15, 18),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9 })
    );
    c1Glass.position.set(0, 17.32, 0);

    // 5000K Diffused LED Light Bar under Camera 1 Arch
    const c1LedBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.35, 12.0),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    c1LedBar.position.set(1.8, 19.9, 0);

    cam1Arch.add(c1PostF, c1PostB, c1TopBar, c1Body, c1Lens, c1Glass, c1LedBar);
    scene.add(cam1Arch);
    registerExplode(cam1Arch, new THREE.Vector3(0, 6, 0));

    // =========================================================================
    // 4. SLIP LIPS 1 & 2 (1.5mm Clear Bevelled Acrylic bridging 28mm dead zone)
    // =========================================================================
    const lipGeo = new THREE.BoxGeometry(4.4, 0.18, 11.4);
    const lip1 = new THREE.Mesh(lipGeo, mats.slipLip);
    lip1.position.set(-23.2, 17.95, 0);
    lip1.rotation.z = -0.05;
    scene.add(lip1);
    registerExplode(lip1, new THREE.Vector3(0, 6, 0));

    const lip2 = new THREE.Mesh(lipGeo, mats.slipLip);
    lip2.position.set(0.2, 17.72, 0);
    lip2.rotation.z = -0.05;
    scene.add(lip2);
    registerExplode(lip2, new THREE.Vector3(0, 6, 0));

    // =========================================================================
    // 5. TURNTABLE (Team 3: Ø 20 cm, H = 17.8 cm) + 360° CAMERA ARCH
    // =========================================================================
    const turntableGroup = new THREE.Group();
    turntableGroup.position.set(-11.5, 10.0, 0); // Sits flush on 10.0cm Base!

    const ttBasePlate = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.8, 1.2, 24), mats.frame);
    ttBasePlate.position.y = 0.6;
    const ttStem = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 6.4, 24), mats.motorBody);
    ttStem.position.y = 4.4;
    const ttDisc = new THREE.Mesh(new THREE.CylinderGeometry(10.0, 10.0, 0.4, 48), mats.turntableDisc);
    ttDisc.position.y = 7.6; // 10.0 + 7.6 + 0.2 = 17.8 cm!
    ttDisc.receiveShadow = true;

    const ttHub = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.5, 24), mats.aluminumTrim);
    ttHub.position.y = 7.65;
    ttDisc.add(ttHub);

    // Camera Arch over Turntable (High enough so Servo 2 arm passes cleanly below!)
    const ttPostF = new THREE.Mesh(new THREE.BoxGeometry(1.3, 21.0, 1.3), mats.frame);
    ttPostF.position.set(0, 10.5, 12.2);
    const ttPostB = new THREE.Mesh(new THREE.BoxGeometry(1.3, 21.0, 1.3), mats.frame);
    ttPostB.position.set(0, 10.5, -12.2);
    const ttTopBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 25.8), mats.frame);
    ttTopBar.position.set(0, 21.0, 0);

    const ttCamTop = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.0, 2.8), mats.servoBody);
    ttCamTop.position.set(0, 19.6, 0);
    const ttCamLens = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.65, 1.0, 18), mats.motorGearbox);
    ttCamLens.position.set(0, 18.2, 0);

    // Side OCR Camera on Arch post (reads side expiry date!)
    const ttCamSide = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 2.4), mats.servoBody);
    ttCamSide.position.set(0, 13.5, 10.8);
    const ttSideLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.55, 0.9, 16).rotateX(Math.PI / 2),
      mats.motorGearbox
    );
    ttSideLens.position.set(0, 13.5, 9.4);

    const ttLed = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.35, 18.0),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    ttLed.position.set(1.5, 20.3, 0);

    turntableGroup.add(
      ttBasePlate,
      ttStem,
      ttDisc,
      ttPostF,
      ttPostB,
      ttTopBar,
      ttCamTop,
      ttCamLens,
      ttCamSide,
      ttSideLens,
      ttLed
    );
    scene.add(turntableGroup);

    // =========================================================================
    // 6. REALISTIC MG996R SERVOS (40x20mm Cutout Bracket + Ears + 25T Horn + PWM Wire)
    // =========================================================================
    function createAcrylicServoBracketGeo() {
      const s = new THREE.Shape();
      // Outer 6.4 x 3.8 cm acrylic plate
      s.moveTo(-3.2, -1.9);
      s.lineTo(3.2, -1.9);
      s.lineTo(3.2, 1.9);
      s.lineTo(-3.2, 1.9);
      s.closePath();
      // Exact 40 x 20 mm (4.0 x 2.0 cm) servo body cutout slot!
      const cutout = new THREE.Path();
      cutout.moveTo(-2.0, -1.0);
      cutout.lineTo(2.0, -1.0);
      cutout.lineTo(2.0, 1.0);
      cutout.lineTo(-2.0, 1.0);
      cutout.closePath();
      s.holes.push(cutout);
      // 4 x M3 mounting holes (Ø3.2mm) around the 40x20mm slot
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
      const geo = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03 });
      geo.rotateX(Math.PI / 2);
      geo.translate(0, 0.25, 0);
      return geo;
    }

    const servoBracketGeo = createAcrylicServoBracketGeo();

    function createServoAssembly(x, y, z, armLen, withFoam, riserH) {
      const sGroup = new THREE.Group();
      sGroup.position.set(x, y, z);

      // Side-walled acrylic pedestal riser sitting flush on closed 10cm base
      if (riserH > 0) {
        const legL = new THREE.Mesh(new THREE.BoxGeometry(0.5, riserH, 3.8), mats.frame);
        legL.position.set(-2.95, -riserH / 2 + 0.6, 0);
        const legR = new THREE.Mesh(new THREE.BoxGeometry(0.5, riserH, 3.8), mats.frame);
        legR.position.set(2.95, -riserH / 2 + 0.6, 0);
        const legBack = new THREE.Mesh(new THREE.BoxGeometry(6.4, riserH, 0.5), mats.frame);
        legBack.position.set(0, -riserH / 2 + 0.6, z < 0 ? -1.65 : 1.65);
        sGroup.add(legL, legR, legBack);
      }

      // Laser-cut 5mm Acrylic Bracket Plate with REAL 40x20mm Cutout Slot
      const bracketPlate = new THREE.Mesh(servoBracketGeo, mats.frame);
      bracketPlate.position.set(0, 0.85, 0);
      bracketPlate.castShadow = true;
      sGroup.add(bracketPlate);

      // MG996R 3-section body sitting inside the 40x20mm cutout
      const bodyLower = new THREE.Mesh(new THREE.BoxGeometry(3.96, 2.2, 1.96), mats.servoBody);
      bodyLower.position.set(0, -0.1, 0);
      // Side mounting ears (flanges resting on top of the 40x20mm acrylic plate!)
      const flangeEars = new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.28, 1.96), mats.servoBody);
      flangeEars.position.set(0, 1.02, 0);
      // 4 x M3 stainless bolts on mounting ears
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
      // Upper gearhead cap + stepped gearbox dome
      const bodyUpper = new THREE.Mesh(new THREE.BoxGeometry(3.96, 0.95, 1.96), mats.servoBody);
      bodyUpper.position.set(0, 1.62, 0);
      const gearDome = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.35, 22), mats.servoBody);
      gearDome.position.set(0.95, 2.22, 0);
      // Brass 25T splined shaft
      const brassSpline = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.45, 16), mats.brass);
      brassSpline.position.set(0.95, 2.52, 0);

      // 3-wire PWM Ribbon Cable (Brown / Red / Orange) exiting servo bottom side
      const wireColors = [0x78350f, 0xdc2626, 0xf97316];
      wireColors.forEach((wc, idx) => {
        const wire = new THREE.Mesh(
          new THREE.BoxGeometry(1.6, 0.14, 0.16),
          new THREE.MeshStandardMaterial({ color: wc, roughness: 0.6 })
        );
        wire.position.set(-2.5, -0.85, (idx - 1) * 0.22);
        sGroup.add(wire);
      });

      sGroup.add(bodyLower, flangeEars, bodyUpper, gearDome, brassSpline);

      // Rotating 25T CNC Aluminum Horn + Pusher Arm
      const pivot = new THREE.Group();
      pivot.position.set(0.95, 2.68, 0);

      // Aluminum 25T Horn Hub + Clamp Bolt
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.42, 20), mats.servoHorn);
      const centerScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.48, 12), mats.steel);
      const hornBlade = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 0.72), mats.servoHorn);
      hornBlade.position.set(1.1, 0, 0);
      pivot.add(hub, centerScrew, hornBlade);

      // Pusher / Gate Blade attached to the 25T horn
      const arm = new THREE.Mesh(new THREE.BoxGeometry(armLen, 0.36, 1.05), mats.aluminumTrim);
      arm.position.set(armLen / 2 + 0.3, 0.28, 0);
      pivot.add(arm);

      if (withFoam) {
        const foam = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.68, 1.3), mats.foamTip);
        foam.position.set(armLen - 0.6, 0.28, 0);
        pivot.add(foam);
      }

      sGroup.add(pivot);
      scene.add(sGroup);
      registerExplode(sGroup, new THREE.Vector3(0, 5.5, z > 0 ? 6 : -6));
      return { sGroup, pivot };
    }

    // Servo 1: Last 8 cm of Conveyor 1 (X=-28.5, Z=-9.2) sitting on base
    const servo1 = createServoAssembly(-28.5, 17.5, -9.2, 11.2, false, 6.0);
    servo1.pivot.rotation.y = Math.PI;

    // Servo 2 (ADDED!): Beside Turntable on closed base (X=-11.5, Z=-12.8), 16.5cm foam-tipped arm
    const servo2 = createServoAssembly(-11.5, 17.3, -12.8, 16.2, true, 5.8);
    servo2.pivot.rotation.y = Math.PI;

    // Servo 3 (Diverter Gate): Exit of Conveyor 2 (X=+43.2, Z=-8.8)
    const servo3 = createServoAssembly(43.2, 19.6, -8.8, 11.5, false, 8.1);
    servo3.pivot.rotation.y = -Math.PI / 2;

    // =========================================================================
    // 7. GREEN (VALID) & RED (EXPIRED) 3mm ACRYLIC CHUTES (Slope 17.6 -> 10.2 cm)
    // =========================================================================
    function buildChute(zSign, mat) {
      const cGroup = new THREE.Group();
      cGroup.position.set(51.8, 13.8, zSign * 6.8);
      cGroup.rotation.z = -0.48;
      cGroup.rotation.y = -zSign * 0.24;

      const floor = new THREE.Mesh(new THREE.BoxGeometry(15.8, 0.3, 10.8), mat);
      const wallL = new THREE.Mesh(new THREE.BoxGeometry(15.8, 2.0, 0.3), mat);
      wallL.position.set(0, 1.0, 5.25);
      const wallR = new THREE.Mesh(new THREE.BoxGeometry(15.8, 2.0, 0.3), mat);
      wallR.position.set(0, 1.0, -5.25);
      cGroup.add(floor, wallL, wallR);

      scene.add(cGroup);
      registerExplode(cGroup, new THREE.Vector3(8, 2.5, zSign * 5));
      return cGroup;
    }

    buildChute(-1, mats.chuteGreen);
    buildChute(1, mats.chuteRed);

    // =========================================================================
    // 8. 3D METRIC DIMENSION CALLOUTS (Toggleable)
    // =========================================================================
    const labelsGroup = new THREE.Group();
    const lConv1 = createCalloutSprite('السير 1: طول 35 × 14 سم', 'ارتفاع 18.0 سم • كاميرا 1');
    lConv1.position.set(-40, 34, 0);
    const lTT = createCalloutSprite('الصينية الدوارة: قطر 20 سم', 'ارتفاع 17.8 سم (فرق 2 مم)');
    lTT.position.set(-11.5, 35, 0);
    const lConv2 = createCalloutSprite('السير 2: طول 45 × 14 سم', 'ارتفاع 17.6 سم (فرق 2 مم)');
    lConv2.position.set(22, 24.5, 0);
    const lBase = createCalloutSprite('القاعدة المغلقة (تيم 4)', '120 × 45 × ارتفاع 10.0 سم');
    lBase.position.set(0, 5.2, 26);
    const lChute = createCalloutSprite('بوابة الفرز والزحاليق', 'أخضر سليم / أحمر منتهي');
    lChute.position.set(45, 24.5, 0);

    labelsGroup.add(lConv1, lTT, lConv2, lBase, lChute);
    scene.add(labelsGroup);

    // =========================================================================
    // 9. ANIMATED MEDICINE BOX
    // =========================================================================
    const validTex = createBoxLabelTexture(false);
    const expiredTex = createBoxLabelTexture(true);
    const boxMat = new THREE.MeshStandardMaterial({ map: validTex, roughness: 0.42 });
    const medBox = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.8, 3.8), boxMat);
    medBox.castShadow = true;
    scene.add(medBox);

    function setNextBoxAppearance() {
      if (state.boxOutcomeMode === 'valid') state.nextIsExpired = false;
      else if (state.boxOutcomeMode === 'expired') state.nextIsExpired = true;
      else state.nextIsExpired = !state.nextIsExpired;
      boxMat.map = state.nextIsExpired ? expiredTex : validTex;
      boxMat.needsUpdate = true;
    }

    // Camera Presets
    const PRESETS = {
      iso: { pos: [14, 60, 108], target: [2, 14, 0] },
      top: { pos: [0, 138, 0.1], target: [0, 14, 0] },
      side: { pos: [0, 18, 98], target: [0, 14, 0] },
      detailA: { pos: [-12, 27, 25], target: [-14, 17, 0] },
      detailB: { pos: [-46, 24, 34], target: [-36, 15, 6] },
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
      const shiftX = (0.5 - val) * 1.5; // exact 15mm travel inside oval slot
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
        // Stage 1: Travel under Camera 1 on Conveyor 1 (18.0 cm) and pause at push point
        const p = Math.min(t / 2.2, 1);
        medBox.position.set(-53.5 + p * 25.0, 19.4, 0);
        medBox.rotation.set(0, 0, 0);
        belt1Moving = p < 1;
        statusLabel =
          t < 1.6
            ? '1/5: مرور العلبة أسفل الكاميرا العلوية الأولى على السير 1 (18.0 سم)'
            : '1/5: توقف فوري للسير 1 عند نقطة الدفع أمام ذراع سيرفو 1';
      } else if (t < 4.5) {
        // Stage 2: Servo 1 sweeps 90 deg over Slip Lip 1 onto Turntable (-2mm)
        const p = (t - 2.8) / 1.7;
        const push = Math.sin(Math.min(p * 1.35, 1) * Math.PI);
        s1Angle = Math.PI - push * (Math.PI * 0.54);
        const moveP = Math.min(p * 1.25, 1);
        medBox.position.set(-28.5 + moveP * 17.0, 19.4 - moveP * 0.2, 0);
        medBox.rotation.set(0, 0, 0);
        statusLabel = '2/5: سيرفو 1 يكنس العلبة فوق شفة الانزلاق 1 (-2 مم)';
      } else if (t < 6.6) {
        // Stage 3: Turntable rotates 360° under Arch Cameras
        const p = (t - 4.5) / 2.1;
        ttAngle = p * Math.PI * 2;
        medBox.position.set(-11.5, 19.2, 0);
        medBox.rotation.set(0, ttAngle, 0);
        statusLabel = '3/5: دوران الصينية 360° (17.8 سم) لقراءة تاريخ الصلاحية';
      } else if (t < 8.2) {
        // Stage 4: Servo 2 (Added) foam arm sweeps box over Slip Lip 2 onto Conveyor 2 (-2mm)
        const p = (t - 6.6) / 1.6;
        const push = Math.sin(Math.min(p * 1.35, 1) * Math.PI);
        s2Angle = Math.PI - push * (Math.PI * 0.54);
        const moveP = Math.min(p * 1.25, 1);
        medBox.position.set(-11.5 + moveP * 16.5, 19.2 - moveP * 0.2, 0);
        medBox.rotation.set(0, 0, 0);
        belt2Moving = true;
        statusLabel = '4/5: سيرفو 2 المُضاف يدفع العلبة فوق شفة 2 إلى السير 2 (-2 مم)';
      } else if (t < 10.6) {
        // Stage 5a: Travel down Conveyor 2 (45 cm, H=17.6 cm) while Servo 3 opens gate
        const p = (t - 8.2) / 2.4;
        belt2Moving = true;
        medBox.position.set(5.0 + p * 38.0, 19.0, 0);
        const gateDir = state.nextIsExpired ? 0.55 : -0.55;
        s3Angle = -Math.PI / 2 + gateDir;
        statusLabel = state.nextIsExpired
          ? '5/5: سيرفو 3 يوجّه البوابة لليمين (أحمر — منتهي الصلاحية)'
          : '5/5: سيرفو 3 يوجّه البوابة لليسار (أخضر — سليم)';
      } else {
        // Stage 5b: Slide down corresponding 3mm acrylic chute onto closed base
        const p = (t - 10.6) / 1.4;
        const zSign = state.nextIsExpired ? 1 : -1;
        const gateDir = state.nextIsExpired ? 0.55 : -0.55;
        s3Angle = -Math.PI / 2 + gateDir;
        medBox.position.set(43.0 + p * 15.0, 19.0 - p * 7.2, zSign * p * 7.4);
        medBox.rotation.set(0, -zSign * 0.24, -0.45);
        statusLabel = state.nextIsExpired
          ? 'النتيجة: انزلاق العلبة في الزحليقة الحمراء إلى القاعدة (10 سم)'
          : 'النتيجة: انزلاق العلبة في الزحليقة الخضراء إلى القاعدة (10 سم)';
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
      controls.autoRotateSpeed = 1.3;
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
        interiorGroup.visible = state.showBaseInterior;
        mats.baseShell.transparent = state.showBaseInterior;
        mats.baseShell.opacity = state.showBaseInterior ? 0.18 : 1;
        mats.baseShell.needsUpdate = true;
        topDeckMat.transparent = state.showBaseInterior;
        topDeckMat.opacity = state.showBaseInterior ? 0.15 : 1;
        topDeckMat.needsUpdate = true;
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
