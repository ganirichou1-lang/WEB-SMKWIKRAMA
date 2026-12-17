/* ==========================================================
   scene.js
   Diorama 3D gedung SMK Wikrama Bogor (ilustrasi, bukan replika).
   Setiap bagian gedung "muncul" pada tahun tertentu, sehingga
   gedung bisa tumbuh mengikuti linimasa sejarah.
   API: window.WikramaScene
   ========================================================== */
(function () {
  'use strict';

  var API = { ready: false };
  window.WikramaScene = API;
  if (!window.THREE) return;

  var T = window.THREE;
  var DEG = Math.PI / 180;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer, scene, camera, world, clock;
  var rMul = 1;
  var year = 0;            // 0 = belum ada apa-apa (sebelum intro)
  var delayScale = 1;
  var paused = false;
  var time = 0;
  var camSpeed = 3.2;

  var springs = [];
  var blocks = [];
  var clouds = [];
  var M = {};

  // Kamera: koordinat bola di sekitar titik target
  var cam = { r: 64, az: 50, el: 32, tx: 0, ty: 3, tz: 0, ox: 0, oy: 0 };
  var camGoal = Object.assign({}, cam);
  var pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  var parallax = 1;

  // Warna jendela saat jurusan dipilih
  var majorCol, majorGoalCol;
  var majorAmt = 0, majorGoal = 0;

  // Bendera
  var flagGeo, flagBase;

  var H = 1.5; // tinggi satu lantai

  /* ---------- helper ---------- */
  var geoCache = {};
  function boxGeo(w, h, d) {
    var key = w.toFixed(3) + '|' + h.toFixed(3) + '|' + d.toFixed(3);
    if (!geoCache[key]) geoCache[key] = new T.BoxGeometry(w, h, d);
    return geoCache[key];
  }
  function mat(hex, o) {
    return new T.MeshStandardMaterial(Object.assign({ color: new T.Color(hex), roughness: 0.85, metalness: 0 }, o || {}));
  }
  function mesh(geo, m, x, y, z, cast, receive) {
    var o = new T.Mesh(geo, m);
    o.position.set(x || 0, y || 0, z || 0);
    o.castShadow = cast !== false;
    o.receiveShadow = receive !== false;
    return o;
  }
  function box(w, h, d, m, x, y, z, cast, receive) {
    return mesh(boxGeo(w, h, d), m, x, y, z, cast, receive);
  }
  function rand(a, b) { return a + Math.random() * (b - a); }

  function makeTextTexture(text, opts) {
    var c = document.createElement('canvas');
    c.width = opts.w; c.height = opts.h;
    var tex = new T.CanvasTexture(c);
    tex.encoding = T.sRGBEncoding;
    tex.anisotropy = 4;
    function draw() {
      var g = c.getContext('2d');
      g.fillStyle = opts.bg; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = opts.fg;
      g.font = opts.font;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      if ('letterSpacing' in g && opts.spacing) g.letterSpacing = opts.spacing;
      g.fillText(text, c.width / 2, c.height / 2 + (opts.dy || 0));
      tex.needsUpdate = true;
    }
    draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    return tex;
  }

  /* ---------- pegas (spring) untuk animasi muncul/hilang ---------- */
  function addSpring(o) {
    var s = Object.assign({ appear: 1, vanish: Infinity, delay: 0, x: 0, v: 0, target: 0, pending: 0, flipAt: 0, k: 150, c: 15, apply: null }, o);
    springs.push(s);
    return s;
  }
  function stepSprings(dt) {
    for (var i = 0; i < springs.length; i++) {
      var s = springs[i];
      var want = (year >= s.appear && year < s.vanish) ? 1 : 0;
      if (want !== s.pending) { s.pending = want; s.flipAt = time; }
      var wait = (want ? s.delay : s.delay * 0.35) * delayScale;
      if (time - s.flipAt >= wait) s.target = s.pending;
      if (reduce) { s.x = s.target; s.v = 0; }
      else {
        var a = s.k * (s.target - s.x) - s.c * s.v;
        s.v += a * dt; s.x += s.v * dt;
        if (s.target === 0 && s.x < 0) { s.x = 0; s.v = 0; }
      }
      if (s.apply) s.apply(s.x);
    }
  }
  function scaleAll(obj) {
    return function (x) { var v = Math.max(x, 0.0001); obj.scale.setScalar(v); obj.visible = x > 0.004; };
  }
  function scaleY(obj) {
    return function (x) { obj.scale.y = Math.max(x, 0.0001); obj.visible = x > 0.004; };
  }

  /* ---------- material ---------- */
  function buildMaterials() {
    M.wall = mat('#EEF2EE', { roughness: 0.9 });
    M.slab = mat('#FFFFFF', { roughness: 0.8 });
    M.blue = mat('#1F4FA3', { roughness: 0.6 });
    M.blueDeep = mat('#173E80', { roughness: 0.6 });
    M.glass = mat('#7FA9BE', { roughness: 0.18, metalness: 0.35 });
    M.litA = mat('#A9CCDB', { roughness: 0.15, metalness: 0.2, emissive: new T.Color(0x000000) });
    M.litB = mat('#98BFD0', { roughness: 0.15, metalness: 0.2, emissive: new T.Color(0x000000) });
    M.door = mat('#2C4A5A', { roughness: 0.3, metalness: 0.3 });
    M.grass = mat('#7DB062', { roughness: 1 });
    M.grassRoof = mat('#76AE5F', { roughness: 1 });
    M.soil = mat('#8A6446', { roughness: 1 });
    M.soilDark = mat('#6A4C35', { roughness: 1 });
    M.road = mat('#56616A', { roughness: 0.95 });
    M.line = mat('#F3F4EE', { roughness: 0.9 });
    M.paving = mat('#CFD3CA', { roughness: 0.95 });
    M.trunk = mat('#7A5538', { roughness: 1 });
    M.leaf1 = mat('#3E8E4D', { roughness: 0.9, flatShading: true });
    M.leaf2 = mat('#5DAA58', { roughness: 0.9, flatShading: true });
    M.leaf3 = mat('#2E7743', { roughness: 0.9, flatShading: true });
    M.bush = mat('#4F9F55', { roughness: 0.9, flatShading: true });
    M.planter = mat('#9C7A58', { roughness: 0.95 });
    M.old = mat('#CDC4B1', { roughness: 1 });
    M.zinc = mat('#9DA7AD', { roughness: 0.5, metalness: 0.45 });
    M.zincDark = mat('#6C767C', { roughness: 0.5, metalness: 0.4 });
    M.villa = mat('#F1E7D3', { roughness: 0.95 });
    M.tile = mat('#B4532E', { roughness: 0.85, flatShading: true });
    M.pole = mat('#DCE0E3', { roughness: 0.3, metalness: 0.6 });
    M.tank = mat('#2F7FB8', { roughness: 0.5 });
    M.cloud = mat('#FFFFFF', { roughness: 1, flatShading: true });
  }
  function pickGlass() {
    var r = Math.random();
    return r < 0.42 ? M.litA : (r < 0.7 ? M.litB : M.glass);
  }

  /* ---------- satu lantai ---------- */
  function makeFloor(w, d, opts) {
    opts = opts || {};
    var g = new T.Group();
    var wallH = H - 0.16;
    g.add(box(w + 0.36, 0.16, d + 0.36, M.slab, 0, 0.08, 0));
    g.add(box(w, wallH, d, M.wall, 0, 0.16 + wallH / 2, 0));

    var winH = 0.68, winY = 0.16 + 0.74;
    // pita biru di bawah jendela
    g.add(box(w + 0.07, 0.1, d + 0.07, M.blue, 0, winY - winH / 2 - 0.1, 0, false));

    var ww = 0.78, gap = 0.34, step = ww + gap;
    var faces = opts.faces || ['f', 'b', 'l', 'r'];
    faces.forEach(function (f) {
      var along = (f === 'f' || f === 'b') ? w : d;
      var n = Math.max(1, Math.floor((along - 0.5) / step));
      var start = -((n - 1) * step) / 2;
      for (var i = 0; i < n; i++) {
        var off = start + i * step;
        if (opts.skipFront && f === 'f' && Math.abs(off) < opts.skipFront) continue;
        var m;
        if (f === 'f' || f === 'b') {
          m = box(ww, winH, 0.06, pickGlass(), off, winY, (f === 'f' ? 1 : -1) * (d / 2 + 0.02), false, false);
        } else {
          m = box(0.06, winH, ww, pickGlass(), (f === 'r' ? 1 : -1) * (w / 2 + 0.02), winY, off, false, false);
        }
        g.add(m);
        // sirip vertikal biru di fasad depan
        if (f === 'f' && opts.fins && i < n - 1 && i % 3 === 1) {
          g.add(box(0.14, wallH, 0.34, M.blueDeep, off + step / 2, 0.16 + wallH / 2, d / 2 + 0.15, true, false));
        }
      }
    });
    return g;
  }

  function ring(w, d, h, t, m, y) {
    var g = new T.Group();
    g.add(box(w + t * 2, h, t, m, 0, y + h / 2, d / 2 + t / 2));
    g.add(box(w + t * 2, h, t, m, 0, y + h / 2, -d / 2 - t / 2));
    g.add(box(t, h, d, m, w / 2 + t / 2, y + h / 2, 0));
    g.add(box(t, h, d, m, -w / 2 - t / 2, y + h / 2, 0));
    return g;
  }

  /* ---------- blok gedung bertingkat ---------- */
  function makeBlock(o) {
    var grp = new T.Group();
    grp.position.set(o.x, 0, o.z);
    var fl = [];
    for (var i = 0; i < o.floors; i++) {
      var f = makeFloor(o.w, o.d, { fins: o.fins, skipFront: i === 0 ? o.skipFront : 0 });
      if (i === 0 && o.ground) o.ground(f);
      grp.add(f);
      fl.push({ g: f, s: addSpring({ appear: o.appear, delay: o.delay + i * 0.16, k: 170, c: 15 }) });
    }
    var roof = new T.Group();
    roof.add(box(o.w + 0.36, 0.18, o.d + 0.36, M.slab, 0, 0.09, 0));
    roof.add(ring(o.w + 0.08, o.d + 0.08, 0.46, 0.14, M.wall, 0.18));
    roof.add(ring(o.w + 0.08, o.d + 0.08, 0.07, 0.16, M.blue, 0.64));
    if (o.roof) o.roof(roof);
    grp.add(roof);
    var roofS = addSpring({ appear: o.appear, delay: o.delay + o.floors * 0.16, k: 170, c: 15 });
    blocks.push({ fl: fl, roof: roof, roofS: roofS });
    return grp;
  }
  function updateBlocks() {
    for (var b = 0; b < blocks.length; b++) {
      var blk = blocks[b], y = 0;
      for (var i = 0; i < blk.fl.length; i++) {
        var f = blk.fl[i], v = Math.max(f.s.x, 0);
        f.g.scale.y = Math.max(v, 0.0001);
        f.g.position.y = y;
        f.g.visible = v > 0.004;
        y += H * v;
      }
      var rv = Math.max(blk.roofS.x, 0);
      blk.roof.position.y = y;
      blk.roof.scale.y = Math.max(rv, 0.0001);
      blk.roof.visible = rv > 0.004;
    }
  }

  /* ---------- pohon ---------- */
  function makeTree(s, variant) {
    var g = new T.Group();
    g.add(mesh(new T.CylinderGeometry(0.12 * s, 0.19 * s, 1.4 * s, 6), M.trunk, 0, 0.7 * s, 0));
    var leaf = [M.leaf1, M.leaf2, M.leaf3][variant % 3];
    if (variant % 2 === 0) {
      g.add(mesh(new T.IcosahedronGeometry(1.0 * s, 0), leaf, 0, 1.95 * s, 0));
      g.add(mesh(new T.IcosahedronGeometry(0.72 * s, 0), leaf, 0.45 * s, 2.55 * s, 0.25 * s));
    } else {
      g.add(mesh(new T.ConeGeometry(1.0 * s, 1.7 * s, 7), leaf, 0, 1.9 * s, 0));
      g.add(mesh(new T.ConeGeometry(0.74 * s, 1.35 * s, 7), leaf, 0, 2.75 * s, 0));
    }
    g.rotation.y = Math.random() * Math.PI * 2;
    return g;
  }

  /* ---------- bangunan masa lalu ---------- */
  function makeGudang() {
    var g = new T.Group();
    var w = 6, d = 4.2, h = 2.4, rise = 1.1, over = 0.32;
    g.add(box(w, h, d, M.old, 0, h / 2, 0));
    var sh = new T.Shape();
    sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, rise); sh.closePath();
    var gg = new T.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false });
    gg.translate(0, 0, -w / 2); gg.rotateY(Math.PI / 2);
    g.add(mesh(gg, M.old, 0, h, 0));
    var run = d / 2 + over, th = Math.atan(rise / (d / 2)), len = run / Math.cos(th);
    [1, -1].forEach(function (sgn) {
      var p = box(w + 0.5, 0.09, len, M.zinc, 0, h + rise - (run * Math.tan(th)) / 2 + 0.05, sgn * run / 2);
      p.rotation.x = sgn * th;
      g.add(p);
    });
    g.add(box(2.3, 1.95, 0.08, M.zincDark, 0, 0.98, d / 2 + 0.04, false));
    var sign = new T.Mesh(new T.PlaneGeometry(1.5, 0.5), new T.MeshBasicMaterial({
      map: makeTextTexture('KUD', { w: 256, h: 86, bg: '#2F7D4F', fg: '#FFFFFF', font: '700 58px "Bricolage Grotesque", sans-serif', dy: 3 })
    }));
    sign.position.set(0, 2.15, d / 2 + 0.03);
    g.add(sign);
    return g;
  }

  function makeVilla() {
    var g = new T.Group();
    g.add(box(4.2, 2, 3.4, M.villa, 0, 1, 0));
    var rg = new T.ConeGeometry(3.4, 1.5, 4);
    rg.rotateY(Math.PI / 4);
    var roof = mesh(rg, M.tile, 0, 2.75, 0);
    roof.scale.set(1, 1, 0.8);
    g.add(roof);
    g.add(box(1.9, 1.5, 0.06, M.zincDark, -0.8, 0.75, 1.72, false));
    for (var i = 0; i < 4; i++) g.add(box(1.9, 0.04, 0.04, M.zinc, -0.8, 0.3 + i * 0.32, 1.76, false));
    g.add(box(0.9, 0.7, 0.06, M.glass, 1.15, 1.15, 1.72, false));
    return g;
  }

  /* ---------- bendera merah putih ---------- */
  function makeFlag() {
    var g = new T.Group();
    g.add(box(0.7, 0.24, 0.7, M.paving, 0, 0.12, 0));
    g.add(mesh(new T.CylinderGeometry(0.045, 0.06, 7, 8), M.pole, 0, 3.5, 0));
    g.add(mesh(new T.SphereGeometry(0.09, 10, 8), M.pole, 0, 7.05, 0));
    var c = document.createElement('canvas'); c.width = 64; c.height = 42;
    var x = c.getContext('2d');
    x.fillStyle = '#D21F26'; x.fillRect(0, 0, 64, 21);
    x.fillStyle = '#FAFAFA'; x.fillRect(0, 21, 64, 21);
    var tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding;
    flagGeo = new T.PlaneGeometry(1.6, 1.05, 14, 6);
    flagGeo.translate(0.8, 0, 0);
    flagBase = Float32Array.from(flagGeo.attributes.position.array);
    var flag = new T.Mesh(flagGeo, new T.MeshStandardMaterial({ map: tex, side: T.DoubleSide, roughness: 0.8 }));
    flag.position.set(0.05, 6.4, 0);
    flag.castShadow = true;
    g.add(flag);
    return g;
  }

  /* ---------- awan ---------- */
  function makeClouds() {
    // Lautan awan di bawah pulau + cincin awan jauh di belakang
    var defs = [];
    for (var i = 0; i < 9; i++) defs.push({ rad: rand(21, 33), y: rand(-9.5, -6.5), size: rand(1.4, 2.4), ang: (i / 9) * Math.PI * 2 });
    for (var f = 0; f < 7; f++) defs.push({ rad: rand(95, 120), y: rand(2, 12), size: rand(3.5, 5.5), ang: (f / 7) * Math.PI * 2 + 0.3 });
    defs.forEach(function (d, i) {
      var c = new T.Group();
      var n = 3 + (i % 3);
      for (var j = 0; j < n; j++) {
        var s = d.size * rand(0.75, 1.1);
        var m = mesh(new T.IcosahedronGeometry(s, 1), M.cloud, (j - (n - 1) / 2) * d.size * 1.3, rand(0, 0.4) * d.size, rand(-0.4, 0.4) * d.size, false, false);
        m.scale.y = 0.62;
        c.add(m);
      }
      c.userData = { ang: d.ang, rad: d.rad, y: d.y, speed: (d.rad > 60 ? 0.006 : 0.03) * (i % 2 ? 1 : 0.8) };
      clouds.push(c);
      scene.add(c);
    });
  }

  /* ---------- susun diorama ---------- */
  function buildWorld() {
    world = new T.Group();
    scene.add(world);

    // Pulau melayang (diorama)
    var island = new T.Group();
    island.add(mesh(new T.CylinderGeometry(17, 17, 0.6, 72), M.grass, 0, -0.3, 0, false, true));
    island.add(mesh(new T.CylinderGeometry(17, 15.4, 2.8, 72), M.soil, 0, -2.0, 0, false, false));
    island.add(mesh(new T.CylinderGeometry(15.4, 9.5, 3.2, 72), M.soilDark, 0, -5.0, 0, false, false));
    // Jalan Raya Wangun
    island.add(box(23, 0.06, 3, M.road, 0, 0.03, 11, false, true));
    for (var i = -5; i <= 5; i++) island.add(box(1, 0.02, 0.14, M.line, i * 2, 0.07, 11, false, false));
    world.add(island);
    addSpring({ appear: 1, delay: 0, k: 120, c: 14, apply: scaleAll(island) });

    // Pohon lama (sudah ada sejak awal)
    [[-12.5, -1, 1.25, 0], [11.5, -9.5, 1.15, 1], [-13, 8.6, 1.1, 2]].forEach(function (p, idx) {
      var t = makeTree(p[2], p[3]);
      t.position.set(p[0], 0, p[1]);
      world.add(t);
      addSpring({ appear: 1, delay: 0.35 + idx * 0.08, k: 160, c: 12, apply: scaleAll(t) });
    });

    // 1996: gudang KUD
    var gudang = makeGudang();
    gudang.position.set(-1, 0, -2.4);
    world.add(gudang);
    addSpring({ appear: 1996, vanish: 2001, delay: 0.1, k: 170, c: 15, apply: scaleY(gudang) });

    // 1998: Villa Andhika
    var villa = makeVilla();
    villa.position.set(5.6, 0, 1.6);
    world.add(villa);
    addSpring({ appear: 1998, vanish: 2001, delay: 0.1, k: 170, c: 15, apply: scaleY(villa) });

    // 2001: kampus Raya Wangun
    var plaza = new T.Group();
    plaza.add(box(15, 0.08, 8.2, M.paving, -0.5, 0.04, 4.7, false, true));
    plaza.add(box(15.2, 0.1, 0.18, M.blue, -0.5, 0.05, 8.85, false, true));
    plaza.position.set(0, 0, 0);
    world.add(plaza);
    addSpring({ appear: 2001, delay: 0.05, k: 150, c: 15, apply: scaleAll(plaza) });

    var main = makeBlock({
      x: 0, z: -3, w: 16, d: 5.6, floors: 4, appear: 2001, delay: 0.25, fins: true, skipFront: 1.4,
      ground: function (f) {
        var dz = 5.6 / 2;
        f.add(box(4.8, 0.24, 2.3, M.blue, 0, 1.38, dz + 1.15));
        f.add(mesh(new T.CylinderGeometry(0.1, 0.1, 1.3, 10), M.slab, -2.15, 0.65, dz + 2.05));
        f.add(mesh(new T.CylinderGeometry(0.1, 0.1, 1.3, 10), M.slab, 2.15, 0.65, dz + 2.05));
        f.add(box(2.1, 1.12, 0.08, M.door, 0, 0.72, dz + 0.03, false));
        f.add(box(3.4, 0.12, 0.9, M.slab, 0, 0.06, dz + 0.45, false));
      },
      roof: function (r) {
        // Papan nama di atap
        var tex = makeTextTexture('SMK WIKRAMA BOGOR', {
          w: 1024, h: 112, bg: '#1F4FA3', fg: '#FFFFFF',
          font: '800 70px "Bricolage Grotesque", "Segoe UI", sans-serif', spacing: '6px', dy: 4
        });
        var sign = new T.Mesh(new T.PlaneGeometry(8.6, 0.94), new T.MeshBasicMaterial({ map: tex }));
        sign.position.set(0, 1.28, 5.6 / 2 + 0.24);
        r.add(sign);
        r.add(box(8.7, 1.0, 0.1, M.blueDeep, 0, 1.28, 5.6 / 2 + 0.17));
        r.add(box(0.1, 0.6, 0.1, M.pole, -3.6, 0.6, 5.6 / 2 + 0.17));
        r.add(box(0.1, 0.6, 0.1, M.pole, 3.6, 0.6, 5.6 / 2 + 0.17));

        // Kebun atap (muncul saat Adiwiyata 2012)
        var garden = new T.Group();
        garden.add(box(15.2, 0.1, 4.8, M.grassRoof, 0, 0.23, 0, false, true));
        for (var i = 0; i < 6; i++) {
          garden.add(box(1.6, 0.3, 0.6, M.planter, -6 + i * 2.4, 0.4, -1.3));
          for (var j = 0; j < 3; j++) garden.add(mesh(new T.IcosahedronGeometry(rand(0.22, 0.32), 0), M.bush, -6.5 + i * 2.4 + j * 0.5, 0.72, -1.3 + rand(-0.1, 0.1)));
        }
        for (var k = 0; k < 5; k++) {
          var t = makeTree(0.45, k);
          t.position.set(-6 + k * 3, 0.28, 1.2);
          garden.add(t);
        }
        r.add(garden);
        addSpring({ appear: 2012, delay: 0.6, k: 140, c: 12, apply: scaleAll(garden) });
      }
    });
    world.add(main);

    // 2011: sayap timur
    var wing = makeBlock({
      x: 10.4, z: -1.2, w: 5.6, d: 10, floors: 3, appear: 2011, delay: 0.25,
      roof: function (r) {
        r.add(mesh(new T.CylinderGeometry(0.5, 0.5, 0.9, 14), M.tank, 1.2, 0.85, -3));
        r.add(box(1.4, 0.4, 1.4, M.zincDark, 1.2, 0.3, -3));
        var g2 = new T.Group();
        g2.add(box(5, 0.1, 6, M.grassRoof, 0, 0.23, 1.5, false, true));
        for (var i = 0; i < 6; i++) g2.add(mesh(new T.IcosahedronGeometry(rand(0.25, 0.4), 0), M.bush, rand(-2, 2), 0.5, rand(-1, 4)));
        r.add(g2);
        addSpring({ appear: 2012, delay: 0.8, k: 140, c: 12, apply: scaleAll(g2) });
      }
    });
    world.add(wing);

    // Tiang bendera di lapangan upacara
    var flag = makeFlag();
    flag.position.set(-5.5, 0, 6.4);
    world.add(flag);
    addSpring({ appear: 2001, delay: 1.0, k: 150, c: 13, apply: scaleY(flag) });

    // 2012: Adiwiyata, sekolah makin hijau
    var newTrees = [
      [-13.4, 3.6], [-10.6, 7.2], [-14.2, -5.2], [-10, -9.6], [-4.2, -10.6], [-0.6, -12.8],
      [3, -11.2], [7.2, -10.8], [10.4, -12.4], [15.2, 1], [14, 7.2], [9.6, 6.9], [-15.6, 0.6], [-7.4, -12.4]
    ];
    newTrees.forEach(function (p, idx) {
      var t = makeTree(rand(0.8, 1.15), idx);
      t.position.set(p[0], 0, p[1]);
      world.add(t);
      addSpring({ appear: 2012, delay: 0.3 + idx * 0.07, k: 160, c: 11, apply: scaleAll(t) });
    });
    // Semak di tepi lapangan
    for (var b = 0; b < 9; b++) {
      var bush = mesh(new T.IcosahedronGeometry(rand(0.35, 0.55), 0), M.bush, -7.6 + b * 1.8, 0.3, 9.25);
      world.add(bush);
      addSpring({ appear: 2012, delay: 0.5 + b * 0.05, k: 160, c: 11, apply: scaleAll(bush) });
    }

    makeClouds();
    clouds.forEach(function (c, idx) {
      addSpring({ appear: 1, delay: 0.6 + idx * 0.1, k: 90, c: 12, apply: scaleAll(c) });
    });
  }

  /* ---------- lampu ---------- */
  function buildLights() {
    scene.add(new T.HemisphereLight(new T.Color('#EAF3F0'), new T.Color('#55704E'), 0.62));
    var sun = new T.DirectionalLight(new T.Color('#FFF0D6'), 1.15);
    sun.position.set(16, 30, 20);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    var sc = sun.shadow.camera;
    sc.left = -22; sc.right = 22; sc.top = 22; sc.bottom = -22; sc.near = 1; sc.far = 90;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    scene.add(sun);
    var fill = new T.DirectionalLight(new T.Color('#C6DBFF'), 0.28);
    fill.position.set(-22, 12, -14);
    scene.add(fill);
  }

  /* ---------- loop ---------- */
  function frame() {
    requestAnimationFrame(frame);
    var dt = Math.min(clock.getDelta(), 1 / 30);
    time += dt;
    if (paused) return;

    stepSprings(dt);
    updateBlocks();

    var f = reduce ? 1 : 1 - Math.exp(-dt * camSpeed);
    for (var k in camGoal) cam[k] += (camGoal[k] - cam[k]) * f;

    var pf = 1 - Math.exp(-dt * 2.5);
    pointer.sx += (pointer.x - pointer.sx) * pf;
    pointer.sy += (pointer.y - pointer.sy) * pf;

    var az = (cam.az + pointer.sx * 6 * parallax) * DEG;
    var el = (cam.el - pointer.sy * 3 * parallax) * DEG;
    var r = cam.r * rMul;
    var cx = cam.tx + r * Math.cos(el) * Math.sin(az);
    var cy = cam.ty + r * Math.sin(el);
    var cz = cam.tz + r * Math.cos(el) * Math.cos(az);
    var px = Math.cos(az) * cam.ox, pz = -Math.sin(az) * cam.ox, py = cam.oy;
    camera.position.set(cx + px, cy + py, cz + pz);
    camera.lookAt(cam.tx + px, cam.ty + py, cam.tz + pz);

    // Jendela menyala sesuai jurusan
    var mf = 1 - Math.exp(-dt * 4);
    majorAmt += (majorGoal - majorAmt) * mf;
    majorCol.lerp(majorGoalCol, 1 - Math.exp(-dt * 6));
    M.litA.emissive.copy(majorCol).multiplyScalar(majorAmt * 1.15);
    M.litB.emissive.copy(majorCol).multiplyScalar(majorAmt * 0.6);

    if (!reduce) {
      world.position.y = Math.sin(time * 0.6) * 0.22;
      world.rotation.y = Math.sin(time * 0.2) * 0.015;

      // Bendera berkibar
      var pos = flagGeo.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        var bx = flagBase[i * 3], by = flagBase[i * 3 + 1];
        var amp = (bx / 1.6) * 0.16;
        pos.array[i * 3 + 2] = Math.sin(bx * 3.2 - time * 5) * amp + Math.sin(by * 2 + time * 3) * amp * 0.25;
      }
      pos.needsUpdate = true;
      flagGeo.computeVertexNormals();

      for (var c = 0; c < clouds.length; c++) {
        var u = clouds[c].userData;
        u.ang += u.speed * dt;
        clouds[c].position.set(Math.cos(u.ang) * u.rad, u.y + Math.sin(time * 0.4 + c) * 0.3, Math.sin(u.ang) * u.rad);
        clouds[c].rotation.y = -u.ang;
      }
    }

    renderer.render(scene, camera);
  }

  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    var a = camera.aspect;
    var over = Math.max(0, 1.25 - a);
    camera.fov = Math.min(54, 35 + over * 26);
    camera.updateProjectionMatrix();
    rMul = 1 + over * 0.55;
  }

  /* ---------- API publik ---------- */
  API.init = function (canvas) {
    try {
      renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) {
      return false;
    }
    if (T.ColorManagement) T.ColorManagement.legacyMode = false;
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;

    scene = new T.Scene();
    scene.fog = new T.Fog(new T.Color('#D3E2DF'), 110, 340);
    camera = new T.PerspectiveCamera(35, 1, 0.1, 700);
    clock = new T.Clock();
    majorCol = new T.Color('#FFFFFF');
    majorGoalCol = new T.Color('#FFFFFF');

    buildMaterials();
    buildLights();
    buildWorld();
    resize();

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', function (e) {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });

    API.ready = true;
    frame();
    return true;
  };

  API.setYear = function (y, opts) {
    if (opts && opts.delayScale != null) delayScale = opts.delayScale;
    year = y;
  };
  API.setCamera = function (kf) {
    for (var k in camGoal) if (kf[k] != null) camGoal[k] = kf[k];
  };
  API.jumpCamera = function (kf) {
    API.setCamera(kf);
    Object.assign(cam, camGoal);
  };
  API.setMajor = function (hex) {
    if (!API.ready) return;
    if (hex) {
      majorGoalCol.set(hex);
      if (majorAmt < 0.03) majorCol.set(hex);
      majorGoal = 1;
    } else {
      majorGoal = 0;
    }
  };
  API.setPaused = function (v) { paused = !!v; };
  API.setCameraSpeed = function (v) { camSpeed = v; };
  API.setParallax = function (v) { parallax = v; };
})();
