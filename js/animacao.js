/* =========================================================
   MÓDULO DE ANIMAÇÃO: cenas em estilo colagem de papel (stop-motion),
   desenhadas em código num <canvas> 1280x720, e gravação de vídeo.
   ========================================================= */
(function () {
  const D = (window.DSS = window.DSS || {});
  let W = 1280, H = 720; const PASSO = 12; // 12 "poses" por segundo = efeito stop-motion
  const NAVY = '#0F345A', NAVY2 = '#0A2540', CREME = '#F6F1E7', CLARO = '#F3F5F9', CEU = '#123E6A';
  const FONTE_PADRAO = "Calibri, Carlito, 'Segoe UI', Arial, sans-serif";
  const FONTE_REELS = "Poppins, 'Segoe UI', Arial, sans-serif";
  const FONTE_PIXEL = "'Pixelify Sans', 'Courier New', monospace";
  let FONTE = FONTE_PADRAO;
  const clamp = (x, a, b) => Math.max(a == null ? 0 : a, Math.min(b == null ? 1 : b, x));
  const qt = (t) => (S && S.plano ? t : Math.floor(t * PASSO) / PASSO);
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
    ilustracao: { nome: 'Ilustração do tema', dur: 5, campos: ['imagem', 'titulo', 'texto'], dica: 'Desenho do assunto (feito pela IA ou desenhado pelo site) com título e texto.' },
    encerramento: { nome: 'Encerramento', dur: 4, campos: ['titulo', 'texto'], dica: 'Mensagem final. O logo aparece se você enviou na DSS.' }
  };
  D.LIMITE_CENAS = 40;
  D.DURACOES = { 30: '30 segundos', 60: '1 minuto', 90: '1 min e 30 s', 120: '2 minutos', 180: '3 minutos', 240: '4 minutos', 300: '5 minutos' };
  /* ajusta a duração de cada cena para a animação fechar no tempo pedido */
  D.ajustarDuracaoAnim = function (a, alvo) {
    const atual = a.cenas.reduce((t, c) => t + Math.max(1, +c.duracao || 0), 0) || 1;
    const k = alvo / atual;
    a.cenas.forEach((c) => { c.duracao = Math.max(2, Math.min(30, Math.round((+c.duracao || 4) * k))); });
    let dif = alvo - a.cenas.reduce((t, c) => t + c.duracao, 0);
    for (let i = 0; dif !== 0 && i < 400; i++) { const c = a.cenas[i % a.cenas.length]; const n = c.duracao + Math.sign(dif); if (n >= 2 && n <= 30) { c.duracao = n; dif -= Math.sign(dif); } }
    return a;
  };

  /* ---------------- figuras do tema (desenhadas em código) ---------------- */
  D.FIGURAS_NOMES = { caminhao: 'Caminhão-tanque', cachorro: 'Cachorro', gato: 'Gato', cobra: 'Cobra', pessoa: 'Trabalhador com EPI', capacete: 'Capacete (EPI)', oculos: 'Óculos (EPI)', mao: 'Pare (mão)', placa: 'Placa de aviso', cone: 'Cone / sinalização', extintor: 'Extintor', fogo: 'Fogo / incêndio', raio: 'Eletricidade', gota: 'Produto químico', caixa: 'Carga / caixa', empilhadeira: 'Empilhadeira', coracao: 'Saúde', arvore: 'Árvores (meio ambiente)', nuvem: 'Chuva', sol: 'Sol e calor' };
  const FIG_PALAVRAS = [
    ['cachorro', /cachorr|\bc[aã]es\b|\bc[aã]o\b|cadel|canin|mordid|\bdog/],
    ['gato', /\bgat[oa]s?\b|felin/],
    ['cobra', /cobra|serpent|pe[cç]onhent|picad|escorpi|aranha/],
    ['nuvem', /chuva|tempestad|neblina|temporal|alagament|molhad/],
    ['sol', /calor|\bsol\b|hidrat|desidrat|insola|temperatura/],
    ['arvore', /meio ambiente|ambiental|natureza|[aá]rvore|res[ií]duo|reciclag|desmat|polui/],
    ['extintor', /extintor/],
    ['fogo', /inc[eê]ndio|chama|\bfogo\b|brigada de inc|combate a inc|explos/],
    ['raio', /el[eé]tric|eletricidad|choque el|energia el|alta tens|fio desencap|arco el/],
    ['coracao', /sa[uú]de|cora[cç][aã]o|press[aã]o arterial|card[ií]ac|ergonom|postura|coluna|levantar peso|les[aã]o por esfor|\bler\b|dort/],
    ['empilhadeira', /empilhad|paleteir/],
    ['gota', /produto qu[ií]mic|qu[ií]mic|derram|respingo|[oó]leo|combust[ií]vel|t[oó]xic|corrosiv/],
    ['caixa', /carga solta|amarra[cç]|estiv|movimenta[cç][aã]o de carga|armazen|estoque|paletiz/],
    ['cone', /isolament|interdi[cç]|[aá]rea isolada|\bcone/],
    ['placa', /\bplaca|advert[eê]ncia|sinal de aviso/],
    ['mao', /lockout|bloqueio e etiquet|n[aã]o acion|\bpare e/],
    ['oculos', /prote[cç][aã]o ocular|[oó]culos de|respingo nos olhos/],
    ['capacete', /\bcapacete/],
    ['caminhao', /caminh[aã]o|estrada|rodovia|dire[cç][aã]o|velocidad|tombament|serra|ultrapass|cinto|celular|fadiga|sono|motorista|tr[aâ]nsito|carga|vazament|produto perigoso|manobra|p[aá]tio|checklist|sinaliza/]
  ];
  D.figuraDoTema = function (texto) {
    const t = String(texto || '').toLowerCase();
    for (const [k, re] of FIG_PALAVRAS) if (re.test(t)) return k;
    return 'pessoa';
  };
  D.FIGURA_EN = {
    caminhao: 'an orange and white tanker truck on a highway', cachorro: 'a brown dog', gato: 'a cat', cobra: 'a snake on the ground',
    pessoa: 'a truck company worker wearing an orange safety vest and white helmet', arvore: 'green trees and clean nature', nuvem: 'rain clouds and rain over a road', sol: 'a hot sun over a road and a worker drinking water'
  };

  D.novaCena = function (modelo, extra) {
    const m = D.MODELOS_CENA[modelo] || D.MODELOS_CENA.icone;
    return Object.assign({ id: D.uid('c'), modelo, titulo: '', texto: '', numero: '', icone: modelo === 'proibido' ? 'celular' : 'escudo', duracao: m.dur, imagem: '', descImagem: '', figura: '', fundoTipo: 'herdar', fundoCor: '#0F345A', fundoImg: '', fundoEscuro: 0.35, camadas: [] }, extra || {});
  };
  D.normalizarAnim = function (a) {
    a = Object.assign({ kind: 'anim', id: D.uid('anim'), criadoEm: new Date().toISOString(), atualizadoEm: new Date().toISOString(), tema: '', cor: '#FF5800', cenas: [], musica: '', musicaNome: '', volume: 0.8, logo: '', figura: '', formato: 'horizontal', estilo: 'papel', logoTodas: false, reel: null, semente: Math.floor(Math.random() * 1e9), narracao: '', narracaoNome: '', volNarr: 1, legendas: false, transicao: 'folha', fundoTipo: 'estilo', fundoCor: '#0F345A', fundoImg: '', fundoEscuro: 0.35 }, a || {});
    if (!a.semente) a.semente = Math.floor(Math.random() * 1e9);
    if (!a.figura) a.figura = D.figuraDoTema(a.tema + ' ' + a.cenas.map((c) => c.titulo).join(' '));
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
    const figBase = p.figura || D.figuraDoTema(p.tema);
    // boneco de cada cena de acordo com o texto; sem fotos automáticas (só bonecos recortados)
    const figDe = (txt) => { const f = D.figuraDoTema(txt); return f === 'pessoa' ? figBase : f; };
    const c = [D.novaCena('abertura', { titulo: p.tema, texto: D.TIPOS[p.tipo] || 'Diálogo de Segurança' })];
    p.slides.forEach((s) => {
      if (c.length >= D.LIMITE_CENAS - 1) return;
      switch (s.formato) {
        case 'foto': c.push(D.novaCena('ilustracao', { titulo: s.titulo, texto: s.frase, figura: figDe(s.titulo + ' ' + s.frase), semDesenho: true })); break;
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
        case 'lista': { const it = String(s.frase || '').split('\n').map((x) => x.split(':')[0].trim()).filter(tem); c.push(D.novaCena('lista', { titulo: s.titulo, texto: it.slice(0, 4).join('\n') })); break; }
        case 'linha_tempo': c.push(D.novaCena('lista', { titulo: s.titulo, texto: s.blocos.map((b) => b.titulo).filter(tem).slice(0, 4).join('\n') })); break;
        case 'secao': c.push(D.novaCena('frase', { texto: s.titulo })); break;
        case 'texto_imagem': c.push(D.novaCena('ilustracao', { titulo: s.titulo, texto: String(s.frase || '').split(/[.!?]/)[0], figura: figDe(s.titulo + ' ' + s.frase), semDesenho: true })); break;
        case 'duas_colunas': {
          const err = s.blocos[1] && String(s.blocos[1].texto || '').split('\n').filter(tem)[0];
          const cer = s.blocos[0] && String(s.blocos[0].texto || '').split('\n').filter(tem)[0];
          if (err) c.push(D.novaCena('proibido', { icone: 'mao', titulo: 'Não faça', texto: err }));
          if (cer) c.push(D.novaCena('icone', { icone: 'check', titulo: 'Faça assim', texto: cer }));
          break;
        }
        default: break;
      }
    });
    c.push(D.novaCena('encerramento', { titulo: 'Segurança em primeiro lugar', texto: p.mensagem }));
    const fig = p.figura || D.figuraDoTema([p.tema, p.objetivo].join(' '));
    // garante ao menos uma ilustração do tema logo depois da abertura
    if (!c.some((x) => x.modelo === 'ilustracao')) c.splice(1, 0, D.novaCena('ilustracao', { titulo: p.tema, texto: p.mensagem, figura: figBase }));
    // DSS em vídeo: só bonecos desenhados pelo site, nada de foto nem desenho por IA
    c.forEach((x) => { x.imagem = ''; x.semDesenho = true; x.camadas = []; });
    return D.normalizarAnim({ tema: p.tema, logo: p.logo, cor: D.accent(p), cenas: c.slice(0, D.LIMITE_CENAS), figura: fig, soBonecos: true });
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
    if (a.fundoImg) lista.push(imgDe(a.fundoImg));
    a.cenas.forEach((c) => {
      if (c.imagem) lista.push(imgDe(c.imagem));
      if (c.fundoImg) lista.push(imgDe(c.fundoImg));
      (c.camadas || []).forEach((l) => { if (l.img) lista.push(imgDe(l.img)); if (l.icone) lista.push(imgIcone(l.icone, l.cor || '#FF5800')); });
    });
    await Promise.all(lista.map((im) => (im.decode ? im.decode().catch(() => {}) : null)));
    try { await Promise.all(['700 40px Carlito', '400 40px Carlito', '700 40px Poppins', '800 40px Poppins', '400 40px Poppins', '700 40px "Pixelify Sans"'].map((f) => document.fonts.load(f))); } catch (e) { /* ok */ }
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
    if (S.plano) return { dx: 0, dy: 0, r: 0 };
    const h = hash(id), f = S.fi;
    return { dx: (rnd(h + f * 7.1) - 0.5) * 3, dy: (rnd(h + f * 3.3) - 0.5) * 3, r: (rnd(h + f * 5.7) - 0.5) * 0.012 };
  }
  function sombra(c) {
    if (S && S.plano) { c.shadowColor = 'rgba(0,0,0,.16)'; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 6; return; }
    c.shadowColor = 'rgba(0,0,0,.30)'; c.shadowBlur = 3; c.shadowOffsetX = 5; c.shadowOffsetY = 7;
  }
  const semSombra = (c) => { c.shadowColor = 'transparent'; };
  function papel(id, x, y, rot, esc, fn, comSombra) {
    const c = S.ctx, j = tremor(id);
    c.save(); c.translate(x + j.dx, y + j.dy); c.rotate((rot || 0) + j.r); c.scale(esc, esc);
    if (comSombra !== false) sombra(c);
    fn(c);
    c.restore();
  }
  function rasgado(c, w, h, seed, amp) {
    if (S && S.plano) { rr(c, -w / 2, -h / 2, w, h, Math.min(16, h / 4)); return; }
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
    if (S && S.plano) { c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.closePath(); return; }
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
  /* fundo escolhido pela pessoa (cena > vídeo > estilo) */
  function fundoEscolhido() {
    const ce = S.cena || {}, a = S.anim;
    const src = ce.fundoTipo && ce.fundoTipo !== 'herdar' ? ce : a;
    const tipo = src.fundoTipo || 'estilo';
    if (tipo === 'imagem' && src.fundoImg) return { tipo, img: src.fundoImg, escuro: +src.fundoEscuro || 0 };
    if (tipo === 'cor' && /^#[0-9a-f]{6}$/i.test(src.fundoCor || '')) return { tipo, cor: src.fundoCor };
    return null;
  }
  D.fundoEscolhido = fundoEscolhido;
  function fundo(cor) {
    const c = S.ctx;
    const fe = fundoEscolhido();
    if (fe && fe.tipo === 'imagem') {
      const im = imgDe(fe.img);
      c.fillStyle = NAVY2; c.fillRect(0, 0, W, H);
      if (pronta(im)) {
        const z = 1.06 - 0.06 * clamp(S.lt / S.d), k = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z;
        c.drawImage(im, (W - im.naturalWidth * k) / 2, (H - im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k);
      }
      if (fe.escuro > 0) { c.fillStyle = `rgba(10,37,64,${clamp(fe.escuro)})`; c.fillRect(0, 0, W, H); }
      return;
    }
    if (fe) cor = fe.cor;
    if (S.estilo === 'lousa') cor = '#000000';
    else if (S.estilo === 'caderno') cor = '#FFFFFF';
    c.fillStyle = cor; c.fillRect(0, 0, W, H);
    if (S.estilo === 'infografico') {
      const claro = parseInt(String(cor).slice(1, 3), 16) > 150;
      c.save(); c.strokeStyle = claro ? 'rgba(15,52,90,.07)' : 'rgba(255,255,255,.06)'; c.lineWidth = 2;
      for (let x = 0; x < W; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
      for (let y = 0; y < H; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      c.restore();
    }
  }
  function grao() {
    if (S.plano) return;
    const c = S.ctx;
    c.save(); c.globalAlpha = 0.10; c.globalCompositeOperation = 'overlay';
    const j = (S.fi % 3) * 8;
    c.drawImage(pegaTextura(), -j, -j, W + 24, H + 24);
    c.restore();
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  /* ---------------- desenhos: caminhão, estrada, placas ---------------- */
  function caminhao(x, y, esc, giro, id) {
    if (S.cena && S.cena.semBoneco) return; // cena com o boneco escondido pelo usuário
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
  /* cada figura: origem nos pés, ~300 px de altura em escala 1; t = tempo para pequenos movimentos */
  const FIG = {
    cachorro(x, y, e, t, id) {
      const pata = Math.sin(t * 10) * 10, rabo = Math.sin(t * 14) * 0.5;
      papel(id, x, y, 0, e, (c) => {
        const marrom = '#C07A3A', escuro = '#7A4A22', claro = '#E9C9A0';
        c.fillStyle = escuro; [[-85, pata], [-45, -pata], [45, pata], [85, -pata]].forEach(([px, d]) => { rr(c, px - 13, -95 + d * 0.2, 26, 95, 10); c.fill(); });
        c.save(); c.translate(-125, -125); c.rotate(-0.8 + rabo); c.fillStyle = marrom; rr(c, -8, -70, 18, 75, 9); c.fill(); c.restore();
        c.fillStyle = marrom; c.beginPath(); c.ellipse(0, -130, 130, 62, 0, 0, Math.PI * 2); c.fill();
        semSombra(c); c.fillStyle = claro; c.beginPath(); c.ellipse(10, -112, 80, 30, 0, 0, Math.PI * 2); c.fill();
        sombra(c); c.fillStyle = marrom; c.beginPath(); c.arc(120, -195, 62, 0, Math.PI * 2); c.fill();
        semSombra(c); c.fillStyle = claro; c.beginPath(); c.ellipse(168, -178, 42, 28, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#1B1B1B'; c.beginPath(); c.arc(203, -185, 11, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(135, -215, 12, 0, Math.PI * 2); c.fill(); c.fillStyle = '#1B1B1B'; c.beginPath(); c.arc(138, -214, 6, 0, Math.PI * 2); c.fill();
        c.save(); c.translate(95, -225); c.rotate(0.5 + Math.sin(t * 6) * 0.08); c.fillStyle = escuro; c.beginPath(); c.ellipse(0, 30, 22, 48, 0, 0, Math.PI * 2); c.fill(); c.restore();
        c.fillStyle = S.A; c.save(); c.translate(80, -160); c.rotate(0.9); c.fillRect(-12, -38, 24, 76); c.restore();
        c.strokeStyle = '#8B2E2E'; c.lineWidth = 4; c.beginPath(); c.moveTo(178, -160); c.quadraticCurveTo(190, -150, 200, -160); c.stroke();
      });
    },
    gato(x, y, e, t, id) {
      const rabo = Math.sin(t * 4) * 0.3;
      papel(id, x, y, 0, e, (c) => {
        const cinza = '#7D8590', esc2 = '#4B525C';
        c.save(); c.translate(-95, -90); c.rotate(-0.3 + rabo); c.strokeStyle = cinza; c.lineWidth = 20; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-70, -60, -30, -150); c.stroke(); c.restore();
        c.fillStyle = esc2; [-55, -20, 30, 65].forEach((px) => { rr(c, px - 11, -80, 22, 80, 9); c.fill(); });
        c.fillStyle = cinza; c.beginPath(); c.ellipse(5, -110, 105, 52, 0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(100, -175, 55, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.moveTo(60, -210); c.lineTo(70, -275); c.lineTo(100, -225); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(110, -225); c.lineTo(140, -275); c.lineTo(148, -205); c.closePath(); c.fill();
        semSombra(c); c.fillStyle = '#F2C94C'; [[82, -182], [125, -182]].forEach(([px, py]) => { c.beginPath(); c.ellipse(px, py, 11, 14, 0, 0, Math.PI * 2); c.fill(); });
        c.fillStyle = '#1B1B1B'; [[82, -182], [125, -182]].forEach(([px, py]) => { c.fillRect(px - 2, py - 10, 4, 20); });
        c.fillStyle = '#E89AA0'; c.beginPath(); c.moveTo(97, -162); c.lineTo(111, -162); c.lineTo(104, -153); c.closePath(); c.fill();
        c.strokeStyle = '#E9EEF5'; c.lineWidth = 2; [[-1, -158], [1, -150]].forEach(([d, py]) => { c.beginPath(); c.moveTo(90, py); c.lineTo(50, py + d * 8); c.moveTo(118, py); c.lineTo(160, py + d * 8); c.stroke(); });
      });
    },
    cobra(x, y, e, t, id) {
      papel(id, x, y, 0, e, (c) => {
        const verde = '#4E8C3A', claro = '#A9CF7A';
        const pts = []; for (let k = 0; k <= 40; k++) { const px = -220 + k * 10; pts.push([px, -40 + Math.sin(k * 0.45 + t * 4) * 26]); }
        c.lineCap = 'round'; c.lineJoin = 'round';
        c.strokeStyle = verde; c.lineWidth = 46; c.beginPath(); pts.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
        semSombra(c); c.strokeStyle = claro; c.lineWidth = 10; c.setLineDash([16, 18]); c.beginPath(); pts.forEach((p, k) => (k ? c.lineTo(p[0], p[1] - 6) : c.moveTo(p[0], p[1] - 6))); c.stroke(); c.setLineDash([]);
        const h = pts[pts.length - 1];
        sombra(c); c.fillStyle = verde; c.beginPath(); c.ellipse(h[0] + 30, h[1] - 18, 46, 32, -0.2, 0, Math.PI * 2); c.fill();
        semSombra(c); c.fillStyle = '#F2C94C'; c.beginPath(); c.arc(h[0] + 42, h[1] - 32, 8, 0, Math.PI * 2); c.fill(); c.fillStyle = '#111'; c.fillRect(h[0] + 41, h[1] - 39, 3, 14);
        if (Math.sin(t * 9) > 0) { c.strokeStyle = '#D7262E'; c.lineWidth = 4; c.beginPath(); c.moveTo(h[0] + 74, h[1] - 14); c.lineTo(h[0] + 100, h[1] - 8); c.lineTo(h[0] + 108, h[1] - 16); c.moveTo(h[0] + 100, h[1] - 8); c.lineTo(h[0] + 108, h[1] + 2); c.stroke(); }
      });
    },
    pessoa(x, y, e, t, id) {
      const braco = Math.sin(t * 5) * 0.35;
      papel(id, x, y, 0, e, (c) => {
        c.fillStyle = NAVY2; rr(c, -42, -150, 36, 150, 10); c.fill(); rr(c, 6, -150, 36, 150, 10); c.fill();
        c.fillStyle = '#1F2937'; rr(c, -48, -14, 48, 16, 6); c.fill(); rr(c, 4, -14, 48, 16, 6); c.fill();
        c.fillStyle = S.A; rr(c, -60, -300, 120, 165, 22); c.fill();
        semSombra(c); c.fillStyle = '#E9EEF5'; c.fillRect(-60, -230, 120, 12); c.fillRect(-60, -190, 120, 12);
        sombra(c); c.save(); c.translate(52, -285); c.rotate(-0.4 - braco); c.fillStyle = S.A; rr(c, -12, 0, 26, 110, 12); c.fill(); c.fillStyle = '#E0A982'; c.beginPath(); c.arc(1, 116, 15, 0, Math.PI * 2); c.fill(); c.restore();
        c.save(); c.translate(-52, -285); c.rotate(0.15); c.fillStyle = S.A; rr(c, -14, 0, 26, 110, 12); c.fill(); c.fillStyle = '#E0A982'; c.beginPath(); c.arc(-1, 116, 15, 0, Math.PI * 2); c.fill(); c.restore();
        c.fillStyle = '#E0A982'; c.beginPath(); c.arc(0, -345, 44, 0, Math.PI * 2); c.fill();
        semSombra(c); c.fillStyle = '#1B1B1B'; c.beginPath(); c.arc(-14, -348, 5, 0, Math.PI * 2); c.arc(14, -348, 5, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#8B4A2E'; c.lineWidth = 3; c.beginPath(); c.arc(0, -334, 14, 0.2, Math.PI - 0.2); c.stroke();
        sombra(c); c.fillStyle = '#F5F7FA'; c.beginPath(); c.arc(0, -362, 50, Math.PI, 0); c.fill(); c.fillRect(-60, -366, 120, 12);
      });
    },
    arvore(x, y, e, t, id) {
      [[-150, 0.8], [0, 1.1], [150, 0.9]].forEach(([dx, k], i) => papel(id + i, x + dx * e, y, Math.sin(t * 2 + i) * 0.03, e * k, (c) => {
        c.fillStyle = '#7A4A22'; rr(c, -16, -140, 32, 140, 6); c.fill();
        c.fillStyle = ['#3E7D3A', '#4E9A45', '#2F6B33'][i]; [[0, -200, 80], [-55, -160, 55], [55, -160, 55]].forEach(([px, py, r]) => { c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.fill(); });
      }));
    },
    nuvem(x, y, e, t, id) {
      papel(id, x, y - 230 * e, 0, e, (c) => {
        c.fillStyle = '#9AA4B2'; [[-70, 0, 60], [0, -30, 75], [75, 0, 60], [0, 20, 60]].forEach(([px, py, r]) => { c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.fill(); });
        semSombra(c); c.strokeStyle = '#5DADE2'; c.lineWidth = 6; c.lineCap = 'round';
        for (let k = 0; k < 9; k++) { const px = -110 + k * 28, ph = ((t * 2.2 + k * 0.37) % 1); c.beginPath(); c.moveTo(px, 70 + ph * 160); c.lineTo(px - 8, 100 + ph * 160); c.stroke(); }
      });
    },
    sol(x, y, e, t, id) {
      papel(id, x, y - 200 * e, t * 0.4, e, (c) => {
        c.fillStyle = '#F2B705';
        for (let k = 0; k < 12; k++) { c.save(); c.rotate((k / 12) * Math.PI * 2); c.beginPath(); c.moveTo(-14, -95); c.lineTo(0, -140); c.lineTo(14, -95); c.closePath(); c.fill(); c.restore(); }
        c.fillStyle = '#FFC93C'; c.beginPath(); c.arc(0, 0, 90, 0, Math.PI * 2); c.fill();
      });
    },
    capacete(x, y, e, t, id) {
      papel(id, x, y, Math.sin(t * 2) * 0.03, e, (c) => {
        c.fillStyle = S.A; c.beginPath(); c.arc(0, 0, 118, Math.PI, 0); c.fill(); c.fillRect(-150, -8, 300, 30);
        semSombra(c); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(-16, -112, 32, 112);
        c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, -56, 28, 0, Math.PI * 2); c.fill();
      });
    },
    extintor(x, y, e, t, id) {
      papel(id, x, y, 0, e, (c) => {
        c.fillStyle = '#D7262E'; rr(c, -55, -170, 110, 210, 34); c.fill();
        c.fillStyle = '#1F2937'; rr(c, -18, -232, 36, 66, 8); c.fill();
        c.save(); c.translate(26, -214); c.rotate(0.45 + Math.sin(t * 3) * 0.1); c.fillStyle = '#1F2937'; rr(c, 0, -8, 86, 16, 8); c.fill(); c.restore();
        semSombra(c); c.fillStyle = '#FFFFFF'; rr(c, -40, -120, 80, 74, 8); c.fill();
      });
    },
    fogo(x, y, e, t, id) {
      papel(id, x, y, 0, e, (c) => {
        const w = 1 + Math.sin(t * 8) * 0.05;
        const chama = (cor, s) => { c.fillStyle = cor; c.beginPath(); c.moveTo(0, 60); c.bezierCurveTo(-95 * s, 0, -34 * s, -95 * s, 0, -175 * s * w); c.bezierCurveTo(34 * s, -95 * s, 95 * s, 0, 0, 60); c.fill(); };
        chama('#E8502A', 1); semSombra(c); chama('#F2B705', 0.58); c.fillStyle = '#FFE08A'; c.beginPath(); c.ellipse(0, -16, 20, 44 * w, 0, 0, Math.PI * 2); c.fill();
      });
    },
    gota(x, y, e, t, id) {
      papel(id, x, y + Math.sin(t * 3) * 8, 0, e, (c) => {
        c.fillStyle = '#2B8FB3'; c.beginPath(); c.moveTo(0, -150); c.bezierCurveTo(95, -20, 85, 95, 0, 95); c.bezierCurveTo(-85, 95, -95, -20, 0, -150); c.fill();
        semSombra(c); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-30, 14, 16, 32, -0.3, 0, Math.PI * 2); c.fill();
      });
    },
    caixa(x, y, e, t, id) {
      papel(id, x, y, Math.sin(t * 2) * 0.02, e, (c) => {
        c.fillStyle = '#C9A06A'; rr(c, -115, -160, 230, 190, 10); c.fill();
        semSombra(c); c.fillStyle = '#B08A50'; c.fillRect(-115, -82, 230, 26); c.fillStyle = '#E7D3A8'; c.fillRect(-22, -160, 44, 190);
        c.strokeStyle = '#8A6A38'; c.lineWidth = 4; c.strokeRect(-115, -160, 230, 190);
      });
    },
    empilhadeira(x, y, e, t, id) {
      const b = Math.sin(t * 3) * 5;
      papel(id, x, y, 0, e, (c) => {
        c.fillStyle = S.A; rr(c, -120, -140, 150, 118, 14); c.fill(); c.fillStyle = NAVY2; rr(c, -112, -232, 72, 96, 10); c.fill();
        c.fillStyle = '#1F2937'; rr(c, 58, -224, 16, 214, 6); c.fill(); c.fillStyle = '#9AA4B2'; c.fillRect(58, -46 + b, 128, 14); c.fillRect(172, -126 + b, 14, 94);
        semSombra(c); c.fillStyle = '#1F2937'; [[-82, 34], [8, 34]].forEach(([px, py]) => { c.beginPath(); c.arc(px, py, 40, 0, Math.PI * 2); c.fill(); });
        c.fillStyle = '#4B525C'; [[-82, 34], [8, 34]].forEach(([px, py]) => { c.beginPath(); c.arc(px, py, 16, 0, Math.PI * 2); c.fill(); });
      });
    },
    raio(x, y, e, t, id) {
      papel(id, x, y, 0, e * (1 + Math.sin(t * 12) * 0.04), (c) => {
        c.fillStyle = '#F2B705'; c.beginPath(); c.moveTo(24, -165); c.lineTo(-54, -6); c.lineTo(-6, -6); c.lineTo(-32, 160); c.lineTo(64, -42); c.lineTo(12, -42); c.closePath(); c.fill();
        semSombra(c); c.strokeStyle = '#C98A00'; c.lineWidth = 4; c.stroke();
      });
    },
    coracao(x, y, e, t, id) {
      papel(id, x, y, 0, e * (1 + Math.max(0, Math.sin(t * 4)) * 0.07), (c) => {
        c.fillStyle = '#E23B52'; c.beginPath(); c.moveTo(0, -34); c.bezierCurveTo(-92, -135, -150, -8, 0, 104); c.bezierCurveTo(150, -8, 92, -135, 0, -34); c.fill();
        semSombra(c); c.strokeStyle = '#FFFFFF'; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-74, 0); c.lineTo(-30, 0); c.lineTo(-10, -32); c.lineTo(12, 34); c.lineTo(32, 0); c.lineTo(74, 0); c.stroke();
      });
    },
    mao(x, y, e, t, id) {
      papel(id, x, y, Math.sin(t * 3) * 0.03, e, (c) => {
        c.fillStyle = '#E0A982'; rr(c, -78, -46, 156, 150, 32); c.fill();
        [-57, -19, 19, 57].forEach((px, i) => { rr(c, px - 16, -156 + (i === 0 || i === 3 ? 22 : 0), 32, 120, 16); c.fill(); });
        c.save(); c.translate(-74, -6); c.rotate(-0.6); rr(c, -16, -56, 32, 96, 16); c.fill(); c.restore();
      });
    },
    cone(x, y, e, t, id) {
      papel(id, x, y, 0, e, (c) => {
        c.fillStyle = '#EC5A13'; c.beginPath(); c.moveTo(0, -175); c.lineTo(82, 60); c.lineTo(-82, 60); c.closePath(); c.fill();
        semSombra(c); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-42, -36); c.lineTo(42, -36); c.lineTo(54, 2); c.lineTo(-54, 2); c.closePath(); c.fill();
        sombra(c); c.fillStyle = '#EC5A13'; rr(c, -102, 55, 204, 30, 8); c.fill();
      });
    },
    placa(x, y, e, t, id) {
      papel(id, x, y, Math.sin(t * 2) * 0.02, e, (c) => {
        c.fillStyle = '#9AA4B2'; c.fillRect(-10, -14, 20, 150);
        c.fillStyle = '#F2B705'; c.beginPath(); c.moveTo(0, -182); c.lineTo(112, -8); c.lineTo(-112, -8); c.closePath(); c.fill();
        semSombra(c); c.fillStyle = NAVY2; c.fillRect(-13, -128, 26, 72); c.beginPath(); c.arc(0, -38, 14, 0, Math.PI * 2); c.fill();
      });
    },
    oculos(x, y, e, t, id) {
      papel(id, x, y, 0, e, (c) => {
        c.fillStyle = NAVY2; rr(c, -142, -62, 284, 124, 52); c.fill();
        semSombra(c); c.fillStyle = '#8FD3F4'; c.beginPath(); c.ellipse(-64, 0, 52, 40, 0, 0, Math.PI * 2); c.ellipse(64, 0, 52, 40, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = NAVY2; c.fillRect(-12, -16, 24, 32);
        c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-80, -14, 16, 10, -0.5, 0, Math.PI * 2); c.ellipse(44, -14, 16, 10, -0.5, 0, Math.PI * 2); c.fill();
      });
    }
  };
  function figura(nome, x, y, e, t, id) {
    if (S.cena && S.cena.semBoneco) return;
    if (nome === 'caminhao' || !FIG[nome]) { caminhao(x, y - 80 * e, e * 0.75, t * 9, id); return; }
    FIG[nome](x, y, e, t, id);
  }
  /* figura isolada num quadro (usada nos slides quando não há foto) */
  const cacheArte = {};
  D.arteFigura = function (nome, v) {
    const k = [nome, v.acento, v.escuro, v.escuro2].join('|');
    if (cacheArte[k]) return cacheArte[k];
    const c = document.createElement('canvas'); c.width = 800; c.height = 656;
    const g = c.getContext('2d');
    const ant = S;
    S = { ctx: g, lt: 0.6, d: 4, fi: 7, A: v.acento, sobre: D.onAccent(v.acento), anim: {} };
    g.fillStyle = v.escuro; g.fillRect(0, 0, 800, 656);
    selo(600, 170, 110, v.acento, 1, 'sol-arte', 8);
    g.fillStyle = v.escuro2; g.beginPath(); g.moveTo(0, 520); g.quadraticCurveTo(400, 470, 800, 510); g.lineTo(800, 656); g.lineTo(0, 656); g.closePath(); g.fill();
    figura(nome, 400, 585, nome === 'arvore' ? 1.15 : nome === 'cobra' ? 1.2 : 1.1, 0.6, 'fig-arte');
    S = ant;
    cacheArte[k] = c.toDataURL('image/jpeg', 0.88);
    return cacheArte[k];
  };

  function icone(nome, cor, x, y, tam, rot, esc, id) {
    const im = imgIcone(nome, cor);
    if (!pronta(im)) return;
    papel(id, x, y, rot, esc, (c) => { semSombra(c); c.drawImage(im, -tam / 2, -tam / 2, tam, tam); }, false);
  }
  function selo(x, y, r, cor, esc, id, seed) {
    papel(id, x, y, 0, esc, (c) => { c.fillStyle = cor; circuloRasgado(c, r, seed || 3); c.fill(); });
  }

  /* ---------------- logo ---------------- */
  const cacheBranca = {};
  function logoBranca(im) {
    if (cacheBranca[im.src]) return cacheBranca[im.src];
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, c.width, c.height);
    cacheBranca[im.src] = c; return c;
  }
  /* logo em todas as cenas: canto superior esquerdo, sobre placa clara, fora da área do app */
  function placaLogo() {
    const lg = imgDe(S.anim.logo);
    if (!pronta(lg)) return;
    const c = S.ctx, maxH = S.vert ? 96 : 56, maxW = S.vert ? 300 : 220;
    const k = Math.min(maxW / lg.naturalWidth, maxH / lg.naturalHeight), w = lg.naturalWidth * k, h = lg.naturalHeight * k;
    const x = S.vert ? 60 : 28, y = S.vert ? 262 : 24, pad = S.vert ? 18 : 12;
    c.save(); c.shadowColor = 'rgba(0,0,0,.18)'; c.shadowOffsetY = 4; c.fillStyle = 'rgba(255,255,255,.94)'; rr(c, x, y, w + pad * 2, h + pad * 2, 14); c.fill(); c.restore();
    c.drawImage(lg, x + pad, y + pad, w, h);
  }
  function logoGrandeBranca(cx, cy, larg, p) {
    const lg = imgDe(S.anim.logo);
    if (!pronta(lg) || p <= 0) return;
    const b = logoBranca(lg);
    const k = Math.min(larg / lg.naturalWidth, (larg * 0.6) / lg.naturalHeight) * (0.85 + 0.15 * volta(p)), w = lg.naturalWidth * k, h = lg.naturalHeight * k;
    const c = S.ctx; c.save(); c.globalAlpha = clamp(p * 1.4); c.drawImage(b, cx - w / 2, cy - h / 2, w, h); c.restore();
  }

  /* ---------------- cenas VERTICAIS (Reels 1080 x 1920) ----------------
     Áreas livres: 250 px no topo, 420 px embaixo e 120 px à direita ficam sem texto. */
  const XV = 80, LV = 860; // margem esquerda e largura útil do texto
  const YT = 430;          // onde começa o texto (abaixo da placa da logo)
  /* etiquetas no padrão dos vídeos da SSMA: ✕ ERRADO, ✓ CERTO, Por quê? */
  function tipoEtiqueta(t) {
    const k = String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
    if (/^errad/.test(k) || /^nao faca/.test(k)) return 'errado';
    if (/^cert/.test(k) || /^faca assim/.test(k)) return 'certo';
    if (/^por qu/.test(k)) return 'porque';
    return '';
  }
  function etiqueta(tipo, x, y, inicio) {
    const p = prog(inicio || 0, 0.3);
    if (p <= 0) return y + (tipo === 'porque' ? 110 : 120);
    const c = S.ctx, fs = S.vert ? 60 : 40;
    c.save(); c.translate(x, y); c.scale(volta(p), volta(p));
    c.font = `800 ${fs}px ${FONTE}`; c.textBaseline = 'middle';
    if (tipo === 'porque') { c.fillStyle = S.A; c.font = `800 ${fs * 1.4}px ${FONTE}`; c.fillText('Por quê?', 0, fs * 0.7); c.restore(); return y + fs * 1.7; }
    const rotulo = tipo === 'errado' ? 'ERRADO' : 'CERTO';
    const w = c.measureText(rotulo).width + fs * 2.4, h = fs * 1.55;
    c.fillStyle = tipo === 'errado' ? '#FF5800' : NAVY; rr(c, 0, 0, w, h, h / 2); c.fill();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(h / 2 + 4, h / 2, fs * 0.46, 0, Math.PI * 2); c.fill();
    c.strokeStyle = tipo === 'errado' ? '#FF5800' : NAVY; c.lineWidth = fs * 0.12; c.lineCap = 'round'; c.beginPath();
    const cx = h / 2 + 4, cy = h / 2, r = fs * 0.2;
    if (tipo === 'errado') { c.moveTo(cx - r, cy - r); c.lineTo(cx + r, cy + r); c.moveTo(cx + r, cy - r); c.lineTo(cx - r, cy + r); }
    else { c.moveTo(cx - r, cy); c.lineTo(cx - r * 0.2, cy + r * 0.8); c.lineTo(cx + r * 1.1, cy - r * 0.8); }
    c.stroke();
    c.fillStyle = '#FFFFFF'; c.fillText(rotulo, h + 12, h / 2 + 2);
    c.restore();
    return y + h + 26;
  }
  /* título da cena: etiqueta (errado/certo/por quê) ou tiras de papel */
  function tituloV(id, titulo, y, o) {
    const tp = tipoEtiqueta(titulo);
    if (tp) return etiqueta(tp, XV, y, o.inicio);
    return tiras(id, titulo, XV, y, Object.assign({ maxW: LV }, o));
  }
  /* texto de apoio grande, escuro, como nos vídeos de referência */
  function textoV(id, texto, y, o) {
    if (!tem(texto)) return y;
    return tiras(id, texto, XV, y, Object.assign({ tam: 60, min: 36, maxW: LV, maxL: 4, peso: 700 }, o));
  }
  /* Variação "ilimitada" de visual: uma semente por vídeo sorteia, para cada cena,
     uma paleta e um enfeite de fundo. Trocar a semente (botão "Variar visual" ou
     gerar de novo) dá um visual totalmente diferente com o mesmo conteúdo. */
  function hashN(a, b) { let x = ((a >>> 0) * 374761393 + (b >>> 0) * 668265263) >>> 0; x = ((x ^ (x >>> 13)) * 1274126177) >>> 0; return (x ^ (x >>> 16)) >>> 0; }
  function rngCena(i) { return hashN(S.anim.semente || 1, (i + 1) * 2654435761) / 4294967296; }
  const PALETAS = [
    (A, so) => ({ bg: CLARO, selo: A, ic: so === '#FFFFFF' ? '#FFFFFF' : NAVY2, tit: { fundo: NAVY, cor: '#FFFFFF' }, txt: { fundo: '#FFFFFF', cor: NAVY }, claro: true }),
    (A, so) => ({ bg: NAVY2, selo: A, ic: so, tit: { fundo: CREME, cor: NAVY }, txt: { fundo: A, cor: so }, claro: false }),
    (A, so) => ({ bg: A, selo: NAVY2, ic: '#FFFFFF', tit: { fundo: '#FFFFFF', cor: NAVY }, txt: { fundo: NAVY, cor: '#FFFFFF' }, claro: false }),
    (A, so) => ({ bg: CREME, selo: NAVY2, ic: '#FFFFFF', tit: { fundo: A, cor: so }, txt: { fundo: NAVY, cor: '#FFFFFF' }, claro: true }),
    (A, so) => ({ bg: NAVY, selo: '#FFFFFF', ic: NAVY2, tit: { fundo: A, cor: so }, txt: { fundo: '#FFFFFF', cor: NAVY }, claro: false }),
    (A, so) => ({ bg: CLARO, selo: NAVY2, ic: '#FFFFFF', tit: { fundo: A, cor: so }, txt: { fundo: NAVY, cor: '#FFFFFF' }, claro: true }),
    (A, so) => ({ bg: NAVY2, selo: '#FFFFFF', ic: NAVY2, tit: { fundo: A, cor: so }, txt: { fundo: CREME, cor: NAVY }, claro: false }),
    (A, so) => ({ bg: A, selo: '#FFFFFF', ic: A, tit: { fundo: NAVY, cor: '#FFFFFF' }, txt: { fundo: '#FFFFFF', cor: NAVY }, claro: false }),
    (A, so) => ({ bg: CREME, selo: A, ic: so, tit: { fundo: NAVY, cor: '#FFFFFF' }, txt: { fundo: '#FFFFFF', cor: NAVY }, claro: true })
  ];
  function pal() {
    const i = S.idx || 0, n = PALETAS.length;
    let idx = Math.floor(rngCena(i) * n) % n;
    const ant = Math.floor(rngCena(i - 1) * n) % n;
    if (idx === ant) idx = (idx + 1) % n; // cenas seguidas nunca repetem a paleta
    const P = PALETAS[idx](S.A, S.sobre);
    P.motivo = Math.floor(rngCena(i + 97) * 4); // 0 = limpo, 1..3 = enfeites
    return P;
  }
  /* enfeite de fundo, atrás do conteúdo — some discreto, só para variar */
  function motivo(P) {
    const m = P.motivo || 0; if (!m) return;
    const g = S.ctx, cor = (P.bg === CLARO || P.bg === CREME) ? NAVY2 : '#FFFFFF';
    g.save(); g.globalAlpha = P.claro ? 0.07 : 0.11; g.fillStyle = cor;
    if (m === 1) { g.beginPath(); g.arc(W * 0.12, H * 0.1, W * 0.2, 0, 7); g.arc(W * 0.95, H * 0.92, W * 0.26, 0, 7); g.fill(); }
    else if (m === 2) { g.translate(W * 0.5, H * 0.5); g.rotate(-0.46); g.fillRect(-W, -H * 0.11, 2 * W, H * 0.14); }
    else { for (let y = 70; y < H; y += 96) for (let x = 70; x < W; x += 96) { g.beginPath(); g.arc(x, y, W > H ? 5 : 7, 0, 7); g.fill(); } }
    g.restore();
  }
  const CENAS_V = {
    abertura(c) {
      fundo(NAVY2);
      const pf = sai(prog(0, 0.5));
      papel('faixa', -700 + pf * 1240, YT + 20, -0.03, 1, (g) => { g.fillStyle = S.A; rasgado(g, 1300, 100, 5, 4); g.fill();
        if (tem(c.texto)) { semSombra(g); g.fillStyle = S.sobre; g.font = `700 40px ${FONTE}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(String(c.texto).toUpperCase(), -450, 3); } });
      tiras('tit', c.titulo, XV, YT + 110, { tam: 100, min: 56, maxW: LV, maxL: 4, fundo: CREME, cor: NAVY, inicio: 0.4 });
      selo(820, 1010, 110 * volta(prog(0.1, 0.6)), S.A, 1, 'sol', 11);
      const fig = S.anim.figura || 'caminhao', pc = sai(prog(0.3, 1.6));
      if (fig === 'caminhao') { pista(1300, S.lt * 260); caminhao(-420 + pc * 960, 1360 + (S.fi % 2), 1.0, S.lt * 9, 'cam'); }
      else { S.ctx.fillStyle = NAVY; S.ctx.fillRect(0, 1310, W, H - 1310); figura(fig, -250 + pc * 790, 1350 + (S.fi % 2) * 2, 1.25, S.lt, 'figA'); }
    },
    estrada(c) {
      fundo(CEU);
      selo(820, 900, 100, S.A, volta(prog(0, 0.5)), 'sol', 4);
      morros('#1B4F80', 1080, 50, S.lt * 25, 2);
      morros(NAVY, 1170, 34, S.lt * 70, 8);
      const v = S.lt * 320;
      pista(1260, v);
      const per = 900, off = ((v % per) + per) % per;
      for (let x = W + 200 - off; x > -200; x -= per) placaPoste(x, 1130, 'placa' + Math.round((v + x) / per));
      caminhao(480, 1330 + (S.fi % 2), 1.05, S.lt * 11, 'cam');
      const y = tituloV('tit', c.titulo, YT, { tam: 84, min: 48, maxL: 3, fundo: CREME, cor: NAVY, inicio: 0.25 });
      textoV('txt', c.texto, y + 8, { fundo: S.A, cor: S.sobre, inicio: 0.7, tam: 46, maxL: 3 });
    },
    alerta(c) {
      const P = pal(); fundo(P.bg); motivo(P);
      const y = tituloV('tit', c.titulo, YT, { tam: 80, min: 46, maxL: 3, fundo: P.tit.fundo, cor: P.tit.cor, inicio: 0.2 });
      textoV('txt', c.texto, y + 6, { fundo: P.txt.fundo, cor: P.txt.cor, inicio: 0.6 });
      const p = prog(0.3, 0.5), trem = Math.sin(S.lt * 26) * 0.09 * (1 - clamp((S.lt - 0.3) / 1.4));
      triangulo(500, 1200, 500, trem, volta(p), 'tri');
      losango(850, 980 + sai(prog(0.8, 0.6)) * 60, 140, 0.06, prog(0.8, 0.3) > 0 ? 1 : 0.001, 'los');
    },
    lista(c) {
      fundo(CLARO);
      tituloV('tit', c.titulo, YT - 20, { tam: 76, min: 46, maxL: 2, fundo: NAVY, cor: '#FFFFFF', inicio: 0 });
      const itens = String(c.texto || '').split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 5);
      if (!itens.length) itens.push('[PREENCHER]');
      const passo = Math.min(1, (S.d - 1.4) / Math.max(1, itens.length));
      itens.forEach((it, k) => {
        const ini = 0.5 + k * passo, p = prog(ini, 0.35);
        if (p <= 0) return;
        const y = 720 + k * 175;
        papel('card' + k, 520 + (1 - sai(p)) * -1100, y, (rnd(k + 4) - 0.5) * 0.02, 1, (g) => {
          g.fillStyle = '#FFFFFF'; rasgado(g, 880, 145, 30 + k, 2.5); g.fill();
          semSombra(g);
          const r = ajustar(g, it, 640, 2, 48, 30, 700);
          g.fillStyle = it.indexOf('[PREENCHER]') >= 0 ? '#C24100' : NAVY; g.font = `700 ${r.s}px ${FONTE}`; g.textBaseline = 'middle'; g.textAlign = 'left';
          r.ls.forEach((l, j) => g.fillText(l, -440 + 180, (j - (r.ls.length - 1) / 2) * r.s * 1.15));
        });
        const pc = prog(ini + 0.3, 0.25);
        if (pc > 0) { const e = 1 + (1 - pc) * 0.8; selo(170, y, 50, S.A, e, 'chk' + k, 50 + k); icone('check', '#FFFFFF', 170, y, 72, 0, e, 'chki' + k); }
      });
    },
    numero(c) {
      fundo(NAVY2);
      const y = tiras('tit', c.titulo, XV, YT, { tam: 70, min: 42, maxW: LV, maxL: 3, fundo: CREME, cor: NAVY, inicio: 0.2 });
      if (tem(c.texto)) tiras('txt', c.texto, XV, y + 8, { tam: 42, min: 30, maxW: LV, maxL: 2, fundo: '#1B4F80', cor: '#FFFFFF', inicio: 0.5, peso: 400 });
      const p = prog(0.3, 0.55);
      selo(520, 1130, 300, S.A, volta(p), 'bola', 21);
      if (p > 0.3) papel('num', 520, 1130, -0.04, volta(clamp((p - 0.3) / 0.7)), (g) => {
        semSombra(g);
        const t = tem(c.numero) ? String(c.numero) : '[PREENCHER]';
        const r = ajustar(g, t, 500, 1, tem(c.numero) ? 260 : 64, 50, 700);
        g.fillStyle = tem(c.numero) ? S.sobre : '#FFE3D1'; g.font = `700 ${r.s}px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(r.ls[0], 0, r.s * 0.06);
      }, false);
    },
    icone(c) {
      const P = pal(); fundo(P.bg); motivo(P);
      const y = tituloV('tit', c.titulo, YT, { tam: 80, min: 46, maxL: 3, fundo: P.tit.fundo, cor: P.tit.cor, inicio: 0.2 });
      textoV('txt', c.texto, y + 6, { fundo: P.txt.fundo, cor: P.txt.cor, inicio: 0.6 });
      const p = prog(0.3, 0.5);
      selo(520, 1170, 270, P.selo, volta(p), 'bola', 13);
      if (p > 0.4) icone(c.icone || 'escudo', P.ic, 520, 1170, 320, Math.sin(S.lt * 3) * 0.06, volta(clamp((p - 0.4) / 0.6)), 'ic');
    },
    proibido(c) {
      const P = pal(); fundo(P.bg); motivo(P);
      const y = tituloV('tit', c.titulo, YT, { tam: 80, min: 46, maxL: 3, fundo: P.tit.fundo, cor: P.tit.cor, inicio: 0.15 });
      textoV('txt', c.texto, y + 6, { fundo: P.txt.fundo, cor: P.txt.cor, inicio: 0.5 });
      const p = prog(0.3, 0.45), cy = 1180;
      selo(520, cy, 280, '#FFFFFF', volta(p), 'bola', 17);
      if (p > 0.3) icone(c.icone || 'celular', NAVY2, 520, cy, 310, 0, volta(clamp((p - 0.3) / 0.7)), 'ic');
      const pa = sai(prog(0.85, 0.45)), pl = sai(prog(1.25, 0.3));
      const g = S.ctx, j = tremor('anel');
      g.save(); g.translate(520 + j.dx, cy + j.dy); sombra(g); g.strokeStyle = '#D7262E'; g.lineWidth = 44; g.lineCap = 'butt';
      if (pa > 0) { g.beginPath(); g.arc(0, 0, 258, -Math.PI / 2, -Math.PI / 2 + pa * Math.PI * 2); g.stroke(); }
      if (pl > 0) { const a = 258 * 0.7071; g.beginPath(); g.moveTo(-a, -a); g.lineTo(-a + 2 * a * pl, -a + 2 * a * pl); g.stroke(); }
      g.restore();
    },
    frase(c) {
      fundo(S.A);
      papel('aspas', 160, YT + 40, -0.06, volta(prog(0, 0.4)), (g) => { g.fillStyle = NAVY2; g.font = `700 320px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('“', 0, 110); });
      tiras('fr', c.texto, XV + 10, YT + 200, { tam: 96, min: 52, maxW: LV - 20, maxL: 7, fundo: CREME, cor: NAVY, inicio: 0.35, escada: 0.38, gap: 18 });
    },
    encerramento(c) {
      fundo(NAVY2);
      if (S.anim.logoTodas) logoGrandeBranca(520, YT + 260, 640, prog(0.1, 0.5));
      const y0 = S.anim.logoTodas ? YT + 520 : YT + 60;
      const y = tiras('tit', c.titulo || 'Segurança em primeiro lugar', 520, y0, { tam: 84, min: 50, maxW: 880, maxL: 3, fundo: CREME, cor: NAVY, inicio: 0.5, centro: true });
      if (tem(c.texto)) tiras('txt', c.texto, 520, y + 8, { tam: 46, min: 32, maxW: 860, maxL: 3, fundo: S.A, cor: S.sobre, inicio: 0.9, centro: true });
      if (!S.anim.logoTodas) {
        const lg = imgDe(S.anim.logo);
        if (pronta(lg)) { const k = Math.min(500 / lg.naturalWidth, 180 / lg.naturalHeight), w = lg.naturalWidth * k, h = lg.naturalHeight * k;
          papel('logo', 520, y + 220, 0.02, volta(prog(0.9, 0.4)), (g) => { g.fillStyle = '#FFFFFF'; rasgado(g, w + 80, h + 60, 77, 2); g.fill(); semSombra(g); g.drawImage(lg, -w / 2, -h / 2, w, h); }); }
      }
      const fig = S.anim.figura || 'caminhao', fim = sai(prog(S.d - 2, 1.8));
      if (fig === 'caminhao') { pista(1320, S.lt * 200); caminhao(300 + fim * 1200, 1380 + (S.fi % 2), 0.9, S.lt * 9, 'cam'); }
      else { S.ctx.fillStyle = NAVY; S.ctx.fillRect(0, 1330, W, H - 1330); figura(fig, 300 + fim * 1200, 1370 + (S.fi % 2) * 2, 1.05, S.lt, 'figE'); }
    },
    ilustracao(c) {
      const im = imgDe(c.imagem), temImg = pronta(im);
      const p = prog(0.25, 0.6);
      if (temImg && S.estilo === 'fotos') { fotoCheia(im, c, p); return; }
      const P = pal(); fundo(P.bg); motivo(P);
      const y = tituloV('tit', c.titulo, YT, { tam: 76, min: 44, maxL: 3, fundo: P.tit.fundo, cor: P.tit.cor, inicio: 0.15 });
      textoV('txt', c.texto, y + 6, { fundo: P.txt.fundo, cor: P.txt.cor, inicio: 0.5 });
      if (temImg) {
        const w = 880, h = 600;
        papel('quadro', 520, 1160 + (1 - sai(p)) * 900, -0.025, 1, (g) => {
          g.fillStyle = '#FFFFFF'; rasgado(g, w + 40, h + 40, 61, 3); g.fill(); semSombra(g);
          g.save(); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip();
          const z = 1.12 - 0.12 * clamp(S.lt / S.d), k = Math.max(w / im.naturalWidth, h / im.naturalHeight) * z;
          g.drawImage(im, -im.naturalWidth * k / 2, -im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); g.restore();
        });
      } else {
        selo(520, 1150, 290, P.selo, volta(p), 'bolaI', 31);
        const fig = c.figura || S.anim.figura || 'pessoa';
        if (p > 0.3) figura(fig, 520, 1420, fig === 'cobra' ? 1.25 : fig === 'arvore' ? 1.1 : fig === 'caminhao' ? 1.2 : 1.1, S.lt, 'figI');
      }
    }
  };

  /* estilo "fotos da frota": foto ocupando a tela, zoom lento, seta e círculo de destaque */
  function fotoCheia(im, c, p) {
    const g = S.ctx;
    const z = 1.15 - 0.15 * clamp(S.lt / S.d), k = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z;
    g.drawImage(im, (W - im.naturalWidth * k) / 2, (H - im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k);
    const gr = S.vert ? g.createLinearGradient(0, 0, 0, H * 0.6) : g.createLinearGradient(0, H * 0.35, 0, H);
    if (S.vert) { gr.addColorStop(0, 'rgba(10,37,64,.95)'); gr.addColorStop(0.6, 'rgba(10,37,64,.75)'); gr.addColorStop(1, 'rgba(10,37,64,0)'); }
    else { gr.addColorStop(0, 'rgba(10,37,64,0)'); gr.addColorStop(0.55, 'rgba(10,37,64,.85)'); gr.addColorStop(1, 'rgba(10,37,64,.95)'); }
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const cx = W * 0.5, cy = S.vert ? H * 0.64 : H * 0.42, r = S.vert ? 150 : 110, pc = sai(prog(0.6, 0.6));
    g.save(); g.strokeStyle = S.A; g.lineWidth = S.vert ? 12 : 9; g.beginPath(); g.arc(cx, cy, r * (1 + 0.05 * Math.sin(S.lt * 5)), -Math.PI / 2, -Math.PI / 2 + pc * Math.PI * 2); g.stroke();
    const pa = sai(prog(1.0, 0.5));
    if (pa > 0) { const x0 = cx + r * 2.2, y0 = cy - r * 1.6, x1 = cx + r * 1.05, y1 = cy - r * 0.75; const xe = x0 + (x1 - x0) * pa, ye = y0 + (y1 - y0) * pa;
      g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(xe, ye); g.stroke();
      const ang = Math.atan2(y1 - y0, x1 - x0); g.beginPath(); g.moveTo(xe, ye); g.lineTo(xe - 40 * Math.cos(ang - 0.5), ye - 40 * Math.sin(ang - 0.5)); g.moveTo(xe, ye); g.lineTo(xe - 40 * Math.cos(ang + 0.5), ye - 40 * Math.sin(ang + 0.5)); g.stroke(); }
    g.restore();
    const y0t = S.vert ? YT : 430, xt = S.vert ? XV : 70, mw = S.vert ? LV : 1000;
    const y = tiras('tit', c.titulo, xt, y0t, { tam: S.vert ? 80 : 56, min: 40, maxW: mw, maxL: 3, fundo: '#FFFFFF', cor: NAVY, inicio: 0.4 });
    if (tem(c.texto)) tiras('txt', c.texto, xt, y + 10, { tam: S.vert ? 46 : 32, min: 28, maxW: mw, maxL: 3, fundo: S.A, cor: S.sobre, inicio: 0.85, peso: 400 });
  }

  /* estilo "tipografia em movimento": só frases fortes, palavra por palavra */
  function cenaTipografia(c, idx) {
    const cores = [[NAVY2, '#FFFFFF', S.A], [S.A, NAVY2, '#FFFFFF'], ['#F3F5F9', NAVY2, S.A]];
    const [bg, cor, dest] = cores[idx % 3];
    const g = S.ctx; g.fillStyle = bg; g.fillRect(0, 0, W, H);
    let texto = [c.titulo, c.numero, c.texto].filter(tem).join(' — ');
    if (c.modelo === 'lista') texto = [c.titulo, ...String(c.texto || '').split('\n').filter(tem)].join(' · ');
    if (c.modelo === 'frase') texto = c.texto;
    if (!tem(texto)) texto = S.anim.tema || '';
    const maxW = S.vert ? LV : 1100, x0 = S.vert ? XV : 90;
    const r = ajustar(g, texto, maxW, S.vert ? 9 : 5, S.vert ? 120 : 96, S.vert ? 54 : 44, 800);
    const palavras = []; r.ls.forEach((l, li) => l.split(' ').forEach((w) => palavras.push([w, li])));
    const tempo = Math.max(0.12, Math.min(0.35, (S.d - 1) / Math.max(1, palavras.length)));
    const lh = r.s * 1.12, topo = (S.vert ? 960 : H / 2) - (r.ls.length * lh) / 2;
    g.font = `800 ${r.s}px ${FONTE}`; g.textBaseline = 'middle';
    const xs = {}; let n = 0;
    palavras.forEach(([w, li], k) => {
      const p = prog(0.15 + k * tempo, 0.22);
      xs[li] = xs[li] || x0;
      const larg = g.measureText(w + ' ').width;
      if (p > 0) {
        const destaque = /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9]/.test(w) && k % 4 === 0;
        g.save(); g.translate(xs[li], topo + li * lh + lh / 2); g.scale(0.6 + 0.4 * volta(p), 0.6 + 0.4 * volta(p)); g.globalAlpha = clamp(p * 1.5);
        g.fillStyle = destaque ? dest : cor; g.fillText(w, 0, 0); g.restore();
      }
      xs[li] += larg; n++;
    });
    if (c.modelo === 'encerramento' && S.anim.logoTodas) logoGrandeBranca(W / 2, S.vert ? 1350 : 600, S.vert ? 560 : 360, prog(0.8, 0.5));
  }

  /* ---------------- cenas HORIZONTAIS ---------------- */
  const CENAS = {
    abertura(c) {
      fundo(NAVY2);
      const ps = prog(0.1, 0.6);
      selo(1110, 330, 90 * volta(ps), S.A, 1, 'sol', 11);
      const pf = sai(prog(0, 0.5));
      papel('faixa', -700 + pf * 1290, 120, -0.03, 1, (g) => { g.fillStyle = S.A; rasgado(g, 1300, 96, 5, 4); g.fill();
        if (tem(c.texto)) { semSombra(g); g.fillStyle = S.sobre; g.font = `700 34px ${FONTE}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(String(c.texto).toUpperCase(), -500, 3); } });
      tiras('tit', c.titulo, 90, 240, { tam: 78, min: 44, maxW: 800, maxL: 3, fundo: CREME, cor: NAVY, inicio: 0.4 });
      const fig = S.anim.figura || 'caminhao';
      if (fig === 'caminhao') {
        pista(600, S.lt * 260);
        const pc = sai(prog(0.3, 1.6));
        caminhao(-300 + pc * 1150, 640 + (S.fi % 2), 0.72, S.lt * 9, 'cam');
      } else {
        S.ctx.fillStyle = NAVY; S.ctx.fillRect(0, 610, W, H - 610);
        const pc = sai(prog(0.3, 1.6));
        figura(fig, -200 + pc * 1180, 640 + (S.fi % 2) * 2, 0.95, S.lt, 'figA');
      }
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
      const P = pal(); fundo(P.bg); motivo(P);
      const p = prog(0, 0.5);
      const trem = Math.sin(S.lt * 26) * 0.09 * (1 - clamp(S.lt / 1.4));
      triangulo(330, 380, 430, trem, volta(p), 'tri');
      losango(1110, -120 + sai(prog(0.6, 0.6)) * 260, 150, 0.06, 1, 'los');
      const y = tiras('tit', c.titulo, 640, 250, { tam: 60, min: 36, maxW: 560, maxL: 3, fundo: P.tit.fundo, cor: P.tit.cor, inicio: 0.45 });
      if (tem(c.texto)) tiras('txt', c.texto, 640, y + 8, { tam: 34, min: 24, maxW: 560, maxL: 3, fundo: P.txt.fundo, cor: P.txt.cor, inicio: 0.95, peso: 400 });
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
      const P = pal(); fundo(P.bg); motivo(P);
      const p = prog(0, 0.5);
      selo(370, 370, 210, P.selo, volta(p), 'bola', 13);
      const bal = Math.sin(S.lt * 3) * 0.06;
      if (p > 0.4) icone(c.icone || 'escudo', P.ic, 370, 370, 250, bal, volta(clamp((p - 0.4) / 0.6)), 'ic');
      const y = tiras('tit', c.titulo, 660, 240, { tam: 58, min: 34, maxW: 560, maxL: 3, fundo: P.tit.fundo, cor: P.tit.cor, inicio: 0.45 });
      if (tem(c.texto)) tiras('txt', c.texto, 660, y + 8, { tam: 32, min: 22, maxW: 560, maxL: 3, fundo: P.txt.fundo, cor: P.txt.cor, inicio: 0.9, peso: 400 });
    },
    proibido(c) {
      const P = pal(); fundo(P.bg); motivo(P);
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
      const y = tiras('tit', c.titulo, 660, 240, { tam: 58, min: 34, maxW: 560, maxL: 3, fundo: P.tit.fundo, cor: P.tit.cor, inicio: 0.5 });
      if (tem(c.texto)) tiras('txt', c.texto, 660, y + 8, { tam: 32, min: 22, maxW: 560, maxL: 3, fundo: P.txt.fundo, cor: P.txt.cor, inicio: 1.0, peso: 400 });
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
      const fig = S.anim.figura || 'caminhao';
      const fim = sai(prog(S.d - 2, 1.8));
      if (fig === 'caminhao') { pista(620, S.lt * 200); caminhao(230 + fim * 1300, 660 + (S.fi % 2), 0.6, S.lt * 9, 'cam'); }
      else { S.ctx.fillStyle = NAVY; S.ctx.fillRect(0, 640, W, H - 640); figura(fig, 200 + fim * 1300, 668 + (S.fi % 2) * 2, 0.75, S.lt, 'figE'); }
    },
    ilustracao(c) {
      const im = imgDe(c.imagem);
      const temImg = pronta(im);
      const P = pal();
      fundo(temImg ? NAVY2 : P.bg);
      if (!temImg) motivo(P);
      const p = prog(0, 0.6);
      if (temImg) {
        const w = 700, h = 450;
        papel('quadro', 400, 330 + (1 - sai(p)) * 500, -0.035, 1, (g) => {
          g.fillStyle = '#FFFFFF'; rasgado(g, w + 34, h + 34, 61, 3); g.fill();
          semSombra(g);
          g.save(); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip();
          const z = 1.12 - 0.12 * clamp(S.lt / S.d);
          const k = Math.max(w / im.naturalWidth, h / im.naturalHeight) * z;
          g.drawImage(im, -im.naturalWidth * k / 2, -im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k);
          g.restore();
        });
      } else {
        selo(380, 330, 230, P.selo, volta(p), 'bolaI', 31);
        const fig = c.figura || S.anim.figura || 'pessoa';
        if (p > 0.3) figura(fig, 380, 545, fig === 'cobra' ? 0.95 : fig === 'arvore' ? 0.85 : fig === 'caminhao' ? 0.95 : 0.82, S.lt, 'figI');
      }
      const y = tiras('tit', c.titulo, 790, 210, { tam: 54, min: 32, maxW: 440, maxL: 3, fundo: temImg ? CREME : P.tit.fundo, cor: temImg ? NAVY : P.tit.cor, inicio: 0.5 });
      if (tem(c.texto)) tiras('txt', c.texto, 790, y + 8, { tam: 30, min: 22, maxW: 440, maxL: 4, fundo: temImg ? S.A : P.txt.fundo, cor: temImg ? S.sobre : P.txt.cor, inicio: 0.95, peso: 400 });
    }
  };

  /* ---------------- quadro completo no tempo t ---------------- */
  D.tamanhoAnim = (a) => (a && a.formato === 'vertical' ? [1080, 1920] : [1280, 720]);
  D.ESTILOS_ANIM = {
    papel: { nome: 'Recorte de papel (stop-motion)', desc: 'Colagem com textura, cara de feito à mão.' },
    plano: { nome: 'Desenho plano (estrada em recorte)', desc: 'Formas lisas nas cores da marca, movimento suave.' },
    pixel: { nome: 'Pixel art (videogame)', desc: 'Fase de jogo com barra de “Atenção”, corações e “Missão cumprida”.' },
    caderno: { nome: 'Rascunho / caderno', desc: 'Traços a lápis em folha pautada, bom para passo a passo.' },
    lousa: { nome: 'Lousa / giz', desc: 'Fundo escuro com desenho em giz, bom para treinamento.' },
    infografico: { nome: 'Infográfico animado', desc: 'Números, ícones e listas crescendo sobre grade, bom para indicadores.' },
    tipografia: { nome: 'Tipografia em movimento', desc: 'Só frases fortes, palavra por palavra, em ritmo rápido.' },
    fotos: { nome: 'Fotos da frota com animação', desc: 'Suas fotos ocupam a tela, com textos, setas e círculos de destaque.' }
  };
  let telaOff = null;
  function offscreen(w, h) { if (!telaOff) telaOff = document.createElement('canvas'); if (telaOff.width !== w || telaOff.height !== h) { telaOff.width = w; telaOff.height = h; } return telaOff; }
  let telaPx = null;
  function hudPixel(ctx, t, total, ultima) {
    const g = ctx, temLogo = S.anim.logoTodas && S.anim.logo, y = S.vert ? 270 : 20, x = S.vert ? (temLogo ? W - 120 - 330 : 60) : (temLogo ? W - 360 : 28);
    g.save(); g.font = `700 ${S.vert ? 34 : 24}px ${FONTE_PIXEL}`; g.textBaseline = 'top';
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x - 12, y - 8, 330, S.vert ? 120 : 84);
    g.fillStyle = '#FFFFFF'; g.fillText(`ATENÇÃO ${Math.round(clamp(t / total) * 10) * 10}%`, x, y);
    const bw = 300, bh = S.vert ? 22 : 16, by = y + (S.vert ? 44 : 30);
    g.fillStyle = '#333'; g.fillRect(x, by, bw, bh); g.fillStyle = S.A; g.fillRect(x, by, Math.round(bw * clamp(t / total) / 10) * 10, bh);
    const hy = by + bh + 10, hs = S.vert ? 8 : 6;
    for (let k = 0; k < 3; k++) { const hx = x + k * (hs * 9); g.fillStyle = '#E53935';
      [[1, 0], [2, 0], [4, 0], [5, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [2, 4], [3, 4], [4, 4], [3, 5]].forEach(([px, py]) => g.fillRect(hx + px * hs, hy + py * hs, hs, hs)); }
    if (ultima) {
      const pisca = Math.floor(t * 3) % 2 === 0;
      g.font = `700 ${S.vert ? 96 : 64}px ${FONTE_PIXEL}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const cy = S.vert ? 1420 : H - 90;
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, cy - (S.vert ? 80 : 50), W, S.vert ? 160 : 100);
      g.fillStyle = pisca ? '#FFD600' : '#FFFFFF'; g.fillText('MISSÃO CUMPRIDA!', W / 2, cy);
    }
    g.restore();
  }
  /* imagens e ícones soltos na cena (como no Canva). Posição em fração da tela. */
  D.retCamada = function (a, l) {
    const [w, h] = D.tamanhoAnim(a);
    const im = l.icone ? null : imgDe(l.img);
    const lw = clamp(+l.w || 0.3, 0.03, 2) * w;
    const lh = l.icone ? lw : (pronta(im) ? lw * im.naturalHeight / im.naturalWidth : lw);
    return { x: (+l.x || 0.5) * w - lw / 2, y: (+l.y || 0.5) * h - lh / 2, w: lw, h: lh };
  };
  function camadas(cena) {
    (cena.camadas || []).forEach((l, k) => {
      const im = l.icone ? imgIcone(l.icone, l.cor || '#FF5800') : imgDe(l.img);
      if (!pronta(im)) return;
      const r = D.retCamada(S.anim, l), ini = +l.ini || 0.2 + k * 0.25;
      const p = l.entrada === 'nenhuma' ? 1 : prog(ini, 0.45);
      if (p <= 0) return;
      const g = S.ctx;
      let dx = 0, dy = 0, e = 1, al = 1;
      if (l.entrada === 'desliza') dy = (1 - sai(p)) * (H - r.y + 40);
      else if (l.entrada === 'esquerda') dx = -(1 - sai(p)) * (r.x + r.w + 40);
      else if (l.entrada === 'aparece') al = p;
      else if (l.entrada !== 'nenhuma') e = volta(p);
      if (l.mov === 'flutuar') dy += Math.sin((S.lt + k) * 2.2) * H * 0.006;
      if (l.mov === 'pulsar') e *= 1 + Math.sin((S.lt + k) * 4) * 0.035;
      g.save(); g.globalAlpha = al;
      g.translate(r.x + r.w / 2 + dx, r.y + r.h / 2 + dy); g.rotate((+l.rot || 0) * Math.PI / 180); g.scale(e, e);
      if (l.moldura && !l.icone) { g.save(); sombra(g); g.fillStyle = '#FFFFFF'; const m = r.w * 0.035; g.fillRect(-r.w / 2 - m, -r.h / 2 - m, r.w + 2 * m, r.h + 2 * m); g.restore(); }
      else if (!l.icone) sombra(g);
      g.drawImage(im, -r.w / 2, -r.h / 2, r.w, r.h);
      g.restore();
    });
  }
  /* texto que a narração e a legenda usam para cada cena */
  D.textoCena = function (c) {
    if (tem(c.fala)) return String(c.fala).trim();
    return [c.titulo, c.texto].filter(tem).join('. ').trim();
  };
  /* legenda na parte de baixo, sincronizada com a cena */
  function legenda(c) {
    const txt = D.textoCena(c); if (!tem(txt)) return;
    const g = S.ctx, fs = S.vert ? 40 : 29, pad = S.vert ? 56 : 60, maxW = W - pad * 2;
    g.save(); g.font = `700 ${fs}px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const palavras = txt.split(/\s+/), linhas = []; let ln = '';
    palavras.forEach((p) => { const t = ln ? ln + ' ' + p : p; if (g.measureText(t).width > maxW && ln) { linhas.push(ln); ln = p; } else ln = t; });
    if (ln) linhas.push(ln);
    const ls = linhas.slice(0, 2);
    if (linhas.length > 2) ls[1] = ls[1].replace(/\s+\S*$/, '') + '…';
    const bh = ls.length * fs * 1.25 + 26, by = (S.vert ? H - 440 - bh : H - 20 - bh);
    g.fillStyle = 'rgba(10,37,64,.82)'; rr(g, pad - 20, by, W - (pad - 20) * 2, bh, 16); g.fill();
    g.fillStyle = '#FFFFFF';
    ls.forEach((l, k) => g.fillText(l, W / 2, by + 13 + (k + 0.5) * fs * 1.25));
    g.restore();
  }
  D.desenharAnim = function (ctx, a, t) {
    [W, H] = D.tamanhoAnim(a);
    const est = D.ESTILOS_ANIM[a.estilo] ? a.estilo : 'papel';
    FONTE = est === 'pixel' ? FONTE_PIXEL : (a.formato === 'vertical' || est !== 'papel') ? FONTE_REELS : FONTE_PADRAO;
    const cenas = a.cenas.length ? a.cenas : [D.novaCena('abertura', { titulo: a.tema })];
    const total = cenas.reduce((s, c) => s + Math.max(1, +c.duracao || 0), 0);
    t = clamp(t, 0, Math.max(0, total - 0.001));
    let acc = 0, i = 0;
    for (; i < cenas.length; i++) { const d = Math.max(1, +cenas[i].duracao || 0); if (t < acc + d) break; acc += d; }
    i = Math.min(i, cenas.length - 1);
    const cena = cenas[i], d = Math.max(1, +cena.duracao || 0);
    const A = /^#[0-9a-f]{6}$/i.test(a.cor || '') ? a.cor : '#FF5800';
    const filtro = ['pixel', 'lousa', 'caderno'].includes(est);
    // qualidade: o canvas pode ser maior (Full HD, 2K); o desenho é escalado, sem perder nitidez
    const K = ctx.canvas && ctx.canvas.width ? ctx.canvas.width / W : 1;
    const alvo = filtro ? offscreen(Math.round(W * K), Math.round(H * K)).getContext('2d') : ctx;
    alvo.setTransform(K, 0, 0, K, 0, 0);
    alvo.imageSmoothingQuality = 'high';
    S = { ctx: alvo, lt: t - acc, d, fi: Math.floor(t * PASSO), A, sobre: D.onAccent(A), anim: a, vert: a.formato === 'vertical', estilo: est, plano: !['papel', 'caderno'].includes(est), cena, idx: i };
    alvo.save();
    alvo.clearRect(0, 0, W, H);
    if (est === 'tipografia') cenaTipografia(cena, i);
    else ((S.vert ? CENAS_V : CENAS)[cena.modelo] || (S.vert ? CENAS_V : CENAS).icone)(cena);
    camadas(cena);
    if (a.logoTodas && cena.modelo !== 'encerramento') placaLogo();
    // transição: folha de papel que entra e sai
    const T = 0.45;
    const folha = (x) => papel('folha' + i, x, H / 2, -0.02, 1, (g) => { g.fillStyle = A; rasgado(g, W + 160, H + 120, 900 + i, 10); g.fill(); g.fillStyle = NAVY2; rasgado(g, W + 160, 26, 910 + i, 4); g.save(); g.translate(0, 0); g.fill(); g.restore(); });
    if (a.transicao !== 'fade') {
      if (i > 0 && S.lt < T) folha(W / 2 + sai(clamp(S.lt / T)) * (W + 200));
      if (i < cenas.length - 1 && S.lt > d - T) folha(-W / 2 - 200 + sai(clamp((S.lt - (d - T)) / T)) * (W + 200));
    }
    if (a.legendas) legenda(cena);
    grao();
    // transição suave (fade): escurece no comecinho e no fim de cada cena
    if (a.transicao === 'fade') {
      const Tf = 0.4; let op = 0;
      if (i > 0 && S.lt < Tf) op = 1 - S.lt / Tf;
      else if (i < cenas.length - 1 && S.lt > d - Tf) op = (S.lt - (d - Tf)) / Tf;
      if (op > 0) { alvo.globalAlpha = op; alvo.fillStyle = NAVY2; alvo.fillRect(0, 0, W, H); alvo.globalAlpha = 1; }
    }
    alvo.restore();
    if (filtro) {
      const off = telaOff;
      ctx.save(); ctx.setTransform(K, 0, 0, K, 0, 0);
      if (est === 'pixel') {
        const f = S.vert ? 6 : 5;
        if (!telaPx) telaPx = document.createElement('canvas');
        telaPx.width = Math.round(W / f); telaPx.height = Math.round(H / f);
        const p = telaPx.getContext('2d'); p.imageSmoothingEnabled = true; p.drawImage(off, 0, 0, telaPx.width, telaPx.height);
        ctx.imageSmoothingEnabled = false; ctx.drawImage(telaPx, 0, 0, W, H); ctx.imageSmoothingEnabled = true;
        S.ctx = ctx; hudPixel(ctx, t, total, i === cenas.length - 1);
      } else if (est === 'lousa') {
        ctx.fillStyle = '#1E3B30'; ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 0.18; ctx.globalCompositeOperation = 'screen'; ctx.drawImage(pegaTextura(), 0, 0, W, H);
        ctx.globalAlpha = 0.96; ctx.filter = 'grayscale(1) brightness(1.45) contrast(1.15)'; ctx.drawImage(off, 0, 0, W, H); ctx.filter = 'none';
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
        ctx.strokeStyle = '#6B4F2E'; ctx.lineWidth = S.vert ? 26 : 18; ctx.strokeRect(0, 0, W, H);
      } else {
        ctx.fillStyle = '#FBF8EF'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(66,133,244,.28)'; ctx.lineWidth = 2;
        for (let y = 80; y < H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(229,57,53,.45)'; ctx.beginPath(); ctx.moveTo(S.vert ? 60 : 70, 0); ctx.lineTo(S.vert ? 60 : 70, H); ctx.stroke();
        ctx.globalCompositeOperation = 'multiply'; ctx.filter = 'grayscale(1) contrast(1.25)'; ctx.drawImage(off, 0, 0, W, H); ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
      }
      ctx.restore();
    }
    return { cena: i, total };
  };

  /* ---------------- gravação de vídeo ---------------- */
  D.formatoVideo = function (comAudio) {
    if (!window.MediaRecorder) return null;
    const op = comAudio
      ? ['video/mp4;codecs=avc1.640032,mp4a.40.2', 'video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4;codecs=avc1.42E01E,opus', 'video/mp4;codecs=avc1,opus', 'video/mp4']
      : ['video/mp4;codecs=avc1.640032', 'video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    const m = op.find((x) => { try { return MediaRecorder.isTypeSupported(x); } catch (e) { return false; } });
    return m ? { mime: m, ext: m.indexOf('mp4') >= 0 ? 'mp4' : 'webm' } : null;
  };
  /* grava em tempo real (a animação toca enquanto grava) */
  D.QUALIDADES = {
    leve: { nome: 'Leve (WhatsApp)', desc: '720p · 30 qps · arquivo pequeno', alt: 720, fps: 30, mbps: 4 },
    hd: { nome: 'HD', desc: '720p · 30 qps', alt: 720, fps: 30, mbps: 8 },
    fullhd: { nome: 'Full HD', desc: '1080p · 30 qps · recomendado', alt: 1080, fps: 30, mbps: 14 },
    fullhd60: { nome: 'Full HD 60', desc: '1080p · 60 qps · mais fluido', alt: 1080, fps: 60, mbps: 20 },
    qhd: { nome: '2K', desc: '1440p · 30 qps · máxima nitidez', alt: 1440, fps: 30, mbps: 28 }
  };
  /* tamanho final do vídeo para uma qualidade (a menor medida vira a "altura" de 720/1080/1440) */
  D.tamanhoVideo = function (a, q) {
    const [w, h] = D.tamanhoAnim(a), Q = D.QUALIDADES[q] || D.QUALIDADES.fullhd;
    const k = Q.alt / Math.min(w, h);
    return [Math.round(w * k / 2) * 2, Math.round(h * k / 2) * 2, Q];
  };
  D.gravarVideo = async function (a, canvas, aoProgresso, sinal, qualidade) {
    await D.prepararAnim(a);
    const total = D.duracaoAnim(a);
    let audioCtx = null, destino = null; const fontes = []; D.avisoAudio = '';
    if (a.musica || a.narracao) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        destino = audioCtx.createMediaStreamDestination();
        const temNarr = !!a.narracao;
        const carregar = async (src) => audioCtx.decodeAudioData(await (await fetch(src)).arrayBuffer());
        if (a.musica) try {
          const dec = await carregar(a.musica);
          const ganho = audioCtx.createGain();
          const vol = (a.volume == null ? 0.8 : +a.volume) * (temNarr ? 0.4 : 1); // abaixa a música sob a narração
          ganho.gain.value = vol;
          const f = audioCtx.createBufferSource(); f.buffer = dec; f.loop = true; f.connect(ganho); ganho.connect(destino);
          const fimFade = audioCtx.currentTime + total;
          ganho.gain.setValueAtTime(vol, Math.max(audioCtx.currentTime, fimFade - 1.5));
          ganho.gain.linearRampToValueAtTime(0.0001, fimFade);
          fontes.push(f);
        } catch (e) { console.warn('música não carregou', e); D.avisoAudio = 'A música não pôde ser lida e ficou fora do vídeo.'; }
        if (a.narracao) try {
          const dec = await carregar(a.narracao);
          const ganho = audioCtx.createGain(); ganho.gain.value = a.volNarr == null ? 1 : +a.volNarr;
          const f = audioCtx.createBufferSource(); f.buffer = dec; f.connect(ganho); ganho.connect(destino);
          fontes.push(f);
        } catch (e) { console.warn('narração não carregou', e); D.avisoAudio = 'A narração não pôde ser lida e ficou fora do vídeo. Gere a narração de novo.'; }
        if (!fontes.length) { audioCtx.close(); audioCtx = null; destino = null; }
      } catch (e) { console.warn('áudio não carregou', e); if (audioCtx) try { audioCtx.close(); } catch (er) { /* ok */ } audioCtx = null; destino = null; }
    }
    const fmt = D.formatoVideo(!!destino);
    if (!fmt) throw new Error('Este navegador não grava vídeo. Use o Chrome ou o Edge atualizados.');
    const [vw, vh, Q] = D.tamanhoVideo(a, qualidade);
    const origW = canvas.width, origH = canvas.height;
    canvas.width = vw; canvas.height = vh;
    const fluxo = canvas.captureStream(Q.fps);
    if (destino) destino.stream.getAudioTracks().forEach((tr) => fluxo.addTrack(tr));
    const rec = new MediaRecorder(fluxo, { mimeType: fmt.mime, videoBitsPerSecond: Q.mbps * 1000000, audioBitsPerSecond: 192000 });
    const pedacos = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) pedacos.push(e.data); };
    const ctx = canvas.getContext('2d');
    D.desenharAnim(ctx, a, 0);
    const fim = new Promise((res) => { rec.onstop = res; });
    rec.start(500);
    if (fontes.length) { if (audioCtx.state === "suspended") await audioCtx.resume(); fontes.forEach((f) => { try { f.start(); } catch (e) {} }); }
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
    fontes.forEach((f) => { try { f.stop(); } catch (e) {} });
    if (audioCtx) audioCtx.close();
    fluxo.getTracks().forEach((tr) => tr.stop());
    canvas.width = origW; canvas.height = origH;
    if (sinal && sinal.cancelado) return null;
    return { blob: new Blob(pedacos, { type: fmt.mime.split(';')[0] }), ext: fmt.ext };
  };

  /* miniatura (imagem) de uma animação */
  D.miniaturaAnim = function (a, t) {
    const [w, h] = D.tamanhoAnim(a);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    D.desenharAnim(c.getContext('2d'), a, t == null ? 1.8 : t);
    const m = document.createElement('canvas'); m.width = 480; m.height = 270;
    const g = m.getContext('2d');
    if (h > w) { g.fillStyle = '#0A2540'; g.fillRect(0, 0, 480, 270); const k = 270 / h; g.drawImage(c, (480 - w * k) / 2, 0, w * k, 270); }
    else g.drawImage(c, 0, 0, 480, 270);
    return m.toDataURL('image/jpeg', 0.8);
  };
})();
