/* =========================================================
   APLICATIVO: telas, editor, galeria, apresentação, arquivos
   ========================================================= */
(function () {
  const D = window.DSS;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = D.esc;
  const tem = (s) => s != null && String(s).trim() !== '';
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
  function toast(msg, tipo, ms) {
    let pilha = document.getElementById('toasts');
    if (!pilha) { pilha = document.createElement('div'); pilha.id = 'toasts'; document.body.appendChild(pilha); }
    const t = document.createElement('div');
    t.className = 'toast ' + (tipo || '');
    t.textContent = msg;
    pilha.appendChild(t);
    setTimeout(() => t.classList.add('vis'), 10);
    setTimeout(() => { t.classList.remove('vis'); setTimeout(() => t.remove(), 300); }, ms || 3200);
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
    if (p.modo === 'livre') return 'Apresentacao_' + slug(p.tema) + '.' + ext;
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
      if (telaAtual === 'ia') return telaIA();
      if (telaAtual === 'animacao') return await telaAnimacao();
      if (telaAtual === 'anim') return await telaAnimEditor(id);
      if (telaAtual === 'reels') return await telaReels(id);
      if (telaAtual === 'fotos') return await telaFotos();
      if (telaAtual === 'pesquisa') return telaPesquisa();
      return await telaInicio(id);
    } catch (e) {
      console.error(e);
      app.innerHTML = `<div class="pagina"><div class="painel"><h2>Algo deu errado</h2><p>${esc(e.message || e)}</p><a class="btn" href="#/">Voltar ao início</a></div></div>`;
    }
  }
  async function projetoOuErro(id) {
    const p = id && (await Store.pegar(id));
    if (!p || p.kind === 'anim' || p.kind === 'foto') {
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
${o.kind === 'foto' ? `<button class="btn pq" data-act="ia-imagem" data-b="${b}" type="button">Gerar com IA</button>` : ''}
${o.kind !== 'logo' ? `<button class="btn sec pq" data-act="galeria-img" data-b="${b}" type="button">Galeria</button>` : ''}
${v && /^data:image/.test(v) ? `<button class="btn sec pq" data-act="editar-img" data-b="${b}" type="button">Editar</button>` : ''}
${v ? `<button class="btn link pq" data-act="rm-img" data-b="${b}">Remover</button>` : ''}</div>${o.dica ? `<small>${o.dica}</small>` : ''}</div>`;
    }
  };
  const semanaOpcoes = { '': 'Escolha', 1: '1ª', 2: '2ª', 3: '3ª', 4: '4ª', 5: '5ª' };
  const mesOpcoes = Object.assign({ '': 'Escolha' }, ...D.MESES.map((m, i) => ({ [i]: m })));

  /* ================= AJUDANTES: IA ocupada ================= */
  function ocupado(msg) {
    const ctrl = new AbortController();
    const el = document.createElement('div');
    el.className = 'ocupado';
    el.innerHTML = `<div class="ocupado-box"><div class="giro"></div><b>${esc(msg)}</b><small>Costuma levar de 20 segundos a 1 minuto.</small><button class="btn sec pq">Cancelar</button></div>`;
    el.querySelector('button').onclick = () => ctrl.abort();
    document.body.appendChild(el);
    D.iaProgresso = (m) => { const s = el.querySelector('small'); if (s) s.textContent = m; };
    return { sinal: ctrl.signal, fim: () => { el.remove(); D.iaProgresso = null; } };
  }
  function erroIA(e) {
    if (e && e.semChave) {
      const ch = document.querySelector('#ia-chave');
      toast('Cole a chave de API da IA escolhida, ou escolha a “IA do site” (não precisa de chave).', 'aviso', 6000);
      if (ch) ch.focus(); else location.hash = '#/ia';
      return;
    }
    if (e && /Cancelado/.test(e.message)) { toast('Cancelado.'); return; }
    toast((e && e.message) || 'A IA não respondeu.', 'erro', 9000);
  }
  D.ocupado = ocupado;
  /* janela para descrever a imagem que a IA vai criar */
  function pedirImagem(inicial) {
    return new Promise((res) => {
      const el = document.createElement('div');
      el.className = 'ocupado';
      el.innerHTML = `<form class="ocupado-box img-box"><b>Gerar imagem com IA</b>
<label class="f"><span>Descreva a imagem</span><textarea rows="4" name="d">${esc(inicial)}</textarea></label>
<label class="f"><span>Estilo</span><select name="e">${Object.entries(D.ESTILOS_IMAGEM).map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join('')}</select></label>
<small>A imagem sai sem textos, logotipos ou pessoas reais identificáveis. Confira antes de usar.</small>
<div class="acoes"><button class="btn" type="submit">Gerar</button><button class="btn sec" type="button" data-x="1">Cancelar</button></div></form>`;
      document.body.appendChild(el);
      const f = el.querySelector('form');
      f.onsubmit = (e) => { e.preventDefault(); const r = { descricao: f.d.value.trim(), estilo: f.e.value }; el.remove(); res(r.descricao ? r : null); };
      el.querySelector('[data-x]').onclick = () => { el.remove(); res(null); };
      f.d.focus();
    });
  }
  async function gerarImagemIA(contexto, aoPronto) {
    const pedido = await pedirImagem(D.sugestaoImagem(contexto.p, contexto.s));
    if (!pedido) return;
    const oc = ocupado('A IA está criando a imagem…');
    try {
      const v = D.visual(contexto.p);
      let src = await D.iaGerarImagem(pedido.descricao, pedido.estilo, `${v.escuro} and ${v.acento}`, oc.sinal);
      const blob = await (await fetch(src)).blob();
      await aoPronto(await comprimir(blob, 1920, 'image/jpeg', 0.88));
      toast('Imagem criada. Se não gostar, clique em Gerar de novo.');
    } catch (err) { erroIA(err); } finally { oc.fim(); }
  }

  /* ================= ESCOLHA DA IA NA PRÓPRIA PÁGINA ================= */
  const DICA_IA = {
    site: 'Grátis e sem chave. Sem internet, o Assistente SSMA do site assume na hora.',
    offline: 'Funciona sem internet, na hora e sem limite (temas de segurança da base do site).',
    navegador: 'Experimental: baixa a IA no navegador; precisa de PC com placa de vídeo.',
    ollama: 'Precisa do Ollama instalado e aberto no seu computador.',
    lmstudio: 'Precisa do LM Studio aberto, com o servidor ligado.'
  };
  function seletorIA() {
    const c = D.iaConfig();
    const P = D.IA_PROVEDORES[c.provedor] || {};
    return `<div class="ia-escolha" id="ia-escolha">
<label class="f mini ia-prov"><span>IA (grátis, sem chave)</span><select id="ia-prov">${Object.entries(D.IA_PROVEDORES).filter(([k]) => ['site', 'offline'].includes(k) || k === c.provedor).map(([k, v]) => `<option value="${k}"${k === c.provedor ? ' selected' : ''}>${esc(v.nome.replace(/^\s*/, ''))}</option>`).join('')}</select></label>
${P.semChave ? '' : `<label class="f mini ia-chave"><span>Chave de API ${P.site ? `<a href="${P.site}" target="_blank" rel="noopener">(pegar chave)</a>` : ''}</span><input type="password" id="ia-chave" value="${esc(c.chave)}" placeholder="Cole aqui a chave" autocomplete="off" spellcheck="false"></label>`}
${P.urlEditavel ? `<label class="f mini ia-url"><span>Endereço</span><input id="ia-url" value="${esc(c.url || P.url || '')}" placeholder="https://…/v1/chat/completions"></label>` : ''}
${P.tipo === 'openai' && !P.modelo ? `<label class="f mini"><span>Modelo</span><input id="ia-modelo" value="${esc(c.modelo)}" placeholder="nome do modelo"></label>` : ''}
<small class="ia-dica-linha">${esc(DICA_IA[c.provedor] || (P.semChave ? '' : 'A chave fica salva só neste navegador.'))}</small>
</div>`;
  }
  function ligarSeletorIA(raiz) {
    const box = $('#ia-escolha', raiz);
    if (!box) return;
    const redesenhar = () => { box.outerHTML = seletorIA(); ligarSeletorIA(raiz); };
    $('#ia-prov', box).addEventListener('change', (e) => {
      const prov = e.target.value;
      D.iaSalvarConfig({ provedor: prov, chave: D.chaveDe(prov), modelo: '', url: '' });
      redesenhar();
      toast('IA trocada para: ' + D.IA_PROVEDORES[prov].nome.replace(/^\s*/, ''));
    });
    const salvar = () => {
      const o = { provedor: D.iaConfig().provedor };
      const ch = $('#ia-chave', box); o.chave = ch ? ch.value.trim() : D.chaveDe(o.provedor);
      const u = $('#ia-url', box); if (u) o.url = u.value.trim();
      const m = $('#ia-modelo', box); if (m) o.modelo = m.value.trim();
      D.iaSalvarConfig(o);
    };
    ['#ia-chave', '#ia-url', '#ia-modelo'].forEach((sel) => { const el = $(sel, box); if (el) el.addEventListener('input', salvar); });
  }
  function iaFaltaChave(raiz) {
    if (D.iaPronta()) return false;
    const ch = $('#ia-chave', raiz);
    toast('Cole a chave de API da IA escolhida, ou escolha a “IA do site” (não precisa de chave).', 'aviso', 6000);
    if (ch) ch.focus();
    return true;
  }

  /* ================= TELA: CONFIGURAR IA ================= */
  const temasHTML = () => `<h3>Temas que o Assistente SSMA já sabe escrever (${D.temasConhecidos().length})</h3><div class="temas-lista">${D.temasConhecidos().map((t) => `<span>${esc(t)}</span>`).join('')}</div>`;
  function telaIA() {
    const c = D.iaConfig();
    const P = D.IA_PROVEDORES[c.provedor] || D.IA_PROVEDORES.gemini;
    const ajuda = {
      navegador: `<ol><li>Use o <b>Chrome</b> ou o <b>Edge</b> atualizados num computador (de preferência com placa de vídeo).</li><li>Escolha o modelo <b>Leve</b> e clique em <b>Testar conexão</b>. Na primeira vez a IA é baixada (≈2 GB) e fica guardada no navegador.</li><li>Depois disso funciona <b>sem chave, sem custo e sem limite</b>, e o texto não sai do seu computador.</li></ol><p class="dica">É uma IA menor que o Gemini e o Claude: os textos podem sair mais simples. Se o computador for fraco, prefira o Gemini (grátis com limite).</p>`,
      ollama: `<ol><li>Instale o <a href="https://ollama.com/download" target="_blank" rel="noopener">Ollama</a>.</li><li>No terminal (Prompt de Comando), baixe um modelo: <code>ollama pull qwen2.5:7b</code>.</li><li>Libere o site: no Windows, crie a variável de ambiente <code>OLLAMA_ORIGINS</code> com o valor <code>*</code> e reinicie o Ollama.</li><li>Volte aqui e clique em <b>Testar conexão</b>. Se o Chrome perguntar sobre “acesso à rede local”, clique em Permitir.</li></ol>`,
      lmstudio: `<ol><li>Instale o <a href="https://lmstudio.ai" target="_blank" rel="noopener">LM Studio</a> e baixe um modelo (ex.: Qwen 2.5 7B Instruct).</li><li>Na aba <b>Developer</b>, ligue o servidor e ative <b>Enable CORS</b>.</li><li>Copie aqui o nome do modelo carregado e clique em <b>Testar conexão</b>.</li></ol>`,
      site: `<p><b>Não precisa fazer nada.</b> Funciona em qualquer computador, sem chave e sem cadastro.</p><ul><li><b>Com internet:</b> usa uma IA gratuita (serviço público Pollinations) que escreve sobre qualquer assunto.</li><li><b>Sem internet ou se ela estiver ocupada:</b> o <b>Assistente SSMA</b> do site assume na hora, sem limite, com a base de temas de segurança abaixo.</li></ul><p class="dica">Com a IA online, o pedido e os textos passam pelo serviço público gratuito: não coloque dados pessoais ou sigilosos. Se preferir que nada saia do computador, escolha “Assistente SSMA sem internet”.</p>${temasHTML()}`,
      offline: `<p>Funciona <b>sem internet, na hora e sem limite</b>, em qualquer computador. Escreve DSS e apresentações completas (textos, falas, quiz e cenas) para os temas da base abaixo. Para assunto fora da base, monta a estrutura com textos gerais para você completar.</p>${temasHTML()}`,
      gemini: `<ol><li>Entre em <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> com a sua conta Google.</li><li>Clique em <b>Create API key</b> e copie a chave.</li><li>Cole aqui, clique em <b>Salvar</b> e em <b>Testar conexão</b>.</li></ol><p class="dica">O plano gratuito tem limite por minuto e por dia. Nele, o Google pode usar o que você envia para melhorar os produtos dele: não coloque dados pessoais ou sigilosos.</p>`
    }[c.provedor] || (P.site ? `<p>Crie a chave em <a href="${P.site}" target="_blank" rel="noopener">${P.site.replace('https://', '')}</a>, cole aqui e clique em <b>Testar conexão</b>.${P.dicaModelo ? ' Modelo: ' + P.dicaModelo + '.' : ''}</p>` : '<p>Informe a URL do endpoint <code>/chat/completions</code>, a chave e o nome do modelo do serviço.</p>');
    const img = D.IA_IMAGEM[c.img] ? c.img : 'gemini';
    app.innerHTML = `<div class="pagina"><section class="painel" style="max-width:860px">
<h2>Configurar a IA</h2>
<p class="sub">O site já vem com IA <b>grátis e sem chave</b>: não precisa configurar nada. Esta página é só para opções avançadas.</p>
<form id="form-ia" class="grade">
<label class="f"><span>Serviço de IA para textos</span><select data-b="provedor">
<optgroup label="Grátis e sem chave">${['site', 'offline'].map((k) => `<option value="${k}"${k === c.provedor ? ' selected' : ''}>${esc(D.IA_PROVEDORES[k].nome)}</option>`).join('')}</optgroup>
<optgroup label="Avançado (instalar no PC ou usar chave própria)">${Object.entries(D.IA_PROVEDORES).filter(([k]) => !['site', 'offline'].includes(k)).map(([k, v]) => `<option value="${k}"${k === c.provedor ? ' selected' : ''}>${esc(v.nome)}</option>`).join('')}</optgroup></select></label>
${P.semChave ? '' : `<label class="f"><span>Chave de API</span><input type="password" data-b="chave" value="${esc(c.chave)}" placeholder="Cole aqui a sua chave" autocomplete="off" spellcheck="false"></label>`}
${P.urlEditavel ? F.inp('Endereço (URL)', 'url', c.url || P.url, { ph: 'https://…/v1/chat/completions' }) : ''}
${P.modelos ? F.sel('Modelo', 'modelo', P.modelos, c.modelo || P.modelo) : F.inp(`Modelo${P.modelo ? ' (opcional, vazio = ' + P.modelo + ')' : ''}`, 'modelo', c.modelo, { ph: P.modelo || P.dicaModelo || 'nome do modelo' })}
<div class="acoes"><button class="btn" type="submit">Salvar</button><button class="btn sec" type="button" data-act="testar">Testar conexão</button>${P.semChave ? '' : '<button class="btn link perigo" type="button" data-act="apagar-chave">Apagar chave</button>'}</div>
<div id="ia-status"></div>
<div class="como-chave">${ajuda}</div>
<h3 class="sep">Imagens com IA (estilo Dreamina)</h3>
<label class="f"><span>Serviço de imagens</span><select data-b="img">
<optgroup label="Grátis e sem chave"><option value="site"${img === 'site' ? ' selected' : ''}>${esc(D.IA_IMAGEM.site.nome)}</option><option value="nenhum"${img === 'nenhum' ? ' selected' : ''}>${esc(D.IA_IMAGEM.nenhum.nome)}</option></optgroup>
<optgroup label="Avançado (chave própria)">${['gemini', 'openai'].map((k) => `<option value="${k}"${k === img ? ' selected' : ''}>${esc(D.IA_IMAGEM[k].nome)}</option>`).join('')}</optgroup></select></label>
${img === 'nenhum' || img === 'site' ? (img === 'site' ? '<small class="dica">Grátis e sem chave; quando o serviço está ocupado, pode demorar ou pedir para tentar de novo em alguns segundos.</small>' : '') : `${img !== c.provedor ? `<label class="f"><span>Chave de API de ${img === 'openai' ? 'OpenAI' : 'Google Gemini'}</span><input type="password" data-b="chaveImg" value="${esc(D.chaveDe(img))}" placeholder="Cole aqui a chave para imagens" autocomplete="off"></label>` : '<small class="dica">Usa a mesma chave de cima.</small>'}
${F.inp('Modelo de imagem (opcional, vazio = ' + D.IA_IMAGEM[img].modelo + ')', 'imgModelo', c.imgModelo, { ph: D.IA_IMAGEM[img].modelo })}
<small class="dica">${img === 'site' ? 'Grátis e sem chave; quando o serviço está ocupado, pode demorar ou pedir para tentar de novo em alguns segundos.' : 'No Gemini gratuito pode exigir ativar o faturamento; na OpenAI é pago por imagem.'}</small>`}
<div class="acoes"><button class="btn" type="submit">Salvar</button></div>
</form>
<div class="como-chave"><h3>Importante</h3><p class="dica">A IA pode errar. Revise tudo antes de apresentar. Ela foi instruída a nunca inventar números: indicadores ficam como [PREENCHER] para você colocar os dados reais. Sem IA, o site continua funcionando no modo manual.</p></div>
</section></div>`;
    const form = $('#form-ia');
    const val = (k) => { const el = $(`[data-b=${k}]`, form); return el ? el.value.trim() : null; };
    const ler = () => {
      const o = { provedor: val('provedor'), img: val('img') };
      const ch = val('chave'); if (ch !== null) o.chave = ch; else o.chave = D.chaveDe(o.provedor);
      const m = val('modelo'); o.modelo = m || '';
      const u = val('url'); if (u !== null) o.url = u;
      const im = val('imgModelo'); if (im !== null) o.imgModelo = im;
      const ci = val('chaveImg'); if (ci !== null && o.img !== o.provedor) o.chaves = { [o.img]: ci };
      return o;
    };
    form.addEventListener('change', (e) => {
      if (e.target.dataset.b === 'provedor') { const atual = ler(); D.iaSalvarConfig({ provedor: atual.provedor, chave: D.chaveDe(atual.provedor), modelo: '', url: '', img: atual.img }); telaIA(); }
      if (e.target.dataset.b === 'img') { D.iaSalvarConfig(Object.assign(ler(), { imgModelo: '' })); telaIA(); }
    });
    form.addEventListener('submit', (e) => { e.preventDefault(); D.iaSalvarConfig(ler()); toast('Configuração salva neste navegador.'); });
    app.onclick = async (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      if (b.dataset.act === 'apagar-chave') { if (!confirm('Apagar a chave deste serviço deste navegador?')) return; D.iaSalvarConfig(Object.assign(ler(), { chave: '' })); telaIA(); toast('Chave apagada.'); }
      if (b.dataset.act === 'testar') {
        D.iaSalvarConfig(ler());
        const st = $('#ia-status'); st.className = 'ia-st'; st.textContent = 'Testando…';
        D.iaProgresso = (m) => { st.textContent = m; };
        try { const msg = await D.iaTestar(); st.className = 'ia-st ok'; st.textContent = msg; }
        catch (err) { st.className = 'ia-st erro'; st.textContent = '× ' + (err.message || err); }
        finally { D.iaProgresso = null; }
      }
    };
  }

  /* ================= TELA: INÍCIO ================= */
  const tipoOpcoes = Object.assign({ auto: 'A IA escolhe' }, D.TIPOS);
  const visualOpcoes = () => Object.assign({ auto: 'A IA escolhe' }, Object.fromEntries(Object.entries(D.VISUAIS).filter(([k]) => k !== 'personalizado').map(([k, v]) => [k, v.nome])));
  async function telaInicio(baseId) {
    let base = null;
    if (baseId) base = await Store.pegar(baseId);
    const hoje = new Date();
    const baseLivre = base && base.modo === 'livre';
    const v = base && !baseLivre ? D.normalizarProjeto(base) : { semana: { n: '', mes: hoje.getMonth(), ano: hoje.getFullYear() }, tema: '', tipo: 'comportamental', objetivo: '', mensagem: '', corAcento: '' };
    const vl = baseLivre ? D.normalizarProjeto(base) : D.normalizarProjeto({ modo: 'livre', visual: 'corporativo' });
    const recentes = (await Store.todos()).filter((x) => x.kind !== 'anim' && x.kind !== 'foto').sort((a, b) => (b.atualizadoEm || '').localeCompare(a.atualizadoEm || '')).slice(0, 3).map(D.normalizarProjeto);
    const exemplos = D.EXEMPLOS.map((ex) => D.projetoDeExemplo(ex, { n: '', mes: hoje.getMonth(), ano: hoje.getFullYear() }));
    const iaOk = D.iaPronta();
    const amostra = (k) => D.normalizarProjeto({ modo: 'livre', visual: k, tema: 'Título da apresentação', subtitulo: 'Subtítulo', categoria: 'Apresentação', corPrincipal: '#5B2C83', corAcento: k === 'personalizado' ? '#F59E0B' : '' });

    app.innerHTML = `<div class="pagina">
<section class="capa">
  <svg class="capa-ondas" viewBox="0 0 1200 640" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="cg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7C3AED"/><stop offset=".55" stop-color="#A21CAF"/><stop offset="1" stop-color="#DB2777"/></linearGradient>
      <linearGradient id="cg2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E9D5FF"/><stop offset="1" stop-color="#F5D0FE"/></linearGradient>
      <linearGradient id="cg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C4B5FD"/><stop offset="1" stop-color="#E879F9"/></linearGradient>
    </defs>
    <rect width="1200" height="640" fill="#FFFFFF"/>
    <path d="M0 120 C 160 60 260 200 420 150 S 700 40 860 120 S 1100 160 1200 90 L1200 640 L0 640Z" fill="url(#cg2)"/>
    <path d="M0 190 C 180 130 300 270 470 210 S 760 110 930 190 S 1120 230 1200 160 L1200 640 L0 640Z" fill="url(#cg3)" opacity=".75"/>
    <path d="M0 260 C 200 200 330 330 520 270 S 820 180 1000 260 S 1150 300 1200 250 L1200 640 L0 640Z" fill="url(#cg1)"/>
    <path d="M0 470 C 260 420 420 560 700 500 S 1050 420 1200 470 L1200 640 L0 640Z" fill="#ffffff" opacity=".07"/>
    <g fill="#fff"><circle cx="120" cy="360" r="2.5" opacity=".8"/><circle cx="330" cy="430" r="2" opacity=".6"/><circle cx="760" cy="340" r="2.5" opacity=".7"/><circle cx="980" cy="560" r="2" opacity=".6"/><circle cx="560" cy="590" r="1.8" opacity=".5"/><circle cx="1080" cy="380" r="2" opacity=".7"/></g>
    <g stroke="#fff" stroke-linecap="round" opacity=".35"><line x1="180" y1="420" x2="300" y2="470" stroke-width="2"/><line x1="820" y1="430" x2="940" y2="480" stroke-width="2"/><line x1="420" y1="350" x2="500" y2="383" stroke-width="1.5"/></g>
  </svg>
  <div class="planeta p1"></div><div class="planeta p2"></div><div class="planeta p3"></div><div class="planeta p4"></div>
  <svg class="foguete" viewBox="0 0 300 300" aria-hidden="true">
    <defs>
      <linearGradient id="fg1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F5F3FF"/><stop offset=".5" stop-color="#C4B5FD"/><stop offset="1" stop-color="#7C3AED"/></linearGradient>
      <linearGradient id="fg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A855F7"/><stop offset="1" stop-color="#6D28D9"/></linearGradient>
      <linearGradient id="fg3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FDE68A"/><stop offset=".5" stop-color="#FB7185"/><stop offset="1" stop-color="#C026D3" stop-opacity="0"/></linearGradient>
    </defs>
    <g transform="rotate(38 150 150)">
      <path class="chama" d="M132 214 Q150 290 168 214 Z" fill="url(#fg3)"/>
      <path d="M118 150 L88 214 L124 200 Z" fill="url(#fg2)"/>
      <path d="M182 150 L212 214 L176 200 Z" fill="url(#fg2)"/>
      <path d="M150 30 C 196 70 198 150 182 210 L118 210 C 102 150 104 70 150 30 Z" fill="url(#fg1)"/>
      <path d="M150 30 C 170 48 182 70 188 92 L112 92 C 118 70 130 48 150 30 Z" fill="url(#fg2)"/>
      <circle cx="150" cy="128" r="18" fill="#6D28D9"/><circle cx="150" cy="128" r="11" fill="#E9D5FF"/><circle cx="146" cy="124" r="4" fill="#fff"/>
      <rect x="140" y="198" width="20" height="22" rx="4" fill="#4C1D95"/>
    </g>
  </svg>
  <div class="capa-txt">
    <h1>Crie, anime<br>e apresente</h1>
    <p>DSS, apresentações, vídeos e Reels de segurança em poucos minutos. A IA escreve, o site anima e você só revisa.</p>
    <a class="capa-cta" href="#ia-criar" data-rolar="1"><span class="capa-chk"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>COMEÇAR AGORA</a>
  </div>
  <div class="capa-pontos" aria-hidden="true"><i class="on"></i><i></i><i></i><i></i></div>
  <div class="capa-atalhos"><a href="#ia-criar" data-rolar="1" title="Nova DSS"></a><a href="#/animacao" title="Vídeo animado"></a><a href="#/reels" title="Reels"></a></div>
</section>

<section class="ia-box clara" id="ia-criar"><svg class="cromo" viewBox="0 0 1200 520" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
<defs><linearGradient id="cr1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#7d838b"/><stop offset=".45" stop-color="#f5f7fa"/><stop offset=".7" stop-color="#3c4046"/><stop offset="1" stop-color="#d9dde2"/></linearGradient>
<linearGradient id="cr2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9ecf0"/><stop offset=".4" stop-color="#55595f"/><stop offset=".6" stop-color="#ffffff"/><stop offset="1" stop-color="#2a2d31"/></linearGradient>
<filter id="crb"><feGaussianBlur stdDeviation="18"/></filter></defs>
<ellipse cx="930" cy="140" rx="260" ry="140" fill="#ffffff" opacity=".05" filter="url(#crb)"/>
<path d="M760 -40 C 980 60, 1010 300, 860 560" fill="none" stroke="url(#cr1)" stroke-width="34" stroke-linecap="round" opacity=".95"/>
<path d="M820 -60 C 1040 70, 1080 320, 930 580" fill="none" stroke="url(#cr2)" stroke-width="10" stroke-linecap="round" opacity=".7"/>
<path d="M1240 120 C 1120 180, 1080 260, 1110 400 S 1220 520, 1260 540" fill="none" stroke="url(#cr1)" stroke-width="22" stroke-linecap="round" opacity=".85"/>
<circle cx="1135" cy="70" r="3" fill="#fff" opacity=".8"/><circle cx="690" cy="40" r="2" fill="#fff" opacity=".5"/></svg>
  <div class="eyebrow">Criar com IA</div>
  <h1>Diga o tema. A IA monta a apresentação.</h1>
  <form id="form-ia-gerar">
  <textarea id="ia-pedido" rows="3" placeholder="Ex.: DSS sobre fadiga ao volante para motoristas de carga perigosa, foco em pausas e sinais de sono.&#10;Ex.: Treinamento de 12 slides sobre uso correto de EPI para novos ajudantes."></textarea>
  <div class="ia-foto"><label class="btn sec pq">Foto de referência (opcional)<input type="file" hidden accept="image/*" id="ia-foto-in"></label><button type="button" class="btn link pq" id="ia-foto-gal">Da galeria</button><span id="ia-foto-prev"></span>
  <small class="dica">Mande uma foto e a IA cria os slides de acordo com ela: o assunto, a capa e até as cores.</small></div>
  <div class="ia-opcoes">
    <div class="seg"><label><input type="radio" name="ia-modo" value="dss" checked><span>DSS</span></label><label><input type="radio" name="ia-modo" value="livre"><span>Apresentação livre</span></label><label><input type="radio" name="ia-modo" value="video"><span>Vídeo animado</span></label><label><input type="radio" name="ia-modo" value="reels"><span>Reels</span></label></div>
    <span class="ia-dss">${F.sel('Semana', 'semN', semanaOpcoes, '', { cls: 'mini' })}${F.sel('Mês', 'mes', mesOpcoes, hoje.getMonth(), { cls: 'mini' })}${F.inp('Ano', 'ano', hoje.getFullYear(), { type: 'number', cls: 'mini' })}${F.sel('Tipo', 'tipo', tipoOpcoes, 'auto', { cls: 'mini' })}</span>
    <span class="ia-livre" hidden>${F.sel('Visual', 'visual', visualOpcoes(), 'auto', { cls: 'mini' })}</span>
    ${F.sel('⏱ Duração', 'dur', Object.assign({ '': 'Automática' }, D.DURACOES), '', { cls: 'mini' })}
    ${F.inp('Nº de slides', 'qtd', '', { type: 'number', ph: 'auto', cls: 'mini', attr: 'min="3" max="60"' })}
    <label class="chk ia-anim"><input type="checkbox" id="ia-com-anim" checked> Também criar a animação em vídeo</label>
    <span class="ia-anim-nota">Os slides já saem animados: no ▶ Apresentar e no PowerPoint.</span>
  </div>
  ${seletorIA()}
  <div class="acoes"><button class="btn grande" type="submit">Gerar com IA</button>
  <span class="dica">A IA escreve tudo; você revisa e coloca os números reais.</span></div>
  </form>
</section>

${base ? `<div class="secao-tit"><div class="bolinha">${D.icon('caminhao')}</div><h2>Ou monte você mesmo</h2><p>Sem IA: o site cria a estrutura e você escreve.</p></div>
<div class="duas-col">
<section class="painel" id="nova">
  <h2>${base && !baseLivre ? 'Refazer DSS com outros parâmetros' : 'Nova DSS (manual)'}</h2>
  ${base && !baseLivre ? `<p class="sub">Baseada em “${esc(base.tema)}”. Será criada uma DSS nova; a original continua salva.</p>` : '<p class="sub">O site monta a estrutura e você escreve os textos.</p>'}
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

<section class="painel" id="nova-livre">
  <h2>${baseLivre ? 'Refazer apresentação' : 'Nova apresentação livre (manual)'}</h2>
  <p class="sub">Qualquer assunto, qualquer visual, sem limite de slides.</p>
  <form id="form-livre" class="grade">
    ${F.inp('Título *', 'tema', vl.tema, { ph: 'Ex.: Resultados de SSMA do trimestre', attr: 'required maxlength="120"' })}
    ${F.inp('Subtítulo', 'subtitulo', vl.subtitulo)}
    <div class="linha3">${F.inp('Categoria', 'categoria', vl.categoria, { ph: 'Ex.: Treinamento' })}${F.inp('Autor / área', 'autor', vl.autor)}${F.inp('Data', 'data', vl.data, { ph: 'Ex.: Dezembro de 2026' })}</div>
    ${F.sel('Estrutura inicial', 'estrutura', Object.fromEntries(Object.entries(D.MODELOS_LIVRE).map(([k, m]) => [k, m.nome + ' — ' + m.desc])), 'branco')}
    <div class="f"><span>Visual</span><div class="visuais">${Object.keys(D.VISUAIS).map((k) => `<label class="vis"><input type="radio" name="vis" value="${k}" ${vl.visual === k ? 'checked' : ''}>${D.caixaSlide(D.renderSlide(amostra(k), 0))}<small>${esc(D.VISUAIS[k].nome)}</small></label>`).join('')}</div></div>
    <div class="linha3 cores-pers" ${vl.visual === 'personalizado' ? '' : 'hidden'}><label class="f"><span>Cor principal</span><input type="color" data-b="corPrincipal" value="${esc(vl.corPrincipal || '#0F345A')}"></label><label class="f"><span>Cor de destaque</span><input type="color" data-b="corAcento" value="${esc(vl.corAcento || '#FF5800')}"></label></div>
    <div class="acoes"><button class="btn" type="submit">Criar apresentação</button></div>
  </form>
</section>
</div>` : ''}

<div class="secao-tit"><div class="bolinha">${D.icon('escudo')}</div><h2>Exemplos para inspiração</h2><p>Comece de um exemplo e troque o que quiser. Os números ficam em <span class="ph-ui">[PREENCHER]</span>.</p></div>
<section class="painel">
  <div class="cards-ex">${exemplos.map((p, i) => `<div class="ex"><div class="ex-mini">${D.caixaSlide(D.renderSlide(p, 0))}${D.caixaSlide(D.renderSlide(p, 4))}</div>
    <div class="ex-info"><span class="tag">${esc(D.TIPOS[p.tipo])}</span><h3>${esc(p.tema)}</h3><p>${p.slides.length + 2} slides</p>
    <button class="btn sec pq" data-act="usar-exemplo" data-i="${i}">Usar este exemplo</button></div></div>`).join('')}</div>
</section>

${recentes.length ? `<div class="secao-tit"><div class="bolinha">${D.icon('relogio')}</div><h2>Seus últimos projetos</h2><p><a href="#/galeria">Ver todos →</a></p></div><section class="painel">
<div class="galeria">${recentes.map((p) => cardProjeto(p)).join('')}</div></section>` : ''}

<section class="painel anim-teaser"><div class="painel-top"><div><h2>Animação de segurança</h2><p class="sub">Vídeo curto em estilo colagem de papel, com caminhão, estrada, placas e ícones desenhados pelo próprio site. Sem narração, com música opcional.</p></div><a class="btn" href="#/animacao">Criar animação</a></div></section>
</div>`;
    ajustarEscalas(app);
    if (baseLivre) $('#nova-livre').scrollIntoView();

    $$('[data-rolar]').forEach((x) => x.addEventListener('click', (e) => { e.preventDefault(); $('#ia-criar').scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(() => $('#ia-pedido').focus({ preventScroll: true }), 500); }));
    /* ---- IA ---- */
    const fi = $('#form-ia-gerar');
    ligarSeletorIA(fi);
    fi.addEventListener('change', (e) => {
      if (e.target.name === 'ia-modo') {
        const v = e.target.value;
        if (v === 'reels') { const t = $('#ia-pedido').value.trim(); location.hash = '#/reels' + (t ? '/' + encodeURIComponent(t.slice(0, 90)) : ''); return; }
        $('.ia-livre', fi).hidden = v !== 'livre'; $('.ia-dss', fi).hidden = v !== 'dss';
        $('.ia-anim', fi).style.display = v === 'video' ? 'none' : '';
        $('[data-b=qtd]', fi).closest('.f').style.display = v === 'video' ? 'none' : '';
        $('#ia-pedido').placeholder = v === 'video' ? 'Ex.: vídeo de 40 segundos sobre checklist antes de sair com o caminhão-tanque' : 'Ex.: DSS sobre fadiga ao volante para motoristas de carga perigosa, foco em pausas e sinais de sono.\nEx.: Treinamento de 12 slides sobre uso correto de EPI para novos ajudantes.';
        $('#form-ia-gerar button[type=submit]').textContent = v === 'video' ? 'Gerar vídeo com IA' : 'Gerar com IA';
      }
    });
    let fotoRef = '';
    const mostrarFoto = () => { $('#ia-foto-prev').innerHTML = fotoRef ? `<img class="up-mini" src="${fotoRef}" alt=""><button type="button" class="btn link pq" id="ia-foto-rm">Remover</button>` : ''; };
    $('#ia-foto-in').addEventListener('change', async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { fotoRef = await comprimir(f, 1600, 'image/jpeg', 0.88); galeriaAdd(fotoRef, f.name).catch(() => {}); mostrarFoto(); } catch (err) { toast('Não consegui abrir a foto.', 'erro'); } });
    $('#ia-foto-gal').addEventListener('click', async () => { const src = await escolherDaGaleria('Foto de referência'); if (src) { fotoRef = src; mostrarFoto(); } });
    fi.addEventListener('click', (e) => { if (e.target.id === 'ia-foto-rm') { fotoRef = ''; mostrarFoto(); } });
    fi.addEventListener('submit', async (e) => {
      e.preventDefault();
      const pedido0 = $('#ia-pedido').value.trim();
      const pedido = pedido0 || (fotoRef ? 'Apresentação de segurança sobre o que aparece na foto' : '');
      if (pedido.length < 4) { toast('Descreva o tema que você quer.', 'erro'); return; }
      if (iaFaltaChave(fi)) return;
      const g = (k) => $(`[data-b="${k}"]`, fi).value.trim();
      const modo = $('input[name=ia-modo]:checked', fi).value;
      const dur = +$('[data-b=dur]', fi).value || 0;
      if (modo === 'video') {
        const ocv = ocupado('A IA está criando as cenas do vídeo…');
        try {
          let ped = pedido;
          if (fotoRef) { const desc = await D.iaDescreverFoto(fotoRef, ocv.sinal); if (desc) ped += `\nA foto enviada mostra: ${desc}`; }
          const r = await D.iaGerarCenas(ped, ocv.sinal, dur);
          if (fotoRef) r.cenas.splice(1, 0, D.novaCena('ilustracao', { titulo: r.tema, texto: '', imagem: fotoRef, duracao: 4 }));
          const an = D.normalizarAnim({ tema: r.tema, cenas: r.cenas, logo: padroes.logo, figura: r.figura });
          if (dur) D.ajustarDuracaoAnim(an, dur);
          await Store.gravar(an);
          toast('Vídeo montado! Confira com ▶ Play e clique em “Exportar vídeo” para baixar.', '', 7000);
          location.hash = '#/anim/' + an.id;
        } catch (err) { erroIA(err); } finally { ocv.fim(); }
        return;
      }
      const baseP = modo === 'livre'
        ? { modo: 'livre', visual: g('visual'), qtd: g('qtd'), logo: padroes.logo, contato: Object.assign({}, padroes.contato, { setor: '' }), fotoRef }
        : { modo: 'dss', tipo: g('tipo'), qtd: g('qtd'), semana: { n: g('semN'), mes: g('mes'), ano: g('ano') }, logo: padroes.logo, contato: padroes.contato, fotoRef };
      const oc = ocupado(modo === 'livre' ? 'A IA está montando a apresentação…' : 'A IA está escrevendo a DSS…');
      try {
        if (dur && !baseP.qtd) baseP.qtd = Math.max(2, Math.min(modo === 'livre' ? 40 : D.LIMITES.slides - 2, Math.round(dur / 22)));
        const p = await D.iaGerarApresentacao(pedido, baseP, oc.sinal);
        if (dur) p.duracaoAlvo = dur;
        if ($('#ia-com-anim', fi).checked) {
          const an = D.animacaoDaDSS(p);
          if (dur) D.ajustarDuracaoAnim(an, dur);
          await Store.gravar(an);
          p.animacaoId = an.id;
        }
        await Store.gravar(p);
        if (p.animacaoId) setTimeout(() => toast('A animação em vídeo também foi criada: botão “Animação”, no topo do editor.', '', 7000), 6500);
        if (D.iaUltimaFonte === 'assistente' && p._foraDaBase) toast('Pronto! Esse tema não está na base do Assistente SSMA: montei com textos gerais. Ajuste os detalhes e complete os campos [PREENCHER].', 'aviso', 9000);
        else toast('Pronto! Revise os textos e complete os campos [PREENCHER].', '', 6000);
        location.hash = '#/editar/' + p.id;
      } catch (err) { erroIA(err); } finally { oc.fim(); }
    });

    /* ---- DSS manual ---- */
    const form = $('#form-nova');
    if (form) form.addEventListener('change', (e) => {
      if (e.target.dataset.b === 'tipo') $('.cor-campo', form).hidden = !['saude', 'campanha'].includes(e.target.value);
      if (e.target.dataset.b === 'cor') $('[data-b="usarCor"]', form).checked = true;
    });
    if (form) form.addEventListener('submit', async (e) => {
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

    /* ---- apresentação livre manual ---- */
    const fl = $('#form-livre');
    if (fl) fl.addEventListener('change', (e) => { if (e.target.name === 'vis') $('.cores-pers', fl).hidden = e.target.value !== 'personalizado'; });
    if (fl) fl.addEventListener('submit', async (e) => {
      e.preventDefault();
      const g = (k) => $(`[data-b="${k}"]`, fl).value.trim();
      if (!g('tema')) { toast('Escreva o título.', 'erro'); return; }
      const visual = $('input[name=vis]:checked', fl).value;
      const p = D.novaApresentacao({
        tema: g('tema'), subtitulo: g('subtitulo'), categoria: g('categoria'), autor: g('autor'), data: g('data'), estrutura: g('estrutura'),
        visual, corPrincipal: visual === 'personalizado' ? g('corPrincipal') : '#0F345A', corAcento: visual === 'personalizado' ? g('corAcento') : '',
        logo: (base && base.logo) || padroes.logo, contato: Object.assign({}, padroes.contato, { setor: '' }), fotoCapa: baseLivre ? base.fotoCapa : ''
      });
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

  const rotuloTipo = (p) => (p.modo === 'livre' ? (p.categoria || 'Apresentação') : 'DSS · ' + (D.TIPOS[p.tipo] || ''));
  const rotuloData = (p) => (p.modo === 'livre' ? [p.autor, p.data].filter(Boolean).join(' · ') : D.semanaTexto(p));
  function cardProjeto(p, extras) {
    return `<div class="gcard" data-id="${esc(p.id)}"><a href="#/previa/${esc(p.id)}" class="gmini">${D.caixaSlide(D.renderSlide(p, 0))}</a>
<div class="ginfo"><span class="tag">${esc(rotuloTipo(p))}</span><h3>${esc(p.tema || 'Sem tema')}</h3>
<p>${esc(rotuloData(p))}<br><small>Alterado em ${esc(dataBR(p.atualizadoEm))} · ${p.slides.length + 2} slides</small></p>
<div class="gacoes"><a class="btn pq" href="#/editar/${esc(p.id)}">Editar</a><a class="btn sec pq" href="#/previa/${esc(p.id)}">Prévia</a>${extras || ''}</div></div></div>`;
  }

  /* ================= TELA: GALERIA (meus projetos) ================= */
  async function telaGaleria() {
    const todos = (await Store.todos()).filter((x) => x.kind !== 'anim' && x.kind !== 'foto').map(D.normalizarProjeto);
    app.innerHTML = `<div class="pagina"><section class="painel">
<div class="painel-top"><h2>Meus projetos</h2><div class="acoes"><a class="btn" href="#/">+ Nova DSS</a>
<label class="btn sec">Abrir projeto (.json)<input type="file" hidden accept=".json,application/json" data-importar="1"></label></div></div>
<p class="sub">Projetos salvos neste navegador. Para guardar uma cópia ou levar para outro computador, use “Baixar .json”.</p>
<div class="filtros"><input type="search" id="g-busca" placeholder="Buscar por tema, objetivo ou mensagem…">
<select id="g-tipo"><option value="">Todos os tipos</option><option value="dss">Todas as DSS</option><option value="livre">Apresentações livres</option>${Object.entries(D.TIPOS).map(([k, t]) => `<option value="${k}">DSS · ${t}</option>`).join('')}</select>
<select id="g-ano"><option value="">Todos os períodos</option>${[...new Set(todos.map((p) => p.semana.ano && p.semana.mes !== '' ? `${p.semana.ano}-${p.semana.mes}` : '').filter(Boolean))].sort().reverse().map((k) => { const [a, m] = k.split('-'); return `<option value="${k}">${D.MESES[m]}/${a}</option>`; }).join('')}</select>
<select id="g-ord"><option value="rec">Mais recentes</option><option value="ant">Mais antigos</option><option value="tema">Tema (A-Z)</option></select></div>
<div id="g-lista" class="galeria"></div></section></div>`;
    const desenhar = () => {
      const q = $('#g-busca').value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const t = $('#g-tipo').value, per = $('#g-ano').value, ord = $('#g-ord').value;
      let l = todos.filter((p) => {
        const alvo = [p.tema, p.objetivo, p.mensagem, p.subtitulo, p.categoria, p.autor].join(' ').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        const okTipo = !t || (t === 'livre' ? p.modo === 'livre' : t === 'dss' ? p.modo !== 'livre' : p.modo !== 'livre' && p.tipo === t);
        return (!q || alvo.includes(q)) && okTipo && (!per || `${p.semana.ano}-${p.semana.mes}` === per);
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
<div class="painel-top"><div><span class="tag">${esc(rotuloTipo(p))}</span><h2>${esc(p.tema || 'Sem tema')}</h2>
<p class="sub">${esc(rotuloData(p))}${rotuloData(p) ? ' · ' : ''}${all.length} slides · código <code>${esc(p.id)}</code></p></div>
<div class="acoes">
<a class="btn" href="#/editar/${esc(p.id)}">Editar</a>
<a class="btn sec" href="#/apresentar/${esc(p.id)}">▶ Apresentar</a>
${menuBaixar()}
<button class="btn sec" data-act="link">Copiar link</button>
<a class="btn sec" href="#/inicio/${esc(p.id)}">Refazer com outros parâmetros</a><button class="btn sec" data-act="criar-anim">Criar animação</button></div></div>
${blocoAvisos(av)}
<div class="grade-previa">${all.map((_, i) => `<figure><div class="gp-n">${i + 1}</div>${D.caixaSlide(D.renderSlide(p, i))}</figure>`).join('')}</div>
</section></div>`;
    ajustarEscalas(app);
    app.onclick = (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      if (b.dataset.act === 'pdf') { $$('details.menu').forEach((d) => d.removeAttribute('open')); imprimirPDF(p); }
      if (b.dataset.act === 'json') { $$('details.menu').forEach((d) => d.removeAttribute('open')); exportarJSON(p); }
      if (['pptx', 'roteiro', 'quiz'].includes(b.dataset.act)) exportar(b.dataset.act, p);
      if (b.dataset.act === 'criar-anim') { const a = D.animacaoDaDSS(p); Store.gravar(a).then(() => { location.hash = '#/anim/' + a.id; }); return; }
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

  let filaDss = null;
  async function processarImagensDSS() {
    const p = ed.p;
    if (!p || !(p.imgPendentes || []).length || D.iaConfig().img === 'nenhum') return;
    const token = {}; filaDss = token;
    const total = p.imgPendentes.length;
    let feitas = 0;
    while (p.imgPendentes.length) {
      if (filaDss !== token || ed.p !== p) return;
      const item = p.imgPendentes[0];
      const st = $('#ed-salvo'); if (st) st.textContent = `Criando imagens do tema (${feitas + 1}/${total})…`;
      try {
        const fig = D.figuraDoProjeto(p);
        const url = await D.iaGerarImagem(`${D.FIGURA_EN[fig] || ''}. ${item.desc}`, 'foto', `${D.visual(p).escuro} and ${D.visual(p).acento}`);
        const blob = await (await fetch(url)).blob();
        const img = await comprimir(blob, 1920, 'image/jpeg', 0.85);
        if (ed.p !== p) return;
        if (item.alvo === 'capa') { if (!p.fotoCapa) p.fotoCapa = img; }
        else { const s = p.slides.find((x) => x.id === item.alvo); if (s && !s.foto) s.foto = img; }
      } catch (e) { /* sem imagem: fica a figura desenhada pelo site */ }
      p.imgPendentes.shift(); feitas++;
      if (ed.p === p) redesenharTudo();
    }
  }

  async function telaEditor(idq) {
    const [id, q] = String(idq || '').split('?');
    const p = await projetoOuErro(id);
    if (!p) return;
    ed.p = p;
    ed.sel = 0; ed.aba = 'slides';
    const m = /s=(\d+)/.exec(q || '');
    if (m) ed.sel = Math.min(+m[1], p.slides.length + 1);
    saidaPendente = async () => { filaDss = null; await salvarAgora(); };
    desenharEditor();
    processarImagensDSS();
  }

  const slideAtual = () => ed.p.slides[ed.sel - 1];
  const totalSlides = () => ed.p.slides.length + 2;

  function desenharEditor() {
    const p = ed.p;
    app.innerHTML = `<div class="ed">
<div class="ed-top"><div class="ed-tit"><span class="tag">${esc(rotuloTipo(p))}</span><b id="ed-tema">${esc(p.tema || 'Sem tema')}</b><span class="salvo" id="ed-salvo">Salvo ✓</span></div>
<div class="acoes"><button class="btn sec pq" data-act="anim-dss">Animação</button><a class="btn sec pq" href="#/previa/${esc(p.id)}">Ver todos os slides</a><a class="btn sec pq" href="#/apresentar/${esc(p.id)}">▶ Apresentar</a>
${menuBaixar()}</div></div>
<div class="ed-cols">
<aside class="ed-esq">
  <div class="abas"><button data-act="aba" data-v="dados" class="${ed.aba === 'dados' ? 'ativa' : ''}">${p.modo === 'livre' ? 'Dados e visual' : 'Dados do DSS'}</button><button data-act="aba" data-v="slides" class="${ed.aba === 'slides' ? 'ativa' : ''}">Slides</button><button data-act="aba" data-v="quiz" class="${ed.aba === 'quiz' ? 'ativa' : ''}">Quiz</button></div>
  <div id="ed-painel"></div>
</aside>
<main class="ed-dir">
  <div class="pv-nav"><button class="btn sec pq" data-act="ant">◀</button><span id="pv-pos"></span><button class="btn sec pq" data-act="prox">▶</button><button class="btn sec pq" data-act="ver-anim" title="Mostra como o slide entra no modo Apresentar">Ver animação</button></div>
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
    el.innerHTML = ed.aba === 'dados' ? painelDados() : ed.aba === 'quiz' ? painelQuiz() : painelSlides();
  }

  const botaoFalasIA = () => `<div class="ia-linha"><button class="btn sec pq" data-act="ia-falas">Escrever as falas de todos os slides com IA</button></div>`;
  function painelDados() {
    const p = ed.p;
    if (p.modo === 'livre') {
      return `<div class="campos">
${F.inp('Título', 'proj:tema', p.tema, { attr: 'maxlength="120"' })}
${F.inp('Subtítulo', 'proj:subtitulo', p.subtitulo)}
<div class="linha3">${F.inp('Categoria', 'proj:categoria', p.categoria, { ph: 'Ex.: Treinamento' })}${F.inp('Autor / área', 'proj:autor', p.autor)}${F.inp('Data', 'proj:data', p.data, { ph: 'Ex.: Dezembro de 2026' })}</div>
${F.sel('Visual', 'proj:visual', Object.fromEntries(Object.entries(D.VISUAIS).map(([k, v]) => [k, v.nome])), p.visual, { rr: 1 })}
${p.visual === 'personalizado' ? `<div class="f"><span>Cor principal</span><div class="cor-row"><input type="color" data-b="proj:corPrincipal" value="${esc(p.corPrincipal || '#0F345A')}"></div></div>` : ''}
<div class="f"><span>Cor de destaque</span><div class="cor-row"><input type="color" data-b="proj:corAcento" value="${esc(D.visual(p).acento)}"><button class="btn link pq" data-act="cor-padrao">Usar a cor do visual</button></div></div>
${F.sel('Fonte dos títulos', 'proj:fonteTit', D.FONTES, p.fonteTit, { rr: 1 })}
${F.area('Objetivo (referência, opcional)', 'proj:objetivo', p.objetivo, { rows: 2 })}
${F.area('Mensagem principal (referência, opcional)', 'proj:mensagem', p.mensagem, { rows: 2 })}
${F.area('Siglas (para o roteiro)', 'proj:siglas', p.siglas, { rows: 3, ph: 'Uma por linha, assim:\nSIGLA = significado por extenso' })}
${F.sel('⏱ Duração da apresentação (modo automático e PowerPoint)', 'proj:duracaoAlvo', Object.assign({ '': 'Pelo roteiro (tempo das falas)' }, D.DURACOES), p.duracaoAlvo || '')}
${botaoFalasIA()}
</div>`;
    }
    return `<div class="campos">
<div class="linha3">${F.sel('Semana', 'proj:semana.n', semanaOpcoes, p.semana.n, { rr: 1 })}${F.sel('Mês', 'proj:semana.mes', mesOpcoes, p.semana.mes, { rr: 1 })}${F.inp('Ano', 'proj:semana.ano', p.semana.ano, { type: 'number' })}</div>
${F.inp('Tema', 'proj:tema', p.tema, { attr: 'maxlength="90"' })}
${F.sel('Tipo de DSS', 'proj:tipo', D.TIPOS, p.tipo, { rr: 1 })}
${F.area('Objetivo', 'proj:objetivo', p.objetivo, { rows: 3 })}
${F.area('Mensagem principal', 'proj:mensagem', p.mensagem, { rows: 2 })}
<small class="dica">Objetivo e mensagem servem de referência. Para mudar o texto que aparece num slide, edite o slide na aba “Slides”.</small>
${['saude', 'campanha'].includes(p.tipo) ? `<div class="f"><span>Cor da campanha (troca o laranja)</span><div class="cor-row"><input type="color" data-b="proj:corAcento" value="${esc(p.corAcento || '#FF5800')}">
<button class="btn link pq" data-act="cor-padrao">Voltar ao laranja</button></div></div>` : '<small class="dica">A cor de campanha pode ser trocada nos tipos Saúde e Campanha.</small>'}
${F.sel('⏱ Duração da apresentação (modo automático e PowerPoint)', 'proj:duracaoAlvo', Object.assign({ '': 'Pelo roteiro (tempo das falas)' }, D.DURACOES), p.duracaoAlvo || '')}
${F.area('Siglas da empresa (para o roteiro)', 'proj:siglas', p.siglas, { rows: 4, ph: 'Uma por linha, assim:\nSIGLA = significado por extenso' })}
<small class="dica">No roteiro, números e siglas são escritos por extenso. O site já conhece siglas comuns (EPI, MOPP, FISPQ, NR, CNH, ANTT, PAE, CIPA…). Cadastre aqui as siglas próprias da empresa.</small>
${botaoFalasIA()}
</div>`;
  }

  function painelQuiz() {
    const q = ed.p.quiz;
    return `<div class="campos"><h3>Quiz (3 perguntas)</h3>
<small class="dica">Vai para o Word com espaço para nome, filial e data, e o gabarito numa página separada. Marque a bolinha da alternativa correta.</small>
<div class="acoes"><button class="btn pq" data-act="ia-quiz">Gerar quiz com IA</button><button class="btn sec pq" data-act="sugerir-quiz">Sugerir sem IA</button></div>
<small class="dica">A sugestão usa a mensagem principal, o passo a passo e os cards. Revise antes de usar.</small>
${q.map((x, n) => `<div class="bloco"><b class="c-navy">Pergunta ${n + 1}</b>${F.area('Enunciado', `proj:quiz.${n}.pergunta`, x.pergunta, { rows: 2 })}
${x.alternativas.map((a, k) => `<div class="alt"><input type="radio" name="q${n}" data-b="proj:quiz.${n}.correta" value="${k}" ${+x.correta === k ? 'checked' : ''} title="Marcar como correta"><span>${'abcd'[k]})</span><input data-b="proj:quiz.${n}.alternativas.${k}" value="${esc(a)}" placeholder="Alternativa ${'abcd'[k]}"></div>`).join('')}</div>`).join('')}
</div>`;
  }

  function painelSlides() {
    const p = ed.p;
    const all = D.allSlides(p);
    const lista = all.map((s, i) => {
      const fixo = i === 0 || i === all.length - 1;
      const nome = i === 0 ? 'Capa' : fixo ? 'Encerramento' : (D.formatosDo(p)[s.formato] || D.FORMATOS[s.formato]);
      const tit = i === 0 ? p.tema : fixo ? 'Obrigado(a)' : (s.titulo || s.frase || '');
      return `<div class="sl-item${i === ed.sel ? ' sel' : ''}" data-act="sel" data-i="${i}"><span class="sl-n">${i + 1}</span><span class="sl-txt"><small>${esc(nome)}</small><b>${esc(tit || '—')}</b></span>
${fixo ? '' : `<span class="sl-acts"><button title="Subir" data-act="subir" data-i="${i}">↑</button><button title="Descer" data-act="descer" data-i="${i}">↓</button><button title="Duplicar" data-act="dup" data-i="${i}">⧉</button><button title="Excluir" data-act="del" data-i="${i}">×</button></span>`}</div>`;
    }).join('');
    const ultimo = p.slides[p.slides.length - 1];
    const fmts = D.formatosDo(p);
    const sugerido = Object.keys(fmts).find((f) => !ultimo || f !== ultimo.formato);
    const cheio = totalSlides() >= limiteSlides();
    return `<div class="sl-lista" id="sl-lista">${lista}</div>
<div class="sl-add"><select id="add-formato">${Object.entries(fmts).map(([k, t]) => `<option value="${k}"${k === sugerido ? ' selected' : ''}>${t}</option>`).join('')}</select>
<button class="btn pq" data-act="add-slide" ${cheio ? 'disabled title="Máximo de 15 slides"' : ''}>+ Adicionar slide</button></div>
${cheio ? '<small class="dica c-aviso">Limite de 15 slides atingido.</small>' : ''}
<div class="campos" id="sl-campos">${camposSlide()}</div>`;
  }

  const limiteSlides = () => (ed.p.modo === 'livre' ? Infinity : D.LIMITES.slides);
  function contador() {
    if (ed.sel === 0 || ed.sel === totalSlides() - 1) return '';
    const w = D.palavrasDoSlide(slideAtual());
    if (ed.p.modo === 'livre') return `<div class="contador" id="contador">${w} palavras</div>`;
    return `<div class="contador ${w > D.LIMITES.palavras ? 'c-aviso' : ''}" id="contador">${w} / ~${D.LIMITES.palavras} palavras</div>`;
  }

  function camposFala(bFala, bSem, valor, sem) {
    const sug = D.sugestaoFala(ed.p, ed.sel);
    return `<div class="fala-box"><div class="campos-top"><h3>Fala do apresentador</h3><span class="contador" id="fala-seg">${rotuloSeg()}</span></div>
<label class="chk"><input type="checkbox" data-b="${bSem}" data-rr="1" ${sem ? 'checked' : ''}> Sem narração (só música de fundo)</label>
${sem ? '' : `<textarea class="fala" data-b="${bFala}" rows="4" placeholder="${esc('Sugestão automática: ' + sug)}">${esc(valor || '')}</textarea>
<div class="acoes"><button class="btn sec pq" data-act="usar-sugestao" data-b="${bFala}">Copiar a sugestão para editar</button></div>
<small class="dica">Vazio = o roteiro usa a sugestão automática. No roteiro, números e siglas saem por extenso (ex.: “3 EPIs” → “três equipamentos de proteção individual”).</small>`}</div>`;
  }
  function rotuloSeg() {
    const f = D.falaDoSlide(ed.p, ed.sel);
    return f == null ? 'sem narração' : `~${D.duracaoFala(D.paraFala(f, ed.p).texto)} s`;
  }

  function camposSlide() {
    const p = ed.p;
    if (ed.sel === 0 && p.modo === 'livre') {
      return `<h3>Capa</h3>${F.inp('Título', 'proj:tema', p.tema, { attr: 'maxlength="120"' })}${F.inp('Subtítulo', 'proj:subtitulo', p.subtitulo)}
<div class="linha3">${F.inp('Categoria', 'proj:categoria', p.categoria)}${F.inp('Autor / área', 'proj:autor', p.autor)}${F.inp('Data', 'proj:data', p.data)}</div>
${F.up('Foto da capa', 'proj:fotoCapa', p.fotoCapa, { kind: 'foto', dica: 'Sem foto, a capa usa uma arte com as cores do visual.' })}
${F.up('Logo (vai para o rodapé)', 'proj:logo', p.logo, { kind: 'logo', accept: 'image/png,image/jpeg,image/svg+xml,image/webp' })}
${camposFala('proj:capaFala', 'proj:capaSemFala', p.capaFala, p.capaSemFala)}`;
    }
    if (ed.sel === 0) {
      return `<h3>Capa</h3>${F.inp('Tema (aparece na capa)', 'proj:tema', p.tema, { attr: 'maxlength="90"' })}
${F.up('Foto da capa', 'proj:fotoCapa', p.fotoCapa, { kind: 'foto', dica: 'Sem foto, a capa usa uma ilustração de estrada.' })}
${F.up('Logo da empresa (vai para o rodapé de todos os slides)', 'proj:logo', p.logo, { kind: 'logo', accept: 'image/png,image/jpeg,image/svg+xml,image/webp', dica: 'Prefira PNG com fundo transparente. Fica lembrado para as próximas DSS.' })}
<small class="dica">Semana, mês e ano ficam na aba “Dados do DSS”.</small>${camposFala('proj:capaFala', 'proj:capaSemFala', p.capaFala, p.capaSemFala)}`;
    }
    if (ed.sel === totalSlides() - 1) {
      return `<h3>Encerramento</h3>${F.inp(p.modo === 'livre' ? 'Nome ou área (opcional)' : 'Setor', 'proj:contato.setor', p.contato.setor)}
${F.inp('Telefone', 'proj:contato.telefone', p.contato.telefone, { ph: '(00) 0000-0000' })}
${F.inp('E-mail', 'proj:contato.email', p.contato.email, { ph: 'ssma@empresa.com.br' })}
<small class="dica">Esses contatos ficam lembrados para as próximas DSS.</small>${camposFala('proj:fimFala', 'proj:fimSemFala', p.fimFala, p.fimSemFala)}`;
    }
    const s = slideAtual();
    let h = `<div class="campos-top"><h3>Slide ${ed.sel + 1}</h3>${contador()}</div>
<div class="ia-refazer"><input id="ia-instr" placeholder="Opcional: o que mudar? Ex.: mais curto, em passo a passo…"><button class="btn pq" data-act="ia-refazer">Refazer com IA</button></div>
${F.sel('Formato do slide', 'slide:formato', D.formatosDo(p), s.formato, { rr: 1 })}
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
${s.itens.length > 1 ? `<button class="btn link pq perigo" data-act="del-item" data-j="${j}">×</button>` : '<span></span>'}</div>`).join('')}</div>
${s.itens.length < D.LIMITES.itensGrafico ? '<button class="btn sec pq" data-act="add-item">+ Barra</button>' : ''}
${F.area('Observação abaixo do gráfico (opcional)', 'slide:frase', s.frase, { rows: 2 })}`;
        break;
      case 'anexo':
        h += F.sel('Tipo de documento', 'slide:anexoTipo', D.ANEXO_TIPOS, s.anexoTipo, {}) + tit('Título (opcional)') +
          F.up('Imagem ou PDF', 'slide:anexo', s.anexo, { kind: 'anexo', accept: 'image/*,application/pdf,.pdf', dica: 'O documento entra como está, sem alterar o conteúdo. PDF com várias páginas vira um slide por página.' });
        break;
      case 'violacoes':
        h += tit() + `<small class="dica">Só a quantidade por tipo. Nada de nomes ou placas.</small>
<div class="vt-ed" style="--cols:${s.filiais.length}"><div class="vt-row cab"><span>Tipo</span>${s.filiais.map((f, j) => `<span><input data-b="slide:filiais.${j}.nome" value="${esc(f.nome)}" placeholder="Filial ${j + 1}">${s.filiais.length > 1 ? `<button class="mini-x" data-act="del-filial" data-j="${j}" title="Remover filial">×</button>` : ''}</span>`).join('')}<span></span></div>
${s.tipos.map((t, r) => `<div class="vt-row"><span><input data-b="slide:tipos.${r}" value="${esc(t)}" placeholder="Tipo"></span>${s.filiais.map((f, j) => `<span><input data-b="slide:filiais.${j}.qtds.${r}" value="${esc(f.qtds[r])}" placeholder="nº" inputmode="numeric"></span>`).join('')}
<span>${s.tipos.length > 1 ? `<button class="mini-x" data-act="del-tipo" data-j="${r}" title="Remover tipo">×</button>` : ''}</span></div>`).join('')}</div>
<div class="acoes">${s.tipos.length < D.LIMITES.tipos ? '<button class="btn sec pq" data-act="add-tipo">+ Tipo</button>' : ''}${s.filiais.length < D.LIMITES.filiais ? '<button class="btn sec pq" data-act="add-filial">+ Filial</button>' : ''}</div>`;
        break;
      case 'secao':
        h += tit('Título da seção') + F.area('Subtítulo (opcional)', 'slide:frase', s.frase, { rows: 2 }) + F.inp('Número (opcional — se vazio, numera sozinho)', 'slide:numero', s.numero, { attr: 'maxlength="6"' });
        break;
      case 'texto_imagem':
        h += tit() + F.area('Texto', 'slide:frase', s.frase, { rows: 5 }) + F.up('Imagem', 'slide:foto', s.foto, { kind: 'foto' }) +
          F.sel('Posição da imagem', 'slide:lado', { direita: 'À direita', esquerda: 'À esquerda' }, s.lado);
        break;
      case 'imagem':
        h += F.up('Imagem', 'slide:foto', s.foto, { kind: 'foto' }) + F.sel('Ajuste', 'slide:lado', { direita: 'Preencher o slide (corta as bordas)', contem: 'Mostrar inteira' }, s.lado) +
          tit('Título (opcional)') + F.area('Legenda (opcional)', 'slide:frase', s.frase, { rows: 2 });
        break;
      case 'lista':
        h += tit() + F.area('Itens (um por linha)', 'slide:frase', s.frase, { rows: 7 });
        break;
      case 'duas_colunas':
        h += tit() + s.blocos.map((b, j) => `<div class="bloco"><b>Coluna ${j ? 'B' : 'A'}</b>${F.inp('Título da coluna', `slide:blocos.${j}.titulo`, b.titulo)}${F.area('Itens (um por linha)', `slide:blocos.${j}.texto`, b.texto, { rows: 4 })}</div>`).join('');
        break;
      case 'linha_tempo':
        h += tit() + `<div class="blocos">${s.blocos.map((b, j) => `<div class="bloco"><div class="bloco-top"><b>Etapa ${j + 1}</b>${s.blocos.length > 2 ? `<button class="btn link pq perigo" data-act="del-bloco" data-j="${j}">remover</button>` : ''}</div>
${F.inp('Marco (data, fase ou etapa)', `slide:blocos.${j}.titulo`, b.titulo)}${F.area('Descrição', `slide:blocos.${j}.texto`, b.texto, { rows: 2 })}</div>`).join('')}</div>
${s.blocos.length < 6 ? '<button class="btn sec pq" data-act="add-bloco">+ Etapa</button>' : ''}`;
        break;
      case 'tabela': {
        const t = s.tabela;
        h += tit() + `<div class="tb-ed" style="--cols:${t.cab.length}"><div class="tb-row cab">${t.cab.map((c, k) => `<span><input data-b="slide:tabela.cab.${k}" value="${esc(c)}" placeholder="Coluna ${k + 1}">${t.cab.length > 1 ? `<button class="mini-x" data-act="del-col" data-j="${k}" title="Remover coluna">×</button>` : ''}</span>`).join('')}<span></span></div>
${t.linhas.map((l, r) => `<div class="tb-row">${l.map((c, k) => `<span><input data-b="slide:tabela.linhas.${r}.${k}" value="${esc(c)}"></span>`).join('')}<span>${t.linhas.length > 1 ? `<button class="mini-x" data-act="del-lin" data-j="${r}" title="Remover linha">×</button>` : ''}</span></div>`).join('')}</div>
<div class="acoes">${t.cab.length < 6 ? '<button class="btn sec pq" data-act="add-col">+ Coluna</button>' : ''}${t.linhas.length < 12 ? '<button class="btn sec pq" data-act="add-lin">+ Linha</button>' : ''}</div>`;
        break;
      }
      case 'naoanunciadas':
        h += tit() + `<div class="linha3">${F.inp('Realizadas', 'slide:na.realizadas', s.na.realizadas, { ph: 'nº', attr: 'inputmode="numeric"' })}${F.inp('Sem desvio', 'slide:na.conformes', s.na.conformes, { ph: 'nº', attr: 'inputmode="numeric"' })}${F.inp('Com desvio', 'slide:na.desvio', s.na.desvio, { ph: 'nº', attr: 'inputmode="numeric"' })}</div>
${s.na.desvios.map((d, j) => F.inp(`Principal desvio ${j + 1} (opcional)`, `slide:na.desvios.${j}`, d)).join('')}`;
        break;
    }
    return h + camposFala('slide:fala', 'slide:semFala', s.fala, s.semFala);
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
    const fs = $('#fala-seg');
    if (fs) fs.textContent = rotuloSeg();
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
      o[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'radio' ? +e.target.value : e.target.value;
      if (b.startsWith('proj:quiz') || b === 'proj:siglas') { ed.sujo = true; clearTimeout(ed.timerSalvar); ed.timerSalvar = setTimeout(salvarAgora, 600); return; }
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
          if (totalSlides() >= limiteSlides()) { toast('Limite de 15 slides.', 'erro'); return; }
          const c = JSON.parse(JSON.stringify(p.slides[i - 1])); c.id = D.uid('s');
          p.slides.splice(i, 0, c); ed.sel = i + 1; redesenharTudo();
          toast('Slide duplicado. Lembre de trocar o formato de um deles.'); return;
        }
        case 'del':
          if (!confirm(`Excluir o slide ${i + 1}?`)) return;
          p.slides.splice(i - 1, 1); ed.sel = Math.min(i, totalSlides() - 1); redesenharTudo(); return;
        case 'add-slide': {
          if (totalSlides() >= limiteSlides()) { toast('Limite de 15 slides.', 'erro'); return; }
          const f = $('#add-formato').value;
          const pos = ed.sel >= 1 && ed.sel <= p.slides.length ? ed.sel : p.slides.length;
          p.slides.splice(pos, 0, D.novoSlide(f));
          ed.sel = pos + 1; redesenharTudo(); return;
        }
        case 'add-bloco': if (s.blocos.length < (s.formato === 'linha_tempo' ? 6 : D.LIMITES.blocos)) { s.blocos.push({ icone: '', titulo: '', texto: '' }); redesenharTudo(); } return;
        case 'del-bloco': s.blocos.splice(j, 1); redesenharTudo(); return;
        case 'add-item': if (s.itens.length < D.LIMITES.itensGrafico) { s.itens.push({ rotulo: '', valor: '' }); redesenharTudo(); } return;
        case 'del-item': s.itens.splice(j, 1); redesenharTudo(); return;
        case 'add-tipo': s.tipos.push(''); s.filiais.forEach((f) => f.qtds.push('')); redesenharTudo(); return;
        case 'del-tipo': s.tipos.splice(j, 1); s.filiais.forEach((f) => f.qtds.splice(j, 1)); redesenharTudo(); return;
        case 'add-filial': s.filiais.push({ nome: '', qtds: s.tipos.map(() => '') }); redesenharTudo(); return;
        case 'del-filial': s.filiais.splice(j, 1); redesenharTudo(); return;
        case 'galeria-img': { const src = await escolherDaGaleria(); if (src) { const [o, k] = alvo(b.dataset.b); o[k] = src; redesenharTudo(); } return; }
        case 'editar-img': { const [o, k] = alvo(b.dataset.b); const n = await editarImagem(o[k]); if (n) { o[k] = n; if (b.dataset.b === 'proj:logo') salvarPadroes(p); redesenharTudo(); } return; }
        case 'rm-img': { const [o, k] = alvo(b.dataset.b); o[k] = ''; if (b.dataset.b === 'proj:logo') salvarPadroes(p); redesenharTudo(); return; }
        case 'cor-padrao': p.corAcento = ''; redesenharTudo(); return;
        case 'ia-imagem': {
          const alvoB = b.dataset.b;
          const ctxS = alvoB.startsWith('slide:') ? s : { titulo: p.tema, frase: p.subtitulo || p.objetivo };
          await gerarImagemIA({ p, s: ctxS }, async (url) => { const [o, k] = alvo(alvoB); o[k] = url; redesenharTudo(); });
          return;
        }
        case 'add-col': s.tabela.cab.push(''); s.tabela.linhas.forEach((l) => l.push('')); redesenharTudo(); return;
        case 'del-col': s.tabela.cab.splice(j, 1); s.tabela.linhas.forEach((l) => l.splice(j, 1)); redesenharTudo(); return;
        case 'add-lin': s.tabela.linhas.push(s.tabela.cab.map(() => '')); redesenharTudo(); return;
        case 'del-lin': s.tabela.linhas.splice(j, 1); redesenharTudo(); return;
        case 'ia-refazer': {
          const instr = ($('#ia-instr') || {}).value || '';
          const oc = ocupado('A IA está refazendo o slide…');
          try { const idx = ed.sel - 1; p.slides[idx] = await D.iaRefazerSlide(p, idx, instr, oc.sinal); p.geradoPorIA = true; redesenharTudo(); toast('Slide refeito. Revise o texto.'); }
          catch (err) { erroIA(err); } finally { oc.fim(); }
          return;
        }
        case 'ia-quiz': {
          if (p.quiz.some((q) => q.pergunta) && !confirm('Substituir as perguntas atuais pelas da IA?')) return;
          const oc = ocupado('A IA está criando o quiz…');
          try { p.quiz = await D.iaGerarQuiz(p, oc.sinal); desenharPainel(); mudou(false); toast('Quiz criado. Revise as perguntas e o gabarito.'); }
          catch (err) { erroIA(err); } finally { oc.fim(); }
          return;
        }
        case 'ia-falas': {
          const temFala = p.capaFala || p.fimFala || p.slides.some((x) => x.fala);
          if (temFala && !confirm('Substituir as falas já escritas pelas da IA?')) return;
          const oc = ocupado('A IA está escrevendo as falas…');
          try {
            const r = await D.iaGerarFalas(p, oc.sinal);
            if (r.capa) p.capaFala = r.capa; if (r.fim) p.fimFala = r.fim;
            p.slides.forEach((x, k) => { if (r.falas[k]) x.fala = r.falas[k]; });
            desenharPainel(); mudou(false); toast('Falas escritas. Elas vão para o roteiro e para as anotações do PowerPoint.', '', 5000);
          } catch (err) { erroIA(err); } finally { oc.fim(); }
          return;
        }
        case 'ver-anim': animar($('#pv-main')); return;
        case 'pdf': $$('details.menu').forEach((d) => d.removeAttribute('open')); await salvarAgora(); imprimirPDF(p); return;
        case 'pptx': case 'roteiro': case 'quiz': await salvarAgora(); exportar(act, p); return;
        case 'anim-dss': {
          await salvarAgora();
          const existe = p.animacaoId && (await Store.pegar(p.animacaoId));
          if (existe && !confirm('Esta DSS já tem uma animação.\n\nOK = abrir a animação existente\nCancelar = criar uma nova a partir dos slides atuais')) {
            const an = D.animacaoDaDSS(p); await Store.gravar(an); p.animacaoId = an.id; ed.sujo = true; await salvarAgora(); location.hash = '#/anim/' + an.id; return;
          }
          if (existe) { location.hash = '#/anim/' + p.animacaoId; return; }
          const an = D.animacaoDaDSS(p); await Store.gravar(an); p.animacaoId = an.id; ed.sujo = true; await salvarAgora();
          location.hash = '#/anim/' + an.id;
          return;
        }
        case 'usar-sugestao': { const [o, k] = alvo(b.dataset.b); o[k] = D.sugestaoFala(p, ed.sel); desenharPainel(); mudou(false); return; }
        case 'sugerir-quiz':
          if (p.quiz.some((q) => q.pergunta || q.alternativas.some(Boolean)) && !confirm('Substituir as perguntas atuais pelas sugeridas?')) return;
          p.quiz = D.sugerirQuiz(p); desenharPainel(); mudou(false); return;
        case 'json': $$('details.menu').forEach((d) => d.removeAttribute('open')); await salvarAgora(); exportarJSON(p); return;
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
        galeriaAdd(o[k], nome).catch(() => {});
      }
      redesenharTudo();
    } catch (e) {
      console.error(e);
      toast('Não consegui ler este arquivo. Tente outra imagem (JPG ou PNG) ou outro PDF.', 'erro');
    }
  }

  /* ================= TELA: APRESENTAR ================= */
  const ap = { p: null, i: 0 };
  const animLigada = () => { try { return localStorage.getItem('dss-anim') !== 'off'; } catch (e) { return true; } };
  function animar(el) {
    const sl = el && el.querySelector('.slide');
    if (!sl) return;
    sl.classList.remove('anim', 'av-0', 'av-1', 'av-2', 'av-3', 'av-4');
    void sl.offsetWidth; // reinicia a animação
    // cada vez o slide entra de um jeito diferente (nunca igual ao anterior)
    let v; do { v = Math.floor(Math.random() * 5); } while (v === animar.ultima);
    animar.ultima = v;
    sl.classList.add('anim', 'av-' + v);
  }
  async function telaApresentar(idq) {
    const [id, q] = String(idq || '').split('?');
    const p = await projetoOuErro(id);
    if (!p) return;
    ap.p = p;
    const m = /s=(\d+)/.exec(q || '');
    ap.i = m ? +m[1] : 0;
    app.innerHTML = `<div class="apres"><div class="apres-palco" id="ap-palco"></div>
<div class="apres-ctrl"><button data-ap="ant">◀</button><span id="ap-pos"></span><button data-ap="prox">▶</button><button data-ap="auto" id="ap-auto">⏱ Automático (${mmss(D.temposSlides(p).reduce((x, y) => x + y, 0) / 1000)})</button><button data-ap="tela">Tela cheia</button><button data-ap="anim" id="ap-anim">${animLigada() ? 'Animação: ligada' : 'Animação: desligada'}</button><a href="#/previa/${esc(p.id)}">Sair</a></div>
<div class="apres-dica">Setas do teclado ou clique no slide · F = tela cheia · R = repetir animação</div></div>`;
    desenharAp();
    app.onclick = (e) => {
      const b = e.target.closest('[data-ap]');
      if (b) { navAp(b.dataset.ap); return; }
      const palco = e.target.closest('#ap-palco');
      if (palco) { const r = palco.getBoundingClientRect(); navAp(e.clientX - r.left < r.width / 3 ? 'ant' : 'prox'); }
    };
  }
  let apTimer = null, apAuto = false;
  function agendarAuto() {
    clearTimeout(apTimer);
    const b = $('#ap-auto');
    if (b) b.classList.toggle('ligado', apAuto);
    if (!apAuto || !ap.p) return;
    if (ap.i >= totalAp() - 1) { apAuto = false; if (b) b.classList.remove('ligado'); return; }
    const t = D.temposSlides(ap.p)[ap.i] || 15000;
    apTimer = setTimeout(() => { if (telaAtual === 'apresentar' && apAuto) navAp('prox'); }, t);
  }
  function desenharAp() {
    const el = $('#ap-palco');
    if (!el) return;
    el.innerHTML = D.caixaSlide(D.renderSlide(ap.p, ap.i), animLigada() ? 'trans' : '');
    $('#ap-pos').textContent = `${ap.i + 1} / ${totalAp()}`;
    ajustarEscalas(el);
    if (animLigada()) animar(el);
    agendarAuto();
  }
  const totalAp = () => ap.p.slides.length + 2;
  function navAp(a) {
    if (a === 'ant') ap.i = Math.max(0, ap.i - 1);
    if (a === 'prox') ap.i = Math.min(totalAp() - 1, ap.i + 1);
    if (a === 'auto') { apAuto = !apAuto; if (apAuto) toast('Modo automático: os slides passam sozinhos no tempo escolhido.'); agendarAuto(); return; }
    if (a === 'anim') {
      try { localStorage.setItem('dss-anim', animLigada() ? 'off' : 'on'); } catch (e) { /* ok */ }
      $('#ap-anim').textContent = animLigada() ? 'Animação: ligada' : 'Animação: desligada';
    }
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
    if (e.key === 'r' || e.key === 'R') animar($('#ap-palco'));
  });

  /* ================= TELA: ANIMAÇÕES (lista e criação) ================= */
  const mmss = (t) => { t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  /* ================= PESQUISA ================= */
  const pq = { hist: [] };
  function mdSimples(t) {
    let h = esc(t);
    h = h.replace(/^### (.*)$/gm, '<h4>$1</h4>').replace(/^## (.*)$/gm, '<h3>$1</h3>').replace(/^# (.*)$/gm, '<h3>$1</h3>');
    h = h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*(?!\s)(.+?)\*/g, '$1<i>$2</i>');
    h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    h = h.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
    h = h.replace(/^(?:- |\* |\d+\. )(.*)$/gm, '<li>$1</li>').replace(/(<li>.*<\/li>\n?)+/g, (m) => '<ul>' + m + '</ul>');
    return h.split(/\n{2,}/).map((b) => /^<(h3|h4|ul)/.test(b) ? b : '<p>' + b.replace(/\n/g, '<br>') + '</p>').join('');
  }
  function telaPesquisa() {
    app.innerHTML = `<div class="pagina"><section class="ia-box pesq-topo"><div class="eyebrow">Pesquisa</div><h1>Pergunte qualquer coisa.</h1>
<p class="sub-claro">Normas, procedimentos, estatísticas, ideias para DSS… A IA pesquisa e responde. Depois, dá para transformar a resposta em apresentação com um clique.</p></section>
<section class="painel pesq"><div id="pq-conversa" class="pq-conversa">${pq.hist.length ? '' : `<div class="pq-sugestoes">${['O que a NR-20 exige no carregamento de combustíveis?', 'Quais as principais causas de acidentes com caminhão-tanque?', 'Como fazer uma boa análise de quase-acidente?', 'Ideias de DSS para dezembro'].map((t) => `<button type="button" class="chip" data-sug="${esc(t)}">${esc(t)}</button>`).join('')}</div>`}</div>
<form id="pq-form" class="pq-form"><textarea id="pq-txt" rows="2" placeholder="Digite sua pergunta… (Enter envia, Shift+Enter quebra linha)"></textarea><button class="btn" type="submit">Perguntar</button></form>
<div class="pq-externos" id="pq-ext"></div>
<small class="dica">Usa a IA escolhida em “IA”. Com a “IA do site”: grátis e sem chave. Com o Google Gemini (chave grátis), a resposta vem com busca no Google e fontes. Confira sempre as informações importantes na fonte oficial.</small></section></div>`;
    const conv = $('#pq-conversa');
    const desenhar = () => {
      if (!pq.hist.length) return;
      conv.innerHTML = pq.hist.map((m, k) => m.role === 'user' ? `<div class="pq-msg eu">${esc(m.content)}</div>` : `<div class="pq-msg ia">${mdSimples(m.content)}${m.fontes && m.fontes.length ? `<div class="pq-fontes"><b>Fontes:</b> ${m.fontes.map((f) => `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.titulo || f.url)}</a>`).join(' · ')}</div>` : ''}<div class="pq-rodape"><small>${esc(m.fonte || '')}</small><button type="button" class="btn link pq" data-copiar="${k}">Copiar</button><button type="button" class="btn sec pq" data-virar="${k}">Virar DSS</button><button type="button" class="btn sec pq" data-virar-livre="${k}">Virar apresentação</button></div></div>`).join('');
      conv.scrollTop = conv.scrollHeight;
    };
    const externos = (q) => { const u = encodeURIComponent(q); $('#pq-ext').innerHTML = q ? `<span>Pesquisar também em:</span><a href="https://www.perplexity.ai/search?q=${u}" target="_blank" rel="noopener">Perplexity</a><a href="https://chatgpt.com/?q=${u}" target="_blank" rel="noopener">ChatGPT</a><a href="https://www.google.com/search?q=${u}&udm=50" target="_blank" rel="noopener">Google (Modo IA)</a><a href="https://scholar.google.com/scholar?q=${u}" target="_blank" rel="noopener">Google Acadêmico</a>` : ''; };
    desenhar();
    const enviar = async (q) => {
      if (!q.trim()) return;
      pq.hist.push({ role: 'user', content: q.trim() }); desenhar(); externos(q.trim());
      conv.insertAdjacentHTML('beforeend', '<div class="pq-msg ia pensando"><span class="giro"></span> Pesquisando…</div>'); conv.scrollTop = conv.scrollHeight;
      $('#pq-txt').value = '';
      try {
        const r = await D.iaPesquisar(q.trim(), pq.hist.slice(0, -1).map((m) => ({ role: m.role, content: m.content })));
        pq.hist.push({ role: 'assistant', content: r.texto, fontes: r.fontes, fonte: r.fonte });
      } catch (e) { pq.hist.push({ role: 'assistant', content: 'Não consegui responder agora: ' + (e.message || 'erro') + '. Tente de novo ou use os botões de pesquisa abaixo.', fonte: '' }); }
      desenhar();
    };
    $('#pq-form').addEventListener('submit', (e) => { e.preventDefault(); enviar($('#pq-txt').value); });
    $('#pq-txt').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar($('#pq-txt').value); } });
    app.onclick = async (e) => {
      const sg = e.target.closest('[data-sug]'); if (sg) { enviar(sg.dataset.sug); return; }
      const cp = e.target.closest('[data-copiar]'); if (cp) { try { await navigator.clipboard.writeText(pq.hist[+cp.dataset.copiar].content); toast('Resposta copiada.'); } catch (err) { toast('Não consegui copiar.', 'erro'); } return; }
      const vr = e.target.closest('[data-virar],[data-virar-livre]'); if (!vr) return;
      const k = +(vr.dataset.virar || vr.dataset.virarLivre); const livre = vr.dataset.virarLivre != null;
      const perg = (pq.hist[k - 1] || {}).content || '';
      const ped = `${perg}\n\nUse estas informações pesquisadas:\n${pq.hist[k].content.slice(0, 4000)}`;
      const oc = ocupado(livre ? 'Montando a apresentação…' : 'Montando a DSS…');
      try {
        const hoje = new Date();
        const base = livre ? { modo: 'livre', visual: 'auto', logo: padroes.logo, contato: Object.assign({}, padroes.contato, { setor: '' }) } : { modo: 'dss', tipo: 'auto', semana: { n: '', mes: hoje.getMonth(), ano: hoje.getFullYear() }, logo: padroes.logo, contato: padroes.contato };
        const p = await D.iaGerarApresentacao(ped, base, oc.sinal);
        await Store.gravar(p); location.hash = '#/editar/' + p.id;
      } catch (err) { erroIA(err); } finally { oc.fim(); }
    };
  }

  /* ================= REELS (vídeo vertical da SSMA) ================= */
  const REELS_DUR = { 15: '15 segundos', 20: '20 segundos', 30: '30 segundos (padrão)', 45: '45 segundos', 60: '60 segundos' };
  const rl = { roteiro: null, fotos: [] };
  async function telaReels(temaInicial) {
    temaInicial = temaInicial ? decodeURIComponent(temaInicial) : '';
    rl.roteiro = null; rl.fotos = [];
    const radios = (nome, opcoes, v) => `<div class="rl-opcoes">${Object.entries(opcoes).map(([k, t]) => `<label class="rl-op"><input type="radio" name="${nome}" value="${esc(k)}" ${k === v ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div>`;
    app.innerHTML = `<div class="pagina">
<section class="ia-box rl-topo"><div class="eyebrow">Reels animados da SSMA</div><h1>Reels vertical, pronto para Instagram e WhatsApp.</h1>
<p class="sub-claro">Vídeo 1080 × 1920, sem narração, com a logo em todas as cenas. Responda as perguntas, confira o roteiro e o site cria o vídeo.</p></section>
<form id="form-reels" class="rl-passos">
<section class="painel rl-passo"><div class="rl-n">1</div><div class="rl-corpo"><h2>Qual é o tema?</h2>
${F.inp('Tema *', 'tema', temaInicial, { ph: 'Ex.: Celular na direção', attr: 'maxlength="90" id="rl-tema"' })}
<div class="rl-chips">${D.REELS_SUGESTOES.map((t) => `<button type="button" class="chip" data-tema="${esc(t)}">${esc(t)}</button>`).join('')}</div></div></section>
<section class="painel rl-passo"><div class="rl-n">2</div><div class="rl-corpo"><h2>Que tipo de vídeo?</h2>${radios('rl-tipo', D.REELS_TIPOS, 'certo_errado')}</div></section>
<section class="painel rl-passo"><div class="rl-n">3</div><div class="rl-corpo"><h2>Duração</h2>${F.sel('Duração', 'dur', REELS_DUR, '30', { cls: 'mini' })}</div></section>
<section class="painel rl-passo"><div class="rl-n">4</div><div class="rl-corpo"><h2>Para qual público?</h2>${radios('rl-publico', D.REELS_PUBLICO, 'carga_liquida')}
<small class="dica">Define qual procedimento o texto precisa respeitar.</small></div></section>
<section class="painel rl-passo"><div class="rl-n">5</div><div class="rl-corpo"><h2>Tem alguma frase que precisa aparecer?</h2>
${F.area('Frases obrigatórias (opcional, uma por linha)', 'frases', '', { rows: 3, ph: 'Escreva exatamente como deve aparecer no vídeo.' })}</div></section>
<section class="painel rl-passo"><div class="rl-n">6</div><div class="rl-corpo"><h2>Estilo da arte</h2>
<div class="rl-estilos">${Object.entries(D.ESTILOS_ANIM).map(([k, e]) => `<label class="rl-est"><input type="radio" name="rl-estilo" value="${k}" ${k === 'plano' ? 'checked' : ''}><span class="rl-thumb" data-est="${k}"></span><b>${esc(e.nome)}</b><small>${esc(e.desc)}</small></label>`).join('')}</div>
<div class="f up rl-fotos" hidden><span>Fotos da frota (até 6)</span><div class="up-row" id="rl-fotos-lista"></div>
<label class="btn sec pq">Enviar fotos…<input type="file" hidden accept="image/*" multiple id="rl-fotos-in"></label><small>Sem pessoas identificáveis nem placas legíveis. As fotos ficam só neste navegador.</small></div></div></section>
<section class="painel rl-passo"><div class="rl-n">7</div><div class="rl-corpo"><h2>Logo</h2>
<div class="f up"><div class="up-row" id="rl-logo">${padroes.logo ? `<img class="up-mini" src="${padroes.logo}" alt="">` : '<div class="up-mini vazio">sem logo</div>'}
<label class="btn sec pq">Enviar logo…<input type="file" hidden accept="image/*" id="rl-logo-in"></label></div><small>Aparece no canto superior esquerdo, numa placa clara, e grande em branco no encerramento.</small></div>
${seletorIA()}
<div class="acoes" style="margin-top:14px"><button class="btn grande" type="submit">Montar roteiro</button></div></div></section>
</form>
<section class="painel" id="rl-roteiro" hidden></section>
</div>`;
    const fr = $('#form-reels');
    ligarSeletorIA(fr);
    // miniaturas dos estilos (depois de mostrar a página)
    setTimeout(async () => {
      const ex = D.normalizarAnim({ tema: 'Celular na direção', formato: 'vertical', logoTodas: true, logo: padroes.logo, figura: 'caminhao',
        cenas: [D.novaCena('proibido', { icone: 'celular', titulo: 'Errado', texto: 'Mensagem com o caminhão em movimento.', duracao: 4 })] });
      await D.prepararAnim(ex);
      for (const k of Object.keys(D.ESTILOS_ANIM)) {
        const el = $(`.rl-thumb[data-est="${k}"]`); if (!el) return;
        ex.estilo = k;
        const c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
        D.desenharAnim(c.getContext('2d'), ex, 2.5);
        const m = document.createElement('canvas'); m.width = 135; m.height = 240; m.getContext('2d').drawImage(c, 0, 0, 135, 240);
        el.style.backgroundImage = `url(${m.toDataURL('image/jpeg', 0.8)})`;
        await new Promise((r) => setTimeout(r, 0));
      }
    }, 50);
    const desenharFotos = () => { $('#rl-fotos-lista').innerHTML = rl.fotos.length ? rl.fotos.map((f, k) => `<span class="rl-foto"><img class="up-mini" src="${f}" alt=""><button type="button" class="btn link pq" data-rmfoto="${k}">×</button></span>`).join('') : '<div class="up-mini vazio">nenhuma foto</div>'; };
    desenharFotos();
    fr.addEventListener('click', (e) => {
      const ch = e.target.closest('[data-tema]'); if (ch) { $('#rl-tema').value = ch.dataset.tema; return; }
      const rm = e.target.closest('[data-rmfoto]'); if (rm) { rl.fotos.splice(+rm.dataset.rmfoto, 1); desenharFotos(); }
    });
    fr.addEventListener('change', async (e) => {
      if (e.target.name === 'rl-estilo') $('.rl-fotos', fr).hidden = e.target.value !== 'fotos';
      if (e.target.id === 'rl-fotos-in') {
        for (const f of Array.from(e.target.files || []).slice(0, 6 - rl.fotos.length)) { try { rl.fotos.push(await comprimir(f, 1600, 'image/jpeg', 0.85)); } catch (err) { toast('Não consegui abrir ' + f.name, 'erro'); } }
        e.target.value = ''; desenharFotos();
      }
      if (e.target.id === 'rl-logo-in' && e.target.files[0]) {
        try { padroes.logo = await comprimir(e.target.files[0], 600, 'image/png'); Store.setCfg('padroes', padroes).catch(() => {}); $('#rl-logo .up-mini').outerHTML = `<img class="up-mini" src="${padroes.logo}" alt="">`; toast('Logo salva neste navegador.'); } catch (err) { toast('Não consegui abrir a imagem.', 'erro'); }
        e.target.value = '';
      }
    });
    const opcoes = () => ({
      tema: $('#rl-tema').value.trim(), tipo: $('input[name=rl-tipo]:checked', fr).value, dur: +$('[data-b=dur]', fr).value || 30,
      publico: $('input[name=rl-publico]:checked', fr).value, frases: $('[data-b=frases]', fr).value.trim(), estilo: $('input[name=rl-estilo]:checked', fr).value
    });
    fr.addEventListener('submit', async (e) => {
      e.preventDefault();
      const o = opcoes();
      if (o.tema.length < 3) { toast('Escreva o tema do Reels.', 'erro'); $('#rl-tema').focus(); return; }
      if (o.estilo === 'fotos' && !rl.fotos.length) { toast('No estilo “Fotos da frota”, envie pelo menos uma foto.', 'erro'); return; }
      if (iaFaltaChave(fr)) return;
      const oc = ocupado('Montando o roteiro do Reels…');
      try {
        const r = await D.iaGerarReel(o, oc.sinal);
        rl.roteiro = Object.assign({ opcoes: o }, r);
        desenharRoteiro();
        $('#rl-roteiro').scrollIntoView({ behavior: 'smooth' });
      } catch (err) { erroIA(err); } finally { oc.fim(); }
    });
  }
  function desenharRoteiro() {
    const r = rl.roteiro, el = $('#rl-roteiro'), o = r.opcoes;
    const M = Object.fromEntries(Object.entries(D.MODELOS_CENA).map(([k, v]) => [k, v.nome]));
    const total = r.cenas.reduce((s, c) => s + Math.max(1, +c.duracao || 0), 0);
    let t = 0;
    el.hidden = false;
    el.innerHTML = `<div class="painel-top"><div><h2>Roteiro: ${esc(r.tema)}</h2><p class="sub">${esc(D.REELS_TIPOS[o.tipo])} · ${esc(D.ESTILOS_ANIM[o.estilo].nome)} · ${r.cenas.length} cenas · ${total} s. Edite qualquer texto aqui mesmo.</p></div></div>
<div class="rl-tabela-wrap"><table class="rl-tabela"><thead><tr><th>Cena</th><th>Tempo</th><th>Tipo</th><th>Título / etiqueta</th><th>Texto na tela</th><th>Seg.</th></tr></thead><tbody>
${r.cenas.map((c, k) => { const ini = t; t += Math.max(1, +c.duracao || 0); return `<tr><td>${k + 1}</td><td>${mmss(ini)}–${mmss(t)}</td><td>${esc(M[c.modelo] || c.modelo)}${c.obrigatoria ? '<br><small class="tag">obrigatória</small>' : ''}</td>
<td><input data-rc="${k}" data-k="titulo" value="${esc(c.titulo)}" ${c.modelo === 'frase' ? 'disabled placeholder="—"' : ''}></td>
<td><textarea data-rc="${k}" data-k="texto" rows="2">${esc(c.texto)}</textarea></td>
<td><input type="number" min="2" max="10" data-rc="${k}" data-k="duracao" value="${esc(c.duracao)}" style="width:64px"></td></tr>`; }).join('')}</tbody></table></div>
<div class="rl-lembretes"><b>Antes de publicar</b><ul>
<li>A revisão humana da equipe de SSMA é obrigatória: confira se o texto segue o ${o.publico === 'demais' ? 'PO SSMA 27.1' : 'PO SSMA 27, as ITs e o MTR do cliente'}.</li>
<li>Se o vídeo for para fora da empresa (redes sociais, clientes), passe também pela Comunicação &amp; Marketing.</li>
<li>Complete os campos <span class="ph-ui">[PREENCHER]</span> com os números reais; o site não inventa números.</li>
<li>Fonte: ${o.estilo === 'pixel' ? 'Pixelify Sans (estilo videogame)' : 'Poppins, no lugar da Myriad Pro da marca'}. Sem narração; a música é opcional, no editor.</li></ul></div>
<div class="rl-pergunta"><h3>Posso criar o vídeo agora?</h3><div class="acoes"><button class="btn grande" data-rl="criar">Sim, pode criar</button><button class="btn sec" data-rl="ajustar">Quero ajustar antes</button></div></div>`;
    el.oninput = (e) => {
      const x = e.target.closest('[data-rc]'); if (!x) return;
      const c = r.cenas[+x.dataset.rc]; c[x.dataset.k] = x.dataset.k === 'duracao' ? Math.max(2, Math.min(10, +x.value || 2)) : x.value;
    };
    el.onchange = (e) => { if (e.target.dataset.k === 'duracao') desenharRoteiro(); };
    el.onclick = async (e) => {
      const b = e.target.closest('[data-rl]'); if (!b) return;
      if (b.dataset.rl === 'ajustar') { $('#form-reels').scrollIntoView({ behavior: 'smooth' }); toast('Mude as respostas e clique em “Montar roteiro” de novo, ou edite os textos na tabela.', '', 6000); return; }
      const cenas = r.cenas.map((c) => Object.assign({}, c));
      if (o.estilo === 'fotos' && rl.fotos.length) {
        let k = 0;
        cenas.forEach((c) => { if (!['abertura', 'encerramento', 'frase'].includes(c.modelo)) { if (c.modelo !== 'ilustracao') { c.modelo = 'ilustracao'; } c.imagem = rl.fotos[k++ % rl.fotos.length]; } });
      }
      const a = D.normalizarAnim({ tema: r.tema, cenas, figura: r.figura, logo: padroes.logo, formato: 'vertical', estilo: o.estilo, logoTodas: true,
        reel: { tipo: o.tipo, publico: o.publico, dur: o.dur, frases: o.frases } });
      a.cenas.forEach((c) => { if (c.modelo === 'ilustracao' && o.estilo !== 'fotos') c.semDesenho = true; });
      await Store.gravar(a);
      toast('Reels criado! Confira com ▶ Play e clique em “Exportar vídeo”.', '', 7000);
      location.hash = '#/anim/' + a.id;
    };
  }

  async function telaAnimacao() {
    const todos = await Store.todos();
    const anims = todos.filter((x) => x.kind === 'anim').map(D.normalizarAnim).sort((a, b) => (b.atualizadoEm || '').localeCompare(a.atualizadoEm || ''));
    const dss = todos.filter((x) => x.kind !== 'anim' && x.kind !== 'foto').map(D.normalizarProjeto).sort((a, b) => (b.atualizadoEm || '').localeCompare(a.atualizadoEm || ''));
    const exemplo = D.novaAnimacao('Direção defensiva na chuva', 'Na chuva, quem chega primeiro é quem chega.', '');
    await D.prepararAnim(exemplo);
    app.innerHTML = `<div class="pagina">
<section class="hero"><div class="hero-txt"><div class="eyebrow">Animação de segurança</div><h1>Vídeo curto, no estilo colagem de papel</h1>
<p>Você escreve o tema e as cenas. O site monta a animação em laranja e azul-marinho, com caminhão, estrada, placas e ícones desenhados em código, e grava o vídeo no próprio navegador. Sem narração; a música é opcional e enviada por você.</p>
<p class="nota">Funciona sem internet. Para gravar o vídeo, use o Chrome ou o Edge.</p></div>
<div class="hero-img"><img class="anim-mini" src="${D.miniaturaAnim(exemplo, 2.2)}" alt=""></div></section>
<section class="ia-box"><svg class="cromo" viewBox="0 0 1200 520" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
<defs><linearGradient id="cr1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#7d838b"/><stop offset=".45" stop-color="#f5f7fa"/><stop offset=".7" stop-color="#3c4046"/><stop offset="1" stop-color="#d9dde2"/></linearGradient>
<linearGradient id="cr2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9ecf0"/><stop offset=".4" stop-color="#55595f"/><stop offset=".6" stop-color="#ffffff"/><stop offset="1" stop-color="#2a2d31"/></linearGradient>
<filter id="crb"><feGaussianBlur stdDeviation="18"/></filter></defs>
<ellipse cx="930" cy="140" rx="260" ry="140" fill="#ffffff" opacity=".05" filter="url(#crb)"/>
<path d="M760 -40 C 980 60, 1010 300, 860 560" fill="none" stroke="url(#cr1)" stroke-width="34" stroke-linecap="round" opacity=".95"/>
<path d="M820 -60 C 1040 70, 1080 320, 930 580" fill="none" stroke="url(#cr2)" stroke-width="10" stroke-linecap="round" opacity=".7"/>
<path d="M1240 120 C 1120 180, 1080 260, 1110 400 S 1220 520, 1260 540" fill="none" stroke="url(#cr1)" stroke-width="22" stroke-linecap="round" opacity=".85"/>
<circle cx="1135" cy="70" r="3" fill="#fff" opacity=".8"/><circle cx="690" cy="40" r="2" fill="#fff" opacity=".5"/></svg><div class="eyebrow">Criar com IA</div><h1>Descreva a animação. A IA monta as cenas.</h1>
<form id="form-anim-ia"><textarea id="anim-pedido" rows="2" placeholder="Ex.: animação de 30 segundos sobre checklist antes de sair com o caminhão-tanque"></textarea>
${seletorIA()}<div class="acoes" style="margin-top:14px"><button class="btn grande" type="submit">Gerar cenas com IA</button></div></form></section>
<section class="painel"><h2>Nova animação (manual)</h2>
<form id="form-anim" class="grade" style="max-width:760px">
${F.inp('Tema *', 'tema', '', { ph: 'Ex.: Uso do cinto de segurança', attr: 'required maxlength="90"' })}
${F.area('Mensagem principal', 'mensagem', '', { ph: 'A frase que aparece na cena de impacto.' })}
<div class="acoes"><button class="btn" type="submit">Criar animação</button>
<label class="btn sec">Abrir animação (.json)<input type="file" hidden accept=".json,application/json" data-importar="1"></label></div></form>
${dss.length ? `<div class="de-dss"><h3>Ou crie a partir de uma DSS já montada</h3><div class="acoes"><select id="anim-dss">${dss.map((p) => `<option value="${esc(p.id)}">${esc(p.tema || 'Sem tema')} · ${esc(D.semanaTexto(p))}</option>`).join('')}</select>
<button class="btn sec" data-act="de-dss">Criar a partir desta DSS</button></div><small class="dica">As cenas são montadas a partir dos slides (capa, frase, passo a passo, cards, números). Depois é só ajustar.</small></div>` : ''}
</section>
<section class="painel"><h2>Minhas animações</h2>
${anims.length ? `<div class="galeria">${anims.map((a) => `<div class="gcard" data-id="${esc(a.id)}"><a href="#/anim/${esc(a.id)}" class="gmini"><img class="anim-mini" src="${D.miniaturaAnim(a)}" alt=""></a>
<div class="ginfo"><span class="tag">Animação</span><h3>${esc(a.tema || 'Sem tema')}</h3><p>${a.cenas.length} cenas · ${mmss(D.duracaoAnim(a))}<br><small>Alterada em ${esc(dataBR(a.atualizadoEm))}</small></p>
<div class="gacoes"><a class="btn pq" href="#/anim/${esc(a.id)}">Abrir</a><button class="btn sec pq" data-act="dup">Duplicar</button><button class="btn sec pq" data-act="json">Baixar .json</button><button class="btn link pq perigo" data-act="apagar">Excluir</button></div></div></div>`).join('')}</div>` : '<div class="vazio">Nenhuma animação ainda.</div>'}
</section></div>`;
    ligarSeletorIA($('#form-anim-ia'));
    $('#form-anim-ia').addEventListener('submit', async (e) => {
      e.preventDefault();
      const pedido = $('#anim-pedido').value.trim();
      if (pedido.length < 4) { toast('Descreva a animação.', 'erro'); return; }
      if (iaFaltaChave($('#form-anim-ia'))) return;
      const oc = ocupado('A IA está criando as cenas…');
      try {
        const r = await D.iaGerarCenas(pedido, oc.sinal);
        const a = D.normalizarAnim({ tema: r.tema, cenas: r.cenas, logo: padroes.logo });
        await Store.gravar(a);
        location.hash = '#/anim/' + a.id;
      } catch (err) { erroIA(err); } finally { oc.fim(); }
    });
    $('#form-anim').addEventListener('submit', async (e) => {
      e.preventDefault();
      const tema = $('#form-anim [data-b=tema]').value.trim();
      if (!tema) { toast('Escreva o tema.', 'erro'); return; }
      const a = D.novaAnimacao(tema, $('#form-anim [data-b=mensagem]').value.trim(), padroes.logo);
      await Store.gravar(a);
      location.hash = '#/anim/' + a.id;
    });
    app.onclick = async (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      if (b.dataset.act === 'de-dss') {
        const p = dss.find((x) => x.id === $('#anim-dss').value);
        if (!p) return;
        const a = D.animacaoDaDSS(p);
        await Store.gravar(a);
        location.hash = '#/anim/' + a.id;
        return;
      }
      const card = b.closest('.gcard');
      const a = card && anims.find((x) => x.id === card.dataset.id);
      if (!a) return;
      if (b.dataset.act === 'json') baixar(`Animacao_${slug(a.tema)}.json`, new Blob([JSON.stringify(a)], { type: 'application/json' }));
      if (b.dataset.act === 'dup') { const c = JSON.parse(JSON.stringify(a)); c.id = D.uid('anim'); c.tema += ' (cópia)'; c.criadoEm = c.atualizadoEm = new Date().toISOString(); await Store.gravar(c); telaAnimacao(); }
      if (b.dataset.act === 'apagar') { if (!confirm(`Excluir a animação “${a.tema}”?\n\nIsso não pode ser desfeito.`)) return; await Store.apagar(a.id); telaAnimacao(); }
    };
  }

  /* ================= TELA: EDITOR DE ANIMAÇÃO ================= */
  const an = { a: null, sel: 0, cam: -1, t: 0, tocando: false, raf: 0, base: 0, audio: null, sujo: false, timer: null, gravando: null };
  const totalAn = () => D.duracaoAnim(an.a);
  const inicioCena = (k) => an.a.cenas.slice(0, k).reduce((s, c) => s + Math.max(1, +c.duracao || 0), 0);
  const cenaEm = (t) => { let acc = 0; for (let k = 0; k < an.a.cenas.length; k++) { acc += Math.max(1, +an.a.cenas[k].duracao || 0); if (t < acc) return k; } return an.a.cenas.length - 1; };

  /* desenhos do tema: a IA cria as imagens das cenas "ilustração", uma de cada vez */
  let filaAn = null;
  async function processarDesenhosAnim() {
    const alvo = an.a;
    if (!alvo || D.iaConfig().img === 'nenhum') return;
    const token = {}; filaAn = token;
    const pend = alvo.cenas.filter((c) => c.modelo === 'ilustracao' && !c.imagem && tem(c.descImagem) && !c.semDesenho);
    for (const c of pend) {
      if (filaAn !== token || an.a !== alvo) return;
      c._desenhando = true; if (an.a === alvo) desenharPainelAn();
      try {
        const fig = c.figura || alvo.figura;
        const url = await D.iaGerarImagem(`${D.FIGURA_EN[fig] || ''}. ${c.descImagem}`, 'colagem', `navy blue and ${alvo.cor}`);
        const blob = await (await fetch(url)).blob();
        c.imagem = await comprimir(blob, 1280, 'image/jpeg', 0.85);
        await D.prepararAnim(alvo);
      } catch (e) { c.semDesenho = true; }
      delete c._desenhando;
      if (an.a === alvo) mudouAn(true); else await Store.gravar(alvo);
    }
  }

  async function telaAnimEditor(id) {
    const a0 = id && (await Store.pegar(id));
    if (!a0 || a0.kind !== 'anim') { app.innerHTML = `<div class="pagina"><div class="painel"><h2>Animação não encontrada</h2><a class="btn" href="#/animacao">Voltar</a></div></div>`; return; }
    an.a = D.normalizarAnim(a0); an.sel = 0; an.t = 1.5; an.tocando = false;
    prepararAudio();
    saidaPendente = async () => { pausarAn(); filaAn = null; if (an.gravando) an.gravando.cancelado = true; an.a.cenas.forEach((c) => delete c._desenhando); await salvarAn(); };
    app.innerHTML = `<div class="ed">
<div class="ed-top"><div class="ed-tit"><span class="tag">Animação</span><b id="an-tema">${esc(an.a.tema || 'Sem tema')}</b><span class="salvo" id="an-salvo">Salvo ✓</span></div>
<div class="acoes"><a class="btn sec pq" href="#/animacao">Minhas animações</a><button class="btn sec pq" data-act="json">Baixar .json</button><button class="btn pq" data-act="exportar">Exportar vídeo</button></div></div>
<div class="ed-cols"><aside class="ed-esq"><div id="an-painel"></div></aside>
<main class="ed-dir"><div class="player${an.a.formato === 'vertical' ? ' vertical' : ''}"><canvas id="an-canvas" width="${D.tamanhoAnim(an.a)[0]}" height="${D.tamanhoAnim(an.a)[1]}"></canvas>
<div class="player-ctrl"><button class="btn pq" data-act="play" id="an-play">▶ Play</button><input type="range" id="an-range" min="0" max="1000" value="0"><span id="an-tempo">0:00 / 0:00</span></div>
<div class="linha-tempo" id="an-linha"></div>
<div id="an-grav" class="grav" hidden></div>
<small class="dica">${(() => { const f = D.formatoVideo(true); return f ? `Este navegador grava em <b>${f.ext.toUpperCase()}</b>.${f.ext === 'webm' ? ' Para MP4, use o Chrome ou o Edge atualizados. WebM abre no navegador, no VLC e no WhatsApp Web; se precisar de MP4, dá para converter depois.' : ''} A gravação leva o mesmo tempo da animação: deixe esta aba aberta e visível.` : 'Este navegador não grava vídeo. Use o Chrome ou o Edge.'; })()}</small>
</div></main></div></div>`;
    await D.prepararAnim(an.a);
    desenharPainelAn();
    desenharLinha();
    quadro();
    ligarEventosAn();
    ligarCanva();
    processarDesenhosAnim();
  }

  function duracaoAudio(src) {
    return new Promise((res) => { const a = new Audio(); a.preload = 'metadata'; a.onloadedmetadata = () => res(isFinite(a.duration) ? a.duration : 0); a.onerror = () => res(0); a.src = src; });
  }
  function ativarVozNavegador(a) {
    if (!D.vozNavegadorDisponivel()) { toast('Este navegador não tem voz embutida. Use o Chrome ou o Edge.', 'erro'); return; }
    a.narracao = ''; a.narracaoNome = ''; a.vozNavegador = true;
    // cada cena fica com tempo para a voz terminar de falar (cerca de 14 letras por segundo)
    a.cenas.forEach((c) => { const n = D.textoCena(c).replace(/\[PREENCHER\]/gi, '').length; if (n) c.duracao = Math.min(30, Math.max(+c.duracao || 0, Math.ceil(n / 14) + 1)); });
    an.t = Math.min(an.t, totalAn()); prepararAudio(); mudouAn(true);
    toast('Voz do navegador ligada. Aperte ▶ Play para ouvir. Ela não entra no vídeo exportado.', '', 7000);
  }
  function prepararAudio() {
    if (D.vozNavegadorDisponivel()) speechSynthesis.getVoices();
    if (an.audio) { an.audio.pause(); an.audio = null; }
    if (an.narr) { an.narr.pause(); an.narr = null; }
    const temNarr = !!an.a.narracao;
    if (an.a.musica) { an.audio = new Audio(an.a.musica); an.audio.loop = true; an.audio.volume = (+an.a.volume || 0.8) * (temNarr ? 0.4 : 1); }
    if (temNarr) { an.narr = new Audio(an.a.narracao); an.narr.volume = an.a.volNarr == null ? 1 : +an.a.volNarr; }
  }

  /* ===== fundo e imagens da cena (estilo Canva) ===== */
  const FUNDO_TIPOS_A = { estilo: 'Padrão do estilo', cor: 'Cor lisa', imagem: 'Imagem' };
  const FUNDO_TIPOS_C = { herdar: 'Igual ao do vídeo', estilo: 'Padrão do estilo', cor: 'Cor lisa', imagem: 'Imagem' };
  const ENTRADAS = { pop: 'Surge crescendo', desliza: 'Sobe de baixo', esquerda: 'Entra pela esquerda', aparece: 'Aparece suave', nenhuma: 'Já está lá' };
  const MOVS = { '': 'Parada', flutuar: 'Flutuando', pulsar: 'Pulsando' };
  function htmlFundo(pre, o) {
    const tipos = pre === 'a' ? FUNDO_TIPOS_A : FUNDO_TIPOS_C;
    return `${F.sel(pre === 'a' ? 'Fundo de todas as cenas' : 'Fundo desta cena', pre + ':fundoTipo', tipos, o.fundoTipo || (pre === 'a' ? 'estilo' : 'herdar'), { rr: 1 })}
${o.fundoTipo === 'cor' ? `<div class="f"><span>Cor do fundo</span><div class="cor-row"><input type="color" data-b="${pre}:fundoCor" value="${esc(o.fundoCor || '#0F345A')}"></div></div>` : ''}
${o.fundoTipo === 'imagem' ? `<div class="f up"><div class="up-row">${o.fundoImg ? `<img class="up-mini" src="${o.fundoImg}" alt="">` : '<div class="up-mini vazio">sem imagem</div>'}
<label class="btn sec pq">Enviar imagem…<input type="file" hidden accept="image/*" data-fundo-img="${pre}"></label><button class="btn sec pq" data-act="gal-fundo" data-alvo="${pre}" type="button">Galeria</button>${o.fundoImg ? `<button class="btn sec pq" data-act="edit-fundo" data-alvo="${pre}" type="button">Editar</button>` : ''}</div>
<label class="f"><span>Escurecer a imagem (para o texto aparecer)</span><input type="range" min="0" max="0.85" step="0.05" data-b="${pre}:fundoEscuro" value="${esc(o.fundoEscuro == null ? 0.35 : o.fundoEscuro)}"></label></div>` : ''}`;
  }
  function linksImagens(tema) {
    const q = encodeURIComponent(tema || 'segurança caminhão');
    const slug = String(tema || 'caminhao').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return `<div class="links-img"><span>Buscar imagens grátis:</span>
<a href="https://www.pexels.com/pt-br/procurar/${q}/" target="_blank" rel="noopener">Pexels</a>
<a href="https://www.magnific.com/br/fotos-vetores-gratis/${slug}" target="_blank" rel="noopener">Magnific (Freepik)</a>
<a href="https://br.pinterest.com/search/pins/?q=${q}" target="_blank" rel="noopener">Pinterest</a>
<a href="https://www.canva.com/pt_br/" target="_blank" rel="noopener">Canva</a></div>
<small class="dica">Baixe a imagem e envie aqui, ou copie a imagem e aperte <b>Ctrl + V</b> nesta tela. Pexels: uso livre. Magnific/Freepik grátis: dê o crédito ao autor. Pinterest e Canva: confira o direito de uso de cada imagem.</small>`;
  }
  function htmlCamadas(c) {
    const ls = c.camadas || [];
    return `<h3 class="cam-tit">Imagens e ícones na cena</h3>
<div class="acoes"><label class="btn pq">+ Imagem<input type="file" hidden accept="image/*" multiple data-camada-add="1"></label><button class="btn sec pq" data-act="gal-camada" type="button">Galeria</button>
<select id="an-icone-add">${Object.entries(D.ICONE_NOMES).filter(([k]) => k).map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join('')}</select><button class="btn sec pq" data-act="add-icone" type="button">+ Ícone</button></div>
${ls.length ? `<small class="dica">Arraste no vídeo para mudar de lugar. Pause antes (⏸).</small>` : ''}
${ls.map((l, k) => `<div class="camada${an.cam === k ? ' sel' : ''}" data-cam="${k}"><div class="camada-top">${l.icone ? `<span class="up-mini icone-mini">${D.icon(l.icone)}</span>` : `<img class="up-mini" src="${l.img}" alt="">`}
<b>${l.icone ? esc(D.ICONE_NOMES[l.icone] || l.icone) : 'Imagem ' + (k + 1)}</b>
<span class="sl-acts">${l.icone ? '' : `<button data-act="edit-camada" data-i="${k}" title="Editar imagem (filtros, remover fundo)" type="button"></button>`}<button data-act="cam-frente" data-i="${k}" title="Trazer para frente" type="button">⤒</button><button data-act="cam-del" data-i="${k}" title="Excluir" type="button">×</button></span></div>
<label class="f"><span>Tamanho</span><input type="range" min="0.05" max="1.2" step="0.01" data-b="l:${k}:w" value="${esc(l.w)}"></label>
<label class="f"><span>Girar</span><input type="range" min="-45" max="45" step="1" data-b="l:${k}:rot" value="${esc(l.rot || 0)}"></label>
<div class="linha2">${F.sel('Entrada', `l:${k}:entrada`, ENTRADAS, l.entrada || 'pop')}${F.sel('Movimento', `l:${k}:mov`, MOVS, l.mov || '')}</div>
${l.icone ? `<div class="f"><span>Cor do ícone</span><div class="cor-row"><input type="color" data-b="l:${k}:cor" value="${esc(l.cor || '#FF5800')}"></div></div>` : `<label class="chk"><input type="checkbox" data-b="l:${k}:moldura" ${l.moldura ? 'checked' : ''}> Moldura branca (foto)</label>`}</div>`).join('')}`;
  }

  function desenharPainelAn() {
    const a = an.a, el = $('#an-painel');
    const M = Object.fromEntries(Object.entries(D.MODELOS_CENA).map(([k, v]) => [k, v.nome]));
    const lista = a.cenas.map((c, k) => `<div class="sl-item${k === an.sel ? ' sel' : ''}" data-act="sel" data-i="${k}"><span class="sl-n">${k + 1}</span><span class="sl-txt"><small>${esc(M[c.modelo] || c.modelo)} · ${Math.max(1, +c.duracao || 0)} s${c.modelo === 'ilustracao' ? (c._desenhando ? ' · desenhando…' : c.imagem ? ' · desenho pronto' : ' · desenho do site') : ''}</small><b>${esc(c.titulo || c.texto || c.numero || '—')}</b></span>
<span class="sl-acts"><button data-act="subir" data-i="${k}" title="Subir">↑</button><button data-act="descer" data-i="${k}" title="Descer">↓</button><button data-act="dup" data-i="${k}" title="Duplicar">⧉</button><button data-act="del" data-i="${k}" title="Excluir">×</button></span></div>`).join('');
    const c = a.cenas[an.sel];
    const md = c && D.MODELOS_CENA[c.modelo];
    let campos = '';
    if (c) {
      campos = `<div class="campos-top"><h3>Cena ${an.sel + 1}</h3><span class="contador">${Math.max(1, +c.duracao || 0)} s</span></div>
<div class="cena-acoes"><label class="chk"><input type="checkbox" data-b="c:semBoneco" ${c.semBoneco ? 'checked' : ''}> Esconder o boneco nesta cena</label>
<button class="btn sec pq perigo" data-act="del" data-i="${an.sel}" type="button" ${a.cenas.length > 1 ? '' : 'disabled'}>Excluir esta cena</button></div>
<small class="dica">Para tirar o título, o texto ou um item da lista, é só apagar o que está escrito no campo. As imagens e ícones da cena têm o botão × para excluir.</small>
${F.sel('Modelo da cena', 'c:modelo', M, c.modelo, { rr: 1 })}${md && md.dica ? `<small class="dica">${esc(md.dica)}</small>` : ''}
${md.campos.includes('imagem') ? `<div class="f up"><span>Desenho da cena</span><div class="up-row">${c.imagem ? `<img class="up-mini" src="${c.imagem}" alt="">` : `<div class="up-mini vazio">${c._desenhando ? 'desenhando…' : 'figura do site'}</div>`}
<button class="btn pq" data-act="desenhar" type="button">${c.imagem ? 'Desenhar outro' : 'Desenhar com IA'}</button>
<label class="btn sec pq">Enviar imagem<input type="file" hidden accept="image/*" data-img-cena="1"></label><button class="btn sec pq" data-act="gal-cena" type="button">Galeria</button>${c.imagem ? '<button class="btn sec pq" data-act="edit-cena" type="button">Editar</button><button class="btn link pq" data-act="rm-img-cena" type="button">Remover</button>' : ''}</div></div>
${F.area('O que desenhar', 'c:descImagem', c.descImagem, { rows: 2, ph: 'Ex.: cachorro latindo no portão de um cliente' })}
${F.sel('Figura do site (quando não houver desenho)', 'c:figura', Object.assign({ '': 'A mesma do tema' }, D.FIGURAS_NOMES), c.figura || '')}` : ''}
${md.campos.includes('numero') ? F.inp('Número', 'c:numero', c.numero, { ph: 'Ex.: 30', attr: 'inputmode="decimal" maxlength="12"' }) : ''}
${md.campos.includes('icone') ? F.sel('Ícone', 'c:icone', Object.fromEntries(Object.entries(D.ICONE_NOMES).filter(([k]) => k)), c.icone) : ''}
${md.campos.includes('titulo') ? F.inp(c.modelo === 'numero' ? 'Legenda do número' : 'Título', 'c:titulo', c.titulo, { attr: 'maxlength="90"' }) : ''}
${md.campos.includes('texto') ? F.area(c.modelo === 'lista' ? 'Itens (um por linha, até 4)' : c.modelo === 'frase' ? 'Frase' : 'Texto de apoio', 'c:texto', c.texto, { rows: c.modelo === 'lista' ? 4 : 2 }) : ''}
${F.inp('Duração da cena (segundos)', 'c:duracao', c.duracao, { type: 'number', attr: 'min="2" max="20" step="1"' })}
<div class="bloco-canva"><h3>Fundo e imagens</h3>${htmlFundo('c', c)}${htmlCamadas(c)}${linksImagens(a.tema)}</div>`;
    }
    const rev = a.reel ? `<div class="aviso-rev"><b>Reels</b> · revisão da SSMA obrigatória antes de publicar${a.reel.publico ? ` (${a.reel.publico === 'demais' ? 'PO SSMA 27.1' : 'PO SSMA 27'})` : ''}. Se for para fora da empresa, passe também pela Comunicação &amp; Marketing.</div>` : '';
    el.innerHTML = `<div class="campos" style="padding-top:14px">${rev}
${F.inp('Tema', 'a:tema', a.tema, { attr: 'maxlength="90"' })}
<div class="linha2">${F.sel('Formato', 'a:formato', { horizontal: 'Horizontal 16:9 (1280 × 720)', vertical: 'Vertical / Reels 9:16 (1080 × 1920)' }, a.formato, { rr: 1 })}
${F.sel('Estilo da arte', 'a:estilo', Object.fromEntries(Object.entries(D.ESTILOS_ANIM).map(([k, e]) => [k, e.nome])), a.estilo, { rr: 1 })}</div>
<div class="linha2">${F.sel('Transição entre cenas', 'a:transicao', { folha: 'Folha de papel', fade: 'Suave (escurece)' }, a.transicao, { rr: 1 })}
<label class="chk" style="align-self:end;padding-bottom:10px"><input type="checkbox" data-b="a:legendas" ${a.legendas ? 'checked' : ''}> Mostrar legenda na tela</label></div>
<div class="f up"><span>Logo</span><div class="up-row">${a.logo ? `<img class="up-mini" src="${a.logo}" alt="">` : '<div class="up-mini vazio">sem logo</div>'}
<label class="btn sec pq">Enviar…<input type="file" hidden accept="image/*" data-logo-an="1"></label>${a.logo ? '<button class="btn link pq" data-act="rm-logo-an">Remover</button>' : ''}</div>
<label class="chk"><input type="checkbox" data-b="a:logoTodas" ${a.logoTodas ? 'checked' : ''}> Logo em todas as cenas (e grande no encerramento)</label>
<div class="acoes" style="margin-top:4px"><button class="btn sec pq" data-act="variar-visual" type="button">Variar visual</button><small class="dica" style="margin:0">Sorteia cores, fundos e layout novos, mantendo o texto. Clique quantas vezes quiser.</small></div>
<div class="acoes" style="margin-top:4px"><button class="btn sec pq" data-act="so-bonecos" type="button">Só bonecos (tirar todas as imagens)</button><small class="dica" style="margin:0">Remove fotos, desenhos da IA e imagens de todas as cenas e deixa só os bonecos desenhados pelo site.</small></div></div>
${htmlFundo('a', a)}
<div class="f"><span>Cor de destaque</span><div class="cor-row"><input type="color" data-b="a:cor" value="${esc(a.cor || '#FF5800')}"><button class="btn link pq" data-act="cor-padrao">Voltar ao laranja</button></div></div>
${F.sel('Figura do tema (abertura, encerramento e cenas sem desenho)', 'a:figura', D.FIGURAS_NOMES, a.figura || 'caminhao')}
${F.sel('Duração total', 'a:duracaoAlvo', Object.assign({ '': `Atual: ${mmss(totalAn())}` }, D.DURACOES), '', { cls: 'dur-sel' })}
<div class="f up"><span>Música (opcional)</span><div class="up-row">${a.musica ? `<span class="musica-nome">${esc(a.musicaNome || 'música')}</span>` : '<span class="up-mini vazio" style="width:auto;padding:0 10px">sem música</span>'}
<label class="btn sec pq">Enviar…<input type="file" hidden accept="audio/*" data-musica="1"></label>${a.musica ? '<button class="btn link pq" data-act="rm-musica">Remover</button>' : ''}</div>
<div class="acoes" style="margin-top:8px"><select id="an-musica-pronta">${Object.entries(D.MUSICAS).map(([k, m]) => `<option value="${k}">${esc(m.nome)}</option>`).join('')}</select><button class="btn sec pq" data-act="musica-pronta" type="button">Usar música pronta</button></div>
${LINKS_MUSICA}
${a.musica ? `<label class="f"><span>Volume da música</span><input type="range" min="0" max="1" step="0.05" data-b="a:volume" value="${esc(a.volume)}"></label>` : '<small>MP3 ou outro áudio seu, com direito de uso. Toca em volta e some no final.</small>'}
<div class="narr-bloco"><span class="narr-tit">Narração (voz lê o texto das cenas)</span>
<div class="acoes"><select id="an-voz">${Object.entries(D.VOZES_NARR).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select><button class="btn sec pq" data-act="gerar-narracao" type="button">Gerar narração</button><button class="btn sec pq" data-act="voz-navegador" type="button">Voz do navegador</button>${a.narracao || a.vozNavegador ? '<button class="btn link pq" data-act="rm-narracao" type="button">Remover</button>' : ''}</div>
${a.narracao ? `<span class="musica-nome">${esc(a.narracaoNome || 'narração')}</span><label class="f"><span>Volume da narração</span><input type="range" min="0" max="1" step="0.05" data-b="a:volNarr" value="${esc(a.volNarr)}"></label>`
  : a.vozNavegador ? '<span class="musica-nome">Voz do navegador (sem internet)</span><small class="dica">Fala no ▶ Play, cena por cena. Ela <b>não entra no vídeo exportado</b>. Para o arquivo sair com voz, use “Gerar narração”.</small>'
  : '<small>“Gerar narração” cria a voz online, que entra no vídeo exportado. O tempo do vídeo se ajusta à voz e a música abaixa sozinha. Sem internet, use a “Voz do navegador”.</small>'}
<details class="narr-chaves"><summary>Chaves para a voz (opcional, deixa a narração mais confiável)</summary>
<label class="f"><span>Chave do Google Gemini: voz mais natural (grátis em aistudio.google.com/apikey)</span><input type="password" id="voz-ch-gemini" value="${esc(D.chaveDe('gemini'))}" autocomplete="off" placeholder="Cole aqui a chave"></label>
<label class="f"><span>Chave da Pollinations (grátis em enter.pollinations.ai)</span><input type="password" id="voz-ch-poll" value="${esc(D.chaveDe('pollinations'))}" autocomplete="off" placeholder="Cole aqui a chave"></label>
<div class="acoes"><button class="btn sec pq" data-act="salvar-chaves-voz" type="button">Salvar chaves</button></div>
<small class="dica">As chaves ficam só neste navegador. Sem chave, o site tenta a voz grátis da Pollinations, que às vezes está ocupada ou fora do ar.</small></details></div></div>
<h3>Cenas <small class="c-cinza">${a.cenas.length} cenas · ${mmss(totalAn())}</small></h3>
<div class="sl-lista">${lista}</div>
<div class="sl-add"><select id="an-add">${Object.entries(M).map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join('')}</select><button class="btn pq" data-act="add" ${a.cenas.length >= D.LIMITE_CENAS ? 'disabled' : ''}>+ Cena</button></div>
${campos}</div>`;
  }
  function desenharLinha() {
    const tot = totalAn();
    $('#an-linha').innerHTML = an.a.cenas.map((c, k) => `<button data-act="sel" data-i="${k}" class="${k === an.sel ? 'sel' : ''}" style="flex:${Math.max(1, +c.duracao || 0)}" title="${esc(D.MODELOS_CENA[c.modelo] ? D.MODELOS_CENA[c.modelo].nome : '')}">${k + 1}</button>`).join('');
    $('#an-range').max = Math.round(tot * 100);
  }
  function quadro() {
    const cv = $('#an-canvas');
    if (!cv) return;
    const g = cv.getContext('2d');
    const r = D.desenharAnim(g, an.a, an.t);
    const ce = an.a.cenas[an.sel];
    if (!an.tocando && !an.gravando && ce && r.cena === an.sel && ce.camadas && ce.camadas[an.cam]) {
      const q = D.retCamada(an.a, ce.camadas[an.cam]);
      g.save(); g.setLineDash([14, 10]); g.lineWidth = 4; g.strokeStyle = '#FF5800'; g.strokeRect(q.x - 6, q.y - 6, q.w + 12, q.h + 12); g.restore();
    }
    $('#an-range').value = Math.round(an.t * 100);
    $('#an-tempo').textContent = `${mmss(an.t)} / ${mmss(r.total)}`;
    $$('#an-linha button').forEach((b, k) => b.classList.toggle('ativa', k === r.cena));
  }
  function tocarAn() {
    if (an.tocando) { pausarAn(); return; }
    const tot = totalAn();
    if (an.t >= tot - 0.05) an.t = 0;
    an.tocando = true; an.base = performance.now() - an.t * 1000;
    $('#an-play').textContent = '❚❚ Pausar';
    if (an.audio) { try { an.audio.currentTime = an.t % (an.audio.duration || 1e9); } catch (e) { /* ok */ } an.audio.play().catch(() => {}); }
    if (an.narr) { try { an.narr.currentTime = Math.min(an.t, (an.narr.duration || 1e9) - 0.05); } catch (e) { /* ok */ } an.narr.play().catch(() => {}); }
    an.falada = -1;
    const passo = () => {
      if (!an.tocando) return;
      an.t = (performance.now() - an.base) / 1000;
      if (an.t >= tot) { an.t = tot; quadro(); pausarAn(); return; }
      quadro();
      if (an.a.vozNavegador && !an.a.narracao) {
        const k = cenaEm(an.t);
        if (k !== an.falada) { an.falada = k; D.falarNavegador(D.textoCena(an.a.cenas[k]), an.a.volNarr); }
      }
      an.raf = requestAnimationFrame(passo);
    };
    an.raf = requestAnimationFrame(passo);
  }
  function pausarAn() {
    an.tocando = false; cancelAnimationFrame(an.raf);
    if (an.audio) an.audio.pause();
    if (an.narr) an.narr.pause();
    D.calarNavegador();
    const b = $('#an-play'); if (b) b.textContent = '▶ Play';
  }
  function irParaCena(k) { an.t = inicioCena(k) + Math.min(1.6, Math.max(1, +an.a.cenas[k].duracao || 0) - 0.5); quadro(); }
  function mudouAn(estrutura) {
    if (estrutura) { desenharPainelAn(); desenharLinha(); }
    if (!an.tocando) quadro();
    $('#an-salvo').textContent = 'Salvando…';
    an.sujo = true; clearTimeout(an.timer); an.timer = setTimeout(salvarAn, 600);
  }
  async function salvarAn() {
    clearTimeout(an.timer);
    if (!an.a || !an.sujo) return;
    an.sujo = false; an.a.atualizadoEm = new Date().toISOString();
    try { await Store.gravar(an.a); const s = $('#an-salvo'); if (s) s.textContent = 'Salvo ✓'; }
    catch (e) { toast('Não foi possível salvar (espaço cheio?). Baixe o .json para não perder.', 'erro', 6000); }
  }

  async function addCamadaArquivo(f) {
    if (!f || !/^image\//.test(f.type)) return;
    try {
      const img = await comprimir(f, 1400, f.type === 'image/png' || f.type === 'image/webp' ? 'image/png' : 'image/jpeg', 0.88);
      const c = an.a.cenas[an.sel]; c.camadas = c.camadas || [];
      const n = c.camadas.length;
      c.camadas.push({ img, x: 0.5 + (n % 3) * 0.08 - 0.08, y: an.a.formato === 'vertical' ? 0.66 : 0.55, w: an.a.formato === 'vertical' ? 0.6 : 0.36, rot: 0, entrada: 'pop', mov: '', moldura: false });
      an.cam = n;
      await D.prepararAnim(an.a); mudouAn(true); irParaCena(an.sel);
      toast('Imagem adicionada. Arraste no vídeo para posicionar.');
    } catch (err) { toast('Não consegui ler esta imagem.', 'erro'); }
  }
  function ligarCanva() {
    const cv = $('#an-canvas');
    let arr = null;
    const ponto = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * cv.width, (e.clientY - r.top) / r.height * cv.height]; };
    cv.addEventListener('pointerdown', (e) => {
      const c = an.a.cenas[an.sel]; if (!c || !(c.camadas || []).length) return;
      const [px, py] = ponto(e);
      for (let k = c.camadas.length - 1; k >= 0; k--) {
        const r = D.retCamada(an.a, c.camadas[k]);
        if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
          pausarAn(); an.cam = k;
          arr = { k, dx: px - (r.x + r.w / 2), dy: py - (r.y + r.h / 2) };
          cv.setPointerCapture(e.pointerId); e.preventDefault(); quadro(); return;
        }
      }
    });
    cv.addEventListener('pointermove', (e) => {
      if (!arr) { const c = an.a.cenas[an.sel]; if (!c || !(c.camadas || []).length) { cv.style.cursor = ''; return; } const [px, py] = ponto(e);
        cv.style.cursor = c.camadas.some((l) => { const r = D.retCamada(an.a, l); return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h; }) ? 'move' : ''; return; }
      const l = an.a.cenas[an.sel].camadas[arr.k]; const [px, py] = ponto(e);
      l.x = Math.round(Math.max(-0.2, Math.min(1.2, (px - arr.dx) / cv.width)) * 1000) / 1000;
      l.y = Math.round(Math.max(-0.2, Math.min(1.2, (py - arr.dy) / cv.height)) * 1000) / 1000;
      quadro();
    });
    const soltar = () => { if (arr) { arr = null; mudouAn(true); } };
    cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
    const colar = (e) => {
      if (telaAtual !== 'anim') { document.removeEventListener('paste', colar); return; }
      const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const it = Array.from((e.clipboardData && e.clipboardData.items) || []).find((x) => /^image\//.test(x.type));
      if (it) { e.preventDefault(); addCamadaArquivo(it.getAsFile()); }
    };
    document.addEventListener('paste', colar);
  }

  function ligarEventosAn() {
    const raiz = $('.ed');
    raiz.addEventListener('input', (e) => {
      const b = e.target.dataset.b;
      if (!b) return;
      if (b.startsWith('l:')) {
        const [, n, prop] = b.split(':'); const l = (an.a.cenas[an.sel].camadas || [])[+n]; if (!l) return;
        l[prop] = e.target.type === 'checkbox' ? e.target.checked : ['w', 'rot'].includes(prop) ? +e.target.value : e.target.value;
        an.cam = +n;
        if (prop === 'cor') D.prepararAnim(an.a).then(() => quadro());
        mudouAn(false); return;
      }
      const [esc0, k] = b.split(':');
      const o = esc0 === 'a' ? an.a : an.a.cenas[an.sel];
      let v = e.target.value;
      if (k === 'duracao') { if (v === '') return; v = Math.max(1, Math.min(30, Math.round(+v) || 1)); }
      if (k === 'volume') { v = +v; if (an.audio) an.audio.volume = v * (an.a.narracao ? 0.4 : 1); }
      if (k === 'volNarr') { v = +v; if (an.narr) an.narr.volume = v; }
      if (e.target.type === 'checkbox') v = e.target.checked;
      o[k] = v;
      if (k === 'formato') { const cv = $('#an-canvas'), [w, h] = D.tamanhoAnim(an.a); cv.width = w; cv.height = h; cv.parentElement.classList.toggle('vertical', v === 'vertical'); }
      if (k === 'fundoEscuro') { o[k] = +v; mudouAn(false); return; }
      if (k === 'fundoTipo') { D.prepararAnim(an.a).then(() => quadro()); mudouAn(true); return; }
      if (['formato', 'estilo', 'logoTodas'].includes(k)) { D.prepararAnim(an.a).then(() => quadro()); mudouAn(true); return; }
      if (k === 'modelo') { const c = an.a.cenas[an.sel]; c.duracao = D.MODELOS_CENA[v].dur; D.prepararAnim(an.a).then(() => quadro()); irParaCena(an.sel); mudouAn(true); return; }
      if (k === 'tema') $('#an-tema').textContent = v || 'Sem tema';
      if (k === 'cor') D.prepararAnim(an.a).then(() => quadro());
      if (k === 'duracaoAlvo') { if (v) { D.ajustarDuracaoAnim(an.a, +v); an.t = Math.min(an.t, totalAn()); toast(`Duração ajustada para ${mmss(totalAn())}.`); } delete an.a.duracaoAlvo; mudouAn(true); return; }
      if (k === 'figura') { mudouAn(true); return; }
      if (k === 'duracao') { desenharLinha(); }
      mudouAn(false);
      const it = $(`#an-painel .sl-item[data-i="${an.sel}"] b`);
      if (it && esc0 === 'c') { const c = an.a.cenas[an.sel]; it.textContent = c.titulo || c.texto || c.numero || '—'; }
    });
    raiz.addEventListener('change', async (e) => {
      if (e.target.dataset.b === 'c:duracao') { desenharPainelAn(); desenharLinha(); }
      if (e.target.dataset.fundoImg && e.target.files[0]) {
        const f = e.target.files[0], alvoF = e.target.dataset.fundoImg === 'a' ? an.a : an.a.cenas[an.sel]; e.target.value = '';
        try { alvoF.fundoImg = await comprimir(f, 1920, 'image/jpeg', 0.85); await D.prepararAnim(an.a); mudouAn(true); } catch (err) { toast('Não consegui ler esta imagem.', 'erro'); }
        return;
      }
      if (e.target.dataset.camadaAdd && e.target.files.length) {
        const fs = Array.from(e.target.files); e.target.value = '';
        for (const f of fs) await addCamadaArquivo(f);
        return;
      }
      if (e.target.dataset.logoAn && e.target.files[0]) {
        const f = e.target.files[0]; e.target.value = '';
        try { an.a.logo = await comprimir(f, 600, 'image/png'); padroes.logo = an.a.logo; Store.setCfg('padroes', padroes).catch(() => {}); await D.prepararAnim(an.a); mudouAn(true); }
        catch (err) { toast('Não consegui ler esta imagem.', 'erro'); }
        return;
      }
      if (e.target.dataset.imgCena && e.target.files[0]) {
        const f = e.target.files[0]; e.target.value = '';
        try { const c = an.a.cenas[an.sel]; c.imagem = await comprimir(f, 1280, 'image/jpeg', 0.85); c.semDesenho = false; await D.prepararAnim(an.a); mudouAn(true); }
        catch (err) { toast('Não consegui ler esta imagem.', 'erro'); }
        return;
      }
      if (!e.target.dataset.musica || !e.target.files[0]) return;
      const f = e.target.files[0]; e.target.value = '';
      if (f.size > 20 * 1024 * 1024) { toast('Música muito grande (máximo 20 MB). Use um MP3 mais curto.', 'erro', 5000); return; }
      const r = new FileReader();
      r.onload = () => { an.a.musica = r.result; an.a.musicaNome = f.name; prepararAudio(); mudouAn(true); toast('Música adicionada.'); };
      r.onerror = () => toast('Não consegui ler esta música.', 'erro');
      r.readAsDataURL(f);
    });
    $('#an-range').addEventListener('input', (e) => { pausarAn(); an.t = +e.target.value / 100; quadro(); });
    raiz.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-act]');
      if (!b || b.tagName === 'LABEL') return;
      e.preventDefault();
      const a = an.a, i = b.dataset.i != null ? +b.dataset.i : null;
      switch (b.dataset.act) {
        case 'play': tocarAn(); return;
        case 'sel': an.sel = i; an.cam = -1; pausarAn(); desenharPainelAn(); desenharLinha(); irParaCena(i); return;
        case 'subir': if (i > 0) { [a.cenas[i - 1], a.cenas[i]] = [a.cenas[i], a.cenas[i - 1]]; an.sel = i - 1; mudouAn(true); } return;
        case 'descer': if (i < a.cenas.length - 1) { [a.cenas[i + 1], a.cenas[i]] = [a.cenas[i], a.cenas[i + 1]]; an.sel = i + 1; mudouAn(true); } return;
        case 'dup': if (a.cenas.length < D.LIMITE_CENAS) { const c = JSON.parse(JSON.stringify(a.cenas[i])); c.id = D.uid('c'); a.cenas.splice(i + 1, 0, c); an.sel = i + 1; mudouAn(true); } return;
        case 'del': if (a.cenas.length > 1 && confirm(`Excluir a cena ${i + 1}?`)) { a.cenas.splice(i, 1); an.sel = Math.min(an.sel, a.cenas.length - 1); an.t = Math.min(an.t, totalAn()); mudouAn(true); } return;
        case 'add': if (a.cenas.length < D.LIMITE_CENAS) { const m = $('#an-add').value; a.cenas.splice(an.sel + 1, 0, D.novaCena(m)); an.sel += 1; await D.prepararAnim(a); mudouAn(true); irParaCena(an.sel); } return;
        case 'cor-padrao': a.cor = '#FF5800'; await D.prepararAnim(a); mudouAn(true); return;
        case 'gal-cena': { const src = await escolherDaGaleria(); if (src) { const c = a.cenas[an.sel]; c.imagem = src; c.semDesenho = false; await D.prepararAnim(a); mudouAn(true); } return; }
        case 'edit-cena': { const c = a.cenas[an.sel]; const n = await editarImagem(c.imagem); if (n) { c.imagem = n; await D.prepararAnim(a); mudouAn(true); } return; }
        case 'gal-fundo': { const src = await escolherDaGaleria('Imagem de fundo'); if (src) { const o = b.dataset.alvo === 'a' ? a : a.cenas[an.sel]; o.fundoImg = src; await D.prepararAnim(a); mudouAn(true); } return; }
        case 'edit-fundo': { const o = b.dataset.alvo === 'a' ? a : a.cenas[an.sel]; const n = await editarImagem(o.fundoImg); if (n) { o.fundoImg = n; await D.prepararAnim(a); mudouAn(true); } return; }
        case 'gal-camada': { const src = await escolherDaGaleria('Imagem para a cena'); if (src) { const c = a.cenas[an.sel]; c.camadas = c.camadas || []; c.camadas.push({ img: src, x: 0.5, y: a.formato === 'vertical' ? 0.66 : 0.55, w: a.formato === 'vertical' ? 0.6 : 0.36, rot: 0, entrada: 'pop', mov: '' }); an.cam = c.camadas.length - 1; await D.prepararAnim(a); mudouAn(true); irParaCena(an.sel); } return; }
        case 'edit-camada': { const l = a.cenas[an.sel].camadas[i]; const n = await editarImagem(l.img); if (n) { l.img = n; await D.prepararAnim(a); mudouAn(true); } return; }
        case 'musica-pronta': {
          const id = $('#an-musica-pronta').value; const oc = ocupado('Compondo a música…');
          try { const m = await D.gerarMusica(id); a.musica = m.url; a.musicaNome = m.nome; prepararAudio(); mudouAn(true); toast('Música adicionada. Aperte ▶ Play para ouvir.'); }
          catch (err) { toast('Não consegui criar a música neste navegador.', 'erro'); } finally { oc.fim(); }
          return;
        }
        case 'add-icone': { const c = a.cenas[an.sel]; c.camadas = c.camadas || []; c.camadas.push({ icone: $('#an-icone-add').value, cor: a.cor || '#FF5800', x: 0.75, y: 0.3, w: 0.22, rot: 0, entrada: 'pop', mov: '' }); an.cam = c.camadas.length - 1; await D.prepararAnim(a); mudouAn(true); return; }
        case 'cam-del': { const c = a.cenas[an.sel]; c.camadas.splice(i, 1); an.cam = -1; mudouAn(true); return; }
        case 'cam-frente': { const c = a.cenas[an.sel]; const [l] = c.camadas.splice(i, 1); c.camadas.push(l); an.cam = c.camadas.length - 1; mudouAn(true); return; }
        case 'variar-visual': { let s; do { s = Math.floor(Math.random() * 1e9); } while (s === a.semente); a.semente = s; quadro(); mudouAn(false); toast('Visual novo! Clique de novo para outro.'); return; }
        case 'rm-logo-an': a.logo = ''; await D.prepararAnim(a); mudouAn(true); return;
        case 'rm-musica': a.musica = ''; a.musicaNome = ''; prepararAudio(); mudouAn(true); return;
        case 'rm-narracao': a.narracao = ''; a.narracaoNome = ''; a.vozNavegador = false; D.calarNavegador(); prepararAudio(); mudouAn(true); return;
        case 'voz-navegador': pausarAn(); ativarVozNavegador(a); return;
        case 'salvar-chaves-voz': {
          D.iaSalvarConfig({ chaves: { gemini: $('#voz-ch-gemini').value.trim(), pollinations: $('#voz-ch-poll').value.trim() } });
          toast('Chaves salvas neste navegador. Agora clique em “Gerar narração”.'); return;
        }
        case 'so-bonecos': {
          const n = a.cenas.filter((c) => c.imagem || (c.camadas || []).some((l) => l.img) || c.fundoImg).length + (a.fundoImg ? 1 : 0);
          if (!n) { toast('Este vídeo já está só com os bonecos.'); return; }
          if (!confirm('Tirar todas as imagens do vídeo (fotos, desenhos da IA, imagens das cenas e de fundo) e deixar só os bonecos desenhados pelo site?\n\nO texto das cenas continua igual.')) return;
          filaAn = null;
          a.cenas.forEach((c) => { c.imagem = ''; c.semDesenho = true; delete c._desenhando; c.camadas = (c.camadas || []).filter((l) => l.icone); if (c.fundoTipo === 'imagem') c.fundoTipo = 'herdar'; c.fundoImg = ''; });
          if (a.fundoTipo === 'imagem') a.fundoTipo = 'estilo'; a.fundoImg = ''; a.soBonecos = true; an.cam = -1;
          await D.prepararAnim(a); mudouAn(true); toast('Pronto: agora o vídeo tem só os bonecos.'); return;
        }
        case 'gerar-narracao': {
          pausarAn();
          const voz = $('#an-voz') ? $('#an-voz').value : 'nova';
          const oc = ocupado('Gerando a narração… (precisa de internet, pode levar até 1 minuto)');
          let falhaVoz = null;
          try {
            const n = await D.gerarNarracao(a, oc.sinal, voz);
            a.narracao = n.url; a.narracaoNome = n.nome; a.vozNavegador = false;
            // ajusta o tempo do vídeo para caber a narração
            const dur = await duracaoAudio(n.url);
            if (dur > 2) D.ajustarDuracaoAnim(a, Math.ceil(dur + 0.8));
            prepararAudio(); mudouAn(true);
            toast('Narração pronta! Aperte ▶ Play para ouvir. O tempo do vídeo foi ajustado à voz.', '', 7000);
          } catch (err) { if (err.semVoz) falhaVoz = err; else if (err.message !== 'Cancelado.') toast(err.message || 'Não consegui gerar a narração.', 'erro', 8000); } finally { oc.fim(); }
          if (falhaVoz) {
            const usar = confirm(falhaVoz.message + '\n\nQuer usar a VOZ DO NAVEGADOR agora? Ela funciona sem internet e fala no ▶ Play, mas não entra no vídeo exportado.\n\nPara a voz ir no arquivo, abra “Chaves para a voz” e cole uma chave grátis do Google Gemini.');
            if (usar) ativarVozNavegador(a); else toast('Dica: em “Chaves para a voz”, cole uma chave grátis do Google Gemini para a narração funcionar sempre.', 'aviso', 9000);
          }
          return;
        }
        case 'json': await salvarAn(); baixar(`Animacao_${slug(a.tema)}.json`, new Blob([JSON.stringify(a)], { type: 'application/json' })); return;
        case 'exportar': exportarVideo(); return;
        case 'cancelar-grav': if (an.gravando) an.gravando.cancelado = true; return;
        case 'desenhar': { const c = a.cenas[an.sel]; c.imagem = ''; c.semDesenho = false; if (!tem(c.descImagem)) c.descImagem = c.titulo || a.tema; mudouAn(true); processarDesenhosAnim(); return; }
        case 'rm-img-cena': { const c = a.cenas[an.sel]; c.imagem = ''; c.semDesenho = true; mudouAn(true); return; }
      }
    });
  }

  function escolherQualidade() {
    return new Promise((res) => {
      let atual = 'fullhd'; try { atual = localStorage.getItem('dss-qualidade') || 'fullhd'; } catch (e) { /* ok */ }
      if (!D.QUALIDADES[atual]) atual = 'fullhd';
      const el = document.createElement('div');
      el.className = 'ocupado';
      const tam = (k) => { const [w, h] = D.tamanhoVideo(an.a, k); return `${w} × ${h}`; };
      el.innerHTML = `<div class="ocupado-box img-box" style="width:min(640px,94vw)"><b style="font-size:20px">Qualidade do vídeo</b>
<div class="qualidade">${Object.entries(D.QUALIDADES).map(([k, q]) => `<label><input type="radio" name="qv" value="${k}" ${k === atual ? 'checked' : ''}><span><b>${esc(q.nome)}</b><small>${esc(q.desc)}<br>${tam(k)}</small></span></label>`).join('')}</div>
<small class="dica">Quanto maior a qualidade, maior o arquivo e mais o computador trabalha durante a gravação. ${an.a.estilo === 'papel' || an.a.estilo === 'caderno' ? 'No estilo de papel, o movimento é stop-motion de propósito: 60 qps deixa só as transições mais suaves.' : ''}</small>
<div class="acoes"><button class="btn" data-q="ok">Gravar vídeo</button><button class="btn sec" data-q="cancelar">Cancelar</button></div></div>`;
      el.onclick = (e) => {
        const b = e.target.closest('[data-q]'); if (!b) return;
        const v = $('input[name=qv]:checked', el).value; el.remove();
        if (b.dataset.q === 'ok') { try { localStorage.setItem('dss-qualidade', v); } catch (err) { /* ok */ } res(v); } else res(null);
      };
      document.body.appendChild(el);
    });
  }
  async function exportarVideo() {
    if (an.gravando) return;
    pausarAn();
    if (an.a.vozNavegador && !an.a.narracao && !confirm('A voz do navegador só fala no ▶ Play: ela não entra no arquivo de vídeo.\n\nPara o vídeo sair com voz, use “Gerar narração” (com internet).\n\nGravar mesmo assim, sem voz?')) return;
    const qualidade = await escolherQualidade();
    if (!qualidade) return;
    await salvarAn();
    const box = $('#an-grav');
    const tot = totalAn();
    box.hidden = false;
    box.innerHTML = `<div class="grav-top"><b>Gravando o vídeo…</b><span id="grav-pct">0%</span><button class="btn link pq" data-act="cancelar-grav">Cancelar</button></div><div class="grav-barra"><div id="grav-fill"></div></div>
<small>Leva cerca de ${mmss(tot)}. Deixe esta aba aberta e visível até terminar.</small>`;
    $$('.ed-top .btn, .ed-esq input, .ed-esq select, .ed-esq textarea, .ed-esq button').forEach((x) => { x.dataset.estava = x.disabled ? '1' : ''; x.disabled = true; });
    const sinal = { cancelado: false };
    an.gravando = sinal;
    try {
      const r = await D.gravarVideo(an.a, $('#an-canvas'), (f) => {
        const pct = Math.round(f * 100);
        const fi = $('#grav-fill'); if (fi) fi.style.width = pct + '%';
        const pc = $('#grav-pct'); if (pc) pc.textContent = pct + '%';
      }, sinal, qualidade);
      if (r) {
        baixar(`Animacao_${slug(an.a.tema)}.${r.ext}`, r.blob);
        toast(`Vídeo ${r.ext.toUpperCase()} baixado.` + (D.avisoAudio ? ' ' + D.avisoAudio : ''), D.avisoAudio ? 'aviso' : '', D.avisoAudio ? 9000 : 5000);
      } else toast('Gravação cancelada.');
    } catch (e) {
      console.error(e);
      toast(e.message || 'Não foi possível gravar o vídeo.', 'erro', 7000);
    } finally {
      an.gravando = null;
      box.hidden = true;
      $$('.ed-top .btn, .ed-esq input, .ed-esq select, .ed-esq textarea, .ed-esq button').forEach((x) => { x.disabled = x.dataset.estava === '1'; });
      an.t = 0; quadro();
    }
  }

  /* ================= MENU BAIXAR e EXPORTAÇÕES ================= */
  const menuBaixar = () => `<details class="menu"><summary class="btn pq">Baixar ▾</summary><div class="menu-lista">
<button data-act="pptx"><b>PowerPoint animado</b> (.pptx)</button><button data-act="pdf"><b>PDF</b> dos slides</button>
<button data-act="roteiro"><b>Roteiro</b> (Word)</button><button data-act="quiz"><b>Quiz</b> (Word)</button>
<button data-act="json"><b>Projeto</b> (.json) para reabrir depois</button></div></details>`;
  let exportando = false;
  async function exportar(tipo, p) {
    if (exportando) return;
    exportando = true;
    $$('details.menu').forEach((d) => d.removeAttribute('open'));
    try {
      if (tipo === 'pptx') {
        toast('Gerando o PowerPoint…');
        const b = await D.exportarPPTX(p);
        baixar(D.nomeArquivo(p, 'pptx'), b);
        toast('PowerPoint animado baixado: transição entre slides e elementos entrando em sequência. A fala de cada slide está nas anotações.', '', 6000);
      } else if (tipo === 'roteiro') {
        toast('Gerando o roteiro…');
        const r = await D.exportarRoteiro(p);
        baixar('Roteiro_' + D.nomeArquivo(p, 'docx'), r.blob);
        if (r.desconhecidas.length) toast(`Roteiro baixado. Siglas sem significado cadastrado: ${r.desconhecidas.join(', ')}. Cadastre em “Dados do DSS → Siglas da empresa” e baixe de novo.`, 'aviso', 9000);
        else toast('Roteiro baixado. Duração total estimada: ' + D.formatarDuracao(r.totalSeg) + '.', '', 5000);
      } else if (tipo === 'quiz') {
        toast('Gerando o quiz…');
        const vazio = !p.quiz || p.quiz.every((q) => !q.pergunta);
        baixar('Quiz_' + D.nomeArquivo(p, 'docx'), await D.exportarQuiz(vazio ? Object.assign({}, p, { quiz: D.sugerirQuiz(p) }) : p));
        toast(vazio ? 'Quiz baixado com perguntas sugeridas automaticamente. Para revisar, use a aba “Quiz” do editor.' : 'Quiz baixado.', '', 6000);
      }
    } catch (e) {
      console.error(e);
      toast('Não foi possível gerar o arquivo: ' + (e.message || e), 'erro', 6000);
    } finally { exportando = false; }
  }
  D.exportar = exportar;

  /* ================= ARQUIVOS: JSON e PDF ================= */
  function exportarJSON(p) {
    const dados = Object.assign({ formatoArquivo: 'dss-ssma', versao: 1 }, p);
    baixar(D.nomeArquivo(p, 'json'), new Blob([JSON.stringify(dados)], { type: 'application/json' }));
    toast('Projeto baixado. Guarde o .json para reabrir depois.');
  }
  async function importarJSON(file) {
    try {
      const o = JSON.parse(await file.text());
      if (o && o.kind === 'anim' && Array.isArray(o.cenas)) {
        const a = D.normalizarAnim(o);
        if (await Store.pegar(a.id) && !confirm('Esta animação já existe neste navegador.\n\nOK = substituir\nCancelar = abrir como cópia nova')) a.id = D.uid('anim');
        await Store.gravar(a); toast('Animação aberta.'); location.hash = '#/anim/' + a.id; return;
      }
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
  document.addEventListener('click', (e) => { if (!e.target.closest('details.menu')) $$('details.menu[open]').forEach((d) => d.removeAttribute('open')); });
  window.addEventListener('hashchange', rota);
  window.addEventListener('beforeunload', () => { if (ed.sujo) salvarAgora(); });
  window.addEventListener('resize', () => ajustarEscalas());
  (async () => {
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ok */ }
    await carregarPadroes();
    rota();
  })();

  /* =====================================================================
     GALERIA DE FOTOS, EDITOR DE IMAGEM (filtros, remover fundo) e MÚSICAS
     ===================================================================== */
  async function galeriaTodas() {
    return (await Store.todos()).filter((x) => x.kind === 'foto').sort((a, b) => (b.criadoEm || '').localeCompare(a.criadoEm || ''));
  }
  async function galeriaAdd(img, nome) {
    const todas = await galeriaTodas();
    if (todas.some((f) => f.img === img)) return;
    await Store.gravar({ kind: 'foto', id: D.uid('foto'), img, nome: nome || 'imagem', criadoEm: new Date().toISOString() });
  }
  D.galeriaAdd = galeriaAdd;
  const ehFoto = (x) => x.kind === 'foto';

  /* --- escolher uma foto da galeria (janela) --- */
  async function escolherDaGaleria(titulo) {
    const fotos = await galeriaTodas();
    return new Promise((res) => {
      const el = document.createElement('div');
      el.className = 'ocupado';
      const grade = (lista) => lista.length ? lista.map((f) => `<button type="button" class="gal-item" data-gid="${esc(f.id)}"><img src="${f.img}" alt="${esc(f.nome)}"></button>`).join('') : '<div class="vazio">A galeria está vazia. Envie fotos do computador.</div>';
      el.innerHTML = `<div class="ocupado-box gal-box"><div class="gal-cab"><b>${esc(titulo || 'Escolher da galeria')}</b><button type="button" class="btn link pq" data-gal="fechar">× Fechar</button></div>
<div class="gal-grade">${grade(fotos)}</div>
<div class="acoes"><label class="btn sec pq">Enviar do computador…<input type="file" hidden accept="image/*" multiple data-gal-up="1"></label><a class="btn link pq" href="#/fotos" data-gal="ir">Abrir a galeria completa</a></div></div>`;
      const fim = (v) => { el.remove(); res(v); };
      el.addEventListener('click', (e) => {
        if (e.target === el) return fim(null);
        const g = e.target.closest('[data-gid]'); if (g) { const f = fotos.find((x) => x.id === g.dataset.gid); return fim(f ? f.img : null); }
        const b = e.target.closest('[data-gal]'); if (b) { if (b.dataset.gal === 'ir') { el.remove(); res(null); return; } fim(null); }
      });
      el.addEventListener('change', async (e) => {
        if (!e.target.dataset.galUp) return;
        const fs = Array.from(e.target.files || []); let ultima = null;
        for (const f of fs) { try { ultima = await comprimir(f, 1920, f.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.88); await galeriaAdd(ultima, f.name); } catch (err) { toast('Não consegui abrir ' + f.name, 'erro'); } }
        if (fs.length === 1 && ultima) return fim(ultima);
        const novas = await galeriaTodas(); fotos.splice(0, fotos.length, ...novas); $('.gal-grade', el).innerHTML = grade(fotos);
      });
      document.body.appendChild(el);
    });
  }
  D.escolherDaGaleria = escolherDaGaleria;

  /* --- remover fundo liso (sem internet): tira a cor da borda e as parecidas ligadas a ela --- */
  function removerFundoLiso(canvas, tol) {
    const w = canvas.width, h = canvas.height, g = canvas.getContext('2d');
    const d = g.getImageData(0, 0, w, h), px = d.data;
    // cor de referência: mediana das bordas
    const rs = [], gs = [], bs = [];
    const amostra = (x, y) => { const i = (y * w + x) * 4; rs.push(px[i]); gs.push(px[i + 1]); bs.push(px[i + 2]); };
    for (let x = 0; x < w; x += 2) { amostra(x, 0); amostra(x, h - 1); }
    for (let y = 0; y < h; y += 2) { amostra(0, y); amostra(w - 1, y); }
    const med = (a) => a.sort((p, q) => p - q)[a.length >> 1];
    const R = med(rs), G = med(gs), B = med(bs);
    const dist = (i) => { const dr = px[i] - R, dg = px[i + 1] - G, db = px[i + 2] - B; return Math.sqrt(dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11) * 1.7; };
    const T = tol, T2 = tol * 1.6;
    const vis = new Uint8Array(w * h), fila = new Int32Array(w * h); let ini = 0, fimq = 0;
    const push = (p) => { if (!vis[p] && dist(p * 4) < T2) { vis[p] = 1; fila[fimq++] = p; } };
    for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
    for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (ini < fimq) {
      const p = fila[ini++], x = p % w, y = (p / w) | 0, i = p * 4, dd = dist(i);
      px[i + 3] = dd <= T ? 0 : Math.min(px[i + 3], Math.round(255 * Math.min(1, (dd - T) / (T2 - T))));
      if (dd > T) continue; // borda suave: não espalha a partir daqui
      if (x > 0) push(p - 1); if (x < w - 1) push(p + 1); if (y > 0) push(p - w); if (y < h - 1) push(p + w);
    }
    g.putImageData(d, 0, 0);
  }
  /* --- remover fundo com IA (baixa um modelo grátis na primeira vez, precisa de internet) --- */
  let rmbg = null;
  async function removerFundoIA(src, aoProgresso) {
    if (!rmbg) rmbg = import('https://cdn.jsdelivr.net/npm/@imgly/background-removal@1/+esm');
    const mod = await rmbg;
    const blob = await (await fetch(src)).blob();
    const out = await mod.removeBackground(blob, { progress: (k, atual, total) => { if (aoProgresso && total) aoProgresso(Math.round(atual / total * 100)); } });
    return new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(out); });
  }

  /* --- editor de imagem: filtros, girar, espelhar, recortar e remover fundo --- */
  const FILTROS_PRONTOS = {
    original: { nome: 'Original', v: {} },
    vivo: { nome: 'Vivo', v: { contraste: 115, saturacao: 140 } },
    pb: { nome: 'P&B', v: { saturacao: 0, contraste: 115 } },
    sepia: { nome: 'Sépia', v: { sepia: 80 } },
    frio: { nome: 'Frio', v: { matiz: 15, saturacao: 110, brilho: 102 } },
    quente: { nome: 'Quente', v: { sepia: 30, saturacao: 125, brilho: 104 } },
    suave: { nome: 'Suave', v: { contraste: 88, brilho: 108, saturacao: 90 } },
    dramatico: { nome: 'Dramático', v: { contraste: 140, brilho: 92, saturacao: 80 } }
  };
  const PADRAO_F = { brilho: 100, contraste: 100, saturacao: 100, desfoque: 0, matiz: 0, sepia: 0 };
  const filtroCss = (f) => `brightness(${f.brilho}%) contrast(${f.contraste}%) saturate(${f.saturacao}%) hue-rotate(${f.matiz}deg) sepia(${f.sepia}%)${+f.desfoque ? ` blur(${f.desfoque}px)` : ''}`;
  async function editarImagem(src) {
    if (!src) return null;
    let base = await carregarImg(src); // imagem de trabalho (muda ao remover fundo)
    let temAlfa = /^data:image\/png/.test(src);
    const f = Object.assign({}, PADRAO_F);
    let giro = 0, espelho = false, corte = 'original', tolerancia = 40;
    return new Promise((res) => {
      const el = document.createElement('div');
      el.className = 'ocupado';
      el.innerHTML = `<div class="ocupado-box ed-img"><div class="gal-cab"><b>Editar imagem</b><button type="button" class="btn link pq" data-ei="cancelar">×</button></div>
<div class="ei-cols"><div class="ei-prev"><canvas id="ei-cv"></canvas></div>
<div class="ei-ctrl">
<div class="ei-presets">${Object.entries(FILTROS_PRONTOS).map(([k, p]) => `<button type="button" class="chip" data-pre="${k}">${esc(p.nome)}</button>`).join('')}</div>
${[['brilho', 'Brilho', 40, 160], ['contraste', 'Contraste', 40, 180], ['saturacao', 'Saturação', 0, 200], ['matiz', 'Cor (matiz)', -180, 180], ['sepia', 'Sépia', 0, 100], ['desfoque', 'Desfoque', 0, 10]].map(([k, t, mi, ma]) => `<label class="f"><span>${t}</span><input type="range" min="${mi}" max="${ma}" step="1" data-fx="${k}" value="${f[k]}"></label>`).join('')}
<div class="acoes"><button type="button" class="btn sec pq" data-ei="girar">↻ Girar</button><button type="button" class="btn sec pq" data-ei="espelhar">⇋ Espelhar</button>
<select data-ei-corte><option value="original">Formato original</option><option value="16:9">Recortar 16:9</option><option value="9:16">Recortar 9:16 (Reels)</option><option value="1:1">Recortar 1:1</option><option value="4:3">Recortar 4:3</option></select></div>
<div class="ei-fundo"><b>Remover fundo</b>
<div class="acoes"><button type="button" class="btn pq" data-ei="fundo-ia">Com IA (qualquer foto)</button><button type="button" class="btn sec pq" data-ei="fundo-liso">Fundo liso (rápido)</button></div>
<label class="f"><span>Tolerância do fundo liso</span><input type="range" min="8" max="110" value="40" data-ei-tol></label>
<small class="dica">“Com IA” baixa um modelo grátis na primeira vez (precisa de internet) e funciona em fotos com qualquer fundo. “Fundo liso” funciona sem internet, para fundo branco ou de uma cor só.</small></div>
<label class="chk"><input type="checkbox" data-ei-gal checked> Guardar também na galeria</label>
<div class="acoes"><button type="button" class="btn" data-ei="ok">✓ Aplicar</button><button type="button" class="btn sec" data-ei="cancelar">Cancelar</button><button type="button" class="btn link pq" data-ei="zerar">Desfazer tudo</button></div>
</div></div></div>`;
      document.body.appendChild(el);
      const cv = $('#ei-cv', el);
      const original = base;
      // monta a imagem final (tamanho real) ou a prévia (reduzida)
      const montar = (max) => {
        const w0 = base.naturalWidth || base.width, h0 = base.naturalHeight || base.height;
        let sx = 0, sy = 0, sw = w0, sh = h0;
        if (corte !== 'original') {
          const [a, b] = corte.split(':').map(Number); const alvoR = a / b;
          const rodado = giro % 180 !== 0; const r0 = rodado ? h0 / w0 : w0 / h0;
          const rr = rodado ? 1 / alvoR : alvoR;
          if (r0 > alvoR) { sw = rodado ? w0 : h0 * rr; sh = rodado ? w0 / rr : h0; } else { sw = rodado ? h0 * rr : w0; sh = rodado ? h0 : w0 / rr; }
          sw = Math.min(sw, w0); sh = Math.min(sh, h0); sx = (w0 - sw) / 2; sy = (h0 - sh) / 2;
        }
        const k = Math.min(1, max / Math.max(sw, sh));
        const rod = giro % 180 !== 0;
        const c = document.createElement('canvas');
        c.width = Math.round((rod ? sh : sw) * k); c.height = Math.round((rod ? sw : sh) * k);
        const g = c.getContext('2d');
        g.filter = filtroCss(f);
        g.translate(c.width / 2, c.height / 2); g.rotate(giro * Math.PI / 180); if (espelho) g.scale(-1, 1);
        g.drawImage(base, sx, sy, sw, sh, -sw * k / 2, -sh * k / 2, sw * k, sh * k);
        return c;
      };
      const prev = () => { const c = montar(620); cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0); cv.classList.toggle('xadrez', temAlfa); };
      prev();
      const sync = () => $$('[data-fx]', el).forEach((i) => { i.value = f[i.dataset.fx]; });
      el.addEventListener('input', (e) => {
        if (e.target.dataset.fx) { f[e.target.dataset.fx] = +e.target.value; prev(); }
        if (e.target.dataset.eiTol != null) tolerancia = +e.target.value;
      });
      el.addEventListener('change', (e) => { if (e.target.dataset.eiCorte != null) { corte = e.target.value; prev(); } });
      el.addEventListener('click', async (e) => {
        const pr = e.target.closest('[data-pre]');
        if (pr) { Object.assign(f, PADRAO_F, FILTROS_PRONTOS[pr.dataset.pre].v); sync(); prev(); return; }
        const b = e.target.closest('[data-ei]'); if (!b) return;
        const acao = b.dataset.ei;
        if (acao === 'cancelar') { el.remove(); res(null); return; }
        if (acao === 'girar') { giro = (giro + 90) % 360; prev(); return; }
        if (acao === 'espelhar') { espelho = !espelho; prev(); return; }
        if (acao === 'zerar') { base = original; Object.assign(f, PADRAO_F); giro = 0; espelho = false; corte = 'original'; temAlfa = /^data:image\/png/.test(src); $('[data-ei-corte]', el).value = 'original'; sync(); prev(); return; }
        if (acao === 'fundo-liso') {
          const c = document.createElement('canvas'); const k = Math.min(1, 1600 / Math.max(base.naturalWidth || base.width, base.naturalHeight || base.height));
          c.width = Math.round((base.naturalWidth || base.width) * k); c.height = Math.round((base.naturalHeight || base.height) * k);
          c.getContext('2d').drawImage(base, 0, 0, c.width, c.height);
          removerFundoLiso(c, tolerancia); base = c; temAlfa = true; prev(); toast('Fundo removido. Ajuste a tolerância e clique de novo se precisar (use “Desfazer tudo” para voltar).', '', 6000); return;
        }
        if (acao === 'fundo-ia') {
          const oc = ocupado('Removendo o fundo com IA…');
          try {
            const c0 = document.createElement('canvas'); c0.width = base.naturalWidth || base.width; c0.height = base.naturalHeight || base.height; c0.getContext('2d').drawImage(base, 0, 0);
            const out = await removerFundoIA(c0.toDataURL('image/png'), (p) => D.iaProgresso && D.iaProgresso(`Baixando e processando… ${p}%`));
            base = await carregarImg(out); temAlfa = true; prev(); toast('Fundo removido!');
          } catch (err) { console.warn(err); toast('Não consegui usar a IA de remover fundo (precisa de internet e de um navegador atualizado). Tente “Fundo liso”.', 'erro', 8000); }
          finally { oc.fim(); }
          return;
        }
        if (acao === 'ok') {
          const c = montar(1920);
          const url = temAlfa ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.9);
          if ($('[data-ei-gal]', el).checked) galeriaAdd(url, 'editada').catch(() => {});
          el.remove(); res(url);
        }
      });
    });
  }
  D.editarImagem = editarImagem;

  /* --- tela da galeria --- */
  async function telaFotos() {
    const fotos = await galeriaTodas();
    app.innerHTML = `<div class="pagina"><section class="painel">
<div class="painel-top"><div><h2>Galeria de fotos</h2><p class="sub">Suas imagens ficam guardadas neste navegador e aparecem no botão “Galeria” dos slides e dos vídeos. Dá para editar filtros e remover o fundo.</p></div>
<div class="acoes"><label class="btn">+ Enviar fotos<input type="file" hidden accept="image/*" multiple id="gal-up"></label></div></div>
${linksImagens('')}
<div class="gal-grade grande">${fotos.length ? fotos.map((f) => `<div class="gal-card" data-gid="${esc(f.id)}"><img src="${f.img}" alt="${esc(f.nome)}">
<div class="gal-acoes"><button class="btn pq" data-fa="editar">Editar</button><button class="btn sec pq" data-fa="baixar">Baixar</button><button class="btn link pq perigo" data-fa="apagar">Excluir</button></div></div>`).join('') : '<div class="vazio">Nenhuma foto ainda. Envie do computador ou copie uma imagem e aperte Ctrl + V nesta tela.</div>'}</div>
</section></div>`;
    const subir = async (files) => { for (const f of files) { try { await galeriaAdd(await comprimir(f, 1920, f.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.88), f.name); } catch (e) { toast('Não consegui abrir ' + f.name, 'erro'); } } telaFotos(); };
    $('#gal-up').addEventListener('change', (e) => subir(Array.from(e.target.files || [])));
    const colar = (e) => { if (telaAtual !== 'fotos') { document.removeEventListener('paste', colar); return; } const fs = Array.from((e.clipboardData && e.clipboardData.items) || []).filter((x) => /^image\//.test(x.type)).map((x) => x.getAsFile()); if (fs.length) { e.preventDefault(); subir(fs); } };
    document.addEventListener('paste', colar);
    app.onclick = async (e) => {
      const b = e.target.closest('[data-fa]'); if (!b) return;
      const card = b.closest('[data-gid]'); const f = fotos.find((x) => x.id === card.dataset.gid); if (!f) return;
      if (b.dataset.fa === 'apagar') { if (confirm('Excluir esta foto da galeria? Slides e vídeos que já usam a foto não mudam.')) { await Store.apagar(f.id); telaFotos(); } return; }
      if (b.dataset.fa === 'baixar') { baixar(`foto_${f.id}.${/^data:image\/png/.test(f.img) ? 'png' : 'jpg'}`, await (await fetch(f.img)).blob()); return; }
      if (b.dataset.fa === 'editar') { const n = await editarImagem(f.img); if (n) { f.img = n; await Store.gravar(f); telaFotos(); toast('Foto atualizada.'); } }
    };
  }

  /* --- músicas prontas, compostas pelo próprio site (livres para usar) --- */
  D.MUSICAS = {
    corporativo: { nome: 'Corporativo animado', bpm: 112, tom: 0, menor: false, prog: [0, 4, 5, 3], bateria: 'pop', lead: 'pluck' },
    calmo: { nome: 'Calmo e inspirador', bpm: 78, tom: 2, menor: false, prog: [5, 3, 0, 4], bateria: 'nenhuma', lead: 'piano' },
    alerta: { nome: 'Tensão / alerta', bpm: 118, tom: 9, menor: true, prog: [0, 0, 5, 4], bateria: 'tensa', lead: 'pulso' },
    pixel: { nome: 'Videogame 8-bit', bpm: 140, tom: 0, menor: false, prog: [0, 5, 3, 4], bateria: 'chip', lead: 'chip' },
    motivacional: { nome: 'Motivacional', bpm: 100, tom: 7, menor: false, prog: [0, 5, 3, 4], bateria: 'palmas', lead: 'piano' },
    lofi: { nome: 'Lo-fi tranquilo', bpm: 84, tom: 5, menor: false, prog: [1, 4, 0, 5], bateria: 'lofi', lead: 'piano' },
    epico: { nome: 'Épico / marcante', bpm: 92, tom: 2, menor: true, prog: [0, 5, 3, 4], bateria: 'tensa', lead: 'pulso' },
    suspense: { nome: 'Suspense', bpm: 70, tom: 9, menor: true, prog: [0, 0, 1, 0], bateria: 'nenhuma', lead: 'pulso' },
    alegre: { nome: 'Alegre / leve', bpm: 124, tom: 0, menor: false, prog: [0, 3, 4, 0], bateria: 'palmas', lead: 'pluck' },
    foco: { nome: 'Foco / neutro', bpm: 96, tom: 7, menor: false, prog: [0, 4, 5, 4], bateria: 'pop', lead: 'pluck' }
  };
  function wav(buf) {
    const ch = buf.numberOfChannels, sr = buf.sampleRate, n = buf.length, dados = new DataView(new ArrayBuffer(44 + n * ch * 2));
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) dados.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, 'RIFF'); dados.setUint32(4, 36 + n * ch * 2, true); ws(8, 'WAVEfmt '); dados.setUint32(16, 16, true); dados.setUint16(20, 1, true); dados.setUint16(22, ch, true);
    dados.setUint32(24, sr, true); dados.setUint32(28, sr * ch * 2, true); dados.setUint16(32, ch * 2, true); dados.setUint16(34, 16, true); ws(36, 'data'); dados.setUint32(40, n * ch * 2, true);
    const cs = []; for (let c = 0; c < ch; c++) cs.push(buf.getChannelData(c));
    let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const v = Math.max(-1, Math.min(1, cs[c][i])); dados.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7FFF, true); o += 2; }
    return new Blob([dados], { type: 'audio/wav' });
  }
  D.gerarMusica = async function (id) {
    const M = D.MUSICAS[id] || D.MUSICAS.corporativo;
    const sr = 22050, bat = 60 / M.bpm, compasso = bat * 4, voltas = M.bpm > 110 ? 4 : 2;
    const total = compasso * M.prog.length * voltas;
    const ctx = new OfflineAudioContext(2, Math.ceil(sr * total), sr);
    const mestre = ctx.createGain(); mestre.gain.value = 0.55;
    const comp = ctx.createDynamicsCompressor(); mestre.connect(comp); comp.connect(ctx.destination);
    const escala = M.menor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
    const hz = (semi) => 261.63 * Math.pow(2, (semi + M.tom - 12) / 12);
    const grau = (g, oit) => escala[((g % 7) + 7) % 7] + 12 * (Math.floor(g / 7) + (oit || 0));
    let sem = 7; const rnd = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
    const nota = (freq, t, dur, tipo, vol, ataque, pan) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner();
      o.type = tipo; o.frequency.value = freq;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (ataque || 0.01)); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      p.pan.value = pan || 0; o.connect(g); g.connect(p); p.connect(mestre); o.start(t); o.stop(t + dur + 0.05);
    };
    let ruidoBuf = ctx.createBuffer(1, sr, sr); { const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const ruido = (t, dur, vol, freq) => {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = ruidoBuf; f.type = 'highpass'; f.frequency.value = freq || 7000;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      s.connect(f); f.connect(g); g.connect(mestre); s.start(t); s.stop(t + dur + 0.02);
    };
    const bumbo = (t, vol) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18); g.gain.setValueAtTime(vol || 0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(g); g.connect(mestre); o.start(t); o.stop(t + 0.32); };
    for (let v = 0; v < voltas; v++) {
      M.prog.forEach((g0, ci) => {
        const t0 = (v * M.prog.length + ci) * compasso;
        const acorde = [grau(g0), grau(g0 + 2), grau(g0 + 4)];
        // base (pad)
        acorde.forEach((s, k) => nota(hz(s), t0, compasso * 1.02, M.lead === 'chip' ? 'square' : 'triangle', M.lead === 'chip' ? 0.025 : 0.06, compasso * 0.25, (k - 1) * 0.4));
        // baixo
        for (let b = 0; b < 4; b++) if (M.lead !== 'piano' || b % 2 === 0) nota(hz(grau(g0) - 24), t0 + b * bat, bat * (M.lead === 'pulso' ? 0.45 : 0.9), M.lead === 'chip' ? 'square' : 'sine', M.lead === 'chip' ? 0.05 : 0.22, 0.01);
        if (M.lead === 'pulso') for (let b = 0; b < 8; b++) nota(hz(grau(g0) - 12), t0 + b * bat / 2, bat * 0.4, 'sawtooth', 0.035, 0.005);
        // melodia / arpejo
        const passos = M.lead === 'piano' ? 4 : 8;
        for (let n = 0; n < passos; n++) {
          if (M.lead === 'piano' && rnd() < 0.25 && n) continue;
          const g = g0 + [0, 2, 4, 7, 4, 2, 9, 4][(n + v + ci) % 8] + (rnd() < 0.2 ? 1 : 0);
          const t = t0 + n * compasso / passos;
          if (M.lead === 'pluck') nota(hz(grau(g, 1)), t, bat * 0.5, 'triangle', 0.08, 0.004, 0.25);
          else if (M.lead === 'piano') { nota(hz(grau(g, 1)), t, bat * 1.6, 'sine', 0.12, 0.006, -0.15); nota(hz(grau(g, 2)), t, bat * 0.8, 'sine', 0.025, 0.006, -0.15); }
          else if (M.lead === 'chip') nota(hz(grau(g, 1)), t, bat * 0.42, 'square', 0.045, 0.002, 0.1);
          else if (M.lead === 'pulso' && n % 2 === 0) nota(hz(grau(g, 1)), t, bat * 0.9, 'triangle', 0.05, 0.02, 0.2);
        }
        // bateria
        for (let b = 0; b < 4; b++) {
          const t = t0 + b * bat;
          if (M.bateria === 'pop') { if (b % 2 === 0) bumbo(t); else ruido(t, 0.18, 0.35, 1500); ruido(t, 0.04, 0.12); ruido(t + bat / 2, 0.04, 0.08); }
          else if (M.bateria === 'palmas') { if (b === 0 || b === 2) bumbo(t, 0.7); if (b % 2) { ruido(t, 0.12, 0.3, 1200); ruido(t + 0.012, 0.1, 0.2, 1200); } }
          else if (M.bateria === 'tensa') { bumbo(t, 0.8); if (b === 3) ruido(t + bat / 2, 0.3, 0.25, 900); ruido(t + bat / 2, 0.03, 0.08); }
          else if (M.bateria === 'chip') { if (b % 2 === 0) bumbo(t, 0.5); else ruido(t, 0.08, 0.22, 3000); ruido(t + bat / 2, 0.02, 0.1, 9000); }
          else if (M.bateria === 'lofi') { if (b === 0 || (b === 2 && rnd() < 0.6)) bumbo(t, 0.55); if (b % 2) ruido(t, 0.16, 0.18, 1800); ruido(t + bat * 0.55, 0.03, 0.05); }
        }
      });
    }
    const buf = await ctx.startRendering();
    const blob = wav(buf);
    return new Promise((r) => { const fr = new FileReader(); fr.onload = () => r({ url: fr.result, nome: M.nome + ' (ANIMADOS, livre)' }); fr.readAsDataURL(blob); });
  };
  const LINKS_MUSICA = `<div class="links-img"><span>Mais músicas grátis:</span><a href="https://www.youtube.com/audiolibrary" target="_blank" rel="noopener">Biblioteca de Áudio do YouTube</a><a href="https://pixabay.com/pt/music/" target="_blank" rel="noopener">Pixabay Music</a><a href="https://freemusicarchive.org/" target="_blank" rel="noopener">Free Music Archive</a></div>
<small class="dica">Baixe a música no site e envie aqui. Não é possível puxar música direto do YouTube: só as da Biblioteca de Áudio têm uso liberado.</small>`;

  D._store = Store; // usado nos testes
})();
