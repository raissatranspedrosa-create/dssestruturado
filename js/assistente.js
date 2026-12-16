/* =========================================================
   ASSISTENTE SSMA (sem internet): monta DSS, apresentações, falas,
   quiz e cenas a partir da base de conhecimento do site.
   Funciona em qualquer computador, na hora e sem limite.
   ========================================================= */
(function () {
  const D = (window.DSS = window.DSS || {});
  const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const tem = (s) => s != null && String(s).trim() !== '';
  const blc = (icone, titulo, texto) => ({ icone: icone || '', titulo: titulo || '', texto: texto || '' });

  /* gerador de números pseudoaleatórios (para variar as versões) */
  function sorteio(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  /* ---------------- entender o pedido ---------------- */
  const GENERICAS = ['motorista', 'motoristas', 'dirigir', 'estrada', 'rodovia', 'transito', 'carga', 'cliente', 'operacao', 'saude', 'seguranca', 'caminhao', 'condução', 'conducao', 'conduzir', 'comida', 'protecao', 'produto perigoso', 'produtos perigosos', 'emergencia', 'ocorrencia', 'acidente', 'exame', 'agua', 'tanque', 'curva', 'curvas', 'mao', 'maos', 'freio', 'freios', 'ferramenta', 'ferramentas', 'patio', 'escada', 'queda'];
  function pontos(t, texto) {
    let n = 0;
    t.palavras.forEach((w) => {
      const k = norm(w).trim();
      if (!k || texto.indexOf(k) < 0) return;
      n += GENERICAS.includes(k) ? 1 : k.length + (k.indexOf(' ') > 0 ? 6 : 0);
    });
    if (texto.indexOf(norm(t.nome)) >= 0) n += 20;
    return n;
  }
  D.acharTema = function (pedido) {
    const todo = ' ' + norm(pedido) + ' ';
    const foco = ' ' + norm(extrairTema(pedido)) + ' ';
    let melhor = null, nota = 0;
    D.BASE_SSMA.forEach((t) => {
      const n = 3 * pontos(t, foco) + pontos(t, todo);
      if (n > nota) { nota = n; melhor = t; }
    });
    return nota >= 12 ? melhor : null;
  };
  function extrairTema(pedido) {
    let t = String(pedido || '').replace(/\s+/g, ' ').trim();
    t = t.replace(/\b\d+\s*slides?\b/gi, '').replace(/[,.;:]\s*$/, '');
    const m = /\b(?:sobre|de|do|da|tema|assunto)\s+(.+)/i.exec(t.replace(/^(?:fa[çc]a|crie|monte|gere|quero)\s+(?:uma?|o|a)?\s*/i, '').replace(/^(?:dss|apresenta[çc][aã]o|treinamento|palestra|di[aá]logo de seguran[çc]a)\s*/i, ''));
    if (m) t = m[1];
    t = t.split(/\s+(?:para|pra|com foco|focad[oa]|voltad[oa])\s+/i)[0].trim();
    t = t.replace(/^(?:o|a|os|as)\s+/i, '').slice(0, 80);
    return t ? t.charAt(0).toUpperCase() + t.slice(1) : 'Segurança no trabalho';
  }
  const qtdDoPedido = (pedido) => { const m = /(\d+)\s*slides?/i.exec(pedido || ''); return m ? +m[1] : 0; };

  /* ---------------- montar os slides a partir do tema ---------------- */
  function candidatos(T, livre) {
    const S = (formato, o) => Object.assign({ formato }, o);
    const sinais = S('cards', { titulo: T.sinais[0], blocos: T.sinais[1].map((b) => blc(b[0], b[1], b[2])) });
    const passos = S('passos', { titulo: T.passos[0], blocos: T.passos[1].map((b) => blc('', b[0], b[1])) });
    const certo = S('duas_colunas', { titulo: 'Certo × Errado', blocos: [blc('', 'Certo', T.certo.join('\n')), blc('', 'Errado', T.errado.join('\n'))] });
    const dicas = S('lista', { titulo: T.dicas[0], frase: T.dicas[1].join('\n') });
    const numero = S('numero', { titulo: T.num[0], legenda: T.num[1], unidade: T.num[2] || '', numero: '' });
    const graf = S('grafico', { titulo: T.graf[0], itens: T.graf[1].map((r) => ({ rotulo: r, valor: '' })) });
    const comp = S('cards', { titulo: 'Nosso compromisso', blocos: T.comp.map((b) => blc(b[0], b[1], b[2])) });
    const msg = S('mensagem', { sobretitulo: 'Mensagem principal', frase: T.msg });
    if (!livre) {
      return [
        S('cards', { titulo: 'Objetivo de hoje', blocos: [blc('escudo', 'Objetivo', T.obj)] }),
        S('foto', { titulo: T.risco[0], frase: T.risco[1] }),
        sinais, passos, numero, certo, dicas, msg, graf, comp
      ];
    }
    return [
      S('secao', { titulo: 'Por que falar disso', frase: T.obj }),
      S('texto_imagem', { titulo: T.risco[0], frase: T.risco[1] + ' ' + T.obj }),
      sinais,
      S('secao', { titulo: 'Como fazer certo', frase: T.passos[0] }),
      Object.assign({}, passos, { formato: 'linha_tempo' }),
      certo, dicas, numero, graf,
      S('secao', { titulo: 'Compromisso', frase: T.msg }),
      comp, msg
    ];
  }
  /* evita o mesmo formato em sequência, trocando a ordem quando precisar */
  function semRepetir(lista) {
    for (let i = 1; i < lista.length; i++) {
      if (lista[i].formato === lista[i - 1].formato) {
        const j = lista.findIndex((x, k) => k > i && x.formato !== lista[i - 1].formato && (!lista[i + 1] || x.formato !== lista[i + 1].formato));
        if (j > 0) { const t = lista[j]; lista[j] = lista[i]; lista[i] = t; }
      }
    }
    return lista;
  }
  function embaralharQuiz(quiz, rnd) {
    return quiz.slice(0, 3).map((q) => {
      const alts = q.slice(1, 5);
      const pos = Math.floor(rnd() * 4);
      const erradas = alts.slice(1);
      const final = erradas.slice(); final.splice(pos, 0, alts[0]);
      return { pergunta: q[0], alternativas: final.map((a) => (/[.!?]$/.test(a) ? a : a + '.')), correta: pos };
    });
  }

  D.assistenteGerar = function (pedido, base) {
    const livre = base.modo === 'livre';
    const rnd = sorteio(Date.now());
    const achado = D.acharTema(pedido);
    const T = achado || D.temaGenerico(extrairTema(pedido));
    const n = norm(pedido);
    let tipo = base.tipo && base.tipo !== 'auto' ? base.tipo : T.tipo;
    if (!base.tipo || base.tipo === 'auto') {
      if (/violac|telemetria/.test(n)) tipo = 'violacao';
      else if (/campanha/.test(n)) tipo = 'campanha';
      else if (/licao aprendida|licao|boletim/.test(n)) tipo = 'licao';
    }
    let lista = candidatos(T, livre).map((s) => JSON.parse(JSON.stringify(s)));
    // pequenas variações a cada geração
    if (!livre && rnd() > 0.5) { const m = lista.splice(lista.findIndex((s) => s.formato === 'mensagem'), 1)[0]; lista.splice(1, 0, m); }
    if (rnd() > 0.5) { const iS = lista.findIndex((s) => s.formato === 'cards' && s.titulo === T.sinais[0]); if (iS >= 0) lista[iS] = { formato: 'lista', titulo: T.sinais[0], frase: T.sinais[1].map((b) => `${b[1]}: ${b[2].charAt(0).toLowerCase() + b[2].slice(1).replace(/\.$/, '')}`).join('\n') }; }
    if (!livre && tipo === 'violacao') lista.splice(1, 0, { formato: 'violacoes', titulo: 'Violações por filial' }, { formato: 'naoanunciadas', titulo: 'Não Anunciadas' });
    if (!livre && tipo === 'licao') lista.splice(1, 0, { formato: 'anexo', anexoTipo: 'licao', titulo: 'Lição aprendida' });
    const qtd = +base.qtd || qtdDoPedido(pedido) || (livre ? 12 : 8);
    const max = livre ? lista.length : D.LIMITES.slides - 2;
    lista = lista.slice(0, Math.max(3, Math.min(qtd, max)));
    if (!livre && !lista.some((s) => s.formato === 'mensagem')) lista[lista.length - 1] = { formato: 'mensagem', sobretitulo: 'Mensagem principal', frase: T.msg };
    lista = semRepetir(lista);

    const dados = Object.assign({}, base, { tema: T.nome, objetivo: T.obj, mensagem: T.msg, tipo: livre ? 'livre' : tipo });
    if (livre) {
      dados.subtitulo = T.msg; dados.categoria = dados.categoria || 'Treinamento';
      if (!base.visual || base.visual === 'auto') dados.visual = { saude: 'saude', procedimento: 'corporativo', comportamental: 'corporativo' }[T.tipo] || 'corporativo';
    }
    delete dados.qtd; delete dados.publico;
    const p = D.normalizarProjeto(Object.assign({ modo: livre ? 'livre' : 'dss' }, dados));
    p.slides = lista.map((s) => D.novoSlide(s.formato, s));
    p.quiz = embaralharQuiz(T.quiz, rnd);
    p.capaFala = D.sugestaoFala(p, 0);
    p.slides.forEach((s, k) => { s.fala = D.sugestaoFala(p, k + 1); });
    p.fimFala = D.sugestaoFala(p, p.slides.length + 1);
    p.geradoPorAssistente = true;
    p._foraDaBase = !achado;
    return p;
  };

  /* ---------------- refazer um slide (trocar a forma de apresentar) ---------------- */
  const ITEM = ['cards', 'lista', 'passos', 'linha_tempo'];
  D.assistenteRefazer = function (p, idx, instrucao) {
    const s = JSON.parse(JSON.stringify(p.slides[idx]));
    const ins = norm(instrucao);
    let itens = [];
    if (['cards', 'passos', 'linha_tempo'].includes(s.formato)) itens = s.blocos.map((b) => ({ t: b.titulo, x: b.texto, i: b.icone }));
    else if (s.formato === 'lista') itens = String(s.frase || '').split('\n').filter(tem).map((l) => { const [a, ...r] = l.split(':'); return { t: a.trim(), x: r.join(':').trim() }; });
    else if (s.formato === 'duas_colunas') itens = s.blocos.map((b) => ({ t: b.titulo, x: String(b.texto || '').split('\n').join('; ') }));
    if (/curt|resum|menor|menos/.test(ins)) itens = itens.map((it) => ({ t: it.t, x: String(it.x || '').split(/[.;]/)[0].split(' ').slice(0, 8).join(' '), i: it.i }));
    const vizinhos = [p.slides[idx - 1], p.slides[idx + 1]].filter(Boolean).map((x) => x.formato);
    let alvo = /lista|topico|t[oó]pico/.test(ins) ? 'lista' : /passo|etapa/.test(ins) ? 'passos' : /card|bloco|cart/.test(ins) ? 'cards' : /tempo|cronograma/.test(ins) ? 'linha_tempo' : '';
    if (!itens.length) {
      // formatos sem itens: alterna entre formas equivalentes
      const troca = { foto: 'texto_imagem', texto_imagem: 'mensagem', mensagem: 'foto', secao: 'mensagem', imagem: 'foto' };
      if (!troca[s.formato]) return null;
      s.formato = troca[s.formato];
      if (s.formato === 'mensagem' && !tem(s.frase)) s.frase = s.titulo;
      return D.normalizar(s);
    }
    if (!alvo) {
      const pos = ITEM.indexOf(s.formato);
      for (let k = 1; k <= ITEM.length; k++) { const c = ITEM[(pos + k + ITEM.length) % ITEM.length]; if (c !== s.formato && !vizinhos.includes(c)) { alvo = c; break; } }
      alvo = alvo || 'lista';
    }
    const novo = { id: s.id, formato: alvo, titulo: s.titulo, sobretitulo: s.sobretitulo, fala: s.fala };
    if (alvo === 'lista') novo.frase = itens.map((it) => (tem(it.x) ? `${it.t}: ${it.x}` : it.t)).join('\n');
    else novo.blocos = itens.slice(0, alvo === 'linha_tempo' ? 6 : 4).map((it) => blc(alvo === 'cards' ? it.i || 'check' : '', it.t, it.x));
    return D.normalizar(novo);
  };

  /* ---------------- quiz, falas e cenas ---------------- */
  D.assistenteQuiz = function (p) {
    const T = D.acharTema([p.tema, p.objetivo, p.mensagem].join(' '));
    return T ? embaralharQuiz(T.quiz, sorteio(Date.now())) : D.sugerirQuiz(p);
  };
  D.assistenteFalas = function (p) {
    return { capa: D.sugestaoFala(p, 0), falas: p.slides.map((_, k) => D.sugestaoFala(p, k + 1)), fim: D.sugestaoFala(p, p.slides.length + 1) };
  };
  D.assistenteCenas = function (pedido) {
    const T = D.acharTema(pedido) || D.temaGenerico(extrairTema(pedido));
    const curto = (t, n) => String(t || '').split(' ').slice(0, n || 9).join(' ').replace(/[,;:]$/, '');
    const cenas = [
      D.novaCena('abertura', { titulo: T.nome, texto: 'Diálogo de Segurança', duracao: 4 }),
      D.novaCena('estrada', { titulo: curto(T.risco[0]), texto: curto(T.risco[1], 12), duracao: 5 }),
      D.novaCena('alerta', { titulo: T.sinais[0], texto: T.sinais[1].map((b) => b[1]).join(' · '), duracao: 4 }),
      D.novaCena('lista', { titulo: T.passos[0], texto: T.passos[1].map((b) => b[0]).join('\n'), duracao: 6 }),
      D.novaCena('proibido', { icone: T.id === 'celular' ? 'celular' : T.id === 'alcool' ? 'proibido' : T.id === 'incendio' ? 'fogo' : 'alerta', titulo: 'Não faça', texto: curto(T.errado[0], 10), duracao: 4 }),
      D.novaCena('icone', { icone: (T.comp[0] && T.comp[0][0]) || 'escudo', titulo: T.comp[0][1], texto: T.comp[0][2], duracao: 4 }),
      D.novaCena('frase', { texto: T.msg, duracao: 4 }),
      D.novaCena('encerramento', { titulo: 'Segurança em primeiro lugar', texto: T.comp[1] ? T.comp[1][1] : '', duracao: 4 })
    ];
    return { tema: T.nome, cenas };
  };
  D.temasConhecidos = () => D.BASE_SSMA.map((t) => t.nome);
})();
