/* =========================================================
   EXPORTAÇÕES: PowerPoint (.pptx), Roteiro e Quiz (Word .docx)
   Bibliotecas embutidas na pasta vendor (funcionam sem internet).
   ========================================================= */
(function () {
  const D = (window.DSS = window.DSS || {});
  const tem = (s) => s != null && String(s).trim() !== '';

  function script(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Não carregou ' + src)); document.head.appendChild(s); });
  }
  let libPptx = null, libDocx = null;
  const carregarPptx = () => libPptx || (libPptx = script('vendor/pptxgen.bundle.js'));
  const carregarDocx = () => libDocx || (libDocx = script('vendor/docx.iife.js'));
  let libZip = null;
  const carregarZip = () => libZip || (libZip = script('vendor/jszip.min.js'));

  /* ---------------- PowerPoint animado: transição e entrada dos elementos ----------------
     Acrescenta ao .pptx gerado, em cada slide, uma transição suave e a entrada em sequência
     (efeito "Esmaecer", automático) de títulos, cards, imagens e tabelas. O rodapé fica parado. */
  const RODAPE_EMU = 6200000, LARGO = 12000000, ALTO = 5500000;
  async function animarPptx(blob, tempos) {
    await carregarZip();
    const zip = await window.JSZip.loadAsync(blob);
    const nomes = Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n));
    for (const nome of nomes) {
      let xml = await zip.file(nome).async('string');
      if (xml.indexOf('<p:timing') >= 0) continue;
      const doc = new DOMParser().parseFromString(xml, 'application/xml');
      const arvore = doc.getElementsByTagName('p:spTree')[0];
      if (!arvore) continue;
      const alvos = [];
      Array.from(arvore.children).forEach((el) => {
        const tipo = el.tagName;
        if (!['p:sp', 'p:pic', 'p:graphicFrame'].includes(tipo)) return;
        const c = el.getElementsByTagName('p:cNvPr')[0];
        const off = el.getElementsByTagName('a:off')[0];
        const ext = el.getElementsByTagName('a:ext')[0];
        if (!c || !off) return;
        const y = +off.getAttribute('y') || 0, cx = ext ? +ext.getAttribute('cx') : 0, cy = ext ? +ext.getAttribute('cy') : 0;
        if (y >= RODAPE_EMU) return;                 // rodapé
        if (cx >= LARGO && cy >= ALTO) return;       // imagem de fundo
        alvos.push({ id: c.getAttribute('id'), tipo });
      });
      let tn = 5;
      const efeitos = alvos.map((a, k) => {
        const id = tn; tn += 3;
        const atraso = Math.min(2400, 150 + k * 170);
        return `<p:par><p:cTn id="${id}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="${k ? 'withEffect' : 'afterEffect'}"><p:stCondLst><p:cond delay="${k ? atraso : 150}"/></p:stCondLst><p:childTnLst>`
          + `<p:set><p:cBhvr><p:cTn id="${id + 1}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="${a.id}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>`
          + `<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="${id + 2}" dur="500"/><p:tgtEl><p:spTgt spid="${a.id}"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par>`;
      }).join('');
      const blds = alvos.map((a) => (a.tipo === 'p:sp' ? `<p:bldP spid="${a.id}" grpId="0" animBg="1"/>` : a.tipo === 'p:graphicFrame' ? `<p:bldGraphic spid="${a.id}" grpId="0"><p:bldAsOne/></p:bldGraphic>` : '')).join('');
      const timing = alvos.length ? `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst><p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst><p:par><p:cTn id="4" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>${efeitos}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst>${blds ? `<p:bldLst>${blds}</p:bldLst>` : ''}</p:timing>` : '';
      const num = +((/slide(\d+)\.xml$/.exec(nome) || [])[1]) || 1;
      const adv = tempos && tempos[num - 1] ? ` advTm="${tempos[num - 1]}"` : '';
      const transicao = `<p:transition spd="med"${adv}><p:fade/></p:transition>`;
      xml = xml.replace(/<\/p:sld>\s*$/, transicao + timing + '</p:sld>');
      zip.file(nome, xml);
    }
    return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', compression: 'DEFLATE' });
  }

  /* ---------------- imagens via canvas ---------------- */
  const carregarImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('imagem')); im.src = src; });
  const svgUrl = (svg, w, h) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('width="100%" height="100%"', `width="${w}" height="${h}"`));
  function desenharCover(g, im, x, y, w, h) {
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
    const k = Math.max(w / iw, h / ih);
    const dw = iw * k, dh = ih * k;
    g.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }
  /* quadro com fundo + polígono de recorte (frações) + foto/arte em "cover" */
  async function compor(w, h, fundo, poli, fonte, escala, extra) {
    const c = document.createElement('canvas');
    c.width = Math.round(w * escala); c.height = Math.round(h * escala);
    const g = c.getContext('2d');
    g.scale(escala, escala);
    g.fillStyle = fundo; g.fillRect(0, 0, w, h);
    g.save();
    if (poli) { g.beginPath(); poli.forEach(([px, py], i) => (i ? g.lineTo(px * w, py * h) : g.moveTo(px * w, py * h))); g.closePath(); g.clip(); }
    const im = await carregarImg(fonte);
    desenharCover(g, im, 0, 0, w, h);
    g.restore();
    if (extra) extra(g, w, h);
    return c.toDataURL('image/jpeg', 0.88);
  }
  async function iconePng(nome, cor) {
    if (!D.ICONS[nome]) return null;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="192" height="192" fill="none" stroke="${cor}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${D.ICONS[nome]}</svg>`;
    const im = await carregarImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    const c = document.createElement('canvas'); c.width = c.height = 192;
    c.getContext('2d').drawImage(im, 0, 0, 192, 192);
    return c.toDataURL('image/png');
  }
  async function tamanho(src) { const im = await carregarImg(src); return { w: im.naturalWidth || 1, h: im.naturalHeight || 1 }; }
  const semData = (d) => String(d).replace(/^data:/, '');

  /* ================= POWERPOINT ================= */
  const X = (px) => +(px / 96).toFixed(3);       // 1280 px = 13,333 pol.
  const PT = (px) => Math.round(px * 0.75 * 10) / 10; // px do slide → pontos
  const C = (hex) => String(hex).replace('#', '').toUpperCase();
  let NAVY = '0F345A', NAVY2 = '0A2540', TXT = '12233A', TXT2 = '5B6472', FUNDO = 'F3F5F9', LINHA = 'D5DCE6', TIT = '0F345A', CARD = 'FFFFFF', CLARO = 'BFD3E6', RODAPE = 'FFFFFF', FTIT = 'Calibri';
  let FONTE = 'Calibri';
  function aplicarTema(v) {
    NAVY = C(v.escuro); NAVY2 = C(v.escuro2); TXT = C(v.texto); TXT2 = C(v.texto2); FUNDO = C(v.fundo); LINHA = C(v.linha);
    TIT = C(v.titulo); CARD = C(v.card); CLARO = C(v.claro); RODAPE = C(v.rodape); FONTE = v.fontePpt; FTIT = v.fonteTitPpt;
  }

  function runs(texto, base) {
    const partes = String(texto == null ? '' : texto).split(/(\[PREENCHER\])/);
    return partes.filter((t) => t !== '').map((t) => ({
      text: t,
      options: t === '[PREENCHER]' ? Object.assign({}, base, { color: 'C24100', bold: true, highlight: 'FFE3D1' }) : Object.assign({}, base)
    }));
  }
  const V = (s) => (tem(s) ? String(s).trim() : '[PREENCHER]');

  D.exportarPPTX = async function (p, aoProgresso, opcoes) {
    await carregarPptx();
    const pptx = new window.PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE';
    pptx.title = 'DSS - ' + (p.tema || '');
    pptx.company = 'SSMA';
    pptx.theme = { headFontFace: FONTE, bodyFontFace: FONTE };
    const tema = D.visual(p);
    aplicarTema(tema);
    pptx.theme = { headFontFace: FTIT, bodyFontFace: FONTE };
    const ac = tema.acento, AC = C(ac), SOBRE = C(D.onAccent(ac));
    const all = D.allSlides(p);
    const total = all.length;
    const arteInfo = D.arteUrl(p);
    const arte = arteInfo.svg ? svgUrl(arteInfo.svg, 800, 656) : arteInfo.img;
    const livre = p.modo === 'livre';
    const logo = p.logo ? Object.assign({ data: p.logo }, await tamanho(p.logo)) : null;
    const S = pptx.ShapeType;

    const txt = (sl, texto, o) => {
      const base = { fontFace: o.tit ? FTIT : FONTE, fontSize: PT(o.size || 24), color: o.color || TXT, bold: !!o.bold, italic: !!o.italic, charSpacing: o.spacing };
      const r = Array.isArray(texto) ? texto : runs(texto, base);
      sl.addText(r, { x: X(o.x), y: X(o.y), w: X(o.w), h: X(o.h), align: o.align || 'left', valign: o.valign || 'top', margin: 0, fit: 'shrink', lineSpacingMultiple: o.ls || 1.0, paraSpaceAfter: o.psa || 0 });
    };
    const ret = (sl, x, y, w, h, cor, extra) => sl.addShape(S.rect, Object.assign({ x: X(x), y: X(y), w: X(w), h: X(h), fill: { color: cor }, line: { color: cor, width: 0 } }, extra || {}));
    const marca = (sl, x, y) => ret(sl, x, y, 64, 9, AC);

    function rodape(sl, i) {
      ret(sl, 0, 656, 1280, 64, RODAPE);
      sl.addShape(S.line, { x: 0, y: X(656), w: X(1280), h: 0, line: { color: LINHA, width: 0.75 } });
      txt(sl, D.rodapeTexto(p), { x: 72, y: 656, w: 560, h: 64, size: 20, bold: true, color: TIT, valign: 'middle' });
      txt(sl, `${i + 1} / ${total}`, { x: 580, y: 656, w: 120, h: 64, size: 20, bold: true, color: TXT2, align: 'center', valign: 'middle' });
      if (logo) {
        const k = Math.min(200 / logo.w, 44 / logo.h);
        const w = logo.w * k, h = logo.h * k;
        sl.addImage({ data: semData(logo.data), x: X(1208 - w), y: X(656 + (64 - h) / 2), w: X(w), h: X(h) });
      }
      ret(sl, 0, 714, 1280 * (i + 1) / total, 6, AC);
    }
    function cabecalho(sl, s, padrao, compacto) {
      const top = compacto ? 36 : 52;
      marca(sl, 72, top);
      txt(sl, (tem(s.sobretitulo) ? s.sobretitulo : p.tema || '').toUpperCase(), { x: 72, y: top + 22, w: 1136, h: 28, size: 22, bold: true, color: TXT2, spacing: 2 });
      const t = tem(s.titulo) ? s.titulo : padrao || '[PREENCHER]';
      const n = String(t).length;
      txt(sl, t, { x: 72, y: top + 54, w: 1136, h: compacto ? 50 : 130, size: compacto ? 36 : n > 60 ? 40 : n > 38 ? 50 : 60, bold: true, color: TIT, ls: 0.95, tit: true });
    }

    for (let i = 0; i < total; i++) {
      if (aoProgresso) aoProgresso(i + 1, total);
      const s = all[i];
      const sl = pptx.addSlide();
      sl.background = { color: FUNDO };
      const fala = D.falaDoSlide(p, i);
      sl.addNotes(fala == null ? 'Sem narração: só música de fundo.' : D.paraFala(fala, p).texto);

      switch (s.formato) {
        case 'capa': {
          sl.background = { color: NAVY2 };
          const img = await compor(768, 656, tema.escuro2, [[0.22, 0], [1, 0], [1, 1], [0, 1]], p.fotoCapa || arte, 2);
          sl.addImage({ data: semData(img), x: X(512), y: 0, w: X(768), h: X(656) });
          marca(sl, 72, 70);
          if (livre) {
            txt(sl, (p.categoria || 'Apresentação').toUpperCase(), { x: 72, y: 95, w: 600, h: 30, size: 20, bold: true, color: CLARO, spacing: 3 });
            const nt = String(p.tema || '').length;
            txt(sl, V(p.tema), { x: 72, y: 136, w: 600, h: 250, size: nt > 70 ? 48 : nt > 40 ? 60 : 72, bold: true, color: 'FFFFFF', ls: 0.95, tit: true });
            if (tem(p.subtitulo)) txt(sl, p.subtitulo, { x: 72, y: 396, w: 540, h: 100, size: 32, bold: true, color: AC, tit: true });
            txt(sl, [p.autor, p.data].filter(tem).join(' · '), { x: 72, y: 510, w: 560, h: 34, size: 22, color: 'D5DCE6' });
            break;
          }
          txt(sl, (D.TIPOS[p.tipo] || '').toUpperCase(), { x: 72, y: 95, w: 600, h: 30, size: 20, bold: true, color: CLARO, spacing: 3 });
          txt(sl, 'DIÁLOGO DE\nSEGURANÇA\nSEMANAL', { x: 72, y: 136, w: 600, h: 230, size: 72, bold: true, color: 'FFFFFF', ls: 0.9 });
          const nt = String(p.tema || '').length;
          txt(sl, V(p.tema), { x: 72, y: 386, w: 520, h: 110, size: nt > 60 ? 26 : nt > 34 ? 32 : 40, bold: true, color: AC });
          txt(sl, D.semanaTexto(p), { x: 72, y: 510, w: 560, h: 34, size: 22, color: 'D5DCE6' });
          break;
        }
        case 'foto': {
          const [er, eg, eb] = [1, 3, 5].map((k) => parseInt(tema.escuro2.slice(k, k + 2), 16));
          const img = await compor(1280, 656, tema.escuro, null, s.foto || arte, 1.5, (g, w) => {
            const gr = g.createLinearGradient(0, 0, w, 0);
            gr.addColorStop(0, `rgba(${er},${eg},${eb},.94)`); gr.addColorStop(0.38, `rgba(${er},${eg},${eb},.86)`);
            gr.addColorStop(0.72, `rgba(${er},${eg},${eb},.15)`); gr.addColorStop(1, `rgba(${er},${eg},${eb},0)`);
            g.fillStyle = gr; g.fillRect(0, 0, w, 656);
          });
          sl.addImage({ data: semData(img), x: 0, y: 0, w: X(1280), h: X(656) });
          marca(sl, 72, 190);
          txt(sl, (tem(s.sobretitulo) ? s.sobretitulo : p.tema || '').toUpperCase(), { x: 72, y: 214, w: 600, h: 28, size: 22, bold: true, color: CLARO, spacing: 2 });
          const n = String(s.titulo || '').length;
          txt(sl, V(s.titulo), { x: 72, y: 248, w: 600, h: 150, size: n > 50 ? 40 : n > 30 ? 50 : 62, bold: true, color: 'FFFFFF', ls: 0.95 });
          if (tem(s.frase)) txt(sl, s.frase, { x: 72, y: 410, w: 600, h: 160, size: 28, color: 'E9EEF5', ls: 1.15 });
          if (!s.foto) txt(sl, '[PREENCHER] foto', { x: 1000, y: 20, w: 260, h: 30, size: 18, bold: true, color: 'FFFFFF', align: 'right' });
          break;
        }
        case 'mensagem': {
          sl.background = { color: NAVY };
          txt(sl, '“', { x: 80, y: 20, w: 240, h: 260, size: 300, bold: true, color: AC });
          txt(sl, (tem(s.sobretitulo) ? s.sobretitulo : p.tema || '').toUpperCase(), { x: 120, y: 250, w: 1020, h: 30, size: 22, bold: true, color: CLARO, spacing: 2 });
          const n = String(s.frase || '').length;
          txt(sl, V(s.frase), { x: 120, y: 290, w: 1020, h: 230, size: n > 130 ? 38 : n > 70 ? 48 : 60, bold: true, color: 'FFFFFF', ls: 1.05 });
          if (tem(s.titulo)) txt(sl, s.titulo, { x: 120, y: 530, w: 1020, h: 34, size: 24, color: 'D5DCE6' });
          marca(sl, 120, 575);
          break;
        }
        case 'cards': {
          cabecalho(sl, s);
          const bl = s.blocos.slice(0, D.LIMITES.blocos);
          const n = bl.length || 1, gap = 28, top = 240, alt = 384;
          const w = n === 1 ? 900 : (1136 - gap * (n - 1)) / n;
          for (let k = 0; k < bl.length; k++) {
            const b = bl[k], x = 72 + k * (w + gap);
            ret(sl, x, top, w, alt, CARD, { shadow: { type: 'outer', color: '0F345A', opacity: 0.12, blur: 8, offset: 3, angle: 90 } });
            ret(sl, x, top, w, 8, AC);
            let y = top + 30;
            if (b.icone) { const ic = await iconePng(b.icone, ac); if (ic) { sl.addImage({ data: semData(ic), x: X(x + 30), y: X(y), w: X(56), h: X(56) }); y += 72; } }
            const pad = n === 4 ? 22 : 30;
            const um = n === 1;
            const r = [];
            const vazio = !tem(b.titulo) && !tem(b.texto);
            if (vazio) r.push(...runs('[PREENCHER]', { fontFace: FONTE, fontSize: PT(30) }));
            if (tem(b.titulo)) r.push({ text: um ? b.titulo.toUpperCase() : b.titulo, options: { fontFace: FONTE, fontSize: PT(um ? 30 : n === 4 ? 29 : 34), bold: true, color: um ? TXT2 : TIT, breakLine: tem(b.texto), paraSpaceAfter: 8 } });
            if (tem(b.texto)) r.push(...runs(b.texto, { fontFace: FONTE, fontSize: PT(um ? 40 : n === 4 ? 24 : 27), color: um ? TIT : TXT2, bold: um }));
            sl.addText(r, { x: X(x + pad), y: X(y), w: X(w - pad * 2), h: X(top + alt - y - 24), valign: um ? 'middle' : 'top', margin: 0, fit: 'shrink' });
          }
          break;
        }
        case 'passos': {
          cabecalho(sl, s);
          const bl = s.blocos.slice(0, D.LIMITES.blocos);
          const n = bl.length || 1, gap = 26, w = (1136 - gap * (n - 1)) / n;
          ret(sl, 112, 294, 1056, 4, LINHA);
          bl.forEach((b, k) => {
            const x = 72 + k * (w + gap);
            sl.addShape(S.ellipse, { x: X(x - 8), y: X(250 - 8), w: X(92), h: X(92), fill: { color: FUNDO }, line: { color: FUNDO, width: 0 } });
            sl.addShape(S.ellipse, { x: X(x), y: X(250), w: X(76), h: X(76), fill: { color: AC }, line: { color: AC, width: 0 } });
            txt(sl, String(k + 1), { x, y: 250, w: 76, h: 76, size: 38, bold: true, color: SOBRE, align: 'center', valign: 'middle' });
            const r = runs(V(b.titulo), { fontFace: FONTE, fontSize: PT(33), bold: true, color: TIT, paraSpaceAfter: 8 });
            if (tem(b.texto)) { r[r.length - 1].options.breakLine = true; r.push(...runs(b.texto, { fontFace: FONTE, fontSize: PT(26), color: TXT2 })); }
            sl.addText(r, { x: X(x), y: X(348), w: X(w), h: X(260), valign: 'top', margin: 0, fit: 'shrink' });
          });
          break;
        }
        case 'numero': {
          cabecalho(sl, s);
          const r = runs(V(s.numero), { fontFace: FONTE, fontSize: PT(tem(s.numero) ? 190 : 56), bold: true, color: AC });
          if (tem(s.unidade)) r.push({ text: ' ' + s.unidade, options: { fontFace: FONTE, fontSize: PT(60), bold: true, color: AC } });
          sl.addText(r, { x: X(72), y: X(250), w: X(tem(s.frase) ? 640 : 1100), h: X(210), valign: 'bottom', margin: 0, fit: 'shrink' });
          txt(sl, V(s.legenda), { x: 72, y: 470, w: tem(s.frase) ? 640 : 1100, h: 120, size: 34, bold: true, color: TIT });
          if (tem(s.frase)) { ret(sl, 760, 330, 6, 180, AC); txt(sl, s.frase, { x: 792, y: 330, w: 416, h: 220, size: 30, color: TXT2, ls: 1.1 }); }
          break;
        }
        case 'grafico': {
          cabecalho(sl, s);
          const it = s.itens.slice(0, D.LIMITES.itensGrafico);
          const vals = it.map((i2) => D.numVal(i2.valor)).filter((v) => !isNaN(v));
          const max = Math.max(1, ...vals.map(Math.abs));
          const h = it.length >= 5 ? 38 : 46, gap = it.length >= 5 ? 12 : 22;
          const altura = it.length * h + (it.length - 1) * gap + (tem(s.frase) ? 50 : 0);
          let y = 240 + (384 - altura) / 2;
          const trilho = 752;
          it.forEach((i2) => {
            txt(sl, V(i2.rotulo), { x: 72, y, w: 360, h, size: 27, bold: true, color: TIT, align: 'right', valign: 'middle' });
            const v = D.numVal(i2.valor);
            const bw = isNaN(v) ? 0 : Math.max(0.015, Math.abs(v) / max) * 0.82 * trilho;
            if (bw) ret(sl, 456, y, bw, h, AC);
            txt(sl, tem(i2.valor) ? i2.valor + (tem(s.unidade) ? ' ' + s.unidade : '') : '[PREENCHER]', { x: 456 + bw + 14, y, w: 240, h, size: 30, bold: true, color: TXT, valign: 'middle' });
            y += h + gap;
          });
          if (tem(s.frase)) txt(sl, s.frase, { x: 456, y: y + 4, w: 752, h: 40, size: 22, color: TXT2 });
          break;
        }
        case 'anexo': {
          cabecalho(sl, s, D.ANEXO_TIPOS[s.anexoTipo] || 'Documento', true);
          if (s.anexo) {
            const t = await tamanho(s.anexo);
            const k = Math.min(1136 / t.w, 490 / t.h);
            const w = t.w * k, h = t.h * k;
            sl.addImage({ data: semData(s.anexo), x: X(72 + (1136 - w) / 2), y: X(150 + (490 - h) / 2), w: X(w), h: X(h) });
          } else {
            sl.addShape(S.rect, { x: X(72), y: X(150), w: X(1136), h: X(490), fill: { color: FUNDO }, line: { color: LINHA, width: 2, dashType: 'dash' } });
            txt(sl, '[PREENCHER] Envie a imagem ou o PDF do documento', { x: 72, y: 150, w: 1136, h: 490, size: 24, color: TXT2, align: 'center', valign: 'middle' });
          }
          break;
        }
        case 'violacoes': {
          cabecalho(sl, s, 'Violações por filial');
          const fil = s.filiais.slice(0, D.LIMITES.filiais), tipos = s.tipos.slice(0, D.LIMITES.tipos);
          const soma = (arr) => (arr.some((v) => isNaN(D.numVal(v))) ? '—' : String(arr.reduce((a, v) => a + D.numVal(v), 0)).replace('.', ','));
          const cel = (t, o) => ({ text: runs(t, Object.assign({ fontFace: FONTE, fontSize: 16 }, o || {})), options: Object.assign({ align: 'center', valign: 'middle' }, o && o.cell) });
          const cab = { bold: true, color: 'FFFFFF', cell: { fill: { color: NAVY } } };
          const linhas = [[cel('Tipo de violação', { bold: true, color: 'FFFFFF', cell: { fill: { color: NAVY }, align: 'left' } }), ...fil.map((f) => cel(V(f.nome), cab)), cel('Total', { bold: true, color: SOBRE, cell: { fill: { color: AC } } })]];
          tipos.forEach((t, r) => linhas.push([cel(V(t), { cell: { align: 'left', fill: { color: 'FFFFFF' } } }), ...fil.map((f) => cel(V(f.qtds[r]), { bold: true, cell: { fill: { color: 'FFFFFF' } } })), cel(soma(fil.map((f) => f.qtds[r])), { bold: true, color: NAVY, cell: { fill: { color: 'FFF4ED' } } })]));
          linhas.push([cel('Total da filial', { bold: true, color: NAVY, cell: { align: 'left', fill: { color: 'E9EEF5' } } }), ...fil.map((f) => cel(soma(f.qtds.slice(0, tipos.length)), { bold: true, color: NAVY, cell: { fill: { color: 'E9EEF5' } } })), cel(soma([].concat(...fil.map((f) => f.qtds.slice(0, tipos.length)))), { bold: true, color: NAVY, cell: { fill: { color: 'FFF4ED' } } })]);
          const w0 = 1136 * 0.34, wt = 1136 * 0.12, wf = (1136 - w0 - wt) / Math.max(1, fil.length);
          sl.addTable(linhas, { x: X(72), y: X(210), w: X(1136), colW: [X(w0), ...fil.map(() => X(wf)), X(wt)], rowH: X(44), border: { type: 'solid', pt: 0.75, color: LINHA }, fontFace: FONTE, margin: 0.06 });
          txt(sl, 'Quantidade de ocorrências por tipo. Totais calculados a partir dos números digitados.', { x: 72, y: 210 + 44 * (tipos.length + 2) + 10, w: 1136, h: 26, size: 16, color: TXT2 });
          break;
        }
        case 'naoanunciadas': {
          cabecalho(sl, s, 'Não Anunciadas');
          const ds = s.na.desvios.filter(tem);
          const areaK = ds.length ? (1136 - 40) * 1.4 / 2.4 : 1136;
          const kw = (areaK - 44) / 3;
          [[s.na.realizadas, 'inspeções realizadas', NAVY], [s.na.conformes, 'sem desvio', '2E7D32'], [s.na.desvio, 'com desvio', AC]].forEach(([v, l, cor], k) => {
            const x = 72 + k * (kw + 22);
            ret(sl, x, 240, kw, 384, 'FFFFFF'); ret(sl, x, 240, kw, 8, cor);
            const r = runs(V(v), { fontFace: FONTE, fontSize: PT(tem(v) ? 100 : 22), bold: true, color: NAVY, breakLine: true });
            r[r.length - 1].options.breakLine = true;
            r.push({ text: l, options: { fontFace: FONTE, fontSize: PT(25), color: TXT2 } });
            sl.addText(r, { x: X(x + 10), y: X(260), w: X(kw - 20), h: X(344), align: 'center', valign: 'middle', margin: 0, fit: 'shrink' });
          });
          if (ds.length) {
            const x = 72 + areaK + 40, w = 1136 - areaK - 40;
            ret(sl, x, 240, w, 384, 'FFFFFF'); ret(sl, x, 240, 8, 384, AC);
            const r = [{ text: 'Principais desvios encontrados', options: { fontFace: FONTE, fontSize: PT(27), bold: true, color: NAVY, breakLine: true, paraSpaceAfter: 10 } }];
            ds.forEach((d, k) => r.push({ text: d, options: { fontFace: FONTE, fontSize: PT(25), color: TXT, bullet: true, breakLine: k < ds.length - 1, paraSpaceAfter: 6 } }));
            sl.addText(r, { x: X(x + 32), y: X(266), w: X(w - 56), h: X(340), valign: 'top', margin: 0, fit: 'shrink' });
          }
          break;
        }
        case 'secao': {
          sl.background = { color: NAVY };
          ret(sl, 1254, 0, 26, 656, AC);
          const n = p.slides.slice(0, i - 1).filter((x) => x.formato === 'secao').length;
          txt(sl, tem(s.numero) ? s.numero : String(n + 1).padStart(2, '0'), { x: 110, y: 150, w: 600, h: 170, size: 170, bold: true, color: AC, tit: true });
          const nt = String(s.titulo || '').length;
          txt(sl, V(s.titulo), { x: 110, y: 330, w: 1060, h: 170, size: nt > 46 ? 46 : nt > 26 ? 60 : 76, bold: true, color: 'FFFFFF', tit: true });
          if (tem(s.frase)) txt(sl, s.frase, { x: 110, y: 505, w: 900, h: 100, size: 30, color: CLARO });
          break;
        }
        case 'texto_imagem': {
          cabecalho(sl, s);
          const esq = s.lado === 'esquerda';
          const xT = esq ? 72 + 568 + 48 : 72, xI = esq ? 72 : 72 + 544 + 48;
          const nf = String(s.frase || '').length;
          txt(sl, V(s.frase), { x: xT, y: 240, w: 544, h: 384, size: nf > 320 ? 21 : nf > 200 ? 25 : 30, color: TXT, valign: 'middle', ls: 1.15 });
          const img = await compor(568, 384, tema.escuro, null, s.foto || arte, 2);
          sl.addImage({ data: semData(img), x: X(xI), y: X(240), w: X(568), h: X(384) });
          break;
        }
        case 'duas_colunas': {
          cabecalho(sl, s);
          const w = (1136 - 32) / 2;
          s.blocos.slice(0, 2).forEach((b, k) => {
            const x = 72 + k * (w + 32);
            ret(sl, x, 240, w, 384, CARD); ret(sl, x, 240, w, 10, k ? NAVY : AC);
            const it = String(b.texto || '').split('\n').map((t) => t.trim()).filter(Boolean);
            const r = runs(V(b.titulo), { fontFace: FTIT, fontSize: PT(36), bold: true, color: TIT, paraSpaceAfter: 12 });
            r[r.length - 1].options.breakLine = true;
            (it.length ? it : ['[PREENCHER]']).forEach((t, j, arr) => r.push(...runs(t, { fontFace: FONTE, fontSize: PT(26), color: TXT, bullet: true, breakLine: j < arr.length - 1, paraSpaceAfter: 6 })));
            sl.addText(r, { x: X(x + 34), y: X(270), w: X(w - 68), h: X(340), valign: 'top', margin: 0, fit: 'shrink' });
          });
          break;
        }
        case 'lista': {
          cabecalho(sl, s);
          const it = String(s.frase || '').split('\n').map((t) => t.trim()).filter(Boolean);
          const itens = it.length ? it : ['[PREENCHER]'];
          const duas = itens.length > 5, metade = Math.ceil(itens.length / 2);
          const grupos = duas ? [itens.slice(0, metade), itens.slice(metade)] : [itens];
          const tam = itens.length > 10 ? 24 : duas ? 27 : 32;
          grupos.forEach((g, k) => {
            const r = [];
            g.forEach((t, j) => r.push(...runs(t, { fontFace: FONTE, fontSize: PT(tam), color: TXT, bullet: { code: '25A0' }, breakLine: j < g.length - 1, paraSpaceAfter: 10 })));
            sl.addText(r, { x: X(72 + k * 592), y: X(240), w: X(duas ? 544 : 1136), h: X(390), valign: 'top', margin: 0, fit: 'shrink' });
          });
          break;
        }
        case 'linha_tempo': {
          cabecalho(sl, s);
          const bl = s.blocos.slice(0, 6), n = bl.length || 1, gap = 20, w = (1136 - gap * (n - 1)) / n;
          ret(sl, 72, 270, 1136, 6, LINHA);
          bl.forEach((b, k) => {
            const x = 72 + k * (w + gap);
            sl.addShape(S.ellipse, { x: X(x), y: X(258), w: X(30), h: X(30), fill: { color: AC }, line: { color: FUNDO, width: 4 } });
            const r = runs(V(b.titulo), { fontFace: FTIT, fontSize: PT(n > 4 ? 26 : 30), bold: true, color: AC, paraSpaceAfter: 6 });
            if (tem(b.texto)) { r[r.length - 1].options.breakLine = true; r.push(...runs(b.texto, { fontFace: FONTE, fontSize: PT(n > 4 ? 21 : 24), color: TXT })); }
            sl.addText(r, { x: X(x), y: X(310), w: X(w), h: X(300), valign: 'top', margin: 0, fit: 'shrink' });
          });
          break;
        }
        case 'imagem': {
          sl.background = { color: NAVY2 };
          if (s.foto && s.lado === 'contem') {
            const t = await tamanho(s.foto); const k = Math.min(1280 / t.w, 656 / t.h); const w = t.w * k, h = t.h * k;
            sl.addImage({ data: semData(s.foto), x: X((1280 - w) / 2), y: X((656 - h) / 2), w: X(w), h: X(h) });
          } else {
            const img = await compor(1280, 656, tema.escuro2, null, s.foto || arte, 1.5);
            sl.addImage({ data: semData(img), x: 0, y: 0, w: X(1280), h: X(656) });
          }
          if (tem(s.titulo) || tem(s.frase)) {
            ret(sl, 0, 520, 1280, 136, NAVY2, { fill: { color: NAVY2, transparency: 20 } });
            if (tem(s.titulo)) txt(sl, s.titulo, { x: 72, y: 534, w: 1136, h: 56, size: 46, bold: true, color: 'FFFFFF', tit: true });
            if (tem(s.frase)) txt(sl, s.frase, { x: 72, y: tem(s.titulo) ? 594 : 548, w: 1136, h: 50, size: 26, color: 'FFFFFF' });
          }
          break;
        }
        case 'tabela': {
          cabecalho(sl, s);
          const t = s.tabela, muitas = t.linhas.length > 7 || t.cab.length > 5;
          const fs = muitas ? 14 : 18;
          const linhas = [t.cab.map((c) => ({ text: c || '', options: { bold: true, color: 'FFFFFF', fill: { color: NAVY }, fontFace: FONTE, fontSize: fs } }))];
          t.linhas.forEach((l, r) => linhas.push(l.map((c) => ({ text: c || '', options: { color: TXT, fill: { color: r % 2 ? FUNDO : CARD }, fontFace: FONTE, fontSize: fs } }))));
          sl.addTable(linhas, { x: X(72), y: X(210), w: X(1136), colW: t.cab.map(() => X(1136 / t.cab.length)), border: { type: 'solid', pt: 0.75, color: LINHA }, margin: 0.08, autoPage: false });
          break;
        }
        case 'encerramento': {
          sl.background = { color: NAVY2 };
          const img = await compor(640, 656, tema.escuro2, [[0.28, 0], [1, 0], [1, 1], [0, 1]], arte, 2);
          sl.addImage({ data: semData(img), x: X(640), y: 0, w: X(640), h: X(656) });
          const c = p.contato || {};
          marca(sl, 72, 150);
          txt(sl, 'Obrigado(a)!', { x: 72, y: 172, w: 640, h: 120, size: 104, bold: true, color: 'FFFFFF' });
          txt(sl, p.tema || '', { x: 72, y: 296, w: 600, h: 40, size: 26, color: CLARO });
          if (!livre || tem(c.setor)) txt(sl, tem(c.setor) ? c.setor : 'SSMA Corporativo', { x: 72, y: 376, w: 600, h: 44, size: 32, bold: true, color: AC });
          const tel = await iconePng('telefone', ac), mail = await iconePng('email', ac);
          if (!livre || tem(c.telefone)) { sl.addImage({ data: semData(tel), x: X(72), y: X(434), w: X(34), h: X(34) });
            txt(sl, V(c.telefone), { x: 122, y: 430, w: 540, h: 42, size: 28, color: 'FFFFFF', valign: 'middle' }); }
          if (!livre || tem(c.email)) { sl.addImage({ data: semData(mail), x: X(72), y: X(486), w: X(34), h: X(34) });
            txt(sl, V(c.email), { x: 122, y: 482, w: 540, h: 42, size: 28, color: 'FFFFFF', valign: 'middle' }); }
          break;
        }
      }
      rodape(sl, i);
    }
    const blob = await pptx.write({ outputType: 'blob' });
    if (opcoes && opcoes.semAnimacao) return blob;
    try { return await animarPptx(blob, p.duracaoAlvo ? D.temposSlides(p) : null); } catch (e) { console.warn('animação do PowerPoint não aplicada', e); return blob; }
  };

  /* ================= WORD: ROTEIRO ================= */
  function docBase(dx, filhos) {
    return new dx.Document({
      creator: 'Gerador de DSS',
      styles: {
        default: { document: { run: { font: FONTE, size: 24, color: TXT }, paragraph: { spacing: { after: 120, line: 300 } } } },
        paragraphStyles: [
          { id: 'Titulo', name: 'Título DSS', basedOn: 'Normal', run: { size: 40, bold: true, color: NAVY }, paragraph: { spacing: { after: 80 } } },
          { id: 'Slide', name: 'Slide', basedOn: 'Normal', next: 'Normal', run: { size: 26, bold: true, color: NAVY }, paragraph: { spacing: { before: 280, after: 80 }, keepNext: true, border: { left: { style: 'single', size: 24, color: 'FF5800', space: 8 } } } }
        ]
      },
      sections: [{ properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, children: filhos }]
    });
  }
  const P = (dx, texto, o) => new dx.Paragraph(Object.assign({ children: [new dx.TextRun(Object.assign({ text: texto }, (o && o.run) || {}))] }, (o && o.par) || {}));

  D.exportarRoteiro = async function (p) {
    await carregarDocx();
    const dx = window.docx;
    const all = D.allSlides(p);
    const itens = all.map((_, i) => {
      const f = D.falaDoSlide(p, i);
      const conv = f == null ? null : D.paraFala(f, p);
      return { i, titulo: D.tituloRoteiro(p, i), fala: conv && conv.texto, desc: conv ? conv.desconhecidas : [], seg: D.duracaoFala(conv && conv.texto) };
    });
    const totalSeg = itens.reduce((a, x) => a + x.seg, 0);
    const desconhecidas = [...new Set([].concat(...itens.map((x) => x.desc)))];
    const filhos = [
      P(dx, p.modo === 'livre' ? 'Roteiro da apresentação' : 'Roteiro do DSS', { par: { style: 'Titulo' } }),
      P(dx, p.tema || '[PREENCHER]', { run: { size: 30, bold: true, color: C(D.accent(p)) } }),
      P(dx, p.modo === 'livre' ? `${[p.subtitulo, p.autor, p.data].filter(tem).join(' · ')}${[p.subtitulo, p.autor, p.data].some(tem) ? ' · ' : ''}${all.length} slides` : `DSS | ${D.semanaTexto(p)} · ${D.TIPOS[p.tipo] || ''} · ${all.length} slides`, { run: { color: TXT2 } }),
      P(dx, `Duração total estimada: ${D.formatarDuracao(totalSeg)}`, { run: { bold: true, color: NAVY } })
    ];
    itens.forEach((x) => {
      filhos.push(P(dx, `SLIDE ${x.i + 1} — ${String(x.titulo).toUpperCase()}`, { par: { style: 'Slide' } }));
      filhos.push(x.fala == null
        ? P(dx, 'Sem narração: só música de fundo.', { run: { italics: true, color: TXT2 } })
        : P(dx, `“${x.fala}”`));
      filhos.push(P(dx, `Duração estimada: ${D.formatarDuracao(x.seg)}`, { run: { size: 20, color: TXT2 } }));
    });
    filhos.push(P(dx, `Duração total estimada: ${D.formatarDuracao(totalSeg)}`, { run: { bold: true, color: NAVY }, par: { spacing: { before: 360 } } }));
    const blob = await dx.Packer.toBlob(docBase(dx, filhos));
    return { blob, desconhecidas, totalSeg };
  };

  /* ================= WORD: QUIZ ================= */
  D.exportarQuiz = async function (p) {
    await carregarDocx();
    const dx = window.docx;
    const quiz = (p.quiz && p.quiz.length ? p.quiz : D.quizVazio()).slice(0, 3);
    const L = ['a', 'b', 'c', 'd'];
    const filhos = [
      P(dx, p.modo === 'livre' ? 'Quiz' : 'Quiz do DSS', { par: { style: 'Titulo' } }),
      P(dx, p.tema || '[PREENCHER]', { run: { size: 30, bold: true, color: C(D.accent(p)) } }),
      P(dx, D.rodapeTexto(p), { run: { color: TXT2 } }),
      P(dx, 'Nome: ______________________________   Filial: ______________   Data: ____/____/______', { par: { spacing: { before: 240, after: 240 } } }),
      P(dx, 'Marque apenas uma alternativa em cada pergunta.', { run: { italics: true, color: TXT2 } })
    ];
    quiz.forEach((q, n) => {
      filhos.push(P(dx, `${n + 1}. ${tem(q.pergunta) ? q.pergunta : '[PREENCHER]'}`, { run: { bold: true, color: NAVY }, par: { spacing: { before: 280, after: 100 }, keepNext: true } }));
      q.alternativas.slice(0, 4).forEach((a, k) => filhos.push(P(dx, `(   ) ${L[k]}) ${tem(a) ? a : '[PREENCHER]'}`, { par: { indent: { left: 360 }, keepNext: k < 3 } })));
    });
    filhos.push(new dx.Paragraph({ children: [new dx.PageBreak()] }));
    filhos.push(P(dx, 'Gabarito', { par: { style: 'Titulo' } }));
    filhos.push(P(dx, 'Para o facilitador. Não distribuir junto com o quiz.', { run: { italics: true, color: TXT2 } }));
    quiz.forEach((q, n) => {
      const c = Math.max(0, Math.min(3, +q.correta || 0));
      filhos.push(new dx.Paragraph({ spacing: { before: 160 }, children: [
        new dx.TextRun({ text: `${n + 1}. `, bold: true, color: NAVY }),
        new dx.TextRun({ text: `${L[c]}) `, bold: true, color: 'C24100' }),
        new dx.TextRun({ text: tem(q.alternativas[c]) ? q.alternativas[c] : '[PREENCHER]' })
      ] }));
    });
    return dx.Packer.toBlob(docBase(dx, filhos));
  };
})();
