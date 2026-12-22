// 3D kinotasma sahnasi (three.js). Sayt matnlari bu yerda emas: malumot.js va index.html ga qarang.
// ishlar: [{ rasm, video }], atlas: { rasm, video } (4x4 katak, har katakda alohida lavha), manba: fayl manzilini beradi
window.SAHNA = async function (canvas, { ishlar, atlas, manba, onProgress, onFrame }) {
  const CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0/';
  const [T, { EffectComposer }, { RenderPass }, { UnrealBloomPass }, { ShaderPass }] = await Promise.all([
    import('three'),
    import(CDN + 'examples/jsm/postprocessing/EffectComposer.js'),
    import(CDN + 'examples/jsm/postprocessing/RenderPass.js'),
    import(CDN + 'examples/jsm/postprocessing/UnrealBloomPass.js'),
    import(CDN + 'examples/jsm/postprocessing/ShaderPass.js'),
  ]);
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const mobil = matchMedia('(max-width: 760px)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const mix = (a, b, t) => a + (b - a) * t;

  const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  renderer.outputColorSpace = T.LinearSRGBColorSpace; // ranglar shaderlarda tayyor holda
  const scene = new T.Scene();
  const FOV = 35, TAN = Math.tan(FOV / 2 * Math.PI / 180);
  const camera = new T.PerspectiveCamera(FOV, 1, .1, 400);

  /* ---------- Kadrlar ---------- */
  const BOSH = new T.DataTexture(new Uint8Array([16, 14, 13, 255]), 1, 1);
  BOSH.needsUpdate = true;
  const loader = new T.ImageLoader().setCrossOrigin('anonymous');
  const N = 4, KATAK = N * N; // atlas kataklari
  const yangiKadr = url => ({ url, tex: BOSH, rang: new T.Color(.35, .3, .28) });
  const kadrlar = ishlar.map(w => yangiKadr(w.rasm)), umumiy = yangiKadr(atlas.rasm);
  const small = Object.assign(document.createElement('canvas'), { width: 8, height: 8 }).getContext('2d', { willReadFrequently: true });
  const mip = t => { t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t; };
  // rasm yoki videoning umumiy rangi: xona yorug'ligi shunga qarab o'zgaradi
  const rangOl = (img, rang) => {
    small.drawImage(img, 0, 0, 8, 8);
    const d = small.getImageData(0, 0, 8, 8).data;
    let r = 0, g = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { // to'yingan piksellar og'irroq
      const w = 8 + Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]);
      r += d[i] * w; g += d[i + 1] * w; b += d[i + 2] * w;
    }
    const m = Math.max(r, g, b);
    if (m > 0) rang.setRGB(mix(.75, 1, r / m) * r / m, mix(.75, 1, g / m) * g / m, mix(.75, 1, b / m) * b / m);
  };
  const yukla = async k => {
    try {
      const img = await loader.loadAsync(await manba(k.url));
      const t = mip(new T.Texture(img));
      t.needsUpdate = true;
      k.tex = t;
      rangOl(img, k.rang);
    } catch {} // rasm kelmasa, kadr qorong'i qoladi
  };
  const videoOch = async url => {
    const v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto' });
    v.src = await manba(url);
    return { v, tex: mip(new T.VideoTexture(v)) };
  };
  const tayyor = l => l && l.v && l.v.readyState > 2 && l.v.currentTime > 0;

  /* ---------- Umumiy uniformlar ---------- */
  const U = {
    uTime: { value: 0 }, uDraw: { value: 0 }, uFog: { value: new T.Vector2(20, 50) },
    uGlow: { value: new T.Color(.4, .5, .6) }, uDpr: { value: 1 },
  };

  /* ---------- Tasma ---------- */
  const PIC_W = 2.667, PIC_H = 1.5, CELL = 2.83, H = 2.2;
  const EDGE = PIC_H / H; // kadr balandligi ulushi

  // Kadr raqamlari: haqiqiy plyonka chetidagi yozuv kabi
  const ROWS = 40;
  const edge = Object.assign(document.createElement('canvas'), { width: 1024, height: ROWS * 26 });
  const edgeTex = new T.CanvasTexture(edge);
  edgeTex.anisotropy = 8;
  const drawEdge = () => {
    const c = edge.getContext('2d');
    c.fillStyle = '#000'; c.fillRect(0, 0, edge.width, edge.height);
    c.fillStyle = '#fff'; c.font = '600 21px "Sofia Sans", sans-serif'; c.textBaseline = 'middle';
    for (let r = 0; r < ROWS; r++) {
      c.fillText(`${r + 1}`, 40, r * 26 + 14);
      c.fillText('ASLIDDIN', 270, r * 26 + 14);
      c.fillText(`${r + 1}A`, 640, r * 26 + 14);
      c.beginPath(); c.moveTo(606, r * 26 + 6); c.lineTo(624, r * 26 + 13); c.lineTo(606, r * 26 + 20); c.fill();
    }
    edgeTex.needsUpdate = true;
  };

  const filmMat = shared => new T.ShaderMaterial({
    side: T.DoubleSide, alphaToCoverage: true,
    uniforms: { ...U, ...shared, tex: { value: BOSH }, uEdge: { value: edgeTex }, uRow: { value: 0 }, uLit: { value: .8 }, uZoom: { value: 1 }, uT: { value: new T.Vector4(0, 0, 1, 1) } },
    vertexShader: `
      attribute float aS; uniform float uTime; varying vec2 vUv; varying vec3 vN, vP; varying float vS, vD;
      void main(){
        vUv = uv; vS = aS;
        vec3 p = position + normal * sin(aS * .8 - uTime * 1.1) * .07;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        vN = normalMatrix * normal; vP = mv.xyz; vD = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform sampler2D tex, uEdge; uniform float uTime, uDraw, uRow, uLit, uZoom; uniform vec2 uFog; uniform vec3 uGlow; uniform vec4 uT;
      varying vec2 vUv; varying vec3 vN, vP; varying float vS, vD;
      float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
      void main(){
        if (vS > uDraw) discard;
        vec2 q = vec2(vUv.x * ${CELL}, vUv.y * ${H});
        vec3 V = normalize(-vP), N = normalize(vN);
        float old = gl_FrontFacing ? 1. : 0.;
        N *= gl_FrontFacing ? 1. : -1.;

        // teshiklar
        float pitch = ${CELL} / 9.;
        vec2 h = vec2(mod(q.x, pitch) - pitch * .5, min(q.y, ${H} - q.y) - .135);
        float hd = box(h, vec2(.075, .062), .025);
        float aa = fwidth(hd) + .0001;
        float alpha = smoothstep(-aa, aa, hd);
        if (alpha < .02) discard;

        // plyonka asosi
        float fres = pow(1. - clamp(dot(N, V), 0., 1.), 3.);
        float sheen = pow(clamp(dot(reflect(-V, N), normalize(vec3(-.5, .75, .45))), 0., 1.), 14.);
        vec3 col = vec3(.062, .047, .040) + vec3(.16, .11, .08) * sheen + uGlow * fres * .30;
        col += vec3(.10, .08, .06) * smoothstep(.025, .0, abs(hd)) ;

        // chetdagi raqamlar
        vec2 e = vec2(vUv.x, (q.y - .235) / .085);
        if (e.y > 0. && e.y < 1.) col += vec3(1., .52, .16) * .75 * texture2D(uEdge, vec2(e.x, 1. - (uRow + 1. - e.y) / ${ROWS}.)).r;

        // kadr
        vec2 c = q - vec2(${CELL}, ${H}) * .5;
        float pd = box(c, vec2(${PIC_W}, ${PIC_H}) * .5, .045);
        float pa = 1. - smoothstep(-fwidth(pd), fwidth(pd), pd);
        vec2 t = c / vec2(${PIC_W}, ${PIC_H}) / uZoom + .5;
        // atlas katagi: qo'shni katak rangi o'tib ketmasligi uchun chetidan ichkariroq va mip cheklangan
        vec2 sz = vec2(textureSize(tex, 0)), gx = dFdx(t) * uT.zw, gy = dFdy(t) * uT.zw;
        float eng = max(length(gx * sz), length(gy * sz)), kk = uT.z < 1. ? min(1., 6. / max(eng, .001)) : 1.;
        t = uT.z < 1. ? mix(vec2(.014, .024), vec2(.986, .976), clamp(t, 0., 1.)) : t;
        vec3 pic = textureGrad(tex, uT.xy + t * uT.zw, gx * kk, gy * kk).rgb;
        pic *= 1. - .16 * smoothstep(.72, 1., dot(pic, vec3(.3, .59, .11))); // plyonkada oppoq joy ko'zni olmaydi
        float g = dot(pic, vec3(.3, .59, .11));
        pic = mix(mix(vec3(g), pic, .5) * .30, pic * uLit, old);
        pic += vec3(.5, .45, .4) * sheen * .22 * old;
        col = mix(col * mix(.55, 1., uLit), pic, pa);

        // tasma uchi: yorug'lik
        col += vec3(1., .75, .5) * smoothstep(1.6, 0., uDraw - vS) * .9;

        col = mix(col, vec3(.012, .011, .011), smoothstep(uFog.x, uFog.y, vD) * .95);
        gl_FragColor = vec4(col, alpha);
      }`,
  });

  const Zv = V(0, 0, 1);
  const cells = [];
  function tasma(points, { marks = [], roll = () => 0, draw, xira = 1 }) {
    const curve = new T.CatmullRomCurve3(points, false, 'centripetal');
    curve.arcLengthDivisions = (points.length - 1) * 60;
    const lens = curve.getLengths(), L = curve.getLength();
    const S = marks.map(i => lens[i * 60]);
    const kesim = [0]; // kadr chegaralari
    const fill = (a, b) => { const n = Math.max(1, Math.round((b - a) / CELL)); for (let i = 1; i <= n; i++) kesim.push(a + (b - a) * i / n); };
    let at = 0;
    const markCell = [];
    S.forEach(s => { fill(at, s - CELL / 2); markCell.push(kesim.length - 1); kesim.push(at = s + CELL / 2); });
    fill(at, L);

    const frame = s => {
      const u = clamp(s / L), P = curve.getPointAt(u), Tn = curve.getTangentAt(u);
      const N = Zv.clone().addScaledVector(Tn, -Tn.z).normalize();
      return { P, T: Tn, N, U: N.clone().cross(Tn) };
    };
    const SX = 20;
    for (let k = 0; k < kesim.length - 1; k++) {
      const pos = [], nor = [], uv = [], aS = [], idx = [];
      for (let i = 0; i <= SX; i++) {
        const s = mix(kesim[k], kesim[k + 1], i / SX), f = frame(s), a = roll(s, S);
        const n = f.N.clone().applyAxisAngle(f.T, a), up = f.U.clone().applyAxisAngle(f.T, a);
        for (const j of [0, 1]) {
          const p = f.P.clone().addScaledVector(up, (j - .5) * H);
          pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(i / SX, j); aS.push(s);
        }
        if (i < SX) { const o = i * 2; idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setAttribute('aS', new T.Float32BufferAttribute(aS, 1));
      g.setIndex(idx);
      g.computeBoundingSphere();
      g.boundingSphere.radius += .2;
      const m = filmMat({ uDraw: draw });
      m.uniforms.uRow.value = k % ROWS;
      scene.add(new T.Mesh(g, m));
      cells.push({ m, u: m.uniforms, stop: markCell.indexOf(k), kat: (k * 7 + 3) % KATAK, xira, x: g.boundingSphere.center.x });
    }
    return { curve, L, S, frame };
  }

  // Asosiy yo'l: ism harflari orasidan o'tib, har bir ish oldida tekislanadi
  const pts = [V(-46, 15, -28), V(-31, 9.5, -14), V(-19.5, 4.6, -5), V(-12, .9, 3), V(-6.4, -1.6, -3), V(.4, -1.5, 3.2), V(7, .4, -3), V(12.8, 1.2, 2.6), V(20, 1.6, -4), V(28, -1.4, 0), V(35, -.4, 2.4)];
  const marks = [], X0 = 44;
  const WY = [0, 3.4, -1.6, 2.8, -2.6, 1], WZ = [0, -3, 2, -4, 1, -2];
  ishlar.forEach((_, i) => {
    const x = X0 + i * 18, y = WY[i % 6], z = WZ[i % 6], y2 = WY[(i + 1) % 6], z2 = WZ[(i + 1) % 6];
    pts.push(V(x - 2.6, y, z + .16));
    marks.push(pts.length);
    pts.push(V(x, y, z), V(x + 2.6, y, z + .16), V(x + 9, (y + y2) / 2 + (i % 2 ? -2.6 : 2.6), (z + z2) / 2 - 4));
  });
  const xEnd = X0 + ishlar.length * 18;
  pts.push(V(xEnd + 2, 7, -8), V(xEnd + 14, 14, -22));
  const asos = tasma(pts, {
    marks, draw: U.uDraw,
    roll: (s, S) => {
      let a = .4 * Math.sin(s * .22) * (1 - smooth(S[0] - 14, S[0] - 5, s));
      for (let i = 0; i < S.length - 1; i++) a += smooth(S[i] + 4.2, S[i + 1] - 4.2, s) * Math.PI * 2 * (i % 2 ? -1 : 1);
      return a;
    },
  });

  // Orqa fondagi tasmalar
  const draw2 = { value: 0 };
  const fon = [
    tasma([V(-12, 34, -26), V(9, 20, -14), V(-9, 11, -17), V(-15, 1, -20), V(3, -7, -13), V(13, -14, -16), V(-7, -23, -15), V(6, -38, -24)], { draw: draw2, xira: .5, roll: s => s * .07 }),
    tasma([V(18, 22, -34), V(34, 9, -20), V(56, 12, -24), V(74, -9, -19), V(98, -4, -24), V(118, 12, -22), V(142, 2, -20), V(166, -14, -30)], { draw: draw2, xira: .4, roll: s => s * .09 }),
  ];
  const L2 = Math.max(...fon.map(f => f.L));

  /* ---------- Ism ---------- */
  const NOM_W = 24;
  const nomU = { ...U, tex: { value: null }, uFront: { value: -99 }, uPts: { value: [] }, uSize: { value: new T.Vector2() } };
  const nomQur = () => {
    const c = document.createElement('canvas'), x = c.getContext('2d'), f = '800 760px "Sofia Sans Extra Condensed", "Arial Narrow", Impact, sans-serif';
    x.font = f;
    const m = x.measureText('Asliddin'), P = 12;
    c.width = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) + P * 2;
    c.height = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + P * 2;
    x.font = f; x.fillStyle = '#fff';
    x.fillText('Asliddin', P + m.actualBoundingBoxLeft, P + m.actualBoundingBoxAscent);
    const t = new T.CanvasTexture(c);
    t.anisotropy = 8;
    nomU.tex.value = t;
    const h = NOM_W * c.height / c.width;
    nomU.uSize.value.set(NOM_W, h);
    // Tasmaning harflar oldidagi qismi soya tashlaydi
    const a = [];
    for (let s = 0; s < asos.S[0] && a.length < 48; s += .8) {
      const p = asos.frame(s).P;
      if (Math.abs(p.x) < 15 && p.z > .1) a.push(new T.Vector4(p.x, p.y, p.z, s));
    }
    while (a.length < 48) a.push(new T.Vector4(0, 0, -9, 1e6));
    nomU.uPts.value = a;
    scene.add(new T.Mesh(new T.PlaneGeometry(NOM_W, h), new T.ShaderMaterial({
      uniforms: nomU, alphaToCoverage: true, side: T.DoubleSide,
      vertexShader: `varying vec2 vUv; varying vec3 vW; varying float vD; void main(){ vUv = uv; vW = position; vec4 mv = modelViewMatrix * vec4(position, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `
        uniform sampler2D tex; uniform float uFront, uDraw; uniform vec4 uPts[48]; uniform vec2 uFog; uniform vec3 uGlow; varying vec2 vUv; varying vec3 vW; varying float vD;
        void main(){
          float a = texture2D(tex, vUv).a; a = clamp((a - .5) / max(fwidth(a), .001) + .5, 0., 1.);
          if (a < .02) discard;
          float sh = 0.;
          for (int i = 0; i < 48; i++) { vec4 p = uPts[i]; if (p.w > uDraw) continue;
            sh = max(sh, smoothstep(1.7, .75, distance(vW.xy, p.xy + vec2(.22, -.30) * p.z)) * smoothstep(.1, 1.2, p.z)); }
          float lit = smoothstep(uFront + .3, uFront - 3.5, vW.x);
          float edge = smoothstep(2.2, 0., abs(vW.x - uFront)) ;
          vec3 col = vec3(1.04, 1.01, .965) * mix(.86, 1., vUv.y) * mix(.92, 1.04, 1. - vUv.x);
          col = mix(col, col * uGlow, .16) * (1. - .80 * sh);
          col = col * mix(.035, 1., lit) + vec3(1., .7, .45) * edge * .5;
          col = mix(col, vec3(.012), smoothstep(uFog.x, uFog.y, vD) * .95);
          gl_FragColor = vec4(col, a);
        }`,
    })));
  };

  /* ---------- Fon nuri va chang ---------- */
  const fonMesh = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: { ...U, uAsp: { value: 1 } }, depthWrite: false, depthTest: false,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }`,
    fragmentShader: `uniform vec3 uGlow; uniform float uAsp; varying vec2 vUv; void main(){ vec2 p = (vUv - vec2(.52, .58)) * vec2(uAsp, 1.); gl_FragColor = vec4(vec3(.012, .011, .011) + uGlow * (exp(-dot(p, p) * 3.2) * .17 + .012), 1.); }`,
  }));
  fonMesh.frustumCulled = false; fonMesh.renderOrder = -10;
  scene.add(fonMesh);

  const NC = mobil ? 350 : 900, seeds = new Float32Array(NC * 3).map(() => Math.random());
  const chG = new T.BufferGeometry();
  chG.setAttribute('position', new T.BufferAttribute(seeds, 3));
  const chang = new T.Points(chG, new T.ShaderMaterial({
    uniforms: { ...U, uCam: { value: camera.position } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `uniform vec3 uCam; uniform float uTime, uDpr; varying float vA;
      void main(){ vec3 b = vec3(26., 15., 26.); vec3 q = position * b * 7. + vec3(uTime * .12, -uTime * .07, uTime * .05) + sin(uTime * .3 + position.yzx * 40.) * .25;
        vec3 w = mod(q - uCam, b) - b * .5 + uCam; vec4 mv = viewMatrix * vec4(w, 1.); float d = -mv.z;
        vA = smoothstep(.4, 2., d) * smoothstep(13., 6., d) * (.35 + .65 * fract(position.x * 91.)); gl_PointSize = uDpr * (12. + 16. * fract(position.y * 57.)) / max(d, .5); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uGlow; varying float vA; void main(){ float r = length(gl_PointCoord - .5); gl_FragColor = vec4(mix(vec3(1.), uGlow, .4) * smoothstep(.5, .1, r) * vA * .5, 1.); }`,
  }));
  chang.frustumCulled = false;
  scene.add(chang);

  /* ---------- Yakuniy ishlov: nur, xira chekka, donadorlik ---------- */
  const composer = new EffectComposer(renderer, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 2 }));
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new T.Vector2(4, 4), .2, .7, .86);
  composer.addPass(bloom);
  const fin = new ShaderPass(new T.ShaderMaterial({
    uniforms: { tDiffuse: { value: null }, uTime: U.uTime, uGlow: U.uGlow, uVel: { value: 0 }, uAsp: { value: 1 }, uBeam: { value: 1 }, uFade: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform float uTime, uVel, uAsp, uBeam, uFade; uniform vec3 uGlow; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      void main(){
        vec2 c = vUv - .5; float r2 = dot(c, c);
        vec2 o = c * (r2 * .006 + uVel * .008);
        vec3 col = vec3(texture2D(tDiffuse, vUv + o).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - o).b);
        vec2 p = c * vec2(uAsp, 1.), L = vec2(-.46 * uAsp, .66), d = p - L;
        float a = atan(d.y, d.x), a0 = atan(-L.y, -L.x);
        float rays = .35 + .65 * noise(vec2(a * 22., uTime * .22)) * (.6 + .4 * noise(vec2(a * 60., -uTime * .3)));
        float beam = smoothstep(.62, .0, abs(a - a0)) * rays * exp(-length(d) * 1.25) * uBeam;
        col += mix(uGlow, vec3(1., .95, .88), .45) * beam * .42 * (1. - col * .6);
        col *= 1. - r2 * 1.05;
        col += (hash(vUv * 900. + fract(uTime * 7.) * 10.) - .5) * .045;
        gl_FragColor = vec4(col * uFade, 1.);
      }`,
  }));
  composer.addPass(fin);

  /* ---------- Kamera nuqtalari ---------- */
  // 0: ism, 1: men haqimda, 2..: ishlar, oxirgisi: titrlar
  let W = 1, Hh = 1, asp = 1, keys = [], tor = false;
  const Y = V(0, 1, 0);
  const qurKamera = () => {
    const vis = 2 * TAN * asp;
    tor = asp < .9;
    keys = [];
    { const d = NOM_W / (tor ? .9 : Math.min(.84, 1.42 / asp)) / vis, y = tor ? -d * .035 : -d * .052; keys.push({ pos: V(0, y, d), look: V(0, y, 0), d }); }
    { const p = V(27, -.6, 0); keys.push({ pos: p.clone().add(V(-9, tor ? .4 : 2.2, tor ? 15 : 8.5)), look: p.clone().add(V(5, tor ? -3 : .2, -3)), d: 12 }); }
    asos.S.forEach((s, i) => {
      const f = asos.frame(s), d = Math.max(PIC_W / (tor ? .94 : .66) / vis, tor ? 0 : H / .80 / (2 * TAN));
      const off = f.T.clone().multiplyScalar(tor ? 0 : -d * TAN * asp * .16).add(V(0, tor ? -d * TAN * .30 : -d * TAN * .13, 0));
      const n = f.N.clone().applyAxisAngle(Y, (tor ? .10 : .20) * (i % 2 ? 1 : -1));
      keys.push({ pos: f.P.clone().addScaledVector(n, d).add(off), look: f.P.clone().add(off), d,
        zoom: { pos: f.P.clone().addScaledVector(f.N, Math.max(PIC_W / vis, PIC_H / (2 * TAN)) * .98), look: f.P.clone() } });
    });
    const m = X0 + (ishlar.length - 1) * 9;
    keys.push({ pos: V(m + 30, 16, tor ? 105 : 62), look: V(m + 4, -4, -4), d: 58 });
  };
  const olcham = () => {
    W = canvas.clientWidth || innerWidth; Hh = canvas.clientHeight || innerHeight; asp = W / Hh;
    camera.aspect = asp; camera.updateProjectionMatrix();
    U.uDpr.value = dpr;
    composer.setPixelRatio(dpr); renderer.setPixelRatio(dpr);
    renderer.setSize(W, Hh, false); composer.setSize(W, Hh);
    bloom.setSize(W * dpr / 2, Hh * dpr / 2); // shu'la baribir xira: yarim o'lcham yetadi
    fin.uniforms.uAsp.value = fonMesh.material.uniforms.uAsp.value = asp;
    qurKamera();
  };
  let dpr = Math.min(devicePixelRatio || 1, 1.5);

  /* ---------- Holat ---------- */
  let p = 0, target = 0, vel = 0, intro = 0, t = 0, last = 0, alive = false, sekin = 0, sekinN = 0, sust = 0;
  let zoomTo = 0, zoomV = 0, zoomIdx = 2, zoomDone = null;
  let cutAt = 0, kes = 0, rangAt = 0, faol = -1;
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  const glowT = new T.Color(.45, .55, .62), BOSHQA = new T.Color(.42, .58, .68), TITR = new T.Color(.55, .36, .24);
  const pos = V(), look = V();

  // Butun tasma bitta videodan (atlas) o'ynaydi
  let kino = null;
  const tejam = navigator.connection?.saveData;
  const oyna = l => { if (l && l.v && l.v.paused) l.v.play().catch(() => {}); };
  addEventListener('pointerdown', () => { if (alive) { oyna(kino); if (faol >= 0) oyna(lavha[faol]); } }, { passive: true }); // quvvat tejash rejimida birinchi tegishda

  // Har bir ishning o'z klipi: yaqinlashganda yuklanadi, uzoqlashganda bo'shatiladi
  const lavha = ishlar.map(() => ({ v: null, tex: null, yaqin: 0, uzoq: 0, band: false }));
  const lavhaKuzat = dt => lavha.forEach((l, k) => {
    const m = Math.abs(target - k - 2);
    l.yaqin = m < 1.4 ? l.yaqin + dt : 0;
    l.uzoq = m > 2.6 ? l.uzoq + dt : 0;
    if (!l.v && !l.band && l.yaqin > .25 && !tejam) {
      l.band = true;
      videoOch(ishlar[k].video).then(x => { l.v = x.v; l.tex = x.tex; }, () => {}).then(() => { l.band = false; });
    }
    if (!l.v) return;
    if (k === faol) oyna(l); else if (!l.v.paused) l.v.pause();
    if (l.uzoq > 1.5) { l.v.pause(); l.v.removeAttribute('src'); l.v.load(); l.tex.dispose(); l.v = l.tex = null; }
  });

  function qadam(dt) {
    t += dt;
    U.uTime.value = t;
    // kirish: tasma harflar orasidan o'tadi
    if (intro < 1) {
      intro = Math.min(1, intro + dt / 4.2);
      const a = smooth(0, .72, intro), b = smooth(.66, 1, intro), sH = asos.S[0] - 12;
      U.uDraw.value = mix(mix(8, sH, a), asos.L + 4, b);
      draw2.value = mix(0, L2 + 4, smooth(.1, 1, intro));
      nomU.uFront.value = intro >= 1 ? 99 : mix(asos.curve.getPointAt(clamp(Math.min(U.uDraw.value, sH) / asos.L)).x, 99, smooth(.7, .74, intro));
    }
    const old = p;
    p += (target - p) * (1 - Math.exp(-dt * 5.5));
    if (Math.abs(target - p) < .0005) p = target;
    vel += (Math.min(1, Math.abs(p - old) / Math.max(dt, .001) * .8) - vel) * (1 - Math.exp(-dt * 8));

    const i = Math.min(keys.length - 2, Math.floor(p)), f = p - i, e = smooth(.2, .8, f), A = keys[i], B = keys[i + 1];
    const bump = Math.sin(Math.PI * e);
    pos.lerpVectors(A.pos, B.pos, e); look.lerpVectors(A.look, B.look, e);
    if (i > 0 && i < keys.length - 2) { pos.z += bump * (tor ? 7 : 6); const y = bump * 2 * (i % 2 ? -1 : 1); pos.y += y; look.y += y; }
    let d = mix(A.d, B.d, e) + bump * 5;
    mouse.sx += (mouse.x - mouse.sx) * (1 - Math.exp(-dt * 3)); mouse.sy += (mouse.y - mouse.sy) * (1 - Math.exp(-dt * 3));
    const par = d * .085;
    pos.x += mouse.sx * par + Math.sin(t * .31) * par * .22;
    pos.y += -mouse.sy * par * .7 + Math.sin(t * .23) * par * .18;
    if (intro < 1) { const q = 1 - smooth(0, 1, intro); pos.z += q * keys[0].d * .22; pos.x -= q * 3; }
    if (zoomV !== zoomTo) {
      zoomV = zoomTo > zoomV ? Math.min(1, zoomV + dt / .75) : Math.max(0, zoomV - dt / .6);
      if (zoomV === zoomTo && zoomDone) { zoomDone(); zoomDone = null; }
    }
    if (zoomV > 0) { const q = smooth(0, 1, zoomV), z = keys[zoomIdx].zoom; pos.lerp(z.pos, q); look.lerp(z.look, q); }
    camera.position.copy(pos);
    camera.up.set(Math.sin((B.pos.x - A.pos.x > 0 ? 1 : 0) * bump * (i % 2 ? .10 : -.10)), 1, 0);
    camera.lookAt(look);
    U.uFog.value.set(d * 1.12 + 3, d * 1.12 + (p > keys.length - 1.5 ? 90 : 36));

    // qaysi ish oldidamiz
    const yaqin = Math.round(p) - 2, ishda = yaqin >= 0 && yaqin < ishlar.length;
    const c = ishda ? 1 - smooth(.14, .42, Math.abs(p - yaqin - 2)) : 0;
    if ((ishda && c > .1 ? yaqin : -1) !== faol) { faol = ishda && c > .1 ? yaqin : -1; kes = t; }
    lavhaKuzat(dt);

    // qolgan kadrlar tasodifiy kesiladi
    if (t > cutAt) { cutAt = t + .16; const n = Math.random() * cells.length | 0, k = Math.random() * KATAK | 0; if (cells[n - 1]?.kat !== k && cells[n + 1]?.kat !== k) cells[n].kat = k; }
    const titr = smooth(keys.length - 1.6, keys.length - 1.1, p);
    const haq = 1 - smooth(.2, .6, Math.abs(p - 1));
    const fonTex = tayyor(kino) ? kino.tex : umumiy.tex;
    for (const q of cells) {
      if (q.stop >= 0) {
        const me = q.stop === faol, l = lavha[q.stop], jonli = tayyor(l);
        q.u.tex.value = jonli ? l.tex : kadrlar[q.stop].tex;
        q.u.uZoom.value = me && !jonli ? 1.015 + .02 * Math.min(4, t - kes) : 1;
        q.u.uLit.value = me ? mix(.6, .98, c) : mix(.6, .30, titr);
      } else {
        q.u.tex.value = fonTex;
        q.u.uT.value.set(q.kat % N / N, 1 - ((q.kat / N | 0) + 1) / N, 1 / N, 1 / N);
        q.u.uLit.value = mix(mix(mix(.96, .32, c), .9, haq), .34, titr) * q.xira;
      }
    }
    if (faol >= 0 && t > rangAt && tayyor(lavha[faol])) { rangAt = t + .25; rangOl(lavha[faol].v, kadrlar[faol].rang); }
    glowT.copy(faol >= 0 ? kadrlar[faol].rang : p > keys.length - 1.6 ? TITR : BOSHQA);
    U.uGlow.value.lerp(glowT, 1 - Math.exp(-dt * 3.5));
    fin.uniforms.uVel.value = vel;
    fin.uniforms.uBeam.value = mix(1, .38, c) * (.93 + .07 * Math.sin(t * 23) * Math.sin(t * 7.3)) * (1 - zoomV);
    fin.uniforms.uFade.value = smooth(0, .12, intro);
  }

  function kadrChiz(now) {
    if (!alive) return;
    requestAnimationFrame(kadrChiz);
    const raw = (now - last) / 1000, dt = Math.min(.05, raw);
    last = now;
    qadam(dt);
    composer.render(dt);
    onFrame(p, intro);
    // sekin qurilmada sifatni pasaytiramiz
    if (raw < .25 && intro >= 1) {
      sekin += raw;
      if (++sekinN === 45) {
        const avg = sekin / 45; sekin = sekinN = 0;
        // ketma-ket ikki marta sekin bo'lsagina: video yuklanayotgandagi bir lahzalik titrash hisobga olinmaydi
        sust = avg > .0205 ? sust + 1 : 0;
        if (sust < 2) return;
        sust = 0;
        if (dpr > 1) { dpr = Math.max(1, dpr - .25); olcham(); }
        else if (avg > .026 && bloom.enabled) bloom.enabled = false;
        else if (avg > .030 && dpr > .75) { dpr = .75; olcham(); }
      }
    }
  }

  /* ---------- Yuklash ---------- */
  let done = 0;
  const all = kadrlar.length + 2;
  const tick = () => onProgress(++done / all);
  const fonts = Promise.all([document.fonts.load('800 100px "Sofia Sans Extra Condensed"', 'Asliddin'), document.fonts.load('600 20px "Sofia Sans"', 'ASLIDDIN 1A')]).catch(() => {}).then(tick);
  const imgs = Promise.all([umumiy, ...kadrlar].map(k => yukla(k).then(() => { if (k.tex !== BOSH) renderer.initTexture(k.tex); tick(); })));
  await Promise.race([Promise.all([fonts, imgs]), new Promise(r => setTimeout(r, 7000))]);
  drawEdge(); nomQur(); olcham();
  if (!tejam) videoOch(mobil ? atlas.kichik : atlas.video).then(l => { kino = l; if (alive) oyna(l); }, () => {});
  addEventListener('resize', () => { if (canvas.clientWidth !== W || canvas.clientHeight !== Hh) olcham(); });

  const run = v => { if (v === alive) return; alive = v; if (v) { last = performance.now(); oyna(kino); requestAnimationFrame(kadrChiz); } else [kino, ...lavha].forEach(l => l?.v?.pause()); };
  document.addEventListener('visibilitychange', () => run(!document.hidden && !api.toxta));
  const api = {
    toxta: false,
    borish: v => { target = v; },
    boshla: () => run(true),
    pauza: v => { api.toxta = v; run(!v); },
    yaqinlash: idx => new Promise(r => { zoomIdx = idx; zoomTo = 1; zoomDone = r; if (zoomV === 1) { zoomDone = null; r(); } }),
    qaytish: () => { zoomTo = 0; },
    sakra: v => { p = target = v; },
    // sinov: sahnani v nuqtaga qo'yib, vaqtni sek soniya oldinga suradi
    sinov: (v, sek = 1) => { if (v != null) target = v; for (let k = 0; k < sek * 30; k++) qadam(1 / 30); composer.render(.03); onFrame(p, intro); return api.holat(); },
    // sinov: bitta kadr chizishning o'rtacha vaqti (ms), GPU tugashini kutib
    tezlik: (n = 20) => { const gl = renderer.getContext(), b = new Uint8Array(4), z = performance.now(); for (let k = 0; k < n; k++) { qadam(1 / 60); composer.render(.016); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); } return (performance.now() - z) / n; },
    sifat: (d, b = true, n) => { if (n) for (const r of [composer.renderTarget1, composer.renderTarget2]) { r.samples = n; r.dispose(); } dpr = d; bloom.enabled = b; olcham(); },
    holat: () => ({ p, target, dpr, bloom: bloom.enabled, intro, cells: cells.length, calls: renderer.info.render.calls, faol, atlas: !!tayyor(kino), klip: faol >= 0 && !!tayyor(lavha[faol]), ochiq: lavha.filter(l => l.v).length }),
  };
  return SAHNA.joriy = api;
};
