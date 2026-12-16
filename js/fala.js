/* =========================================================
   FALA DO APRESENTADOR: sugestão, números e siglas por extenso,
   duração estimada. Tudo por regras fixas (sem IA).
   ========================================================= */
(function () {
  const D = (window.DSS = window.DSS || {});
  const tem = (s) => s != null && String(s).trim() !== '';
  const ponto = (s) => { s = String(s || '').trim(); return !s ? '' : /[.!?:…]$/.test(s) ? s : s + '.'; };
  const minusc = (s) => { s = String(s || ''); return /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; };

  /* ---------------- números por extenso ---------------- */
  const UN = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  const DZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
  const CT = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
  const femCent = (t) => t.replace(/entos\b/g, 'entas');
  const femUn = (t) => t.replace(/\bum\b/g, 'uma').replace(/\bdois\b/g, 'duas');

  function ate999(n, fem) {
    if (n === 0) return '';
    if (n === 100) return 'cem';
    const c = Math.floor(n / 100), r = n % 100, p = [];
    if (c) p.push(fem ? femCent(CT[c]) : CT[c]);
    if (r) {
      let t;
      if (r < 20) t = UN[r];
      else t = DZ[Math.floor(r / 10)] + (r % 10 ? ' e ' + UN[r % 10] : '');
      p.push(fem ? femUn(t) : t);
    }
    return p.join(' e ');
  }
  D.inteiroExtenso = function (n, fem) {
    n = Math.floor(Math.abs(n));
    if (n === 0) return 'zero';
    if (n >= 1e12) return String(n);
    const grupos = [
      [Math.floor(n / 1e9) % 1000, 'bilhão', 'bilhões'],
      [Math.floor(n / 1e6) % 1000, 'milhão', 'milhões'],
      [Math.floor(n / 1e3) % 1000, 'mil', 'mil'],
      [n % 1000, '', '']
    ];
    const partes = [];
    grupos.forEach(([g, s1, sp], i) => {
      if (!g) return;
      let t;
      if (i === 2) t = g === 1 ? 'mil' : ate999(g, fem) + ' mil';
      else if (i === 3) t = ate999(g, fem);
      else t = ate999(g, false) + ' ' + (g === 1 ? s1 : sp);
      partes.push({ g, t });
    });
    let out = '';
    partes.forEach((pt, k) => {
      if (k === 0) { out = pt.t; return; }
      const ultimo = k === partes.length - 1;
      out += (ultimo && (pt.g < 100 || pt.g % 100 === 0)) ? ' e ' + pt.t : ' ' + pt.t;
    });
    return out;
  };
  D.numeroExtenso = function (txt, fem) {
    let s = String(txt).trim();
    const neg = s.startsWith('-');
    if (neg) s = s.slice(1);
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');
    let [i, d] = s.split(/[,.]/);
    let out = D.inteiroExtenso(parseInt(i, 10), fem);
    if (d) {
      const zeros = (d.match(/^0+/) || [''])[0].length;
      const resto = d.slice(zeros);
      out += ' vírgula ' + Array(zeros).fill('zero').join(' ') + (resto ? (zeros ? ' ' : '') + D.inteiroExtenso(parseInt(resto, 10), false) : '');
    }
    return (neg ? 'menos ' : '') + out;
  };
  const ORD_M = ['', 'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo', 'oitavo', 'nono', 'décimo'];
  const ordinal = (n, fem) => { const t = ORD_M[n] || D.inteiroExtenso(n); return fem && ORD_M[n] ? t.replace(/o$/, 'a') : t; };

  const MASC_AS = /^(dias?|mapas?|problemas?|sistemas?|programas?|temas?|planetas?|climas?|idiomas?|esquemas?)$/i;
  const FEM_FIM = /(as|ões|ência|ências|ância|ias|ades|eiras|uras|agens|ção|ções|são|sões)$/i;
  const FEM_PAL = /^(filial|filiais|vez|vezes|hora|semana|pessoa|placa|carga|rota|viagem|unidade|ocorrência|multa|freada|parada|tonelada|vida)$/i;
  function ehFeminino(palavra) {
    if (!palavra) return false;
    const w = palavra.replace(/[^\p{L}]/gu, '');
    if (MASC_AS.test(w)) return false;
    return FEM_PAL.test(w) || FEM_FIM.test(w);
  }

  /* ---------------- siglas ---------------- */
  D.SIGLAS = {
    DSS: 'Diálogo de Segurança Semanal', SSMA: 'Segurança, Saúde e Meio Ambiente', SMS: 'Segurança, Meio Ambiente e Saúde',
    EPIs: 'equipamentos de proteção individual', EPI: 'equipamento de proteção individual',
    EPCs: 'equipamentos de proteção coletiva', EPC: 'equipamento de proteção coletiva',
    MOPP: 'Movimentação Operacional de Produtos Perigosos', FISPQ: 'Ficha de Informações de Segurança de Produtos Químicos',
    FDS: 'Ficha com Dados de Segurança', ANTT: 'Agência Nacional de Transportes Terrestres', CNH: 'Carteira Nacional de Habilitação',
    PAE: 'Plano de Atendimento a Emergências', CIPA: 'Comissão Interna de Prevenção de Acidentes', CAT: 'Comunicação de Acidente de Trabalho',
    SESMT: 'Serviço Especializado em Segurança e Medicina do Trabalho', GLP: 'gás liquefeito de petróleo', APR: 'Análise Preliminar de Risco',
    ONU: 'ô ene u', NR: 'Norma Regulamentadora', NRs: 'Normas Regulamentadoras', PRF: 'Polícia Rodoviária Federal',
    SAMU: 'Serviço de Atendimento Móvel de Urgência', ASO: 'Atestado de Saúde Ocupacional', CTF: 'Cadastro Técnico Federal',
    KPI: 'indicador', KPIs: 'indicadores', SOS: 'socorro'
  };
  D.glossario = function (p) {
    const g = Object.assign({}, D.SIGLAS);
    String((p && p.siglas) || '').split('\n').forEach((l) => {
      const m = /^\s*([^=]+?)\s*=\s*(.+?)\s*$/.exec(l);
      if (m) g[m[1]] = m[2];
    });
    return g;
  };

  /* Converte texto para fala: números, ordinais, %, unidades e siglas por extenso.
     Retorna { texto, desconhecidas: [siglas sem significado] } */
  D.paraFala = function (texto, p) {
    let s = String(texto || '');
    const g = D.glossario(p);
    const desconhecidas = new Set();
    s = s.replace(/\[PREENCHER\]/g, '\u0000');
    // NR-35 / NR 35
    s = s.replace(/\bNR\s*-?\s*(\d+)\b/g, (m, n) => `Norma Regulamentadora ${D.inteiroExtenso(+n, true)}`);
    // mês/ano
    s = s.replace(new RegExp(`\\b(${D.MESES.join('|')})\\s*/\\s*(\\d{4})\\b`, 'gi'), '$1 de $2');
    // datas 16/12/2026
    s = s.replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g, (m, d, me, a) => `${+d === 1 ? 'primeiro' : D.inteiroExtenso(+d)} de ${D.MESES[+me - 1] || D.inteiroExtenso(+me)} de ${D.inteiroExtenso(+a)}`);
    // horários 14h30 / 14h
    s = s.replace(/\b(\d{1,2})h(\d{2})?\b/g, (m, h, mi) => `${D.inteiroExtenso(+h, true)} ${+h === 1 ? 'hora' : 'horas'}${mi && +mi ? ' e ' + D.inteiroExtenso(+mi) + ' minutos' : ''}`);
    // dinheiro
    s = s.replace(/R\$\s*(\d[\d.]*(,\d+)?)/g, (m, v) => { const [i, c] = v.split(','); const n = parseInt(i.replace(/\./g, ''), 10); return `${D.inteiroExtenso(n)} ${n === 1 ? 'real' : 'reais'}${c && +c ? ' e ' + D.inteiroExtenso(+c) + ' centavos' : ''}`; });
    // ordinais 3ª 1º
    s = s.replace(/\b(\d{1,2})\s*([ªºo°])(?=\s|$|[.,;:!?])/g, (m, n, t) => ordinal(+n, t === 'ª'));
    // números com unidade ou não
    s = s.replace(/(-?\d{1,3}(?:\.\d{3})+(?:,\d+)?|-?\d+(?:[.,]\d+)?)(?:\s*(%|km\/h|km|kg|°C|ºC|m³|t\b|L\b))?(\s+)?([^\s\d]+)?/g, (m, num, uni, esp, prox) => {
      const unidades = { '%': 'por cento', 'km/h': 'quilômetros por hora', km: 'quilômetros', kg: 'quilos', '°C': 'graus', 'ºC': 'graus', 'm³': 'metros cúbicos', t: 'toneladas', L: 'litros' };
      const fem = uni === 't' || (!uni && ehFeminino(prox));
      let out = D.numeroExtenso(num, fem);
      if (uni) out += ' ' + unidades[uni];
      return out + (esp || '') + (prox || '');
    });
    // símbolo % solto
    s = s.replace(/%/g, ' por cento');
    // siglas
    const chaves = Object.keys(g).sort((a, b) => b.length - a.length);
    chaves.forEach((k) => {
      const re = new RegExp(`(^|[^\\p{L}\\d])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\d])`, 'gu');
      s = s.replace(re, (m, a) => a + g[k]);
    });
    (s.match(/(?<![\p{L}])[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,6}s?(?![\p{L}])/gu) || []).forEach((x) => {
      if (!/^(PREENCHER)$/.test(x)) desconhecidas.add(x);
    });
    s = s.replace(/\u0000/g, '[PREENCHER]').replace(/\s{2,}/g, ' ').trim();
    return { texto: s, desconhecidas: [...desconhecidas] };
  };

  /* ---------------- sugestão de fala (montada a partir do slide) ---------------- */
  const v = (x) => (tem(x) ? String(x).trim() : '[PREENCHER]');
  const ORD_TXT = ['Primeiro', 'Segundo', 'Terceiro', 'Quarto', 'Quinto', 'Sexto'];
  D.sugestaoFala = function (p, i) {
    const all = D.allSlides(p);
    const s = all[i];
    const ult = all.length - 1;
    if (i === 0 && p.modo === 'livre') return `Olá a todos. Hoje vamos falar sobre ${ponto(v(p.tema))}${tem(p.subtitulo) ? ' ' + ponto(p.subtitulo) : ''}`;
    if (i === 0) return `Bom dia a todos. Hoje o nosso DSS é sobre ${ponto(v(p.tema))}${tem(p.objetivo) ? ' O objetivo é ' + ponto(p.objetivo.charAt(0).toLowerCase() + p.objetivo.slice(1)) : ''}`;
    if (i === ult) return `Obrigado pela atenção. Em caso de dúvida, fale com a equipe de ${(p.contato && p.contato.setor) || 'SSMA Corporativo'}. Bom trabalho e boa viagem a todos.`;
    const tit = tem(s.titulo) ? ponto(s.titulo) + ' ' : '';
    switch (s.formato) {
      case 'cards': return tit + s.blocos.map((b) => {
        const repete = tem(b.titulo) && tem(s.titulo) && s.titulo.toLowerCase().includes(b.titulo.toLowerCase());
        if (tem(b.titulo) && tem(b.texto)) return repete ? ponto(b.texto) : `${b.titulo}: ${ponto(minusc(b.texto))}`;
        return ponto(b.titulo || b.texto || '[PREENCHER]');
      }).join(' ');
      case 'passos': return tit + s.blocos.map((b, k) => `${ORD_TXT[k] || ''}, ${ponto((v(b.titulo).charAt(0).toLowerCase() + v(b.titulo).slice(1)))}${tem(b.texto) ? ' ' + ponto(b.texto) : ''}`).join(' ');
      case 'numero': return tit + ponto(`${v(s.numero)}${tem(s.unidade) ? ' ' + s.unidade : ''} ${v(s.legenda)}`) + (tem(s.frase) ? ' ' + ponto(s.frase) : '');
      case 'grafico': return tit + s.itens.map((it, k) => `${k ? minusc(v(it.rotulo)) : v(it.rotulo)}: ${v(it.valor)}${tem(s.unidade) ? ' ' + s.unidade : ''}`).join('; ') + '.' + (tem(s.frase) ? ' ' + ponto(s.frase) : '');
      case 'foto': return tit + (tem(s.frase) ? ponto(s.frase) : '');
      case 'mensagem': return 'Guarde esta mensagem: ' + ponto(v(s.frase));
      case 'anexo': return `Vamos ver juntos ${s.anexoTipo === 'boletim' ? 'o boletim do cliente' : s.anexoTipo === 'licao' ? 'a lição aprendida' : 'este documento'}${tem(s.titulo) ? ': ' + ponto(s.titulo) : '.'}`;
      case 'violacoes': return (tit || 'Violações por filial. ') + s.filiais.map((f) => `${v(f.nome)}: ` + s.tipos.map((t, r) => `${v(f.qtds[r])} de ${v(t).toLowerCase()}`).join(', ')).join('. ') + '.';
      case 'secao': return `Agora vamos falar sobre ${ponto(v(s.titulo).charAt(0).toLowerCase() + v(s.titulo).slice(1))}${tem(s.frase) ? ' ' + ponto(s.frase) : ''}`;
      case 'texto_imagem': return tit + ponto(v(s.frase));
      case 'imagem': return tit + (tem(s.frase) ? ponto(s.frase) : '');
      case 'lista': return tit + String(s.frase || '').split('\n').map((x) => x.trim()).filter(Boolean).map(ponto).join(' ');
      case 'duas_colunas': return tit + s.blocos.map((b) => `${v(b.titulo)}: ${String(b.texto || '').split('\n').filter(tem).map((x) => minusc(x.trim())).join('; ') || '[PREENCHER]'}.`).join(' ');
      case 'linha_tempo': return tit + s.blocos.map((b) => `${v(b.titulo)}: ${ponto(minusc(v(b.texto)))}`).join(' ');
      case 'tabela': return tit + 'Vamos ver os dados da tabela.';
      case 'naoanunciadas': {
        const ds = s.na.desvios.filter(tem);
        return `Nas inspeções Não Anunciadas, tivemos ${v(s.na.realizadas)} inspeções realizadas, ${v(s.na.conformes)} sem desvio e ${v(s.na.desvio)} com desvio.` + (ds.length ? ' Os principais desvios foram: ' + ds.map(minusc).join('; ') + '.' : '');
      }
    }
    return tit;
  };

  /* fala final de um slide (o que vai para o roteiro): null = sem narração */
  D.falaDoSlide = function (p, i) {
    const all = D.allSlides(p);
    const ult = all.length - 1;
    const sem = i === 0 ? p.capaSemFala : i === ult ? p.fimSemFala : all[i].semFala;
    if (sem) return null;
    const escrita = i === 0 ? p.capaFala : i === ult ? p.fimFala : all[i].fala;
    return tem(escrita) ? String(escrita).trim() : D.sugestaoFala(p, i);
  };

  const palavras = (t) => String(t || '').trim().split(/\s+/).filter(Boolean).length;
  /* ~2,3 palavras por segundo (ritmo calmo de DSS), arredondado para 5 s, mínimo 5 s */
  D.duracaoFala = function (textoFalado) {
    if (textoFalado == null) return 5;
    return Math.max(5, Math.round((palavras(textoFalado) / 2.3) / 5) * 5);
  };
  D.formatarDuracao = function (seg) {
    const m = Math.floor(seg / 60), s = seg % 60;
    if (!m) return `${s} segundos`;
    return `${m} minuto${m > 1 ? 's' : ''}${s ? ` e ${s} segundos` : ''}`;
  };

  D.tituloRoteiro = function (p, i) {
    const all = D.allSlides(p);
    const s = all[i];
    if (i === 0) return p.modo === 'livre' ? (p.tema || 'Capa') : 'Diálogo de Segurança Semanal';
    if (i === all.length - 1) return 'Obrigado(a)';
    if (tem(s.titulo)) return s.titulo;
    if (s.formato === 'mensagem') return tem(s.sobretitulo) ? s.sobretitulo : 'Mensagem principal';
    if (s.formato === 'anexo') return D.ANEXO_TIPOS[s.anexoTipo] || 'Documento';
    if (s.formato === 'violacoes') return 'Violações por filial';
    if (s.formato === 'naoanunciadas') return 'Não Anunciadas';
    if (s.formato === 'imagem') return 'Imagem';
    return D.FORMATOS[s.formato];
  };

  /* ---------------- QUIZ: sugestão sem IA ---------------- */
  const ERRADAS = [
    'Seguir viagem mesmo percebendo um risco, para não atrasar a entrega.',
    'Usar o celular ao volante quando a estrada estiver vazia.',
    'Deixar de comunicar um desvio para não atrapalhar a equipe.',
    'Dispensar o EPI em tarefas rápidas.',
    'Aumentar a velocidade para compensar atrasos.',
    'Ignorar a sinalização quando já conhece a rota.',
    'Pular a checagem do veículo quando ele foi revisado há pouco tempo.',
    'Resolver sozinho uma emergência, sem acionar o plano de atendimento.'
  ];
  D.quizVazio = () => [0, 1, 2].map(() => ({ pergunta: '', alternativas: ['', '', '', ''], correta: 0 }));
  D.sugerirQuiz = function (p) {
    let usadas = 0;
    const erradas = (n) => { const out = []; for (let k = 0; k < n; k++) out.push(ERRADAS[(usadas++) % ERRADAS.length]); return out; };
    const monta = (pergunta, certa, posicao) => {
      const alts = erradas(3);
      alts.splice(posicao, 0, ponto(certa));
      return { pergunta, alternativas: alts, correta: posicao };
    };
    const q = [];
    q.push(monta('Qual destas frases resume a mensagem principal deste DSS?', tem(p.mensagem) ? p.mensagem : '[PREENCHER]', 1));
    const passos = p.slides.find((s) => s.formato === 'passos' && s.blocos.some((b) => tem(b.titulo)));
    if (passos) {
      const b = passos.blocos.find((x) => tem(x.titulo));
      q.push(monta(`De acordo com o slide “${passos.titulo || 'passo a passo'}”, qual destas atitudes é a correta?`, b.titulo + (tem(b.texto) ? ': ' + minusc(b.texto).replace(/\.$/, '') : ''), 2));
    } else q.push(monta('Qual destas atitudes está de acordo com o que foi apresentado?', '[PREENCHER]', 2));
    const card = p.slides.filter((s) => s.formato === 'cards').map((s) => ({ s, b: s.blocos.find((x) => tem(x.titulo) && x.titulo !== 'Objetivo') })).find((x) => x.b);
    if (card) q.push(monta(`Qual destes pontos foi apresentado em “${card.s.titulo || 'Cards'}”?`, card.b.titulo + (tem(card.b.texto) ? ': ' + minusc(card.b.texto).replace(/\.$/, '') : ''), 0));
    else q.push(monta('Qual é o objetivo deste DSS?', tem(p.objetivo) ? p.objetivo : '[PREENCHER]', 0));
    return q;
  };
})();

(function () {
  const D = window.DSS;
  /* milissegundos de cada slide: pelo roteiro; se houver duração escolhida, ajusta para fechar nela */
  D.temposSlides = function (p) {
    const all = D.allSlides(p);
    let seg = all.map((_, i) => { const f = D.falaDoSlide(p, i); return D.duracaoFala(f == null ? null : D.paraFala(f, p).texto); });
    const alvo = +p.duracaoAlvo || 0;
    if (alvo) { const soma = seg.reduce((a, b) => a + b, 0) || 1; seg = seg.map((s) => Math.max(3, s * alvo / soma)); }
    return seg.map((s) => Math.round(s * 1000));
  };
})();
