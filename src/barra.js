// A barra do Victor: anilhas, o M da marca em relevo e a luz de estúdio.
// A barra corre no eixo x. O lado +x é a ponta que mostra a marca.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, LatheGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, PlaneGeometry,
  Vector2, Vector3, MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, PMREMGenerator, CanvasTexture, Color, DoubleSide,
  SRGBColorSpace, NeutralToneMapping, DirectionalLight, RepeatWrapping
} from 'three';

const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = (a, b, v) => { const t = limita((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mistura = (a, b, t) => a + (b - a) * t;
const solta = t => 1 - (1 - limita(t)) ** 4;

function estudio(renderer) {
  const s = new Scene(); s.background = new Color('#59605b');
  const painel = (w, h, x, y, z, cor, f) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(cor).multiplyScalar(f), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  painel(7, 2.4, 0, 7, 2, '#ffffff', 9); painel(1.3, 8, 7, 2, 5.4, '#ffffff', 7); painel(1.6, 8, 7, 2, -5, '#ffffff', 7);
  painel(2.2, 8, -7, 1, 4, '#ffffff', 6); painel(1.2, 7, -6, 1, -5, '#ffe9c4', 5); painel(14, 14, 0, -7, 0, '#8d8775', .8);
  const g = new PMREMGenerator(renderer), t = g.fromScene(s, .02).texture; g.dispose(); return t;
}

// perfil da anilha, do centro para a borda, com a frente em +z
function corpoAnilha(r, w, fundo = .5, aro = .77) {
  const t = w / 2, f = t * fundo, b = .012, P = [[0, f], [r * aro - .02, f], [r * aro, f + b * .4], [r * (aro + .015), t - b], [r * (aro + .015) + b, t], [r - .055, t], [r - .03, t - .006], [r - .01, t - .028], [r, t - .06]];
  const pts = [...P, ...P.slice().reverse().map(([x, y]) => [x, -y])].map(([x, y]) => new Vector2(Math.max(x, 1e-4), y));
  return new LatheGeometry(pts.reverse(), 112).rotateX(Math.PI / 2).rotateY(Math.PI);
}

function texturaAro() {
  const n = 2048, c = document.createElement('canvas'); c.width = c.height = n; const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 12;
  const pinta = () => {
    const x = c.getContext('2d'); x.clearRect(0, 0, n, n); x.fillStyle = '#d6bb88'; x.font = '600 62px "Instrument Sans",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const R = n / 2 * .873, arco = (txt, centro, baixo) => { const esp = 21, L = [...txt], l = L.map(k => x.measureText(k).width + esp), tot = l.reduce((a, b) => a + b, 0); let p = -tot / 2; L.forEach((k, i) => { const a = centro + (baixo ? -1 : 1) * (p + l[i] / 2) / R; x.save(); x.translate(n / 2 + Math.sin(a) * R, n / 2 - Math.cos(a) * R); x.rotate(baixo ? a + Math.PI : a); x.fillText(k, 0, 0); x.restore(); p += l[i]; }); };
    arco('VICTOR MACEDO', 0, false); arco('TREINAMENTO BASEADO EM CIÊNCIA', Math.PI, true);
    for (const a of [-Math.PI * .36, Math.PI * .36]) { x.beginPath(); x.arc(n / 2 + Math.sin(a) * R, n / 2 - Math.cos(a) * R, 9, 0, 7); x.fill(); } t.needsUpdate = true;
  };
  pinta(); document.fonts?.ready.then(pinta); document.fonts?.load('600 62px "Instrument Sans"').then(pinta).catch(() => {}); return t;
}

function texturaSombra() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(8,14,12,.62)'); g.addColorStop(.35, 'rgba(8,14,12,.3)'); g.addColorStop(.7, 'rgba(8,14,12,.08)'); g.addColorStop(1, 'rgba(8,14,12,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; }

function texturaPega() { const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, n, n); x.lineWidth = 5; for (const [cor, s] of [['#b4b4b4', 1], ['#5a5a5a', -1]]) { x.strokeStyle = cor; for (let i = -n; i < n * 2; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + s * n, n); x.stroke(); } } const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(6, 60); return t; }

export function criarBarra(canvas, { movel = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = NeutralToneMapping; renderer.setClearColor(0, 0);
  const cena = new Scene(), camera = new PerspectiveCamera(22, 1, .1, 120); cena.environment = estudio(renderer);
  const sol = new DirectionalLight('#fff4e0', 1.5); sol.position.set(4, 6, 5); cena.add(sol); const contra = new DirectionalLight('#ffffff', 1.1); contra.position.set(5, 3, -6); cena.add(contra);

  const borracha = (cor, r = .46) => new MeshPhysicalMaterial({ color: cor, roughness: r, metalness: .08, clearcoat: .35, clearcoatRoughness: .42 });
  const ouro = new MeshStandardMaterial({ color: '#d3b073', metalness: 1, roughness: .27 }), aco = new MeshStandardMaterial({ color: '#c9cbc6', metalness: 1, roughness: .24 });
  const pegada = new MeshStandardMaterial({ color: '#b9bbb6', metalness: 1, roughness: .38, bumpMap: texturaPega(), bumpScale: 1.4 });
  const tudo = new Group(); cena.add(tudo);

  // barra: meio flexível, ombros e mangas
  const MEIO = 2.3, OMBRO = MEIO + .05, PONTA = 3.5, geoMeio = new CylinderGeometry(.068, .068, MEIO * 2, 24, 48, true).rotateZ(Math.PI / 2), reto = geoMeio.attributes.position.array.slice(); tudo.add(new Mesh(geoMeio, pegada));
  const lados = [1, -1].map(s => { const g = new Group(); tudo.add(g); const om = new Mesh(new CylinderGeometry(.165, .165, .1, 48).rotateZ(Math.PI / 2), aco), mg = new Mesh(new CylinderGeometry(.105, .105, 1, 40).rotateZ(Math.PI / 2), aco), tp = new Mesh(new CylinderGeometry(.106, .106, .03, 40).rotateZ(Math.PI / 2), ouro); g.add(om, mg, tp); return { s, g, om, mg, tp, anilhas: [] }; });

  // anilhas comuns, aos pares
  const TIPOS = [[2.48, 1, .24, '#163028', 1], [2.75, 1, .24, '#2b4a40', 1], [2.97, .74, .18, '#c3a76f', 0], [3.13, .58, .13, '#e9e2d2', 0], [3.25, .46, .11, '#163028', 1]];
  TIPOS.forEach(([x, r, w, cor, fio]) => { const geo = corpoAnilha(r, w, .55, .6), mat = borracha(cor, .44), aro = new TorusGeometry(r * .955, .008, 10, 112); lados.forEach(l => { const g = new Group(); g.rotation.y = l.s * Math.PI / 2; g.add(new Mesh(geo, mat)); if (fio) { const a = new Mesh(aro, ouro); a.position.z = w / 2 - .004; g.add(a); } const cubo = new Mesh(new TorusGeometry(.15, .022, 12, 48), aco); cubo.position.z = w * .28; g.add(cubo); l.g.add(g); l.anilhas.push({ g, x }); }); });

  // a anilha da marca
  const R = 1, EM = .18, marca = new Group(); marca.rotation.y = Math.PI / 2; lados[0].g.add(marca); const gira = new Group(); marca.add(gira);
  gira.add(new Mesh(corpoAnilha(R, EM, .42, .79), new MeshPhysicalMaterial({ color: '#13291f', roughness: .52, metalness: .05, clearcoat: .12, clearcoatRoughness: .5 }))); const fz = EM / 2 * .42;
  for (const [r, e, z] of [[.772, .0115, fz + .004], [.962, .0085, EM / 2 - .003]]) { const a = new Mesh(new TorusGeometry(r, e, 14, 160), ouro); a.position.z = z; gira.add(a); }
  const aro = new Mesh(new PlaneGeometry(2, 2), new MeshBasicMaterial({ map: texturaAro(), transparent: true, depthWrite: false, toneMapped: false })); aro.position.z = EM / 2 + .002; gira.add(aro);
  // o traço do M: pontos medidos no símbolo original
  const U = .772 / 416 * 1.18, p = (x, y) => new Vector3((x - 862) * U, -(y - 800) * U, 0), A = p(735, 941), B = p(735, 664), V1 = p(862, 941), C = p(990, 664), D = p(990, 941), V2 = p(862, 814), g = 9.6 * U;
  const simbolo = new Group(); simbolo.position.z = fz + .012; simbolo.scale.z = .8; gira.add(simbolo); const trechos = [], eixoY = new Vector3(0, 1, 0);
  [[A, B, 0, .2], [B, V1, .2, .4], [V1, C, .4, .6], [C, D, .6, .78], [B, V2, .78, .89], [V2, C, .89, 1]].forEach(([a, b, t0, t1]) => { const d = b.clone().sub(a), c = d.length(), m = new Mesh(new CylinderGeometry(g, g, 1, 18).translate(0, .5, 0), ouro); m.position.copy(a); m.quaternion.setFromUnitVectors(eixoY, d.normalize()); const pa = new Mesh(new SphereGeometry(g, 18, 14), ouro), pb = pa.clone(); pa.position.copy(a); simbolo.add(m, pa, pb); trechos.push({ m, pa, pb, a, b, c, t0, t1 }); });
  const tracar = k => trechos.forEach(t => { const q = limita((k - t.t0) / (t.t1 - t.t0)); t.m.visible = t.pa.visible = t.pb.visible = q > .001; t.m.scale.y = Math.max(.001, q * t.c); t.pb.position.lerpVectors(t.a, t.b, q); });

  // sombra de contato
  const mSombra = new MeshBasicMaterial({ map: texturaSombra(), transparent: true, depthWrite: false, toneMapped: false }), chao = new Group(); chao.position.y = -1.004; cena.add(chao);
  const sombras = [[2.75, 2, 2.5], [-2.75, 2, 2.5], [0, 7.4, .75]].map(([x, w, d]) => { const m = new Mesh(new PlaneGeometry(w, d).rotateX(-Math.PI / 2), mSombra); m.position.x = x; chao.add(m); return m; });

  const novo = () => ({ yaw: 2, pitch: .1, lx: 3.2, ly: 0, larg: 2.3, alt: 2.3, fl: .5, fa: .8, cx: .5, cy: .5 }), alvo = novo(), v = novo();
  const e = { passo: 0, modo: 'abre', risco: 1, tempo: 0, giro: 0, vel: 0, preso: false }, r = { s: 0, flex: 0, sobe: 0 }; let W = 1, H = 1, desl = 0, mx = 0, my = 0, rx = 0, ry = 0, entrada = 0, HT = 1;

  // ht: altura real da tela de desenho; no celular passa de h quando a barra do navegador some
  function tamanho(w, h, ht = h) { W = w; H = h; HT = ht; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, movel ? 1.75 : 2)); renderer.setSize(w, ht, false); camera.aspect = w / h; }

  function pose(t, dt, quieto) {
    const metodo = e.modo === 'metodo'; r.s += (e.passo - r.s) * (quieto ? 1 : 1 - Math.exp(-dt * 7)); const s = metodo ? r.s : 9;
    const entra = [0, 1, 2].map(i => metodo ? solta((s - .06 - i * .27) / .3) : 1).concat([0, 1].map(i => metodo ? solta((s - 1.02 - i * .16) / .26) * (1 - suave(1.52 + (1 - i) * .12, 1.78 + (1 - i) * .12, s)) : 0));
    const m = metodo ? solta((s - 4.04) / .42) : 1, mX = mistura(8.2, 3.16, m);
    // esforço: a barra sobe em repetições e enverga
    const forca = metodo ? suave(2.04, 2.26, s) * (1 - suave(2.8, 3.02, s)) : 0, ciclo = quieto ? .6 : t % 3.4 / 3.4, rep = ciclo < .32 ? suave(0, .32, ciclo) : 1 - suave(.42, 1, ciclo);
    r.sobe = forca * (.16 + .5 * rep); r.flex = forca * (.026 + .012 * (ciclo < .32 ? Math.sin(ciclo / .32 * Math.PI) : 0)); const calma = metodo ? suave(2.95, 3.2, s) * (1 - suave(3.92, 4.14, s)) : 0;
    const curva = x => -r.flex * x * x, P = geoMeio.attributes.position; for (let i = 0; i < P.count; i++) P.array[i * 3 + 1] = reto[i * 3 + 1] + curva(reto[i * 3]); P.needsUpdate = true; geoMeio.computeVertexNormals();
    tudo.position.y = r.sobe; const ponta = Math.min(PONTA, mX - .03), incl = -2 * r.flex * OMBRO;
    lados.forEach(l => { l.g.position.y = curva(OMBRO) + incl * -OMBRO; l.g.rotation.z = l.s * Math.atan(incl); l.g.position.y = curva(OMBRO) - incl * OMBRO; const fim = l.s > 0 ? ponta : PONTA; l.om.position.x = l.s * OMBRO; l.mg.scale.x = fim - OMBRO; l.mg.position.x = l.s * (fim + OMBRO) / 2; l.tp.position.x = l.s * fim; l.tp.visible = !(l.s > 0 && m > .5);
      l.anilhas.forEach((a, i) => { const k = entra[i]; a.g.visible = k > .002; a.g.position.x = l.s * mistura(i > 2 ? 7.4 : 8.4, a.x, k); a.g.rotation.x = (1 - k) * -7 * l.s; }); });
    marca.visible = m > .002; marca.position.x = mX; if (e.modo !== 'abre') gira.rotation.z = (1 - m) * 6 + e.giro; tracar(e.modo === 'abre' ? e.risco : 1);
    renderer.toneMappingExposure = 1.04 - calma * .5 * (1 - (quieto ? 0 : .1 * Math.sin(t * 1.3)));
    const junto = 1 - limita(r.sobe / 1.3); mSombra.opacity = metodo ? mistura(.35, 1, junto) * (1 - calma * .5) : 0; chao.visible = metodo; sombras.forEach((o, i) => { const k = 1 + r.sobe * .35; o.scale.set(k, 1, k); if (i < 2) o.visible = entra[0] > .7; });
  }

  return {
    alvo, v, e, tamanho, desloca(q) { desl = q; }, mouse(x, y) { mx = x; my = y; }, pular() { Object.assign(v, alvo); r.s = e.passo; },
    quadro(t, dt, quieto) {
      const k = quieto ? 1 : 1 - Math.exp(-dt * 5.5); for (const c in v) v[c] += (alvo[c] - v[c]) * k; rx += (mx - rx) * (quieto ? 0 : 1 - Math.exp(-dt * 4)); ry += (my - ry) * (quieto ? 0 : 1 - Math.exp(-dt * 4));
      // giro com o dedo: solta e a anilha volta a ficar de pé, como se tivesse peso embaixo
      if (!e.preso) { const alvoG = Math.round(e.giro / (Math.PI * 2)) * Math.PI * 2; e.vel += (-(e.giro - alvoG) * 5.5 - e.vel * 1.1) * dt; e.giro += e.vel * dt; }
      if (e.modo === 'abre') { e.tempo += dt; entrada = quieto ? 1 : solta((e.tempo - .15) / 2.1); e.risco = quieto ? 1 : suave(.75, 2.5, e.tempo); gira.rotation.z = (1 - entrada) * 4.2 + e.giro + (quieto ? 0 : Math.sin(t * .55) * .07 * entrada); }
      pose(t, dt, quieto);
      const yaw = v.yaw + rx * .07, pitch = v.pitch + ry * .04, asp = W / H, vis = Math.max(v.alt / v.fa, v.larg / v.fl / asp), dist = vis / (2 * Math.tan(camera.fov * Math.PI / 360)) * (e.modo === 'abre' ? mistura(1.25, 1, entrada) : 1);
      const ax = v.lx, ay = v.ly; camera.position.set(ax + Math.sin(yaw) * Math.cos(pitch) * dist, ay + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist); camera.lookAt(ax, ay, 0);
      camera.setViewOffset(W, H, (.5 - v.cx) * W, (.5 - v.cy - desl) * H, W, HT); camera.updateProjectionMatrix(); renderer.render(cena, camera);
    }
  };
}
