import { criarBarra } from './barra.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], raiz = document.documentElement;
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = t => t * t * (3 - 2 * t), mistura = (a, b, t) => a + (b - a) * t;
const ZAP = 'https://wa.me/5583988757495?text=', zap = t => ZAP + encodeURIComponent(t);
if (!quieto) raiz.classList.add('anima', 'espera');
$$('[data-zap]').forEach(a => { a.href = zap(a.dataset.zap); }); $$('a[href^="https://wa.me"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });

// topo e menu
const topo = $('.topo'), menu = $('.menu'), gaveta = $('#gaveta');
const abre = v => { menu.setAttribute('aria-expanded', v); menu.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); gaveta.hidden = !v; topo.classList.toggle('aberto', v); };
menu.addEventListener('click', () => abre(gaveta.hidden)); gaveta.addEventListener('click', e => e.target.closest('a') && abre(false)); addEventListener('keydown', e => e.key === 'Escape' && !gaveta.hidden && (abre(false), menu.focus()));
const links = $$('.links a'), secoes = links.map(a => $(a.getAttribute('href')));

// aparecer ao rolar
$$('.inc li').forEach((li, i) => li.style.setProperty('--i', i));
const conta = el => { const alvo = +el.dataset.n, t0 = performance.now(), p = t => { const k = limita((t - t0) / 1300); el.textContent = (alvo * (1 - (1 - k) ** 4)).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); if (k < 1) requestAnimationFrame(p); }; requestAnimationFrame(p); };
const ver = new IntersectionObserver(l => l.forEach(e => { if (!e.isIntersecting) return; ver.unobserve(e.target); e.target.classList.add('viu'); if (!quieto) $$('[data-n]', e.target).forEach(conta); }), { threshold: .14, rootMargin: '0px 0px -6% 0px' });
$$('.entra').forEach(e => ver.observe(e));
const muda = el => { el.classList.remove('muda'); void el.offsetWidth; el.classList.add('muda'); };

// a semana que se ajusta
const vida = $('.vida'), fala = $('.fala'), fichas = $$('.fichas button'), FALAS = { joelho: 'Você me avisa, e o exercício é ajustado ou trocado.', corrida: 'Três treinos viram dois, que cabem na sua semana.', faltei: 'O treino de quarta passa para quinta, e a semana segue.' };
let ronda = 0, vez = 0; const semana = k => { vida.dataset.estado = k; fala.textContent = FALAS[k]; muda(fala); fichas.forEach(b => b.setAttribute('aria-pressed', b.dataset.ver === k)); };
fichas.forEach(b => b.addEventListener('click', () => { clearInterval(ronda); ronda = -1; semana(b.dataset.ver); }));
if (!quieto) new IntersectionObserver(([e]) => { if (ronda === -1) return; clearInterval(ronda); ronda = 0; if (e.isIntersecting) { fala.setAttribute('aria-live', 'off'); ronda = setInterval(() => semana(fichas[vez++ % 3].dataset.ver), 3400); } }, { threshold: .6 }).observe(vida);
vida.addEventListener('pointerdown', () => fala.setAttribute('aria-live', 'polite'));

// frase que acende palavra por palavra
const frase = $('.acende'), texto = frase.textContent; frase.setAttribute('role', 'text'); frase.setAttribute('aria-label', texto);
frase.innerHTML = texto.split(' ').map(p => `<span aria-hidden="true">${p}</span>`).join(' '); const palavras = $$('span', frase);

// primeira mensagem, montada com as escolhas
const balao = $('.balao'), monta = $('[data-monta]'); let antesMsg = '';
const mensagem = () => { const f = $('[name=fase]:checked').value, o = $('[name=onde]:checked').value, m = `Oi, Victor! Vim pelo seu site. ${f} Vou treinar ${o}. Podemos conversar?`; balao.textContent = m; monta.href = zap(m); if (antesMsg && antesMsg !== m) muda(balao); antesMsg = m; };
$$('[name=fase],[name=onde]').forEach(i => i.addEventListener('change', mensagem)); mensagem();

// planos
const PLANOS = { mensal: [100, 'Pix único. Um mês de acompanhamento completo.'], bimestral: [125, 'Pix único. Sai a R$ 62,50 por mês, com economia de R$ 75.'], trimestral: [150, 'Pix único. Completa um ciclo inteiro, até a reavaliação, por menos de R$ 2 por dia.'] };
const valor = $('[data-valor]'), detalhe = $('[data-detalhe]'), quero = $('[data-plano]'); let vAtual = 150, corrida = 0;
const plano = () => { const k = $('[name=plano]:checked').value, [v, d] = PLANOS[k]; detalhe.textContent = d; quero.textContent = `Quero o ${k}`; quero.href = zap(`Oi, Victor! Vim pelo seu site e quero o plano ${k}, de R$ ${v}. Como começamos?`); const de = vAtual, t0 = performance.now(), n = ++corrida; const p = t => { if (n !== corrida) return; const q = quieto ? 1 : limita((t - t0) / 600); vAtual = mistura(de, v, 1 - (1 - q) ** 4); valor.textContent = Math.round(vAtual); if (q < 1) requestAnimationFrame(p); }; requestAnimationFrame(p); };
$$('[name=plano]').forEach(i => i.addEventListener('change', plano)); plano(); $('.pla-l').addEventListener('submit', e => e.preventDefault());

// a barra em 3D
const tela = $('#barra'), cenas = $$('[data-cena]'), metodo = $('.metodo'), passos = $$('.passo'), lista = $('.passos'), titMet = $('.met-t'), pontos = $$('.pontos button'), fim = $('.fim'), textoAbre = $('.abre .acoes'), textoFim = $('.fim-t'); let W = 0, H = 0, barra = null, atual = -1;
const movel = () => W <= 900;
try { if (location.hash === '#sem3d') throw 0; barra = criarBarra(tela, { movel: innerWidth <= 900 }); raiz.classList.add('tem3d'); } catch { raiz.classList.add('sem3d'); }
tela.addEventListener('webglcontextlost', e => { e.preventDefault(); barra = null; raiz.classList.remove('tem3d'); raiz.classList.add('sem3d'); });
const ABRE = .07, prog = (r) => limita(-r.top / Math.max(1, r.height - H)), passoDe = p => limita((p - ABRE) / (.97 - ABRE)) * 5;
pontos.forEach((b, i) => b.addEventListener('click', () => { const r = metodo.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - H) * (ABRE + (.97 - ABRE) * (i + [.96, .95, .5, .5, .95][i]) / 5), behavior: quieto ? 'auto' : 'smooth' }); }));
function mudaPasso(n) { if (n === atual) return; atual = n; titMet.classList.toggle('foi', n >= 0); lista.classList.toggle('viu', n >= 0); passos.forEach((s, i) => { s.classList.toggle('on', i === Math.max(0, n)); s.classList.toggle('foi', i < n); }); pontos.forEach((b, i) => { b.classList.toggle('on', i === n); i === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); }); }

// girar a anilha com o dedo ou o mouse
const pega = $('.pega'); let antigo = null;
pega.addEventListener('pointerdown', e => { if (!barra) return; pega.setPointerCapture(e.pointerId); antigo = [e.clientX, e.clientY, e.timeStamp]; barra.e.preso = true; pega.classList.add('usada'); });
pega.addEventListener('pointermove', e => { if (!antigo || !barra) return; const r = pega.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, a = Math.atan2(antigo[1] - cy, antigo[0] - cx), b = Math.atan2(e.clientY - cy, e.clientX - cx); let d = b - a; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; const dt = Math.max(8, e.timeStamp - antigo[2]) / 1000; barra.e.giro -= d; barra.e.vel = limita(-d / dt, -16, 16); antigo = [e.clientX, e.clientY, e.timeStamp]; });
const larga = () => { antigo = null; if (barra) barra.e.preso = false; }; pega.addEventListener('pointerup', larga); pega.addEventListener('pointercancel', larga);

const palco1 = { cx: .715, cy: .5, fa: .77 }, cenaAbre = $('.abre'), palcoFim = $('.fim .palco');
// no celular: onde comeca e quanto mede o espaco livre entre os botoes e a folha seguinte
const espacoAbre = () => { const f = textoAbre.offsetTop + textoAbre.offsetHeight + 8; return [f, Math.max(150, cenaAbre.offsetHeight - f - 84)]; };
// mede 100svh, a altura que nao muda quando a barra do navegador some
const sonda = document.createElement('div'); sonda.className = 'sonda'; document.body.append(sonda); let altCanvas = 0;
function posiciona() { // a anilha ocupa o espaço que sobra ao lado do título
  if (movel()) { const [f, l] = espacoAbre(), d = l * .94; Object.assign(pega.style, { width: d + 'px', left: W * .47 + 'px', right: 'auto', top: f + (l - d) / 2 + 'px', bottom: 'auto' }); return; }
  pega.style.bottom = '';
  const dir = Math.max(...$$('h1 .ln>span').map(s => { const g = document.createRange(); g.selectNodeContents(s); return g.getBoundingClientRect().right; })), ini = dir + W * .03, d = Math.min(H * .61, (W - ini) / 1.05);
  palco1.cx = (ini + d * .425) / W; palco1.fa = d / .94 / H; Object.assign(pega.style, { width: d + 'px', left: palco1.cx * W - d / 2 + 'px', right: 'auto', top: H * palco1.cy - d / 2 + 'px' });
}
function mira(qual, r) {
  const a = barra.alvo, m = movel(); barra.e.modo = qual; barra.desloca(qual === 'abre' ? -scrollY / H * (m ? 1 : .55) : r.top > 0 ? r.top / H : m && qual === 'fim' ? palcoFim.getBoundingClientRect().top / H : Math.min(0, r.bottom - H) / H);
  if (qual === 'abre') {
    const p = limita(-r.top / H); let { cx, cy, fa } = palco1, fl = .95;
    if (m) { const [f, livre] = espacoAbre(); cx = .47; cy = (f + livre / 2) / H; fa = livre / H; fl = .9; }
    Object.assign(a, { yaw: 2.16 - p * .5, pitch: .09 + p * .12, lx: 3.1, ly: 0, larg: 2.25, alt: 2.12, fl, fa, cx, cy });
  } else if (qual === 'metodo') {
    const s = passoDe(prog(r)), frente = suave(limita((s - 4.3) / .5)), baixo = Math.max(...passos.map(x => x.offsetTop + x.offsetHeight)), topoY = Math.min(baixo + 10, H * .5), livre = H - topoY - 74; barra.e.passo = s; const cyB = (topoY + livre / 2) / H;
    const rep = suave(limita((s - 2) / .25)) * (1 - suave(limita((s - 2.8) / .2)));
    Object.assign(a, { yaw: mistura((m ? 1.02 : .5) + s * .03, Math.PI / 2, frente), pitch: mistura(.13, .02, frente), lx: mistura(m ? .35 : .25, 3.1, frente), ly: mistura(rep * .25, 0, frente), larg: mistura(m ? 4.9 : 8.1, 2.15, frente), alt: mistura(2.7, 2.14, frente), fl: m ? .98 : .94, fa: mistura(.98, .94, frente) * livre / H, cx: .5, cy: cyB });
  } else {
    const p = prog(r), q = suave(limita(p / .8)), alto = (textoFim.offsetTop - 70) / H, livreG = Math.max(.2, alto - 70 / H), livreM = textoFim.offsetTop - 86, livre = m ? livreM / H : livreG, cy = m ? (72 + livreM / 2) / H : 78 / H + livreG / 2;
    Object.assign(a, { yaw: mistura(2.5, Math.PI / 2, q), pitch: mistura(.16, 0, q), lx: 3.1, ly: 0, larg: mistura(3, 2.1, q), alt: mistura(2.5, 2.1, q), fl: .9, fa: livre, cx: .5, cy });
  }
}

// um laço só, que dorme quando nada precisa mudar
const claras = $$('.planilha,.metodo,.jornada,.planos,.duvidas'), foto = $('.foto'), jor = $('.jor-g'), jorL = $$('.jor-l li'), riscos = $$('.tinta path'), caneta = $('.caneta'), comp = riscos.map(p => p.getTotalLength()); let ultima = null, antes = 0, sujo = true, mexeu = true;
function rola() {
  topo.classList.toggle('rolou', scrollY > 12); raiz.style.setProperty('--p', limita(scrollY / Math.max(1, raiz.scrollHeight - H)).toFixed(4));
  const y0 = 30, sob = claras.find(s => { const r = s.getBoundingClientRect(); return r.top <= y0 && r.bottom > y0; }); let claro = !!sob;
  let on = -1; secoes.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top < H * .5 && r.bottom > H * .5) on = i; }); links.forEach((a, i) => a.classList.toggle('on', i === on));
  const rm = metodo.getBoundingClientRect(); if (barra && rm.top < H && rm.bottom > 0) { const p = prog(rm), s = passoDe(p); mudaPasso(p < ABRE ? -1 : Math.min(4, Math.floor(s))); const n = (suave(limita((s - 2.95) / .25)) * (1 - suave(limita((s - 3.92) / .22)))); metodo.style.setProperty('--n', n.toFixed(3)); if (sob === metodo && n > .5) claro = false; }
  topo.classList.toggle('claro', claro);
  const rf = frase.getBoundingClientRect(); if (rf.top < H && rf.bottom > -50) { const p = quieto ? 1 : limita((H * .86 - rf.top) / (H * .34 + rf.height * .7)); palavras.forEach((s, i) => s.classList.toggle('ap', i / palavras.length >= p)); }
  const rt = foto.getBoundingClientRect(); if (!quieto && rt.top < H && rt.bottom > 0) foto.style.setProperty('--y', limita((H - rt.top) / (H + rt.height)).toFixed(3));
  const rj = jor.getBoundingClientRect(); if (!quieto && rj.top < H && rj.bottom > 0) {
    const meio = H * .56; let ativo = -1, ponta = null; jorL.forEach((li, i) => { const r = li.getBoundingClientRect(), q = limita((meio - r.top) / r.height); li.classList.toggle('on', q > 0 && (q < 1 || i === 5)); riscos[i].style.setProperty('--q', q.toFixed(3)); riscos[i].style.opacity = q > .002 ? 1 : 0; if (q > 0) { ativo = i; ponta = riscos[i].getPointAtLength(comp[i] * q); } });
    if (ponta) { caneta.setAttribute('cx', ponta.x); caneta.setAttribute('cy', ponta.y); } caneta.style.opacity = ponta ? 1 : 0;
  }
}
function quadro(ms) {
  requestAnimationFrame(quadro); if (sujo) { rola(); sujo = false; } if (!barra || document.hidden) return;
  let melhor = null, area = 0, caixa = null; for (const c of cenas) { const r = c.getBoundingClientRect(), v = Math.min(H, r.bottom) - Math.max(0, r.top); if (v > area + 1) { area = v; melhor = c.dataset.cena; caixa = r; } }
  if (!melhor) { ultima = null; antes = 0; return; }
  const t = ms / 1000, dt = antes ? Math.min(.05, t - antes) : .016; if (quieto && antes && !mexeu) return; antes = t; mexeu = false;
  mira(melhor, caixa); if (ultima !== melhor) { barra.pular(); ultima = melhor; } barra.quadro(t, dt, quieto);
}
function mede() { const w = innerWidth, cel = w <= 900, h = cel && sonda.offsetHeight || innerHeight, ht = cel ? Math.max(h, tela.clientHeight) : h; if (w === W && Math.abs(h - H) < 110 && ht === altCanvas && H && movel()) { sujo = mexeu = true; return; } W = w; H = h; altCanvas = ht; barra?.tamanho(w, h, ht); posiciona(); sujo = mexeu = true; }
addEventListener('scroll', () => { sujo = mexeu = true; }, { passive: true }); addEventListener('resize', mede); document.fonts?.ready.then(() => { posiciona(); sujo = mexeu = true; });
if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => barra?.mouse(e.clientX / W * 2 - 1, e.clientY / H * 2 - 1), { passive: true });
if (quieto) caneta.style.display = 'none'; mede(); requestAnimationFrame(quadro);
