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

  /* novos formatos (DSS e apresentação livre) */
  Object.assign(D.FORMATOS, {
    secao: 'Divisor de seção', texto_imagem: 'Texto + imagem', duas_colunas: 'Duas colunas (comparação)',
    lista: 'Lista de tópicos', linha_tempo: 'Linha do tempo', imagem: 'Imagem inteira', tabela: 'Tabela'
  });
  D.SO_DSS = ['violacoes', 'naoanunciadas'];
  D.formatosDo = (p) => Object.fromEntries(Object.entries(D.FORMATOS).filter(([k]) => p.modo !== 'livre' || !D.SO_DSS.includes(k))
    .map(([k, t]) => [k, p.modo === 'livre' && k === 'anexo' ? 'Documento (imagem ou PDF)' : t]));

  /* ---------------- VISUAIS (temas) ---------------- */
  const CAL = "Calibri, 'Carlito', 'Segoe UI', Arial, sans-serif";
  D.FONTES = {
    '': 'Padrão do visual', calibri: 'Calibri', georgia: 'Georgia (serifa)', arial: 'Arial', verdana: 'Verdana',
    trebuchet: 'Trebuchet MS', segoe: 'Segoe UI', times: 'Times New Roman', impact: 'Impact (títulos fortes)'
  };
  D.FONTES_CSS = {
    calibri: CAL, georgia: "Georgia, 'Times New Roman', serif", arial: 'Arial, Helvetica, sans-serif', verdana: 'Verdana, Geneva, sans-serif',
    trebuchet: "'Trebuchet MS', Arial, sans-serif", segoe: "'Segoe UI', Arial, sans-serif", times: "'Times New Roman', Times, serif", impact: "Impact, 'Arial Black', sans-serif"
  };
  D.FONTES_PPT = { calibri: 'Calibri', georgia: 'Georgia', arial: 'Arial', verdana: 'Verdana', trebuchet: 'Trebuchet MS', segoe: 'Segoe UI', times: 'Times New Roman', impact: 'Impact' };
  D.VISUAIS = {
    corporativo: { nome: 'Corporativo (azul e laranja)', fundo: '#F3F5F9', escuro: '#0F345A', escuro2: '#0A2540', titulo: '#0F345A', texto: '#12233A', texto2: '#5B6472', card: '#FFFFFF', linha: '#D5DCE6', claro: '#BFD3E6', rodape: '#FFFFFF', acento: '#FF5800', raio: 10, fonte: 'calibri', fonteTit: 'calibri' },
    claro: { nome: 'Claro e minimalista', fundo: '#FFFFFF', escuro: '#1F2937', escuro2: '#111827', titulo: '#111827', texto: '#1F2937', texto2: '#6B7280', card: '#F5F6F8', linha: '#E5E7EB', claro: '#C7D2FE', rodape: '#FFFFFF', acento: '#2563EB', raio: 14, fonte: 'calibri', fonteTit: 'calibri' },
    escuro: { nome: 'Escuro', fundo: '#111827', escuro: '#0B1220', escuro2: '#030712', titulo: '#F9FAFB', texto: '#E5E7EB', texto2: '#9CA3AF', card: '#1F2937', linha: '#374151', claro: '#67E8F9', rodape: '#0B1220', acento: '#22D3EE', raio: 12, fonte: 'calibri', fonteTit: 'calibri' },
    natureza: { nome: 'Natureza (verde)', fundo: '#F4F1EA', escuro: '#2F5233', escuro2: '#1E3A23', titulo: '#2F5233', texto: '#2B2B2B', texto2: '#5F6B5F', card: '#FFFFFF', linha: '#DCD6C8', claro: '#CFE3C8', rodape: '#FFFFFF', acento: '#E0A100', raio: 10, fonte: 'calibri', fonteTit: 'calibri' },
    elegante: { nome: 'Elegante (serifa)', fundo: '#FBF8F3', escuro: '#2A2420', escuro2: '#1C1815', titulo: '#2A2420', texto: '#2A2420', texto2: '#7A6E62', card: '#FFFFFF', linha: '#E7DFD3', claro: '#E7D5B5', rodape: '#FFFFFF', acento: '#A27B3F', raio: 2, fonte: 'calibri', fonteTit: 'georgia' },
    vibrante: { nome: 'Vibrante (roxo e rosa)', fundo: '#FFFFFF', escuro: '#3B0A57', escuro2: '#24063A', titulo: '#3B0A57', texto: '#1F1033', texto2: '#6B5B7B', card: '#F7F0FB', linha: '#EADCF2', claro: '#F5B8D5', rodape: '#FFFFFF', acento: '#E11D74', raio: 18, fonte: 'calibri', fonteTit: 'calibri' },
    saude: { nome: 'Saúde (azul-claro)', fundo: '#F2F8FB', escuro: '#0B5D7A', escuro2: '#064257', titulo: '#0B5D7A', texto: '#12333F', texto2: '#5A7480', card: '#FFFFFF', linha: '#D3E6EE', claro: '#BDE6F0', rodape: '#FFFFFF', acento: '#00A6A6', raio: 14, fonte: 'calibri', fonteTit: 'calibri' },
    alerta: { nome: 'Alerta (preto e amarelo)', fundo: '#FAFAF7', escuro: '#1A1A1A', escuro2: '#000000', titulo: '#1A1A1A', texto: '#1A1A1A', texto2: '#555555', card: '#FFFFFF', linha: '#E2E2DC', claro: '#FFE58A', rodape: '#FFFFFF', acento: '#FFC400', raio: 4, fonte: 'calibri', fonteTit: 'impact' },
    personalizado: { nome: 'Personalizado (suas cores)' }
  };
  const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const rgbHex = (r) => '#' + r.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('').toUpperCase();
  const mistura = (a, b, k) => { const A = hexRgb(a), B = hexRgb(b); return rgbHex(A.map((x, i) => x + (B[i] - x) * k)); };
  const hexOk = (h) => /^#[0-9a-f]{6}$/i.test(h || '');
  /* tema efetivo do projeto (cores + fontes) */
  D.visual = function (p) {
    let v;
    if (p.modo !== 'livre') v = Object.assign({}, D.VISUAIS.corporativo);
    else if (p.visual === 'personalizado') {
      const pr = hexOk(p.corPrincipal) ? p.corPrincipal : '#0F345A';
      v = { fundo: mistura(pr, '#FFFFFF', 0.95), escuro: pr, escuro2: mistura(pr, '#000000', 0.35), titulo: pr, texto: '#1F2430', texto2: '#5B6472', card: '#FFFFFF', linha: mistura(pr, '#FFFFFF', 0.82), claro: mistura(pr, '#FFFFFF', 0.7), rodape: '#FFFFFF', acento: '#FF5800', raio: 10, fonte: 'calibri', fonteTit: 'calibri' };
    } else v = Object.assign({}, D.VISUAIS[p.visual] || D.VISUAIS.corporativo);
    v.acento = D.accent(p, v.acento);
    if (p.modo === 'livre' && p.fonteTit && D.FONTES_CSS[p.fonteTit]) v.fonteTit = p.fonteTit;
    v.fonteCss = D.FONTES_CSS[v.fonte] || CAL;
    v.fonteTitCss = D.FONTES_CSS[v.fonteTit] || v.fonteCss;
    v.fontePpt = D.FONTES_PPT[v.fonte] || 'Calibri';
    v.fonteTitPpt = D.FONTES_PPT[v.fonteTit] || v.fontePpt;
    return v;
  };

  /* estruturas iniciais da apresentação livre */
  D.MODELOS_LIVRE = {
    branco: { nome: 'Em branco', desc: 'Só capa, um slide e encerramento.', slides: () => [['cards', { titulo: 'Introdução', blocos: 3 }]] },
    treinamento: { nome: 'Treinamento', desc: 'Objetivos, conteúdo, certo × errado e resumo.', slides: () => [
      ['lista', { titulo: 'O que você vai aprender', frase: '' }],
      ['secao', { titulo: 'Por que isso importa' }],
      ['texto_imagem', { titulo: 'O risco no dia a dia' }],
      ['passos', { titulo: 'Como fazer', blocos: 4 }],
      ['duas_colunas', { titulo: 'Certo × Errado', blocos: [{ titulo: 'Certo' }, { titulo: 'Errado' }] }],
      ['cards', { titulo: 'Pontos de atenção', blocos: 3 }],
      ['mensagem', { sobretitulo: 'Resumo' }]] },
    resultados: { nome: 'Reunião de resultados', desc: 'Agenda, indicadores, tabela e próximos passos.', slides: () => [
      ['lista', { titulo: 'Agenda' }],
      ['numero', { titulo: 'Destaque do período' }],
      ['grafico', { titulo: 'Indicadores' }],
      ['tabela', { titulo: 'Resultados por área' }],
      ['duas_colunas', { titulo: 'Balanço', blocos: [{ titulo: 'O que foi bem' }, { titulo: 'O que melhorar' }] }],
      ['linha_tempo', { titulo: 'Próximos passos' }]] },
    integracao: { nome: 'Integração de novos colaboradores', desc: 'Boas-vindas, história, valores e regras.', slides: () => [
      ['texto_imagem', { titulo: 'Bem-vindo(a)!' }],
      ['linha_tempo', { titulo: 'Nossa história' }],
      ['cards', { titulo: 'Nossos valores', blocos: 3 }],
      ['lista', { titulo: 'Regras de segurança' }],
      ['passos', { titulo: 'Seus primeiros dias', blocos: 3 }],
      ['mensagem', { sobretitulo: 'Conte com a gente' }]] },
    projeto: { nome: 'Proposta de projeto', desc: 'Contexto, problema, proposta e cronograma.', slides: () => [
      ['secao', { titulo: 'Contexto' }],
      ['texto_imagem', { titulo: 'O problema' }],
      ['duas_colunas', { titulo: 'Hoje × Proposta', blocos: [{ titulo: 'Hoje' }, { titulo: 'Proposta' }] }],
      ['linha_tempo', { titulo: 'Cronograma' }],
      ['lista', { titulo: 'Próximos passos' }]] }
  };
  D.novaApresentacao = function (dados) {
    const p = D.normalizarProjeto(Object.assign({ modo: 'livre', tipo: 'livre' }, dados));
    const mod = D.MODELOS_LIVRE[dados.estrutura] || D.MODELOS_LIVRE.branco;
    p.slides = mod.slides().map(([f, extra]) => D.novoSlide(f, extra));
    if (p.mensagem) { const msg = p.slides.find((s) => s.formato === 'mensagem'); if (msg && !msg.frase) msg.frase = p.mensagem; }
    return p;
  };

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
      fala: '', semFala: false, lado: 'direita', tabela: null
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
    if (s.formato === 'duas_colunas') { while (s.blocos.length < 2) s.blocos.push(bloco()); s.blocos.length = 2; }
    if (s.formato === 'linha_tempo' && !s.blocos.length) s.blocos = [bloco(), bloco(), bloco(), bloco()];
    if (!s.tabela || !Array.isArray(s.tabela.cab)) s.tabela = { cab: ['', '', ''], linhas: [['', '', ''], ['', '', ''], ['', '', '']] };
    s.tabela.linhas = s.tabela.linhas.map((l) => { l = l.slice(0, s.tabela.cab.length); while (l.length < s.tabela.cab.length) l.push(''); return l; });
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
    if (Array.isArray(s.blocos)) s.blocos = s.blocos.map((b) => bloco(b));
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
      contato: { setor: 'SSMA Corporativo', telefone: '', email: '' }, slides: [],
      capaFala: '', capaSemFala: false, fimFala: '', fimSemFala: false, siglas: '', quiz: null,
      modo: 'dss', animacaoId: '', figura: '', imgPendentes: [], duracaoAlvo: '', subtitulo: '', autor: '', data: '', categoria: '', visual: 'corporativo', corPrincipal: '#0F345A', fonteTit: ''
    }, p || {});
    if (!Array.isArray(p.quiz) || p.quiz.length !== 3) p.quiz = D.quizVazio ? D.quizVazio() : [];
    p.quiz = p.quiz.map((q) => ({ pergunta: q.pergunta || '', alternativas: [0, 1, 2, 3].map((k) => (q.alternativas || [])[k] || ''), correta: +q.correta || 0 }));
    p.semana = Object.assign({ n: '', mes: '', ano: '' }, p.semana || {});
    p.contato = Object.assign({ setor: 'SSMA Corporativo', telefone: '', email: '' }, p.contato || {});
    p.slides = (p.slides || []).map(D.normalizar);
    return p;
  };

  const objetivoSlide = (p, titulo) => ['cards', {
    titulo: titulo || 'Objetivo de hoje',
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
        ['cards', { titulo: 'Objetivo de hoje', blocos: [B('escudo', 'Objetivo', 'Reforçar atitudes que reduzem o risco de acidente com a pista molhada.')] }],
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
        ['cards', { titulo: 'Objetivo de hoje', blocos: [B('escudo', 'Objetivo', 'Mostrar como o calor afeta o corpo e a atenção ao volante.')] }],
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
    if (['cards', 'passos', 'duas_colunas', 'linha_tempo'].includes(s.formato)) s.blocos.forEach((b) => t.push(b.titulo, b.texto));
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
    const livre = p.modo === 'livre';
    if (!livre && total > D.LIMITES.slides) {
      av.push({ nivel: 'erro', slide: null, msg: `A DSS tem ${total} slides (contando capa e encerramento). O máximo é ${D.LIMITES.slides}: remova ${total - D.LIMITES.slides}.` });
    }
    if (livre) { if (!p.tema) av.push({ nivel: 'aviso', slide: 0, msg: 'A capa está sem título.' }); }
    else if (!p.semana.n || p.semana.mes === '' || !p.semana.ano) av.push({ nivel: 'aviso', slide: 0, msg: 'Preencha a semana, o mês e o ano do DSS (aparecem no rodapé).' });
    if (!p.tema && !livre) av.push({ nivel: 'aviso', slide: 0, msg: 'A capa está sem tema.' });
    if (!p.logo) av.push({ nivel: 'info', slide: 0, msg: 'Sem logo: envie o logo na capa para ele aparecer no rodapé.' });
    let naCount = 0;
    p.slides.forEach((s, k) => {
      const n = k + 1; // índice no conjunto completo (0 = capa)
      const w = D.palavrasDoSlide(s);
      if (!livre && w > D.LIMITES.palavras) av.push({ nivel: 'aviso', slide: n, msg: `Slide ${n + 1}: ${w} palavras. Tente ficar perto de ${D.LIMITES.palavras} (uma mensagem por slide).` });
      if (s.blocos.length > D.LIMITES.blocos && ['cards', 'passos'].includes(s.formato)) av.push({ nivel: 'erro', slide: n, msg: `Slide ${n + 1}: máximo de ${D.LIMITES.blocos} blocos.` });
      const ant = p.slides[k - 1];
      if (!livre && ant && ant.formato === s.formato && !(s.formato === 'anexo' && ant.anexoTipo === s.anexoTipo)) av.push({ nivel: 'aviso', slide: n, msg: `Slides ${n} e ${n + 1} usam o mesmo formato (${D.FORMATOS[s.formato]}). Troque o formato de um deles.` });
      if (s.formato === 'naoanunciadas') naCount++;
      const nums = [];
      if (s.formato === 'numero') nums.push(s.numero);
      if (s.formato === 'grafico') s.itens.forEach((i) => nums.push(i.valor));
      if (s.formato === 'violacoes') s.filiais.forEach((f) => nums.push(...f.qtds));
      if (s.formato === 'naoanunciadas') nums.push(s.na.realizadas, s.na.conformes, s.na.desvio);
      if (nums.some((v) => String(v || '').trim() && !D.ehNumero(v))) av.push({ nivel: 'aviso', slide: n, msg: `Slide ${n + 1}: há um campo de número com texto. Use só números.` });
    });
    if (p.geradoPorIA) p.slides.forEach((s, k) => {
      const t = [s.titulo, s.frase, s.legenda, ...s.blocos.map((b) => b.titulo + ' ' + b.texto), ...(s.tabela ? [].concat(...s.tabela.linhas) : [])].join(' ');
      if (/\d/.test(t)) av.push({ nivel: 'aviso', slide: k + 1, msg: `Slide ${k + 2}: a IA escreveu algum número no texto. Confira se está correto.` });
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
