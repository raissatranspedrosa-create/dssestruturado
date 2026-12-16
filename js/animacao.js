/* =========================================================
   MÓDULO DE ANIMAÇÃO: cenas em estilo colagem de papel (stop-motion),
   desenhadas em código num <canvas> 1280x720, e gravação de vídeo.
   ========================================================= */
(function () {
  const D = (window.DSS = window.DSS || {});
  const W = 1280, H = 720, PASSO = 12; // 12 "poses" por segundo = efeito stop-motion
  const NAVY = '#0F345A', NAVY2 = '#0A2540', CREME = '#F6F1E7', CLARO = '#F3F5F9', CEU = '#123E6A';
  const FONTE = "Calibri, Carlito, 'Segoe UI', Arial, sans-serif";
  const clamp = (x, a, b) => Math.max(a == null ? 0 : a, Math.min(b == null ? 1 : b, x));
  const qt = (t) => Math.floor(t * PASSO) / PASSO;
  const sai = (x) => 1 - Math.pow(1 - x, 3);
  const volta = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const rnd = (n) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) % 100000; };
  const tem = (s) => s != null && String(s).trim() !== '';

  /* ---------------- modelos de cena ---------------- */
  D.MODELOS_CENA = {
    abertura: { nome: 'Abertura', dur: 4, campos: ['titulo', 'texto'], dica: 'Título grande (o tema) e uma linha de apoio.' },
    estrada: { nome: 'Caminhão na estrada', dur: 5, campos: ['titulo', 'texto'], dica: 'Caminhão-tanque rodando, com placas passando.' },
    alerta: { nome: 'Alerta / placa de risco', dur: 4, campos: ['titulo', 'texto'], dica: 'Triângulo de alerta tremendo e losango de risco.' },
    lista: { nome: 'Lista de cuidados', dur: 6, campos: ['titulo', 'texto'], dica: 'Escreva um item por linha (até 4). Cada item ganha um “check”.' },
    numero: { nome: 'Número em destaque', dur: 4, campos: ['numero', 'titulo', 'texto'], dica: 'Só o número que você digitar. Vazio aparece [PREENCHER].' },
    icone: { nome: 'Ícone e mensagem', dur: 4, campos: ['icone', 'titulo', 'texto'], dica: 'Ícone grande num círculo de papel.' },
    proibido: { nome: 'Não faça', dur: 4, campos: ['icone', 'titulo', 'texto'], dica: 'Ícone cortado pelo sinal de proibido.' },
    frase: { nome: 'Frase de impacto', dur: 4, campos: ['texto'], dica: 'Uma frase curta, que todos devem lembrar.' },
    encerramento: { nome: 'Encerramento', dur: 4, campos: ['titulo', 'texto'], dica: 'Mensagem final. O logo aparece se você enviou na DSS.' }
  };
  D.LIMITE_CENAS = 12;

  D.novaCena = function (modelo, extra) {
    const m = D.MODELOS_CENA[modelo] || D.MODELOS_CENA.icone;
    return Object.assign({ id: D.uid('c'), modelo, titulo: '', texto: '', numero: '', icone: modelo === 'proibido' ? 'celular' : 'escudo', duracao: m.dur }, extra || {});
  };
  D.normalizarAnim = function (a) {
    a = Object.assign({ kind: 'anim', id: D.uid('anim'), criadoEm: new Date().toISOString(), atualizadoEm: new Date().toISOString(), tema: '', cor: '#FF5800', cenas: [], musica: '', musicaNome: '', volume: 0.8, logo: '' }, a || {});
    a.cenas = (a.cenas || []).map((c) => D.novaCena(c.modelo, c));
    return a;
  };
  D.novaAnimacao = function (tema, mensagem, logo) {
    return D.normalizarAnim({
      tema, logo,
      cenas: [
        D.novaCena('abertura', { titulo: tema, texto: 'Diálogo de Segurança' }),
        D.novaCena('estrada', { titulo: '', texto: '' }),
        D.novaCena('alerta', { titulo: '', texto: '' }),
        D.novaCena('lista', { titulo: 'Como fazer certo', texto: '' }),
        D.novaCena('frase', { texto: mensagem || '' }),
        D.novaCena('encerramento', { titulo: 'Segurança em primeiro lugar', texto: '' })
      ]
    });
  };
  /* cria cenas a partir de uma DSS já montada */
  D.animacaoDaDSS = function (p) {
    const c = [D.novaCena('abertura', { titulo: p.tema, texto: D.TIPOS[p.tipo] || 'Diálogo de Segurança' })];
    p.slides.forEach((s) => {
      if (c.length >= D.LIMITE_CENAS - 1) return;
      switch (s.formato) {
        case 'foto': c.push(D.novaCena('estrada', { titulo: s.titulo, texto: s.frase })); break;
        case 'mensagem': c.push(D.novaCena('frase', { texto: s.frase })); break;
        case 'passos': c.push(D.novaCena('lista', { titulo: s.titulo, texto: s.blocos.map((b) => b.titulo).filter(tem).join('\n') })); break;
        case 'cards': {
          const b = s.blocos.filter((x) => tem(x.titulo) || tem(x.texto));
          if (b.length === 1) c.push(D.novaCena('icone', { icone: b[0].icone || 'escudo', titulo: s.titulo, texto: b[0].texto || b[0].titulo }));
          else c.push(D.novaCena('lista', { titulo: s.titulo, texto: b.map((x) => x.titulo || x.texto).join('\n') }));
          break;
        }
        case 'numero': c.push(D.novaCena('numero', { numero: s.numero, titulo: s.legenda, texto: s.titulo })); break;
        case 'grafico': c.push(D.novaCena('lista', { titulo: s.titulo, texto: s.itens.filter((i) => tem(i.rotulo)).map((i) => `${i.rotulo}: ${tem(i.valor) ? i.valor : '[PREENCHER]'}`).join('\n') })); break;
        case 'naoanunciadas': c.push(D.novaCena('numero', { numero: s.na.realizadas, titulo: 'inspeções Não Anunciadas', texto: s.titulo })); break;
        case 'violacoes': c.push(D.novaCena('alerta', { titulo: s.titulo || 'Violações por filial', texto: 'Veja os números da sua filial no DSS.' })); break;
        default: break;
      }
    });
    c.push(D.novaCena('encerramento', { titulo: 'Segurança em primeiro lugar', texto: p.mensagem }));
    return D.normalizarAnim({ tema: p.tema, logo: p.logo, cor: D.accent(p), cenas: c });
  };
  D.duracaoAnim = (a) => a.cenas.reduce((s, c) => s + Math.max(1, +c.duracao || 0), 0);

  /* ---------------- recursos (ícones como imagem, logo, textura) ---------------- */
  const cacheImg = {};
  function imgIcone(nome, cor) {
    const k = nome + '|' + cor;
    if (cacheImg[k]) return cacheImg[k];
    const im = new Image();
    if (D.ICONS[nome]) im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="256" height="256" fill="none" stroke="${cor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${D.ICONS[nome]}</svg>`);
    cacheImg[k] = im;
    return im;
  }
  function imgDe(src) {
    if (!src) return null;
    if (cacheImg[src]) return cacheImg[src];
    const im = new Image(); im.src = src; cacheImg[src] = im; return im;
  }
  const pronta = (im) => im && im.complete && im.naturalWidth > 0;
  D.prepararAnim = async function (a) {
    const lista = [];
    const cores = ['#FFFFFF', NAVY, NAVY2, a.cor];
    Object.keys(D.ICONS).forEach((n) => cores.forEach((c) => lista.push(imgIcone(n, c))));
    if (a.logo) lista.push(imgDe(a.logo));
    await Promise.all(lista.map((im) => (im.decode ? im.decode().catch(() => {}) : null)));
    try { await document.fonts.load(`700 40px Carlito`); await document.fonts.load(`400 40px Carlito`); } catch (e) { /* ok */ }
  };
  let textura = null;
  function pegaTextura() {
    if (textura) return textura;
    const c = document.createElement('canvas'); c.width = 640; c.height = 360;
    const g = c.getContext('2d');
    const d = g.createImageData(640, 360);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = 128 + (rnd(i * 0.37) - 0.5) * 70;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    g.globalAlpha = 0.12; g.strokeStyle = '#fff';
    for (let k = 0; k < 140; k++) { g.beginPath(); const x = rnd(k) * 640, y = rnd(k + 9) * 360; g.moveTo(x, y); g.lineTo(x + (rnd(k + 3) - 0.5) * 40, y + (rnd(k + 5) - 0.5) * 12); g.stroke(); }
    textura = c;
    return c;
  }

  /* ---------------- primitivas de papel ---------------- */
  let S = null; // estado do quadro atual
  const prog = (a, d) => clamp((qt(S.lt) - a) / d);
  function tremor(id) {
    const h = hash(id), f = S.fi;
    return { dx: (rnd(h + f * 7.1) - 0.5) * 3, dy: (rnd(h + f * 3.3) - 0.5) * 3, r: (rnd(h + f * 5.7) - 0.5) * 0.012 };
  }
  function sombra(c) { c.shadowColor = 'rgba(0,0,0,.30)'; c.shadowBlur = 3; c.shadowOffsetX = 5; c.shadowOffsetY = 7; }
  const semSombra = (c) => { c.shadowColor = 'transparent'; };
  function papel(id, x, y, rot, esc, fn, comSombra) {
    const c = S.ctx, j = tremor(id);
    c.save(); c.translate(x + j.dx, y + j.dy); c.rotate((rot || 0) + j.r); c.scale(esc, esc);
    if (comSombra !== false) sombra(c);
    fn(c);
    c.restore();
  }
  function rasgado(c, w, h, seed, amp) {
    amp = amp == null ? 3 : amp;
    const pts = [], passo = 22;
    const borda = (x0, y0, x1, y1, k) => {
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(len / passo));
      const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
      for (let i = 0; i < n; i++) { const t = i / n, o = (rnd(seed + k * 131 + i) - 0.5) * 2 * amp; pts.push([x0 + (x1 - x0) * t + nx * o, y0 + (y1 - y0) * t + ny * o]); }
    };
    const a = -w / 2, b = -h / 2;
    borda(a, b, a + w, b, 1); borda(a + w, b, a + w, b + h, 2); borda(a + w, b + h, a, b + h, 3); borda(a, b + h, a, b, 4);
    c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
  }
  function circuloRasgado(c, r, seed) {
    c.beginPath();
    const n = 40;
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, rr = r + (rnd(seed + i) - 0.5) * 6; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.closePath();
  }
  function quebrar(c, texto, maxW) {
    const out = [];
    String(texto).split('\n').forEach((par) => {
      const ws = par.split(/\s+/).filter(Boolean); let l = '';
      ws.forEach((w) => { const t = l ? l + ' ' + w : w; if (c.measureText(t).width > maxW && l) { out.push(l); l = w; } else l = t; });
      if (l) out.push(l);
    });
    return out;
  }
  function ajustar(c, texto, maxW, maxL, tam, min, peso) {
    peso = peso || 700;
    for (let s = tam; s >= min; s -= 2) { c.font = `${peso} ${s}px ${FONTE}`; const ls = quebrar(c, texto, maxW); if (ls.length <= maxL) return { ls, s }; }
    c.font = `${peso} ${min}px ${FONTE}`;
    return { ls: quebrar(c, texto, maxW).slice(0, maxL), s: min };
  }
  /* texto em tiras de papel recortado, uma tira por linha */
  function tiras(id, texto, x, y, o) {
    const c = S.ctx;
    const t = tem(texto) ? String(texto) : '[PREENCHER]';
    const r = ajustar(c, t, o.maxW, o.maxL || 3, o.tam, o.min || Math.round(o.tam * 0.6), o.peso);
    const h = r.s * 1.3, gap = o.gap == null ? 10 : o.gap;
    let yy = y;
    r.ls.forEach((linha, k) => {
      const p = prog((o.inicio || 0) + k * (o.escada == null ? 0.17 : o.escada), 0.34);
      if (p > 0) {
        c.font = `${o.peso || 700} ${r.s}px ${FONTE}`;
        const w = c.measureText(linha).width + r.s * 0.8;
        const cx = o.centro ? x : x + w / 2;
        const rot = (rnd(hash(id) + k) - 0.5) * 0.05 + (o.rot || 0);
        papel(id + k, cx, yy + h / 2, rot, volta(p), (g) => {
          g.fillStyle = o.fundo; rasgado(g, w, h, hash(id) + k * 7, 2.2); g.fill();
          semSombra(g);
          g.fillStyle = linha.indexOf('[PREENCHER]') >= 0 ? '#C24100' : o.cor;
          g.font = `${o.peso || 700} ${r.s}px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText(linha, 0, r.s * 0.05);
        });
      }
      yy += h + gap;
    });
    return yy;
  }
  function fundo(cor) {
    const c = S.ctx;
    c.fillStyle = cor; c.fillRect(0, 0, W, H);
  }
  function grao() {
    const c = S.ctx;
    c.save(); c.globalAlpha = 0.10; c.globalCompositeOperation = 'overlay';
    const j = (S.fi % 3) * 8;
    c.drawImage(pegaTextura(), -j, -j, W + 24, H + 24);
    c.restore();
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  /* ---------------- desenhos: caminhão, estrada, placas ---------------- */
  function caminhao(x, y, esc, giro, id) {
    const A = S.A;
    papel(id || 'cam', x, y, 0, esc, (c) => {
      c.translate(-276, -560);
      c.fillStyle = '#E9EEF5'; rr(c, 56, 440, 330, 104, 52); c.fill();
      semSombra(c);
      c.fillStyle = A; c.fillRect(56, 482, 330, 16);
      c.save(); c.translate(220, 491); c.rotate(Math.PI / 4); c.fillStyle = '#fff'; c.fillRect(-26, -26, 52, 52); c.lineWidth = 4; c.strokeStyle = NAVY2; c.strokeRect(-26, -26, 52, 52); c.restore();
      sombra(c); c.fillStyle = NAVY2; c.fillRect(40, 532, 380, 16);
      c.fillStyle = A; c.beginPath(); c.moveTo(400, 458); c.lineTo(470, 458); c.lineTo(512, 502); c.lineTo(512, 554); c.lineTo(400, 554); c.closePath(); c.fill();
      semSombra(c); c.fillStyle = '#BFD3E6'; c.beginPath(); c.moveTo(418, 470); c.lineTo(464, 470); c.lineTo(494, 502); c.lineTo(418, 502); c.closePath(); c.fill();
      [110, 170, 330, 450].forEach((rx) => {
        sombra(c); c.fillStyle = NAVY2; c.beginPath(); c.arc(rx, 560, 24, 0, Math.PI * 2); c.fill();
        semSombra(c); c.fillStyle = '#D5DCE6'; c.beginPath(); c.arc(rx, 560, 10, 0, Math.PI * 2); c.fill();
        c.strokeStyle = NAVY2; c.lineWidth = 3; c.beginPath();
        for (let k = 0; k < 3; k++) { const a = giro + k * 2.094; c.moveTo(rx, 560); c.lineTo(rx + Math.cos(a) * 10, 560 + Math.sin(a) * 10); }
        c.stroke();
      });
    });
  }
  function pista(y, desloc) {
    const c = S.ctx;
    c.fillStyle = NAVY2; c.fillRect(0, y, W, H - y);
    c.fillStyle = S.A;
    const off = ((desloc % 160) + 160) % 160;
    for (let x = -160; x < W + 160; x += 160) c.fillRect(x - off, y + 58, 86, 11);
  }
  function morros(cor, base, amp, desloc, seed) {
    const c = S.ctx;
    const larg = 640, off = ((desloc % larg) + larg) % larg;
    c.fillStyle = cor;
    c.beginPath(); c.moveTo(-off - larg, H);
    for (let x = -larg; x <= W + larg; x += 40) {
      const k = ((x + 10 * larg) / 40) % (larg / 40);
      const yy = base - Math.sin((k / (larg / 40)) * Math.PI * 2) * amp - rnd(seed + k) * 8;
      c.lineTo(x - off, yy);
    }
    c.lineTo(W + larg, H); c.closePath(); c.fill();
  }
  function losango(x, y, tam, rot, esc, id) {
    papel(id, x, y, rot, esc, (c) => {
      c.rotate(Math.PI / 4);
      c.fillStyle = '#fff'; c.fillRect(-tam / 2, -tam / 2, tam, tam);
      semSombra(c);
      c.lineWidth = tam * 0.06; c.strokeStyle = NAVY2; c.strokeRect(-tam * 0.42, -tam * 0.42, tam * 0.84, tam * 0.84);
      c.rotate(-Math.PI / 4);
      const ic = imgIcone('fogo', S.A);
      if (pronta(ic)) c.drawImage(ic, -tam * 0.34, -tam * 0.4, tam * 0.68, tam * 0.68);
      c.fillStyle = NAVY2; c.fillRect(-tam * 0.18, tam * 0.3, tam * 0.36, tam * 0.05);
    });
  }
  function placaPoste(x, y, id) {
    const c = S.ctx;
    sombra(c); c.fillStyle = '#5B6472'; c.fillRect(x - 6, y, 12, 120); semSombra(c);
    losango(x, y, 88, 0, 1, id);
  }
  function triangulo(x, y, tam, rot, esc, id) {
    papel(id, x, y, rot, esc, (c) => {
      const h = tam * 0.866;
      c.fillStyle = NAVY2; c.beginPath(); c.moveTo(0, -h * 0.62); c.lineTo(tam / 2, h * 0.38); c.lineTo(-tam / 2, h * 0.38); c.closePath(); c.fill();
      semSombra(c);
      const t2 = tam * 0.8, h2 = t2 * 0.866;
      c.fillStyle = S.A; c.beginPath(); c.moveTo(0, -h2 * 0.62 + 6); c.lineTo(t2 / 2, h2 * 0.38 + 2); c.lineTo(-t2 / 2, h2 * 0.38 + 2); c.closePath(); c.fill();
      c.fillStyle = NAVY2; rr(c, -tam * 0.045, -h * 0.3, tam * 0.09, h * 0.42, tam * 0.03); c.fill();
      c.beginPath(); c.arc(0, h * 0.24, tam * 0.055, 0, Math.PI * 2); c.fill();
    });
  }
  function icone(nome, cor, x, y, tam, rot, esc, id) {
    const im = imgIcone(nome, cor);
    if (!pronta(im)) return;
    papel(id, x, y, rot, esc, (c) => { semSombra(c); c.drawImage(im, -tam / 2, -tam / 2, tam, tam); }, false);
  }
  function selo(x, y, r, cor, esc, id, seed) {
    papel(id, x, y, 0, esc, (c) => { c.fillStyle = cor; circuloRasgado(c, r, seed || 3); c.fill(); });
  }

  /* ---------------- cenas ---------------- */
  const CENAS = {
    abertura(c) {
      fundo(NAVY2);
      const ps = prog(0.1, 0.6);
      selo(1110, 330, 90 * volta(ps), S.A, 1, 'sol', 11);
      const pf = sai(prog(0, 0.5));
      papel('faixa', -700 + pf * 1290, 120, -0.03, 1, (g) => { g.fillStyle = S.A; rasgado(g, 1300, 96, 5, 4); g.fill();
        if (tem(c.texto)) { semSombra(g); g.fillStyle = S.sobre; g.font = `700 34px ${FONTE}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(String(c.texto).toUpperCase(), -500, 3); } });
      tiras('tit', c.titulo, 90, 240, { tam: 78, min: 44, maxW: 800, maxL: 3, fundo: CREME, cor: NAVY, inicio: 0.4 });
      pista(600, S.lt * 260);
      const pc = sai(prog(0.3, 1.6));
      caminhao(-300 + pc * 1150, 640 + (S.fi % 2), 0.72, S.lt * 9, 'cam');
    },
    estrada(c) {
      fundo(CEU);
      selo(1080, 140, 80, S.A, volta(prog(0, 0.5)), 'sol', 4);
      morros('#1B4F80', 470, 40, S.lt * 25, 2);
      morros(NAVY, 540, 26, S.lt * 70, 8);
      const v = S.lt * 320;
      pista(600, v);
      const per = 900, off = ((v % per) + per) % per;
      for (let x = W + 200 - off; x > -200; x -= per) placaPoste(x, 470, 'placa' + Math.round((v + x) / per));
      caminhao(450, 650 + (S.fi % 2), 0.82, S.lt * 11, 'cam');
      let y = tiras('tit', c.titulo, 70, 56, { tam: 58, min: 36, maxW: 760, maxL: 2, fundo: CREME, cor: NAVY, inicio: 0.25 });
      if (tem(c.texto)) tiras('txt', c.texto, 70, y + 6, { tam: 34, min: 24, maxW: 700, maxL: 2, fundo: S.A, cor: S.sobre, inicio: 0.7, peso: 700 });
    },
    alerta(c) {
      fundo(CLARO);
      const p = prog(0, 0.5);
      const trem = Math.sin(S.lt * 26) * 0.09 * (1 - clamp(S.lt / 1.4));
      triangulo(330, 380, 430, trem, volta(p), 'tri');
      losango(1110, -120 + sai(prog(0.6, 0.6)) * 260, 150, 0.06, 1, 'los');
      const y = tiras('tit', c.titulo, 640, 250, { tam: 60, min: 36, maxW: 560, maxL: 3, fundo: NAVY, cor: '#FFFFFF', inicio: 0.45 });
      if (tem(c.texto)) tiras('txt', c.texto, 640, y + 8, { tam: 34, min: 24, maxW: 560, maxL: 3, fundo: '#FFFFFF', cor: NAVY, inicio: 0.95, peso: 400 });
    },
    lista(c) {
      fundo(CLARO);
      tiras('tit', c.titulo, 70, 48, { tam: 56, min: 36, maxW: 1100, maxL: 1, fundo: NAVY, cor: '#FFFFFF', inicio: 0 });
      const itens = String(c.texto || '').split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 4);
      if (!itens.length) itens.push('[PREENCHER]');
      const passo = Math.min(1, (S.d - 1.4) / Math.max(1, itens.length));
      itens.forEach((it, k) => {
        const ini = 0.5 + k * passo;
        const p = prog(ini, 0.35);
        if (p <= 0) return;
        const y = 190 + k * 122;
        papel('card' + k, 640 + (1 - sai(p)) * -900, y + 48, (rnd(k + 4) - 0.5) * 0.02, 1, (g) => {
          g.fillStyle = '#FFFFFF'; rasgado(g, 1000, 96, 30 + k, 2.5); g.fill();
          semSombra(g);
          const r = ajustar(g, it, 800, 1, 44, 24, 700);
          g.fillStyle = it.indexOf('[PREENCHER]') >= 0 ? '#C24100' : NAVY; g.font = `700 ${r.s}px ${FONTE}`; g.textBaseline = 'middle'; g.textAlign = 'left';
          g.fillText(r.ls[0] || '', -500 + 150, 2);
        });
        const pc = prog(ini + 0.3, 0.25);
        if (pc > 0) {
          const e = 1 + (1 - pc) * 0.8;
          selo(205, y + 48, 40, S.A, e, 'chk' + k, 50 + k);
          icone('check', '#FFFFFF', 205, y + 48, 58, 0, e, 'chki' + k);
        }
      });
    },
    numero(c) {
      fundo(NAVY2);
      const p = prog(0.1, 0.55);
      selo(390, 360, 250, S.A, volta(p), 'bola', 21);
      if (p > 0.3) {
        papel('num', 390, 360, -0.04, volta(clamp((p - 0.3) / 0.7)), (g) => {
          semSombra(g);
          const t = tem(c.numero) ? String(c.numero) : '[PREENCHER]';
          const r = ajustar(g, t, 400, 1, tem(c.numero) ? 210 : 56, 40, 700);
          g.fillStyle = tem(c.numero) ? S.sobre : '#FFE3D1'; g.font = `700 ${r.s}px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText(r.ls[0], 0, r.s * 0.06);
        }, false);
      }
      const y = tiras('tit', c.titulo, 700, 250, { tam: 52, min: 32, maxW: 520, maxL: 3, fundo: CREME, cor: NAVY, inicio: 0.7 });
      if (tem(c.texto)) tiras('txt', c.texto, 700, y + 6, { tam: 30, min: 22, maxW: 520, maxL: 2, fundo: '#1B4F80', cor: '#FFFFFF', inicio: 1.1, peso: 400 });
    },
    icone(c) {
      fundo(CLARO);
      const p = prog(0, 0.5);
      selo(370, 370, 210, S.A, volta(p), 'bola', 13);
      const bal = Math.sin(S.lt * 3) * 0.06;
      if (p > 0.4) icone(c.icone || 'escudo', S.sobre === '#FFFFFF' ? '#FFFFFF' : NAVY2, 370, 370, 250, bal, volta(clamp((p - 0.4) / 0.6)), 'ic');
      const y = tiras('tit', c.titulo, 660, 240, { tam: 58, min: 34, maxW: 560, maxL: 3, fundo: NAVY, cor: '#FFFFFF', inicio: 0.45 });
      if (tem(c.texto)) tiras('txt', c.texto, 660, y + 8, { tam: 32, min: 22, maxW: 560, maxL: 3, fundo: '#FFFFFF', cor: NAVY, inicio: 0.9, peso: 400 });
    },
    proibido(c) {
      fundo(CLARO);
      const p = prog(0, 0.45);
      selo(370, 370, 215, '#FFFFFF', volta(p), 'bola', 17);
      if (p > 0.3) icone(c.icone || 'celular', NAVY2, 370, 370, 240, 0, volta(clamp((p - 0.3) / 0.7)), 'ic');
      const pa = sai(prog(0.55, 0.45)), pl = sai(prog(0.95, 0.3));
      const g = S.ctx, j = tremor('anel');
      g.save(); g.translate(370 + j.dx, 370 + j.dy); sombra(g);
      g.strokeStyle = '#D7262E'; g.lineWidth = 34; g.lineCap = 'butt';
      if (pa > 0) { g.beginPath(); g.arc(0, 0, 196, -Math.PI / 2, -Math.PI / 2 + pa * Math.PI * 2); g.stroke(); }
      if (pl > 0) { const a = 196 * 0.7071; g.beginPath(); g.moveTo(-a, -a); g.lineTo(-a + 2 * a * pl, -a + 2 * a * pl); g.stroke(); }
      g.restore();
      const y = tiras('tit', c.titulo, 660, 240, { tam: 58, min: 34, maxW: 560, maxL: 3, fundo: NAVY, cor: '#FFFFFF', inicio: 0.5 });
      if (tem(c.texto)) tiras('txt', c.texto, 660, y + 8, { tam: 32, min: 22, maxW: 560, maxL: 3, fundo: '#FFFFFF', cor: NAVY, inicio: 1.0, peso: 400 });
    },
    frase(c) {
      fundo(S.A);
      papel('aspas', 150, 150, -0.06, volta(prog(0, 0.4)), (g) => { g.fillStyle = NAVY2; g.font = `700 300px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('“', 0, 90); });
      tiras('fr', c.texto, 170, 230, { tam: 68, min: 38, maxW: 980, maxL: 4, fundo: CREME, cor: NAVY, inicio: 0.35, escada: 0.42, gap: 14 });
    },
    encerramento(c) {
      fundo(NAVY2);
      const y = tiras('tit', c.titulo || 'Segurança em primeiro lugar', 640, 110, { tam: 70, min: 40, maxW: 1000, maxL: 2, fundo: CREME, cor: NAVY, inicio: 0.15, centro: true });
      let y2 = y;
      if (tem(c.texto)) y2 = tiras('txt', c.texto, 640, y + 6, { tam: 34, min: 24, maxW: 900, maxL: 2, fundo: S.A, cor: S.sobre, inicio: 0.6, centro: true, peso: 700 });
      const lg = imgDe(S.anim.logo);
      if (pronta(lg)) {
        const k = Math.min(300 / lg.naturalWidth, 110 / lg.naturalHeight), w = lg.naturalWidth * k, h = lg.naturalHeight * k;
        papel('logo', 640, Math.max(y2 + 90, 420), 0.02, volta(prog(0.9, 0.4)), (g) => { g.fillStyle = '#FFFFFF'; rasgado(g, w + 60, h + 40, 77, 2); g.fill(); semSombra(g); g.drawImage(lg, -w / 2, -h / 2, w, h); });
      }
      pista(620, S.lt * 200);
      const fim = sai(prog(S.d - 2, 1.8));
      caminhao(230 + fim * 1300, 660 + (S.fi % 2), 0.6, S.lt * 9, 'cam');
    }
  };

  /* ---------------- quadro completo no tempo t ---------------- */
  D.desenharAnim = function (ctx, a, t) {
    const cenas = a.cenas.length ? a.cenas : [D.novaCena('abertura', { titulo: a.tema })];
    const total = cenas.reduce((s, c) => s + Math.max(1, +c.duracao || 0), 0);
    t = clamp(t, 0, Math.max(0, total - 0.001));
    let acc = 0, i = 0;
    for (; i < cenas.length; i++) { const d = Math.max(1, +cenas[i].duracao || 0); if (t < acc + d) break; acc += d; }
    i = Math.min(i, cenas.length - 1);
    const cena = cenas[i], d = Math.max(1, +cena.duracao || 0);
    const A = /^#[0-9a-f]{6}$/i.test(a.cor || '') ? a.cor : '#FF5800';
    S = { ctx, lt: t - acc, d, fi: Math.floor(t * PASSO), A, sobre: D.onAccent(A), anim: a };
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    (CENAS[cena.modelo] || CENAS.icone)(cena);
    // transição: folha de papel que entra e sai
    const T = 0.45;
    const folha = (x) => papel('folha' + i, x, H / 2, -0.02, 1, (g) => { g.fillStyle = A; rasgado(g, W + 160, H + 120, 900 + i, 10); g.fill(); g.fillStyle = NAVY2; rasgado(g, W + 160, 26, 910 + i, 4); g.save(); g.translate(0, 0); g.fill(); g.restore(); });
    if (i > 0 && S.lt < T) folha(W / 2 + sai(clamp(S.lt / T)) * (W + 200));
    if (i < cenas.length - 1 && S.lt > d - T) folha(-W / 2 - 200 + sai(clamp((S.lt - (d - T)) / T)) * (W + 200));
    grao();
    ctx.restore();
    return { cena: i, total };
  };

  /* ---------------- gravação de vídeo ---------------- */
  D.formatoVideo = function (comAudio) {
    if (!window.MediaRecorder) return null;
    const op = comAudio
      ? ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4;codecs=avc1.42E01E,opus', 'video/mp4;codecs=avc1,opus', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
      : ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    const m = op.find((x) => { try { return MediaRecorder.isTypeSupported(x); } catch (e) { return false; } });
    return m ? { mime: m, ext: m.indexOf('mp4') >= 0 ? 'mp4' : 'webm' } : null;
  };
  /* grava em tempo real (a animação toca enquanto grava) */
  D.gravarVideo = async function (a, canvas, aoProgresso, sinal) {
    await D.prepararAnim(a);
    const total = D.duracaoAnim(a);
    let audioCtx = null, fonteAudio = null, destino = null;
    if (a.musica) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const buf = await (await fetch(a.musica)).arrayBuffer();
        const dec = await audioCtx.decodeAudioData(buf);
        destino = audioCtx.createMediaStreamDestination();
        const ganho = audioCtx.createGain();
        ganho.gain.value = a.volume == null ? 0.8 : +a.volume;
        fonteAudio = audioCtx.createBufferSource(); fonteAudio.buffer = dec; fonteAudio.loop = true;
        fonteAudio.connect(ganho); ganho.connect(destino);
        const fimFade = audioCtx.currentTime + total;
        ganho.gain.setValueAtTime(ganho.gain.value, Math.max(audioCtx.currentTime, fimFade - 1.5));
        ganho.gain.linearRampToValueAtTime(0.0001, fimFade);
      } catch (e) { console.warn('música não carregou', e); audioCtx = null; destino = null; }
    }
    const fmt = D.formatoVideo(!!destino);
    if (!fmt) throw new Error('Este navegador não grava vídeo. Use o Chrome ou o Edge atualizados.');
    const fluxo = canvas.captureStream(30);
    if (destino) destino.stream.getAudioTracks().forEach((tr) => fluxo.addTrack(tr));
    const rec = new MediaRecorder(fluxo, { mimeType: fmt.mime, videoBitsPerSecond: 6000000, audioBitsPerSecond: 160000 });
    const pedacos = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) pedacos.push(e.data); };
    const ctx = canvas.getContext('2d');
    D.desenharAnim(ctx, a, 0);
    const fim = new Promise((res) => { rec.onstop = res; });
    rec.start(500);
    if (fonteAudio) { if (audioCtx.state === 'suspended') await audioCtx.resume(); fonteAudio.start(); }
    const t0 = performance.now();
    await new Promise((res) => {
      const passo = () => {
        const t = (performance.now() - t0) / 1000;
        if ((sinal && sinal.cancelado) || t >= total) { D.desenharAnim(ctx, a, total); res(); return; }
        D.desenharAnim(ctx, a, t);
        if (aoProgresso) aoProgresso(t / total);
        requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    });
    await new Promise((r) => setTimeout(r, 250));
    rec.stop();
    await fim;
    if (fonteAudio) try { fonteAudio.stop(); } catch (e) { /* ok */ }
    if (audioCtx) audioCtx.close();
    fluxo.getTracks().forEach((tr) => tr.stop());
    if (sinal && sinal.cancelado) return null;
    return { blob: new Blob(pedacos, { type: fmt.mime.split(';')[0] }), ext: fmt.ext };
  };

  /* miniatura (imagem) de uma animação */
  D.miniaturaAnim = function (a, t) {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    D.desenharAnim(c.getContext('2d'), a, t == null ? 1.8 : t);
    const m = document.createElement('canvas'); m.width = 480; m.height = 270;
    m.getContext('2d').drawImage(c, 0, 0, 480, 270);
    return m.toDataURL('image/jpeg', 0.8);
  };
})();
