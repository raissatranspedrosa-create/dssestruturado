/* =========================================================
   MODELO DE DADOS, MODELOS DE DSS, EXEMPLOS E VALIDAÇÃO
   (nenhum dado real aqui: só textos genéricos de exemplo)
   ========================================================= */
(function () {
  const D = (window.DSS = window.DSS || {});

  D.MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
    'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  D.TIPOS = {
    comportamental: 'Comportamental',
    saude: 'Saúde',
    campanha: 'Campanha',
    licao: 'Lição aprendida',
    violacao: 'Violação',
    procedimento: 'Procedimento'
  };

  D.FORMATOS = {
    foto: 'Foto de impacto',
    cards: 'Cards',
    numero: 'Número em destaque',
    grafico: 'Gráfico de barras',
    passos: 'Passo a passo',
    mensagem: 'Frase de destaque',
    anexo: 'Documento (lição aprendida / boletim)',
    violacoes: 'Violações por filial',
    naoanunciadas: 'Não Anunciadas'
  };

  D.ANEXO_TIPOS = { licao: 'Lição aprendida', boletim: 'Boletim do cliente', outro: 'Documento' };

  D.ICONE_NOMES = {
    '': 'Sem ícone', alerta: 'Alerta', placa: 'Placa de risco', caminhao: 'Caminhão',
    capacete: 'Capacete / EPI', mao: 'Mão (pare)', olho: 'Atenção', relogio: 'Relógio',
    agua: 'Água', coracao: 'Saúde', check: 'Certo', proibido: 'Proibido', telefone: 'Telefone',
    fogo: 'Fogo', cone: 'Cone', celular: 'Celular', escudo: 'Proteção', pessoa: 'Pessoa'
  };

  D.LIMITES = { slides: 15, blocos: 4, palavras: 40, itensGrafico: 6, tipos: 6, filiais: 5, desvios: 3 };

  D.COR_PADRAO = '#FF5800';

  D.uid = function (pref) {
    return (pref || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  };

  const bloco = (o) => Object.assign({ icone: '', titulo: '', texto: '' }, o || {});
  const item = (o) => Object.assign({ rotulo: '', valor: '' }, o || {});

  const TIPOS_VIOLACAO_SUGERIDOS = ['Excesso de velocidade', 'Freada brusca', 'Parada não autorizada',
    'Desvio de rota', 'Jornada excedida'];

  /* Garante que o slide tem todos os campos (útil ao trocar formato ou abrir arquivo antigo) */
  D.normalizar = function (s) {
    const base = {
      id: D.uid('s'), formato: 'cards', sobretitulo: '', titulo: '', frase: '', foto: '',
      blocos: [], numero: '', unidade: '', legenda: '', itens: [], anexo: '', anexoTipo: 'licao',
      tipos: [], filiais: [], na: { realizadas: '', conformes: '', desvio: '', desvios: ['', '', ''] },
      fala: '', semFala: false
    };
    s = Object.assign(base, s || {});
    s.blocos = (s.blocos || []).map(bloco);
    s.itens = (s.itens || []).map(item);
    s.na = Object.assign({ realizadas: '', conformes: '', desvio: '', desvios: [] }, s.na || {});
    while (s.na.desvios.length < D.LIMITES.desvios) s.na.desvios.push('');
    if (s.formato === 'cards' && !s.blocos.length) s.blocos = [bloco(), bloco(), bloco()];
    if (s.formato === 'passos' && !s.blocos.length) s.blocos = [bloco(), bloco(), bloco()];
    if (s.formato === 'grafico' && !s.itens.length) s.itens = [item(), item(), item()];
    if (s.formato === 'violacoes') {
      if (!s.tipos.length) s.tipos = TIPOS_VIOLACAO_SUGERIDOS.slice();
      if (!s.filiais.length) s.filiais = [{ nome: '', qtds: [] }, { nome: '', qtds: [] }];
      if (!s.titulo) s.titulo = 'Violações por filial';
    }
    if (s.formato === 'naoanunciadas' && !s.titulo) s.titulo = 'Não Anunciadas';
    s.filiais = (s.filiais || []).map((f) => {
      f = Object.assign({ nome: '', qtds: [] }, f);
      while (f.qtds.length < s.tipos.length) f.qtds.push('');
      f.qtds.length = s.tipos.length;
      return f;
    });
    return s;
  };

  D.novoSlide = function (formato, extra) {
    const s = Object.assign({ formato }, extra || {});
    if (typeof s.blocos === 'number') {
      const n = s.blocos; s.blocos = []; for (let i = 0; i < n; i++) s.blocos.push(bloco());
    }
    return D.normalizar(s);
  };

  D.normalizarProjeto = function (p) {
    p = Object.assign({
      id: D.uid('dss'), criadoEm: new Date().toISOString(), atualizadoEm: new Date().toISOString(),
      semana: { n: '', mes: '', ano: '' }, tema: '', tipo: 'comportamental', objetivo: '', mensagem: '',
      corAcento: '', logo: '', fotoCapa: '',
      contato: { setor: 'SSMA Corporativo', telefone: '', email: '' }, slides: []
    }, p || {});
    p.semana = Object.assign({ n: '', mes: '', ano: '' }, p.semana || {});
    p.contato = Object.assign({ setor: 'SSMA Corporativo', telefone: '', email: '' }, p.contato || {});
    p.slides = (p.slides || []).map(D.normalizar);
    return p;
  };

  const objetivoSlide = (p, titulo) => ['cards', {
    titulo: titulo || 'Objetivo desta DSS',
    blocos: [bloco({ icone: 'escudo', titulo: 'Objetivo', texto: p.objetivo || '' })]
  }];
  const mensagemSlide = (p, sobre) => ['mensagem', { sobretitulo: sobre || 'Mensagem principal', frase: p.mensagem || '' }];

  /* Estrutura inicial de cada tipo de DSS (só títulos; o conteúdo é do usuário) */
  D.MODELOS = {
    comportamental: (p) => [
      objetivoSlide(p),
      mensagemSlide(p),
      ['foto', { titulo: 'O risco no dia a dia' }],
      ['passos', { titulo: 'Como fazer certo', blocos: 3 }],
      ['numero', { titulo: 'O que os números mostram' }],
      ['cards', { titulo: 'Nosso compromisso desta semana', blocos: 2 }]
    ],
    saude: (p) => [
      objetivoSlide(p),
      ['foto', { titulo: 'Por que falar disso?' }],
      ['numero', { titulo: 'Você sabia?' }],
      ['cards', { titulo: 'Sinais de alerta', blocos: 3 }],
      ['passos', { titulo: 'O que fazer', blocos: 3 }],
      mensagemSlide(p)
    ],
    campanha: (p) => [
      mensagemSlide(p, 'Campanha'),
      objetivoSlide(p, 'Sobre a campanha'),
      ['foto', { titulo: 'Por que participar' }],
      ['passos', { titulo: 'Como participar', blocos: 3 }],
      ['numero', { titulo: 'Nossa meta' }],
      ['cards', { titulo: 'Conte com a gente', blocos: 2 }]
    ],
    licao: (p) => [
      objetivoSlide(p, 'O que vamos aprender'),
      ['anexo', { anexoTipo: 'licao', titulo: 'Lição aprendida' }],
      ['cards', { titulo: 'O que aconteceu', blocos: [bloco({ titulo: 'Fato' }), bloco({ titulo: 'Causa' }), bloco({ titulo: 'Consequência' })] }],
      ['passos', { titulo: 'O que muda a partir de agora', blocos: 3 }],
      mensagemSlide(p)
    ],
    violacao: (p) => [
      objetivoSlide(p),
      ['violacoes', {}],
      ['grafico', { titulo: 'Tipos mais frequentes' }],
      ['naoanunciadas', {}],
      ['passos', { titulo: 'Como evitar novas violações', blocos: 3 }],
      mensagemSlide(p)
    ],
    procedimento: (p) => [
      objetivoSlide(p, 'Quando este procedimento se aplica'),
      ['foto', { titulo: 'O risco envolvido' }],
      ['passos', { titulo: 'Passo a passo', blocos: 4 }],
      ['cards', { titulo: 'Atenção', blocos: 3 }],
      mensagemSlide(p)
    ]
  };

  D.novoProjeto = function (dados) {
    const p = D.normalizarProjeto({
      semana: dados.semana, tema: dados.tema, tipo: dados.tipo, objetivo: dados.objetivo,
      mensagem: dados.mensagem, corAcento: dados.corAcento || '',
      logo: dados.logo || '', contato: dados.contato
    });
    const modelo = D.MODELOS[p.tipo] || D.MODELOS.comportamental;
    p.slides = modelo(p).map(([f, extra]) => D.novoSlide(f, extra));
    return p;
  };

  /* ---------------- EXEMPLOS (textos genéricos, sem números) ---------------- */
  const B = (icone, titulo, texto) => bloco({ icone, titulo, texto });
  D.EXEMPLOS = [
    {
      tema: 'Direção defensiva em dias de chuva', tipo: 'comportamental', corAcento: '',
      objetivo: 'Reforçar atitudes que reduzem o risco de acidente com a pista molhada.',
      mensagem: 'Na chuva, quem chega primeiro não é quem corre mais. É quem chega.',
      slides: [
        ['cards', { titulo: 'Objetivo desta DSS', blocos: [B('escudo', 'Objetivo', 'Reforçar atitudes que reduzem o risco de acidente com a pista molhada.')] }],
        ['mensagem', { sobretitulo: 'Mensagem principal', frase: 'Na chuva, quem chega primeiro não é quem corre mais. É quem chega.' }],
        ['foto', { titulo: 'Pista molhada muda tudo', frase: 'O veículo precisa de mais espaço para frear, e a carga perigosa exige ainda mais controle.' }],
        ['passos', { titulo: 'Como dirigir com segurança na chuva', blocos: [
          B('', 'Reduza a velocidade', 'Ajuste ao limite da via e às condições da pista.'),
          B('', 'Aumente a distância', 'Mais espaço do veículo da frente.'),
          B('', 'Faróis acesos', 'Veja e seja visto, mesmo de dia.'),
          B('', 'Pare em local seguro', 'Se a visibilidade cair, saia da pista com segurança.')] }],
        ['numero', { titulo: 'Ocorrências em dias de chuva', legenda: 'ocorrências registradas no período' }],
        ['cards', { titulo: 'Compromisso da semana', blocos: [
          B('celular', 'Atenção total', 'Celular guardado e foco na estrada.'),
          B('relogio', 'Sem pressa', 'Atraso se recupera. Vida, não.')] }]
      ]
    },
    {
      tema: 'Hidratação e calor na estrada', tipo: 'saude', corAcento: '#0097A7',
      objetivo: 'Mostrar como o calor afeta o corpo e a atenção ao volante.',
      mensagem: 'Cuidar do corpo também é cuidar da viagem.',
      slides: [
        ['cards', { titulo: 'Objetivo desta DSS', blocos: [B('escudo', 'Objetivo', 'Mostrar como o calor afeta o corpo e a atenção ao volante.')] }],
        ['foto', { titulo: 'Calor também é risco', frase: 'Pouca água no corpo causa cansaço, dor de cabeça e queda de atenção.' }],
        ['numero', { titulo: 'Você sabia?', unidade: 'litros', legenda: 'de água por dia: confirme a quantidade ideal com seu médico' }],
        ['cards', { titulo: 'Sinais de alerta', blocos: [
          B('agua', 'Sede e boca seca', 'O corpo já está pedindo água.'),
          B('relogio', 'Cansaço fora do normal', 'Atenção e reflexos ficam mais lentos.'),
          B('alerta', 'Tontura ou dor de cabeça', 'Pare e se hidrate em local seguro.')] }],
        ['passos', { titulo: 'O que fazer', blocos: [
          B('', 'Beba água aos poucos', 'Não espere sentir sede.'),
          B('', 'Leve sua garrafa', 'Reabasteça nas paradas.'),
          B('', 'Faça pausas', 'Descanse à sombra, em local fresco.'),
          B('', 'Passou mal?', 'Pare em local seguro e peça ajuda.')] }],
        ['mensagem', { sobretitulo: 'Mensagem principal', frase: 'Cuidar do corpo também é cuidar da viagem.' }]
      ]
    },
    {
      tema: 'Fim de ano sem acidentes', tipo: 'campanha', corAcento: '#2E7D32',
      objetivo: 'Manter a atenção máxima no período de maior movimento nas estradas.',
      mensagem: 'A melhor entrega de fim de ano é voltar para casa.',
      slides: [
        ['mensagem', { sobretitulo: 'Campanha', frase: 'A melhor entrega de fim de ano é voltar para casa.' }],
        ['cards', { titulo: 'Sobre a campanha', blocos: [B('escudo', 'Objetivo', 'Manter a atenção máxima no período de maior movimento nas estradas.')] }],
        ['foto', { titulo: 'Estradas mais cheias', frase: 'Mais veículos, mais pressa e mais distração ao redor.' }],
        ['passos', { titulo: 'Como participar', blocos: [
          B('', 'Planeje a rota', 'Confira paradas e horários antes de sair.'),
          B('', 'Respeite as pausas', 'Descanso faz parte da jornada.'),
          B('', 'Relate desvios', 'Viu um risco? Avise o SSMA.')] }],
        ['numero', { titulo: 'Nossa meta', legenda: 'acidentes no período da campanha' }],
        ['cards', { titulo: 'Conte com a gente', blocos: [
          B('telefone', 'Fale com o SSMA', 'Dúvidas e relatos pelos canais da empresa.'),
          B('mao', 'Direito de recusa', 'Em risco grave, pare e comunique.')] }]
      ]
    }
  ];

  D.projetoDeExemplo = function (ex, semana) {
    const p = D.normalizarProjeto({
      tema: ex.tema, tipo: ex.tipo, objetivo: ex.objetivo, mensagem: ex.mensagem, corAcento: ex.corAcento,
      semana: semana || { n: '', mes: '', ano: '' }
    });
    p.slides = ex.slides.map(([f, extra]) => D.novoSlide(f, JSON.parse(JSON.stringify(extra))));
    return p;
  };

  /* ---------------- CONTAGEM E VALIDAÇÃO ---------------- */
  const palavras = (t) => String(t || '').trim().split(/\s+/).filter(Boolean).length;

  D.palavrasDoSlide = function (s) {
    let t = [s.frase];
    if (['cards', 'passos'].includes(s.formato)) s.blocos.forEach((b) => t.push(b.titulo, b.texto));
    if (s.formato === 'numero') t.push(s.legenda);
    if (s.formato === 'grafico') s.itens.forEach((i) => t.push(i.rotulo));
    if (s.formato === 'naoanunciadas') t.push(...s.na.desvios);
    if (['violacoes', 'anexo'].includes(s.formato)) t = [];
    return t.reduce((n, x) => n + palavras(x), 0);
  };

  D.ehNumero = (v) => /^\s*-?\d{1,3}(\.\d{3})*(,\d+)?\s*%?\s*$|^\s*-?\d+([.,]\d+)?\s*%?\s*$/.test(String(v || ''));

  /* Retorna lista de avisos: {nivel: 'erro'|'aviso'|'info', slide: índice (0 = capa) ou null, msg} */
  D.validar = function (p) {
    const av = [];
    const total = p.slides.length + 2;
    if (total > D.LIMITES.slides) {
      av.push({ nivel: 'erro', slide: null, msg: `A DSS tem ${total} slides (contando capa e encerramento). O máximo é ${D.LIMITES.slides}: remova ${total - D.LIMITES.slides}.` });
    }
    if (!p.semana.n || p.semana.mes === '' || !p.semana.ano) av.push({ nivel: 'aviso', slide: 0, msg: 'Preencha a semana, o mês e o ano do DSS (aparecem no rodapé).' });
    if (!p.tema) av.push({ nivel: 'aviso', slide: 0, msg: 'A capa está sem tema.' });
    if (!p.logo) av.push({ nivel: 'info', slide: 0, msg: 'Sem logo: envie o logo na capa para ele aparecer no rodapé.' });
    let naCount = 0;
    p.slides.forEach((s, k) => {
      const n = k + 1; // índice no conjunto completo (0 = capa)
      const w = D.palavrasDoSlide(s);
      if (w > D.LIMITES.palavras) av.push({ nivel: 'aviso', slide: n, msg: `Slide ${n + 1}: ${w} palavras. Tente ficar perto de ${D.LIMITES.palavras} (uma mensagem por slide).` });
      if (s.blocos.length > D.LIMITES.blocos && ['cards', 'passos'].includes(s.formato)) av.push({ nivel: 'erro', slide: n, msg: `Slide ${n + 1}: máximo de ${D.LIMITES.blocos} blocos.` });
      const ant = p.slides[k - 1];
      if (ant && ant.formato === s.formato && !(s.formato === 'anexo' && ant.anexoTipo === s.anexoTipo)) av.push({ nivel: 'aviso', slide: n, msg: `Slides ${n} e ${n + 1} usam o mesmo formato (${D.FORMATOS[s.formato]}). Troque o formato de um deles.` });
      if (s.formato === 'naoanunciadas') naCount++;
      const nums = [];
      if (s.formato === 'numero') nums.push(s.numero);
      if (s.formato === 'grafico') s.itens.forEach((i) => nums.push(i.valor));
      if (s.formato === 'violacoes') s.filiais.forEach((f) => nums.push(...f.qtds));
      if (s.formato === 'naoanunciadas') nums.push(s.na.realizadas, s.na.conformes, s.na.desvio);
      if (nums.some((v) => String(v || '').trim() && !D.ehNumero(v))) av.push({ nivel: 'aviso', slide: n, msg: `Slide ${n + 1}: há um campo de número com texto. Use só números.` });
    });
    if (naCount > 1) av.push({ nivel: 'aviso', slide: null, msg: 'O bloco de Não Anunciadas deve ocupar só um slide.' });
    // campos [PREENCHER]
    if (D.renderSlide) {
      const all = D.allSlides(p);
      all.forEach((s, i) => {
        const html = D.renderSlide(p, i, { semRodape: true });
        const q = (html.match(/class="ph"/g) || []).length;
        if (q) av.push({ nivel: 'info', slide: i, msg: `Slide ${i + 1}: ${q} campo${q > 1 ? 's' : ''} com [PREENCHER].` });
      });
    }
    return av;
  };
})();
