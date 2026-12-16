/* =========================================================
   APLICATIVO: telas, editor, galeria, apresentação, arquivos
   ========================================================= */
(function () {
  const D = window.DSS;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = D.esc;
  const app = $('#app');

  /* ================= ARMAZENAMENTO LOCAL (IndexedDB, com reserva no localStorage) ================= */
  const Store = (function () {
    let dbp = null, modoLS = false;
    function abrir() {
      if (dbp) return dbp;
      dbp = new Promise((res, rej) => {
        try {
          const r = indexedDB.open('ssma-dss', 1);
          r.onupgradeneeded = () => { const db = r.result; db.createObjectStore('projetos', { keyPath: 'id' }); db.createObjectStore('config'); };
          r.onsuccess = () => res(r.result);
          r.onerror = () => rej(r.error);
        } catch (e) { rej(e); }
      }).catch(() => { modoLS = true; return null; });
      return dbp;
    }
    async function tx(store, modo, fn) {
      const db = await abrir();
      return new Promise((res, rej) => {
        const t = db.transaction(store, modo);
        const req = fn(t.objectStore(store));
        t.oncomplete = () => res(req ? req.result : undefined);
        t.onerror = () => rej(t.error);
        t.onabort = () => rej(t.error || new Error('Transação cancelada'));
      });
    }
    const LS = {
      lista() { try { return JSON.parse(localStorage.getItem('dss-projetos') || '{}'); } catch (e) { return {}; } },
      grava(o) { localStorage.setItem('dss-projetos', JSON.stringify(o)); }
    };
    return {
      async todos() { await abrir(); if (modoLS) return Object.values(LS.lista()); return tx('projetos', 'readonly', (s) => s.getAll()); },
      async pegar(id) { await abrir(); if (modoLS) return LS.lista()[id]; return tx('projetos', 'readonly', (s) => s.get(id)); },
      async gravar(p) { await abrir(); if (modoLS) { const o = LS.lista(); o[p.id] = p; LS.grava(o); return; } return tx('projetos', 'readwrite', (s) => s.put(p)); },
      async apagar(id) { await abrir(); if (modoLS) { const o = LS.lista(); delete o[id]; LS.grava(o); return; } return tx('projetos', 'readwrite', (s) => s.delete(id)); },
      async cfg(k) { await abrir(); if (modoLS) { try { return JSON.parse(localStorage.getItem('dss-cfg-' + k)); } catch (e) { return null; } } return tx('config', 'readonly', (s) => s.get(k)); },
      async setCfg(k, v) { await abrir(); if (modoLS) { localStorage.setItem('dss-cfg-' + k, JSON.stringify(v)); return; } return tx('config', 'readwrite', (s) => s.put(v, k)); }
    };
  })();

  /* ================= UTILIDADES ================= */
  function toast(msg, tipo) {
    const t = document.createElement('div');
    t.className = 'toast ' + (tipo || '');
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('vis'), 10);
    setTimeout(() => { t.classList.remove('vis'); setTimeout(() => t.remove(), 300); }, 3200);
  }
  function baixar(nome, blob) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  const slug = (s) => String(s || 'dss').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40) || 'dss';
  D.nomeArquivo = function (p, ext) {
    const s = p.semana || {};
    const partes = ['DSS'];
    if (s.n) partes.push(s.n + 'a_semana');
    if (s.mes !== '' && D.MESES[s.mes]) partes.push(slug(D.MESES[s.mes]));
    if (s.ano) partes.push(s.ano);
    partes.push(slug(p.tema));
    return partes.join('_') + '.' + ext;
  };
  const dataBR = (iso) => { try { return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }); } catch (e) { return ''; } };

  function carregarImg(src) {
    return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('Imagem inválida')); im.src = src; });
  }
  async function comprimir(file, max, formato, q) {
    const url = URL.createObjectURL(file);
    try {
      const im = await carregarImg(url);
      const w0 = im.naturalWidth || 800, h0 = im.naturalHeight || 800;
      const k = Math.min(1, max / Math.max(w0, h0));
      const c = document.createElement('canvas');
      c.width = Math.round(w0 * k); c.height = Math.round(h0 * k);
      const g = c.getContext('2d');
      if (formato === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
      g.drawImage(im, 0, 0, c.width, c.height);
      return c.toDataURL(formato, q);
    } finally { URL.revokeObjectURL(url); }
  }
  function script(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Não carregou ' + src)); document.head.appendChild(s); });
  }
  let pdfPronto = null;
  function carregarPdfjs() {
    if (!pdfPronto) {
      pdfPronto = (async () => {
        await script('vendor/pdf.worker.min.js'); // roda no próprio navegador, funciona até abrindo o index.html direto
        await script('vendor/pdf.min.js');
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
      })();
    }
    return pdfPronto;
  }
  async function pdfParaImagens(file, maxPaginas) {
    await carregarPdfjs();
    const dados = new Uint8Array(await file.arrayBuffer());
    const pdf = await window.pdfjsLib.getDocument({ data: dados }).promise;
    const n = Math.min(pdf.numPages, maxPaginas || 10);
    const out = [];
    for (let i = 1; i <= n; i++) {
      const pg = await pdf.getPage(i);
      const v1 = pg.getViewport({ scale: 1 });
      const vp = pg.getViewport({ scale: Math.min(3, 2000 / Math.max(v1.width, v1.height)) });
      const c = document.createElement('canvas');
      c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      await pg.render({ canvasContext: g, viewport: vp }).promise;
      out.push(c.toDataURL('image/jpeg', 0.9));
    }
    return { paginas: out, total: pdf.numPages };
  }
  D.pdfParaImagens = pdfParaImagens;

  /* escala das miniaturas: cada .sw recebe --k = largura/1280 */
  const ro = new ResizeObserver((ents) => { ents.forEach((e) => e.target.style.setProperty('--k', e.contentRect.width / 1280)); });
  function ajustarEscalas(root) {
    $$('.sw', root || document).forEach((el) => {
      if (!el._obs) { ro.observe(el); el._obs = true; }
      el.style.setProperty('--k', el.clientWidth / 1280);
    });
  }

  /* padrões lembrados (logo, contatos) */
  let padroes = { logo: '', contato: { setor: 'SSMA Corporativo', telefone: '', email: '' } };
  async function carregarPadroes() {
    try { const c = await Store.cfg('padroes'); if (c) padroes = Object.assign(padroes, c); } catch (e) { /* ignora */ }
  }
  function salvarPadroes(p) {
    padroes = { logo: p.logo || '', contato: Object.assign({}, p.contato) };
    Store.setCfg('padroes', padroes).catch(() => {});
  }

  /* ================= ROTAS ================= */
  let telaAtual = '';
  let saidaPendente = null;
  async function rota() {
    if (saidaPendente) { await saidaPendente(); saidaPendente = null; }
    const h = location.hash.replace(/^#\/?/, '');
    const [v, id] = h.split('/');
    telaAtual = v || 'inicio';
    document.body.classList.toggle('modo-apresentar', telaAtual === 'apresentar');
    $$('.nav a').forEach((a) => a.classList.toggle('ativo', a.dataset.tela === telaAtual || (telaAtual === 'inicio' && a.dataset.tela === 'inicio')));
    window.scrollTo(0, 0);
    app.onclick = null;
    try {
      if (telaAtual === 'galeria') return await telaGaleria();
      if (telaAtual === 'editar') return await telaEditor(id);
      if (telaAtual === 'previa') return await telaPrevia(id);
      if (telaAtual === 'apresentar') return await telaApresentar(id);
      if (telaAtual === 'animacao') return telaAnimacao();
      return await telaInicio(id);
    } catch (e) {
      console.error(e);
      app.innerHTML = `<div class="pagina"><div class="painel"><h2>Algo deu errado</h2><p>${esc(e.message || e)}</p><a class="btn" href="#/">Voltar ao início</a></div></div>`;
    }
  }
  async function projetoOuErro(id) {
    const p = id && (await Store.pegar(id));
    if (!p) {
      app.innerHTML = `<div class="pagina"><div class="painel"><h2>DSS não encontrada</h2><p>Este projeto não está salvo neste navegador. Se você tem o arquivo <b>.json</b>, use “Abrir projeto”.</p><a class="btn" href="#/galeria">Ver meus projetos</a></div></div>`;
      return null;
    }
    return D.normalizarProjeto(p);
  }

  /* ================= CAMPOS DE FORMULÁRIO (HTML) ================= */
  const F = {
    inp(rot, b, v, o) {
      o = o || {};
      return `<label class="f ${o.cls || ''}"><span>${rot}</span><input type="${o.type || 'text'}" data-b="${b}" value="${esc(v)}" placeholder="${esc(o.ph || '')}" ${o.attr || ''}></label>`;
    },
    area(rot, b, v, o) {
      o = o || {};
      return `<label class="f ${o.cls || ''}"><span>${rot}</span><textarea data-b="${b}" rows="${o.rows || 2}" placeholder="${esc(o.ph || '')}">${esc(v)}</textarea></label>`;
    },
    sel(rot, b, opcoes, v, o) {
      o = o || {};
      return `<label class="f ${o.cls || ''}"><span>${rot}</span><select data-b="${b}" ${o.rr ? 'data-rr="1"' : ''}>${Object.entries(opcoes).map(([k, t]) => `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
    },
    up(rot, b, v, o) {
      o = o || {};
      return `<div class="f up"><span>${rot}</span><div class="up-row">${v ? `<img class="up-mini" src="${v}" alt="">` : '<div class="up-mini vazio">sem arquivo</div>'}
<label class="btn sec pq">Enviar…<input type="file" hidden accept="${o.accept || 'image/*'}" data-up="${b}" data-kind="${o.kind || 'foto'}"></label>
${v ? `<button class="btn link pq" data-act="rm-img" data-b="${b}">Remover</button>` : ''}</div>${o.dica ? `<small>${o.dica}</small>` : ''}</div>`;
    }
  };
  const semanaOpcoes = { '': 'Escolha', 1: '1ª', 2: '2ª', 3: '3ª', 4: '4ª', 5: '5ª' };
  const mesOpcoes = Object.assign({ '': 'Escolha' }, ...D.MESES.map((m, i) => ({ [i]: m })));

  /* ================= TELA: INÍCIO ================= */
  async function telaInicio(baseId) {
    let base = null;
    if (baseId) base = await Store.pegar(baseId);
    const hoje = new Date();
    const v = base ? D.normalizarProjeto(base) : { semana: { n: '', mes: hoje.getMonth(), ano: hoje.getFullYear() }, tema: '', tipo: 'comportamental', objetivo: '', mensagem: '', corAcento: '' };
    const recentes = (await Store.todos()).sort((a, b) => (b.atualizadoEm || '').localeCompare(a.atualizadoEm || '')).slice(0, 3).map(D.normalizarProjeto);
    const exemplos = D.EXEMPLOS.map((ex) => D.projetoDeExemplo(ex, { n: '', mes: hoje.getMonth(), ano: hoje.getFullYear() }));

    app.innerHTML = `<div class="pagina">
<section class="hero">
  <div class="hero-txt">
    <div class="eyebrow">SSMA · Segurança, Saúde e Meio Ambiente</div>
    <h1>Monte a DSS da semana em poucos minutos</h1>
    <p>Você informa o <b>tema</b> e a <b>mensagem principal</b>. O site monta a estrutura dos slides no padrão visual da empresa; você completa os textos, confere a prévia e apresenta ou baixa em PDF.</p>
    <ol class="passos-hero"><li><b>1.</b> Preencha o tema</li><li><b>2.</b> Complete os slides</li><li><b>3.</b> Apresente ou baixe</li></ol>
    <p class="nota">Tudo fica salvo <b>só neste navegador</b>. Nada é enviado para a internet.</p>
  </div>
  <div class="hero-img">${D.caixaSlide(D.renderSlide(Object.assign({}, exemplos[0], { semana: { n: '1', mes: hoje.getMonth(), ano: hoje.getFullYear() } }), 0))}</div>
</section>

<section class="painel" id="nova">
  <h2>${base ? 'Refazer com outros parâmetros' : 'Nova DSS'}</h2>
  ${base ? `<p class="sub">Baseada em “${esc(base.tema)}”. Será criada uma DSS nova; a original continua salva.</p>` : ''}
  <form id="form-nova" class="grade">
    <div class="linha3">
      ${F.sel('Semana', 'semN', semanaOpcoes, v.semana.n)}
      ${F.sel('Mês', 'mes', mesOpcoes, v.semana.mes)}
      ${F.inp('Ano', 'ano', v.semana.ano, { type: 'number', attr: 'min="2020" max="2100"' })}
    </div>
    ${F.inp('Tema *', 'tema', v.tema, { ph: 'Ex.: Direção defensiva em dias de chuva', attr: 'required maxlength="90"' })}
    ${F.sel('Tipo de DSS', 'tipo', D.TIPOS, v.tipo)}
    ${F.area('Objetivo', 'objetivo', v.objetivo, { ph: 'O que a equipe deve entender ou fazer depois desta DSS?' })}
    ${F.area('Mensagem principal', 'mensagem', v.mensagem, { ph: 'A frase que todos devem lembrar.' })}
    <div class="f cor-campo" ${['saude', 'campanha'].includes(v.tipo) ? '' : 'hidden'}><span>Cor da campanha (troca o laranja)</span>
      <div class="cor-row"><input type="color" data-b="cor" value="${esc(v.corAcento || '#FF5800')}"><label class="chk"><input type="checkbox" data-b="usarCor" ${v.corAcento ? 'checked' : ''}> usar esta cor</label></div></div>
    <div class="acoes"><button class="btn" type="submit">Criar DSS</button>
      <label class="btn sec">Abrir projeto (.json)<input type="file" hidden accept=".json,application/json" data-importar="1"></label></div>
  </form>
</section>

<section class="painel">
  <h2>Exemplos para inspiração</h2>
  <p class="sub">Comece de um exemplo e troque o que quiser. Os números ficam em <span class="ph-ui">[PREENCHER]</span> para você completar com dados reais.</p>
  <div class="cards-ex">${exemplos.map((p, i) => `<div class="ex"><div class="ex-mini">${D.caixaSlide(D.renderSlide(p, 0))}${D.caixaSlide(D.renderSlide(p, 4))}</div>
    <div class="ex-info"><span class="tag">${esc(D.TIPOS[p.tipo])}</span><h3>${esc(p.tema)}</h3><p>${p.slides.length + 2} slides</p>
    <button class="btn sec pq" data-act="usar-exemplo" data-i="${i}">Usar este exemplo</button></div></div>`).join('')}</div>
</section>

${recentes.length ? `<section class="painel"><div class="painel-top"><h2>Seus últimos projetos</h2><a href="#/galeria">Ver todos →</a></div>
<div class="galeria">${recentes.map((p) => cardProjeto(p)).join('')}</div></section>` : ''}

<section class="painel anim-teaser"><h2>Animação de segurança</h2><p>Vídeo curto em estilo colagem de papel, com caminhão, estrada e placas desenhados em código. <b>Chega na etapa 3.</b></p></section>
</div>`;
    ajustarEscalas(app);

    const form = $('#form-nova');
    form.addEventListener('change', (e) => {
      if (e.target.dataset.b === 'tipo') $('.cor-campo', form).hidden = !['saude', 'campanha'].includes(e.target.value);
      if (e.target.dataset.b === 'cor') $('[data-b="usarCor"]', form).checked = true;
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const g = (k) => { const el = $(`[data-b="${k}"]`, form); return el.type === 'checkbox' ? el.checked : el.value.trim(); };
      const tipo = g('tipo');
      const dados = {
        semana: { n: g('semN'), mes: g('mes'), ano: g('ano') },
        tema: g('tema'), tipo, objetivo: g('objetivo'), mensagem: g('mensagem'),
        corAcento: ['saude', 'campanha'].includes(tipo) && g('usarCor') ? g('cor') : '',
        logo: (base && base.logo) || padroes.logo,
        contato: (base && base.contato) || padroes.contato
      };
      if (!dados.tema) { toast('Escreva o tema da DSS.', 'erro'); return; }
      const p = D.novoProjeto(dados);
      if (base && base.fotoCapa) p.fotoCapa = base.fotoCapa;
      await Store.gravar(p);
      location.hash = '#/editar/' + p.id;
    });
    app.onclick = async (e) => {
      const b = e.target.closest('[data-act="usar-exemplo"]');
      if (!b) return;
      const p = D.projetoDeExemplo(D.EXEMPLOS[+b.dataset.i], { n: '', mes: hoje.getMonth(), ano: hoje.getFullYear() });
      p.logo = padroes.logo; p.contato = Object.assign({}, padroes.contato);
      await Store.gravar(p);
      location.hash = '#/editar/' + p.id;
    };
  }

  function cardProjeto(p, extras) {
    return `<div class="gcard" data-id="${esc(p.id)}"><a href="#/previa/${esc(p.id)}" class="gmini">${D.caixaSlide(D.renderSlide(p, 0))}</a>
<div class="ginfo"><span class="tag">${esc(D.TIPOS[p.tipo] || '')}</span><h3>${esc(p.tema || 'Sem tema')}</h3>
<p>${esc(D.semanaTexto(p))}<br><small>Alterado em ${esc(dataBR(p.atualizadoEm))} · ${p.slides.length + 2} slides</small></p>
<div class="gacoes"><a class="btn pq" href="#/editar/${esc(p.id)}">Editar</a><a class="btn sec pq" href="#/previa/${esc(p.id)}">Prévia</a>${extras || ''}</div></div></div>`;
  }

  /* ================= TELA: GALERIA (meus projetos) ================= */
  async function telaGaleria() {
    const todos = (await Store.todos()).map(D.normalizarProjeto);
    app.innerHTML = `<div class="pagina"><section class="painel">
<div class="painel-top"><h2>Meus projetos</h2><div class="acoes"><a class="btn" href="#/">+ Nova DSS</a>
<label class="btn sec">Abrir projeto (.json)<input type="file" hidden accept=".json,application/json" data-importar="1"></label></div></div>
<p class="sub">Projetos salvos neste navegador. Para guardar uma cópia ou levar para outro computador, use “Baixar .json”.</p>
<div class="filtros"><input type="search" id="g-busca" placeholder="Buscar por tema, objetivo ou mensagem…">
<select id="g-tipo"><option value="">Todos os tipos</option>${Object.entries(D.TIPOS).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select>
<select id="g-ano"><option value="">Todos os períodos</option>${[...new Set(todos.map((p) => p.semana.ano && p.semana.mes !== '' ? `${p.semana.ano}-${p.semana.mes}` : '').filter(Boolean))].sort().reverse().map((k) => { const [a, m] = k.split('-'); return `<option value="${k}">${D.MESES[m]}/${a}</option>`; }).join('')}</select>
<select id="g-ord"><option value="rec">Mais recentes</option><option value="ant">Mais antigos</option><option value="tema">Tema (A-Z)</option></select></div>
<div id="g-lista" class="galeria"></div></section></div>`;
    const desenhar = () => {
      const q = $('#g-busca').value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const t = $('#g-tipo').value, per = $('#g-ano').value, ord = $('#g-ord').value;
      let l = todos.filter((p) => {
        const alvo = [p.tema, p.objetivo, p.mensagem].join(' ').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        return (!q || alvo.includes(q)) && (!t || p.tipo === t) && (!per || `${p.semana.ano}-${p.semana.mes}` === per);
      });
      l.sort((a, b) => ord === 'tema' ? (a.tema || '').localeCompare(b.tema || '') : ord === 'ant' ? (a.atualizadoEm || '').localeCompare(b.atualizadoEm || '') : (b.atualizadoEm || '').localeCompare(a.atualizadoEm || ''));
      $('#g-lista').innerHTML = l.length ? l.map((p) => cardProjeto(p, '<button class="btn sec pq" data-act="dup">Duplicar</button><button class="btn sec pq" data-act="json">Baixar .json</button><button class="btn link pq perigo" data-act="apagar">Excluir</button>')).join('')
        : `<div class="vazio">${todos.length ? 'Nenhum projeto encontrado com esses filtros.' : 'Você ainda não criou nenhuma DSS. <a href="#/">Criar a primeira</a>.'}</div>`;
      ajustarEscalas($('#g-lista'));
    };
    ['g-busca', 'g-tipo', 'g-ano', 'g-ord'].forEach((id) => $('#' + id).addEventListener('input', desenhar));
    desenhar();
    app.onclick = async (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const id = b.closest('.gcard') && b.closest('.gcard').dataset.id;
      const p = todos.find((x) => x.id === id);
      if (!p) return;
      if (b.dataset.act === 'json') exportarJSON(p);
      if (b.dataset.act === 'dup') {
        const c = JSON.parse(JSON.stringify(p)); c.id = D.uid('dss'); c.tema = p.tema + ' (cópia)'; c.criadoEm = c.atualizadoEm = new Date().toISOString();
        await Store.gravar(c); toast('Cópia criada.'); telaGaleria();
      }
      if (b.dataset.act === 'apagar') {
        if (!confirm(`Excluir a DSS “${p.tema}” deste navegador?\n\nIsso não pode ser desfeito. Se quiser guardar, baixe o .json antes.`)) return;
        await Store.apagar(p.id); toast('DSS excluída.'); telaGaleria();
      }
    };
  }

  /* ================= TELA: PRÉVIA / RESULTADO ================= */
  async function telaPrevia(id) {
    const p = await projetoOuErro(id);
    if (!p) return;
    const all = D.allSlides(p);
    const av = D.validar(p);
    app.innerHTML = `<div class="pagina larga"><section class="painel">
<div class="painel-top"><div><span class="tag">${esc(D.TIPOS[p.tipo])}</span><h2>${esc(p.tema || 'Sem tema')}</h2>
<p class="sub">${esc(D.semanaTexto(p))} · ${all.length} slides · código <code>${esc(p.id)}</code></p></div>
<div class="acoes">
<a class="btn" href="#/editar/${esc(p.id)}">Editar</a>
<a class="btn sec" href="#/apresentar/${esc(p.id)}">▶ Apresentar</a>
<button class="btn sec" data-act="pdf">Baixar PDF</button>
<button class="btn sec" data-act="json">Salvar projeto (.json)</button>
<button class="btn sec" data-act="link">Copiar link</button>
<a class="btn sec" href="#/inicio/${esc(p.id)}">Refazer com outros parâmetros</a></div></div>
${blocoAvisos(av)}
<div class="grade-previa">${all.map((_, i) => `<figure><div class="gp-n">${i + 1}</div>${D.caixaSlide(D.renderSlide(p, i))}</figure>`).join('')}</div>
</section></div>`;
    ajustarEscalas(app);
    app.onclick = (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      if (b.dataset.act === 'pdf') imprimirPDF(p);
      if (b.dataset.act === 'json') exportarJSON(p);
      if (b.dataset.act === 'link') copiarLink(location.href.split('#')[0] + '#/previa/' + p.id);
      if (b.dataset.act === 'aviso' && b.dataset.s !== '') location.hash = '#/editar/' + p.id + '?s=' + b.dataset.s;
    };
  }
  function copiarLink(url) {
    const ok = () => toast('Link copiado. Ele abre esta DSS neste computador e neste navegador.');
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(ok, () => prompt('Copie o link:', url));
    else prompt('Copie o link (abre só neste computador e navegador):', url);
  }

  function blocoAvisos(av) {
    if (!av.length) return '<div class="avisos ok">✓ Tudo certo: nenhum aviso.</div>';
    const ordem = { erro: 0, aviso: 1, info: 2 };
    av = av.slice().sort((a, b) => ordem[a.nivel] - ordem[b.nivel]);
    const n = { erro: av.filter((a) => a.nivel === 'erro').length, aviso: av.filter((a) => a.nivel === 'aviso').length, info: av.filter((a) => a.nivel === 'info').length };
    return `<details class="avisos" ${n.erro || n.aviso ? 'open' : ''}><summary>${n.erro ? `<b class="c-erro">${n.erro} erro${n.erro > 1 ? 's' : ''}</b> · ` : ''}${n.aviso ? `<b class="c-aviso">${n.aviso} aviso${n.aviso > 1 ? 's' : ''}</b> · ` : ''}${n.info} lembrete${n.info !== 1 ? 's' : ''}</summary>
<ul>${av.map((a) => `<li class="${a.nivel}"><button class="link-av" data-act="aviso" data-s="${a.slide == null ? '' : a.slide}">${esc(a.msg)}</button></li>`).join('')}</ul></details>`;
  }

  /* ================= TELA: EDITOR ================= */
  const ed = { p: null, sel: 0, aba: 'slides', timerPrev: null, timerSalvar: null, sujo: false };

  async function telaEditor(idq) {
    const [id, q] = String(idq || '').split('?');
    const p = await projetoOuErro(id);
    if (!p) return;
    ed.p = p;
    ed.sel = 0; ed.aba = 'slides';
    const m = /s=(\d+)/.exec(q || '');
    if (m) ed.sel = Math.min(+m[1], p.slides.length + 1);
    saidaPendente = salvarAgora;
    desenharEditor();
  }

  const slideAtual = () => ed.p.slides[ed.sel - 1];
  const totalSlides = () => ed.p.slides.length + 2;

  function desenharEditor() {
    const p = ed.p;
    app.innerHTML = `<div class="ed">
<div class="ed-top"><div class="ed-tit"><span class="tag">${esc(D.TIPOS[p.tipo])}</span><b id="ed-tema">${esc(p.tema || 'Sem tema')}</b><span class="salvo" id="ed-salvo">Salvo ✓</span></div>
<div class="acoes"><a class="btn sec pq" href="#/previa/${esc(p.id)}">Ver todos os slides</a><a class="btn sec pq" href="#/apresentar/${esc(p.id)}">▶ Apresentar</a>
<button class="btn sec pq" data-act="pdf">Baixar PDF</button><button class="btn pq" data-act="json">Salvar projeto (.json)</button></div></div>
<div class="ed-cols">
<aside class="ed-esq">
  <div class="abas"><button data-act="aba" data-v="dados" class="${ed.aba === 'dados' ? 'ativa' : ''}">Dados do DSS</button><button data-act="aba" data-v="slides" class="${ed.aba === 'slides' ? 'ativa' : ''}">Slides</button></div>
  <div id="ed-painel"></div>
</aside>
<main class="ed-dir">
  <div class="pv-nav"><button class="btn sec pq" data-act="ant">◀</button><span id="pv-pos"></span><button class="btn sec pq" data-act="prox">▶</button></div>
  <div id="pv-main" class="pv-main"></div>
  <div id="ed-avisos"></div>
  <div id="ed-thumbs" class="thumbs"></div>
</main></div></div>`;
    desenharPainel();
    desenharPrevia();
    desenharThumbs();
    desenharAvisos();
    ligarEventosEditor();
  }

  function desenharPainel() {
    const el = $('#ed-painel');
    if (!el) return;
    el.innerHTML = ed.aba === 'dados' ? painelDados() : painelSlides();
  }

  function painelDados() {
    const p = ed.p;
    return `<div class="campos">
<div class="linha3">${F.sel('Semana', 'proj:semana.n', semanaOpcoes, p.semana.n, { rr: 1 })}${F.sel('Mês', 'proj:semana.mes', mesOpcoes, p.semana.mes, { rr: 1 })}${F.inp('Ano', 'proj:semana.ano', p.semana.ano, { type: 'number' })}</div>
${F.inp('Tema', 'proj:tema', p.tema, { attr: 'maxlength="90"' })}
${F.sel('Tipo de DSS', 'proj:tipo', D.TIPOS, p.tipo, { rr: 1 })}
${F.area('Objetivo', 'proj:objetivo', p.objetivo, { rows: 3 })}
${F.area('Mensagem principal', 'proj:mensagem', p.mensagem, { rows: 2 })}
<small class="dica">Objetivo e mensagem servem de referência. Para mudar o texto que aparece num slide, edite o slide na aba “Slides”.</small>
${['saude', 'campanha'].includes(p.tipo) ? `<div class="f"><span>Cor da campanha (troca o laranja)</span><div class="cor-row"><input type="color" data-b="proj:corAcento" value="${esc(p.corAcento || '#FF5800')}">
<button class="btn link pq" data-act="cor-padrao">Voltar ao laranja</button></div></div>` : '<small class="dica">A cor de campanha pode ser trocada nos tipos Saúde e Campanha.</small>'}
</div>`;
  }

  function painelSlides() {
    const p = ed.p;
    const all = D.allSlides(p);
    const lista = all.map((s, i) => {
      const fixo = i === 0 || i === all.length - 1;
      const nome = i === 0 ? 'Capa' : fixo ? 'Encerramento' : D.FORMATOS[s.formato];
      const tit = i === 0 ? p.tema : fixo ? 'Obrigado(a)' : (s.titulo || s.frase || '');
      return `<div class="sl-item${i === ed.sel ? ' sel' : ''}" data-act="sel" data-i="${i}"><span class="sl-n">${i + 1}</span><span class="sl-txt"><small>${esc(nome)}</small><b>${esc(tit || '—')}</b></span>
${fixo ? '' : `<span class="sl-acts"><button title="Subir" data-act="subir" data-i="${i}">↑</button><button title="Descer" data-act="descer" data-i="${i}">↓</button><button title="Duplicar" data-act="dup" data-i="${i}">⧉</button><button title="Excluir" data-act="del" data-i="${i}">✕</button></span>`}</div>`;
    }).join('');
    const ultimo = p.slides[p.slides.length - 1];
    const sugerido = Object.keys(D.FORMATOS).find((f) => !ultimo || f !== ultimo.formato);
    return `<div class="sl-lista" id="sl-lista">${lista}</div>
<div class="sl-add"><select id="add-formato">${Object.entries(D.FORMATOS).map(([k, t]) => `<option value="${k}"${k === sugerido ? ' selected' : ''}>${t}</option>`).join('')}</select>
<button class="btn pq" data-act="add-slide" ${totalSlides() >= D.LIMITES.slides ? 'disabled title="Máximo de 15 slides"' : ''}>+ Adicionar slide</button></div>
${totalSlides() >= D.LIMITES.slides ? '<small class="dica c-aviso">Limite de 15 slides atingido.</small>' : ''}
<div class="campos" id="sl-campos">${camposSlide()}</div>`;
  }

  function contador() {
    if (ed.sel === 0 || ed.sel === totalSlides() - 1) return '';
    const w = D.palavrasDoSlide(slideAtual());
    return `<div class="contador ${w > D.LIMITES.palavras ? 'c-aviso' : ''}" id="contador">${w} / ~${D.LIMITES.palavras} palavras</div>`;
  }

  function camposSlide() {
    const p = ed.p;
    if (ed.sel === 0) {
      return `<h3>Capa</h3>${F.inp('Tema (aparece na capa)', 'proj:tema', p.tema, { attr: 'maxlength="90"' })}
${F.up('Foto da capa', 'proj:fotoCapa', p.fotoCapa, { kind: 'foto', dica: 'Sem foto, a capa usa uma ilustração de estrada.' })}
${F.up('Logo da empresa (vai para o rodapé de todos os slides)', 'proj:logo', p.logo, { kind: 'logo', accept: 'image/png,image/jpeg,image/svg+xml,image/webp', dica: 'Prefira PNG com fundo transparente. Fica lembrado para as próximas DSS.' })}
<small class="dica">Semana, mês e ano ficam na aba “Dados do DSS”.</small>`;
    }
    if (ed.sel === totalSlides() - 1) {
      return `<h3>Encerramento</h3>${F.inp('Setor', 'proj:contato.setor', p.contato.setor)}
${F.inp('Telefone', 'proj:contato.telefone', p.contato.telefone, { ph: '(00) 0000-0000' })}
${F.inp('E-mail', 'proj:contato.email', p.contato.email, { ph: 'ssma@empresa.com.br' })}
<small class="dica">Esses contatos ficam lembrados para as próximas DSS.</small>`;
    }
    const s = slideAtual();
    let h = `<div class="campos-top"><h3>Slide ${ed.sel + 1}</h3>${contador()}</div>
${F.sel('Formato do slide', 'slide:formato', D.FORMATOS, s.formato, { rr: 1 })}
${F.inp('Sobretítulo (opcional — se vazio, usa o tema)', 'slide:sobretitulo', s.sobretitulo, { attr: 'maxlength="60"' })}`;
    const tit = (rot) => F.inp(rot || 'Título', 'slide:titulo', s.titulo, { attr: 'maxlength="80"' });
    switch (s.formato) {
      case 'foto':
        h += tit() + F.up('Foto', 'slide:foto', s.foto, { kind: 'foto' }) + F.area('Frase (opcional)', 'slide:frase', s.frase, { rows: 3 });
        break;
      case 'mensagem':
        h += F.area('Frase de destaque', 'slide:frase', s.frase, { rows: 3 }) + F.inp('Assinatura (opcional)', 'slide:titulo', s.titulo);
        break;
      case 'cards':
      case 'passos':
        h += tit() + `<div class="blocos">${s.blocos.map((b, j) => `<div class="bloco"><div class="bloco-top"><b>${s.formato === 'passos' ? 'Passo' : 'Card'} ${j + 1}</b>
${s.blocos.length > 1 ? `<button class="btn link pq perigo" data-act="del-bloco" data-j="${j}">remover</button>` : ''}</div>
${s.formato === 'cards' ? F.sel('Ícone', `slide:blocos.${j}.icone`, D.ICONE_NOMES, b.icone) : ''}
${F.inp('Título', `slide:blocos.${j}.titulo`, b.titulo, { attr: 'maxlength="50"' })}${F.area('Texto', `slide:blocos.${j}.texto`, b.texto, { rows: 2 })}</div>`).join('')}</div>
${s.blocos.length < D.LIMITES.blocos ? `<button class="btn sec pq" data-act="add-bloco">+ ${s.formato === 'passos' ? 'Passo' : 'Card'}</button>` : `<small class="dica">Máximo de ${D.LIMITES.blocos} blocos por slide.</small>`}`;
        break;
      case 'numero':
        h += tit() + `<div class="linha2">${F.inp('Número', 'slide:numero', s.numero, { ph: 'Ex.: 12', attr: 'inputmode="decimal"' })}${F.inp('Unidade (opcional)', 'slide:unidade', s.unidade, { ph: 'Ex.: %, dias, km' })}</div>
${F.area('Legenda do número', 'slide:legenda', s.legenda, { rows: 2 })}${F.area('Comentário ao lado (opcional)', 'slide:frase', s.frase, { rows: 2 })}
<small class="dica">O site nunca inventa números: campo vazio aparece como [PREENCHER].</small>`;
        break;
      case 'grafico':
        h += tit() + F.inp('Unidade dos valores (opcional)', 'slide:unidade', s.unidade, { ph: 'Ex.: ocorrências, %' }) +
          `<div class="tabela-ed"><div class="te-h"><span>Rótulo</span><span>Valor</span><span></span></div>${s.itens.map((it, j) => `<div class="te-l"><input data-b="slide:itens.${j}.rotulo" value="${esc(it.rotulo)}" placeholder="Ex.: Filial A"><input data-b="slide:itens.${j}.valor" value="${esc(it.valor)}" placeholder="nº" inputmode="decimal">
${s.itens.length > 1 ? `<button class="btn link pq perigo" data-act="del-item" data-j="${j}">✕</button>` : '<span></span>'}</div>`).join('')}</div>
${s.itens.length < D.LIMITES.itensGrafico ? '<button class="btn sec pq" data-act="add-item">+ Barra</button>' : ''}
${F.area('Observação abaixo do gráfico (opcional)', 'slide:frase', s.frase, { rows: 2 })}`;
        break;
      case 'anexo':
        h += F.sel('Tipo de documento', 'slide:anexoTipo', D.ANEXO_TIPOS, s.anexoTipo, {}) + tit('Título (opcional)') +
          F.up('Imagem ou PDF', 'slide:anexo', s.anexo, { kind: 'anexo', accept: 'image/*,application/pdf,.pdf', dica: 'O documento entra como está, sem alterar o conteúdo. PDF com várias páginas vira um slide por página.' });
        break;
      case 'violacoes':
        h += tit() + `<small class="dica">Só a quantidade por tipo. Nada de nomes ou placas.</small>
<div class="vt-ed" style="--cols:${s.filiais.length}"><div class="vt-row cab"><span>Tipo</span>${s.filiais.map((f, j) => `<span><input data-b="slide:filiais.${j}.nome" value="${esc(f.nome)}" placeholder="Filial ${j + 1}">${s.filiais.length > 1 ? `<button class="mini-x" data-act="del-filial" data-j="${j}" title="Remover filial">✕</button>` : ''}</span>`).join('')}<span></span></div>
${s.tipos.map((t, r) => `<div class="vt-row"><span><input data-b="slide:tipos.${r}" value="${esc(t)}" placeholder="Tipo"></span>${s.filiais.map((f, j) => `<span><input data-b="slide:filiais.${j}.qtds.${r}" value="${esc(f.qtds[r])}" placeholder="nº" inputmode="numeric"></span>`).join('')}
<span>${s.tipos.length > 1 ? `<button class="mini-x" data-act="del-tipo" data-j="${r}" title="Remover tipo">✕</button>` : ''}</span></div>`).join('')}</div>
<div class="acoes">${s.tipos.length < D.LIMITES.tipos ? '<button class="btn sec pq" data-act="add-tipo">+ Tipo</button>' : ''}${s.filiais.length < D.LIMITES.filiais ? '<button class="btn sec pq" data-act="add-filial">+ Filial</button>' : ''}</div>`;
        break;
      case 'naoanunciadas':
        h += tit() + `<div class="linha3">${F.inp('Realizadas', 'slide:na.realizadas', s.na.realizadas, { ph: 'nº', attr: 'inputmode="numeric"' })}${F.inp('Sem desvio', 'slide:na.conformes', s.na.conformes, { ph: 'nº', attr: 'inputmode="numeric"' })}${F.inp('Com desvio', 'slide:na.desvio', s.na.desvio, { ph: 'nº', attr: 'inputmode="numeric"' })}</div>
${s.na.desvios.map((d, j) => F.inp(`Principal desvio ${j + 1} (opcional)`, `slide:na.desvios.${j}`, d)).join('')}`;
        break;
    }
    return h;
  }

  function desenharPrevia() {
    const el = $('#pv-main');
    if (!el) return;
    if (ed.sel > totalSlides() - 1) ed.sel = totalSlides() - 1;
    el.innerHTML = D.caixaSlide(D.renderSlide(ed.p, ed.sel));
    $('#pv-pos').textContent = `Slide ${ed.sel + 1} de ${totalSlides()}`;
    ajustarEscalas(el);
  }
  function desenharThumbs(soAtual) {
    const el = $('#ed-thumbs');
    if (!el) return;
    if (soAtual) {
      const t = el.children[ed.sel];
      if (t) { t.querySelector('.sw-in').innerHTML = D.renderSlide(ed.p, ed.sel); return; }
    }
    el.innerHTML = D.allSlides(ed.p).map((_, i) => `<button class="thumb${i === ed.sel ? ' sel' : ''}" data-act="sel" data-i="${i}"><span>${i + 1}</span>${D.caixaSlide(D.renderSlide(ed.p, i))}</button>`).join('');
    ajustarEscalas(el);
  }
  function desenharAvisos() {
    const el = $('#ed-avisos');
    if (el) el.innerHTML = blocoAvisos(D.validar(ed.p));
  }
  function atualizarLista() {
    const l = $('#sl-lista');
    if (!l) return;
    const tmp = document.createElement('div');
    tmp.innerHTML = painelSlides();
    l.innerHTML = $('#sl-lista', tmp).innerHTML;
    const c = $('#contador');
    if (c) c.outerHTML = contador();
    const t = $('#ed-tema');
    if (t) t.textContent = ed.p.tema || 'Sem tema';
  }

  function mudou(tudo) {
    $('#ed-salvo') && ($('#ed-salvo').textContent = 'Salvando…');
    clearTimeout(ed.timerPrev);
    ed.timerPrev = setTimeout(() => {
      desenharPrevia();
      desenharThumbs(!tudo);
      desenharAvisos();
      atualizarLista();
    }, 120);
    ed.sujo = true;
    clearTimeout(ed.timerSalvar);
    ed.timerSalvar = setTimeout(salvarAgora, 600);
  }
  async function salvarAgora() {
    clearTimeout(ed.timerSalvar);
    if (!ed.p || !ed.sujo) return;
    ed.sujo = false;
    ed.p.atualizadoEm = new Date().toISOString();
    try {
      await Store.gravar(ed.p);
      $('#ed-salvo') && ($('#ed-salvo').textContent = 'Salvo ✓');
    } catch (e) {
      console.error(e);
      $('#ed-salvo') && ($('#ed-salvo').textContent = 'Erro ao salvar!');
      toast('Não foi possível salvar no navegador (espaço cheio?). Baixe o .json para não perder o trabalho.', 'erro');
    }
  }
  function redesenharTudo() { desenharPainel(); mudou(true); }

  function alvo(b) {
    const [esc0, caminho] = b.split(':');
    let o = esc0 === 'proj' ? ed.p : slideAtual();
    const partes = caminho.split('.');
    const ult = partes.pop();
    for (const k of partes) o = o[k];
    return [o, ult, esc0];
  }

  function ligarEventosEditor() {
    const raiz = $('.ed');
    raiz.addEventListener('input', (e) => {
      const b = e.target.dataset.b;
      if (!b || e.target.type === 'file') return;
      const [o, k, esc0] = alvo(b);
      o[k] = e.target.value;
      if (b === 'slide:formato') { Object.assign(slideAtual(), D.normalizar(slideAtual())); }
      if (b.startsWith('proj:contato') || b === 'proj:logo') salvarPadroes(ed.p);
      if (e.target.dataset.rr) { redesenharTudo(); return; }
      mudou(esc0 === 'proj');
    });
    raiz.addEventListener('change', async (e) => {
      const inp = e.target;
      if (!inp.dataset.up || !inp.files || !inp.files[0]) return;
      const file = inp.files[0];
      inp.value = '';
      await receberArquivo(inp.dataset.up, inp.dataset.kind, file);
    });
    raiz.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-act]');
      if (!b || !raiz.contains(b)) return;
      if (b.tagName === 'LABEL') return;
      const act = b.dataset.act;
      const p = ed.p;
      const i = b.dataset.i != null ? +b.dataset.i : null;
      const j = b.dataset.j != null ? +b.dataset.j : null;
      const s = slideAtual();
      e.preventDefault();
      switch (act) {
        case 'aba': ed.aba = b.dataset.v; $$('.abas button').forEach((x) => x.classList.toggle('ativa', x.dataset.v === ed.aba)); desenharPainel(); return;
        case 'sel': ed.sel = i; if (ed.aba !== 'slides') { ed.aba = 'slides'; $$('.abas button').forEach((x) => x.classList.toggle('ativa', x.dataset.v === 'slides')); } desenharPainel(); desenharPrevia(); $$('.thumb').forEach((t, k) => t.classList.toggle('sel', k === ed.sel)); return;
        case 'ant': ed.sel = Math.max(0, ed.sel - 1); desenharPainel(); desenharPrevia(); $$('.thumb').forEach((t, k) => t.classList.toggle('sel', k === ed.sel)); return;
        case 'prox': ed.sel = Math.min(totalSlides() - 1, ed.sel + 1); desenharPainel(); desenharPrevia(); $$('.thumb').forEach((t, k) => t.classList.toggle('sel', k === ed.sel)); return;
        case 'aviso': if (b.dataset.s !== '') { ed.sel = +b.dataset.s; ed.aba = 'slides'; desenharEditor(); } return;
        case 'subir': if (i > 1) { const a = p.slides; [a[i - 2], a[i - 1]] = [a[i - 1], a[i - 2]]; ed.sel = i - 1; redesenharTudo(); } return;
        case 'descer': if (i < p.slides.length) { const a = p.slides; [a[i - 1], a[i]] = [a[i], a[i - 1]]; ed.sel = i + 1; redesenharTudo(); } return;
        case 'dup': {
          if (totalSlides() >= D.LIMITES.slides) { toast('Limite de 15 slides.', 'erro'); return; }
          const c = JSON.parse(JSON.stringify(p.slides[i - 1])); c.id = D.uid('s');
          p.slides.splice(i, 0, c); ed.sel = i + 1; redesenharTudo();
          toast('Slide duplicado. Lembre de trocar o formato de um deles.'); return;
        }
        case 'del':
          if (!confirm(`Excluir o slide ${i + 1}?`)) return;
          p.slides.splice(i - 1, 1); ed.sel = Math.min(i, totalSlides() - 1); redesenharTudo(); return;
        case 'add-slide': {
          if (totalSlides() >= D.LIMITES.slides) { toast('Limite de 15 slides.', 'erro'); return; }
          const f = $('#add-formato').value;
          const pos = ed.sel >= 1 && ed.sel <= p.slides.length ? ed.sel : p.slides.length;
          p.slides.splice(pos, 0, D.novoSlide(f));
          ed.sel = pos + 1; redesenharTudo(); return;
        }
        case 'add-bloco': if (s.blocos.length < D.LIMITES.blocos) { s.blocos.push({ icone: '', titulo: '', texto: '' }); redesenharTudo(); } return;
        case 'del-bloco': s.blocos.splice(j, 1); redesenharTudo(); return;
        case 'add-item': if (s.itens.length < D.LIMITES.itensGrafico) { s.itens.push({ rotulo: '', valor: '' }); redesenharTudo(); } return;
        case 'del-item': s.itens.splice(j, 1); redesenharTudo(); return;
        case 'add-tipo': s.tipos.push(''); s.filiais.forEach((f) => f.qtds.push('')); redesenharTudo(); return;
        case 'del-tipo': s.tipos.splice(j, 1); s.filiais.forEach((f) => f.qtds.splice(j, 1)); redesenharTudo(); return;
        case 'add-filial': s.filiais.push({ nome: '', qtds: s.tipos.map(() => '') }); redesenharTudo(); return;
        case 'del-filial': s.filiais.splice(j, 1); redesenharTudo(); return;
        case 'rm-img': { const [o, k] = alvo(b.dataset.b); o[k] = ''; if (b.dataset.b === 'proj:logo') salvarPadroes(p); redesenharTudo(); return; }
        case 'cor-padrao': p.corAcento = ''; redesenharTudo(); return;
        case 'pdf': await salvarAgora(); imprimirPDF(p); return;
        case 'json': await salvarAgora(); exportarJSON(p); return;
      }
    });
  }

  async function receberArquivo(b, kind, file) {
    const [o, k] = alvo(b);
    const nome = file.name || 'arquivo';
    try {
      if (kind === 'anexo' && (file.type === 'application/pdf' || /\.pdf$/i.test(nome))) {
        toast('Lendo o PDF…');
        const { paginas, total } = await pdfParaImagens(file, 10);
        o[k] = paginas[0];
        if (paginas.length > 1) {
          const cabe = D.LIMITES.slides - totalSlides();
          const extras = paginas.slice(1, 1 + Math.max(0, cabe));
          const s = slideAtual();
          extras.forEach((img, n) => {
            const c = D.novoSlide('anexo', { anexoTipo: s.anexoTipo, titulo: s.titulo, sobretitulo: s.sobretitulo, anexo: img });
            ed.p.slides.splice(ed.sel + n, 0, c);
          });
          let msg = `PDF com ${total} página${total > 1 ? 's' : ''}: ${extras.length + 1} slide${extras.length ? 's' : ''} criado${extras.length ? 's' : ''}.`;
          if (extras.length < paginas.length - 1 || total > paginas.length) msg += ' Algumas páginas ficaram de fora pelo limite de 15 slides (ou 10 páginas).';
          toast(msg);
        }
      } else if (kind === 'logo') {
        o[k] = await comprimir(file, 600, 'image/png');
        salvarPadroes(ed.p);
      } else if (kind === 'anexo') {
        o[k] = await comprimir(file, 2200, file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.92);
      } else {
        o[k] = await comprimir(file, 1920, 'image/jpeg', 0.85);
      }
      redesenharTudo();
    } catch (e) {
      console.error(e);
      toast('Não consegui ler este arquivo. Tente outra imagem (JPG ou PNG) ou outro PDF.', 'erro');
    }
  }

  /* ================= TELA: APRESENTAR ================= */
  const ap = { p: null, i: 0 };
  async function telaApresentar(idq) {
    const [id, q] = String(idq || '').split('?');
    const p = await projetoOuErro(id);
    if (!p) return;
    ap.p = p;
    const m = /s=(\d+)/.exec(q || '');
    ap.i = m ? +m[1] : 0;
    app.innerHTML = `<div class="apres"><div class="apres-palco" id="ap-palco"></div>
<div class="apres-ctrl"><button data-ap="ant">◀</button><span id="ap-pos"></span><button data-ap="prox">▶</button><button data-ap="tela">Tela cheia</button><a href="#/previa/${esc(p.id)}">Sair</a></div>
<div class="apres-dica">Use as setas do teclado ou clique no slide. F = tela cheia.</div></div>`;
    desenharAp();
    app.onclick = (e) => {
      const b = e.target.closest('[data-ap]');
      if (b) { navAp(b.dataset.ap); return; }
      const palco = e.target.closest('#ap-palco');
      if (palco) { const r = palco.getBoundingClientRect(); navAp(e.clientX - r.left < r.width / 3 ? 'ant' : 'prox'); }
    };
  }
  function desenharAp() {
    const el = $('#ap-palco');
    if (!el) return;
    el.innerHTML = D.caixaSlide(D.renderSlide(ap.p, ap.i));
    $('#ap-pos').textContent = `${ap.i + 1} / ${totalAp()}`;
    ajustarEscalas(el);
  }
  const totalAp = () => ap.p.slides.length + 2;
  function navAp(a) {
    if (a === 'ant') ap.i = Math.max(0, ap.i - 1);
    if (a === 'prox') ap.i = Math.min(totalAp() - 1, ap.i + 1);
    if (a === 'tela') {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {});
      return;
    }
    desenharAp();
  }
  document.addEventListener('keydown', (e) => {
    if (telaAtual !== 'apresentar' || !ap.p) return;
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); navAp('prox'); }
    if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); navAp('ant'); }
    if (e.key === 'Home') { ap.i = 0; desenharAp(); }
    if (e.key === 'End') { ap.i = totalAp() - 1; desenharAp(); }
    if (e.key === 'f' || e.key === 'F') navAp('tela');
  });

  /* ================= TELA: ANIMAÇÃO (etapa 3) ================= */
  function telaAnimacao() {
    app.innerHTML = `<div class="pagina"><section class="painel anim-teaser"><h2>Animação de segurança</h2>
<p>Este módulo chega na <b>etapa 3</b>: cenas em estilo colagem de papel, laranja e azul-marinho, com caminhão, estrada, placas e ícones desenhados em código, prévia com play e pausa, música opcional e exportação de vídeo.</p>
<div class="anim-prev">${D.caixaSlide(`<div class="slide" style="--acento:#FF5800">${D.arteEstrada('#FF5800')}</div>`)}</div>
<a class="btn" href="#/">Voltar ao início</a></section></div>`;
    ajustarEscalas(app);
  }

  /* ================= ARQUIVOS: JSON e PDF ================= */
  function exportarJSON(p) {
    const dados = Object.assign({ formatoArquivo: 'dss-ssma', versao: 1 }, p);
    baixar(D.nomeArquivo(p, 'json'), new Blob([JSON.stringify(dados)], { type: 'application/json' }));
    toast('Projeto baixado. Guarde o .json para reabrir depois.');
  }
  async function importarJSON(file) {
    try {
      const o = JSON.parse(await file.text());
      if (!o || !Array.isArray(o.slides)) throw new Error('formato');
      let p = D.normalizarProjeto(o);
      delete p.formatoArquivo; delete p.versao;
      const existe = await Store.pegar(p.id);
      if (existe && !confirm('Esta DSS já existe neste navegador.\n\nOK = substituir pela versão do arquivo\nCancelar = abrir como uma cópia nova')) {
        p.id = D.uid('dss');
      }
      await Store.gravar(p);
      toast('Projeto aberto.');
      location.hash = '#/editar/' + p.id;
    } catch (e) {
      toast('Este arquivo não é um projeto de DSS válido.', 'erro');
    }
  }
  document.addEventListener('change', (e) => {
    if (e.target.dataset && e.target.dataset.importar && e.target.files[0]) {
      const f = e.target.files[0];
      e.target.value = '';
      importarJSON(f);
    }
  });

  async function imprimirPDF(p) {
    const raiz = document.createElement('div');
    raiz.id = 'print-root';
    raiz.innerHTML = D.allSlides(p).map((_, i) => `<div class="print-page">${D.renderSlide(p, i)}</div>`).join('');
    document.body.appendChild(raiz);
    document.body.classList.add('imprimindo');
    const titulo = document.title;
    document.title = D.nomeArquivo(p, 'pdf').replace(/\.pdf$/, '');
    try { await document.fonts.ready; } catch (e) { /* ok */ }
    await Promise.all($$('img', raiz).map((im) => (im.decode ? im.decode().catch(() => {}) : null)));
    toast('Na janela de impressão, escolha “Salvar como PDF”.');
    const limpar = () => { raiz.remove(); document.body.classList.remove('imprimindo'); document.title = titulo; window.removeEventListener('afterprint', limpar); };
    window.addEventListener('afterprint', limpar);
    setTimeout(() => { window.print(); setTimeout(() => { if (document.body.contains(raiz)) limpar(); }, 1000); }, 150);
  }
  D.imprimirPDF = imprimirPDF;

  /* ================= INÍCIO DO APP ================= */
  window.addEventListener('hashchange', rota);
  window.addEventListener('beforeunload', () => { if (ed.sujo) salvarAgora(); });
  window.addEventListener('resize', () => ajustarEscalas());
  (async () => {
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ok */ }
    await carregarPadroes();
    rota();
  })();
  D._store = Store; // usado nos testes
})();
