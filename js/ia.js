/* =========================================================
   IA (opcional): gera DSS, apresentações, falas, quiz e cenas a partir do tema.
   Usa a chave de API do próprio usuário (Google Gemini ou Anthropic Claude),
   guardada só neste navegador. Nenhuma chave fica no código.
   ========================================================= */
(function () {
  const D = (window.DSS = window.DSS || {});
  const tem = (s) => s != null && String(s).trim() !== '';

  D.IA_PROVEDORES = {
    site: { nome: 'IA do site — grátis e sem chave (testa 5 IAs e troca sozinha)', tipo: 'site', semChave: true },
    offline: { nome: 'Assistente SSMA sem internet — instantâneo e sem limite', tipo: 'offline', semChave: true },
    navegador: { nome: 'IA baixada no navegador — experimental (precisa de PC com placa de vídeo)', tipo: 'webllm', semChave: true, modelo: 'Qwen2.5-3B-Instruct-q4f16_1-MLC',
      modelos: { 'Qwen2.5-3B-Instruct-q4f16_1-MLC': 'Leve — Qwen 2.5 3B (baixa ~2 GB, PC comum)', 'Qwen2.5-7B-Instruct-q4f16_1-MLC': 'Melhor — Qwen 2.5 7B (baixa ~5 GB, precisa de placa de vídeo)', 'Llama-3.2-3B-Instruct-q4f16_1-MLC': 'Alternativa — Llama 3.2 3B (~2 GB)' } },
    ollama: { nome: 'Ollama no seu computador — grátis e sem limite', tipo: 'openai', semChave: true, url: 'http://localhost:11434/v1/chat/completions', urlEditavel: true, modelo: 'qwen2.5:7b', site: 'https://ollama.com/download' },
    lmstudio: { nome: 'LM Studio no seu computador — grátis e sem limite', tipo: 'openai', semChave: true, url: 'http://localhost:1234/v1/chat/completions', urlEditavel: true, modelo: '', site: 'https://lmstudio.ai' },
    gemini: { nome: 'Google Gemini Flash (o mais novo) — a IA grátis mais forte, com chave grátis e limite diário', tipo: 'gemini', modelo: 'gemini-flash-latest', site: 'https://aistudio.google.com/apikey' },
    groq: { nome: 'Groq — grátis com limite', tipo: 'openai', url: 'https://api.groq.com/openai/v1/chat/completions', modelo: '', site: 'https://console.groq.com/keys', dicaModelo: 'copie o nome de um modelo em console.groq.com/docs/models' },
    mistral: { nome: 'Mistral — grátis com limite', tipo: 'openai', url: 'https://api.mistral.ai/v1/chat/completions', modelo: 'mistral-small-latest', site: 'https://console.mistral.ai/api-keys' },
    openrouter: { nome: 'OpenRouter — centenas de modelos (alguns grátis, com limite)', tipo: 'openai', url: 'https://openrouter.ai/api/v1/chat/completions', modelo: 'openrouter/auto', site: 'https://openrouter.ai/keys', dicaModelo: 'modelos grátis terminam em “:free” (veja openrouter.ai/models)' },
    claude: { nome: 'Anthropic Claude — pago', tipo: 'claude', modelo: 'claude-sonnet-5-5', site: 'https://console.anthropic.com/settings/keys' },
    openai: { nome: 'ChatGPT (OpenAI) — pago', tipo: 'openai', url: 'https://api.openai.com/v1/chat/completions', modelo: 'chat-latest', site: 'https://platform.openai.com/api-keys' },
    deepseek: { nome: 'DeepSeek — pago (barato)', tipo: 'openai', url: 'https://api.deepseek.com/chat/completions', modelo: 'deepseek-chat', site: 'https://platform.deepseek.com/api_keys' },
    outro: { nome: 'Outro serviço compatível com OpenAI (xAI Grok, Together, Perplexity…)', tipo: 'openai', url: '', urlEditavel: true, modelo: '', site: '' }
  };
  D.IA_IMAGEM = {
    site: { nome: 'IA do site — grátis, sem chave', modelo: 'flux' },
    gemini: { nome: 'Google Gemini “Nano Banana”', modelo: 'gemini-3.1-flash-lite-image' },
    openai: { nome: 'ChatGPT Imagens (OpenAI)', modelo: 'gpt-image-2.6-flare' },
    nenhum: { nome: 'Não usar IA para imagens' }
  };
  D.iaConfig = function () {
    let c = {};
    try { c = JSON.parse(localStorage.getItem('dss-ia') || '{}'); } catch (e) { /* ok */ }
    c = Object.assign({ provedor: 'site', chave: '', modelo: '', url: '', chaves: {}, img: 'site', imgModelo: '' }, c);
    if (!(c.versao >= 2)) { c.provedor = 'site'; c.img = 'site'; c.modelo = ''; c.imgModelo = ''; c.versao = 2; }
    if (!D.IA_PROVEDORES[c.provedor]) c.provedor = 'site';
    if (!D.IA_IMAGEM[c.img]) c.img = 'site';
    // cada serviço guarda a sua chave; ao trocar de serviço a chave certa volta
    if (c.chave && !c.chaves[c.provedor]) c.chaves[c.provedor] = c.chave;
    c.chave = c.chaves[c.provedor] || '';
    return c;
  };
  D.chaveDe = (prov) => (D.iaConfig().chaves || {})[prov] || '';
  D.iaSalvarConfig = (c) => {
    const ant = D.iaConfig();
    const chaves = Object.assign({}, ant.chaves, c.chaves || {});
    if (c.provedor) chaves[c.provedor] = c.chave || '';
    localStorage.setItem('dss-ia', JSON.stringify(Object.assign({}, ant, c, { chaves, versao: 2 })));
  };
  D.iaPronta = () => { const c = D.iaConfig(); const P = D.IA_PROVEDORES[c.provedor]; return !!P && (P.semChave || tem(c.chave)); };

  /* ---------------- chamada ao provedor ---------------- */
  async function chamar(sistema, usuario, sinal) {
    const cfg = D.iaConfig();
    const prov = D.IA_PROVEDORES[cfg.provedor] ? cfg.provedor : 'gemini';
    const P = D.IA_PROVEDORES[prov];
    if (!P.semChave && !tem(cfg.chave)) { const e = new Error('Configure a IA primeiro (menu “IA”).'); e.semChave = true; throw e; }
    const modelo = tem(cfg.modelo) ? cfg.modelo.trim() : P.modelo;
    if (P.tipo === 'site') return chamarSite(sistema, usuario, sinal);
    if (P.tipo === 'offline') { const e = new Error('offline'); e.fallback = true; throw e; }
    if (P.tipo === 'webllm') return chamarNavegador(modelo, sistema, usuario, sinal);
    if (P.tipo === 'openai') return chamarCompativel(P, cfg, modelo, sistema, usuario, sinal, true);
    let r;
    try {
      if (prov === 'gemini') {
        r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`, {
          method: 'POST', signal: sinal,
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.chave.trim() },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: sistema }] },
            contents: [{ role: 'user', parts: [{ text: usuario }] }],
            generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 32000 }
          })
        });
      } else {
        r = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST', signal: sinal,
          headers: { 'content-type': 'application/json', 'x-api-key': cfg.chave.trim(), 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
          body: JSON.stringify({ model: modelo, max_tokens: 16000, system: sistema, messages: [{ role: 'user', content: usuario }] })
        });
      }
    } catch (e) {
      if (e.name === 'AbortError') throw new Error('Cancelado.');
      throw new Error('Não consegui falar com a IA. Verifique a internet. (Abrindo o index.html direto do computador também funciona, mas precisa de internet.)');
    }
    let corpo = null;
    try { corpo = await r.json(); } catch (e) { /* ok */ }
    if (!r.ok) {
      const det = corpo && (corpo.error && (corpo.error.message || corpo.error.type)) || '';
      if (r.status === 400 && /api key|API_KEY/i.test(det)) throw new Error('A chave de API não é válida. Confira em “IA”.');
      if (r.status === 401 || r.status === 403) throw new Error('A chave de API foi recusada (inválida ou sem permissão). Confira em “IA”.');
      if (r.status === 404) throw new Error(`O modelo “${modelo}” não foi encontrado. Em “IA”, deixe o campo Modelo vazio para usar o padrão.`);
      if (r.status === 429) throw new Error('Limite de uso da IA atingido. Espere alguns minutos e tente de novo.');
      if (r.status >= 500) throw new Error('O serviço de IA está instável agora. Tente de novo em instantes.');
      throw new Error('A IA recusou o pedido: ' + (det || 'erro ' + r.status));
    }
    let texto = '';
    if (prov === 'gemini') {
      const cand = corpo && corpo.candidates && corpo.candidates[0];
      texto = cand && cand.content && cand.content.parts ? cand.content.parts.filter((p) => !p.thought).map((p) => p.text || '').join('') : '';
      if (!texto && cand && cand.finishReason) throw new Error('A IA não respondeu (' + cand.finishReason + '). Tente reformular o pedido.');
    } else {
      texto = (corpo.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('');
    }
    return lerJSON(texto);
  }
  /* IA do site: serviço público e gratuito (Pollinations), sem chave.
     Se não responder, quem chama usa o Assistente SSMA sem internet. */
  const esperar = (ms, sinal) => new Promise((res, rej) => { const t = setTimeout(res, ms); if (sinal) sinal.addEventListener('abort', () => { clearTimeout(t); rej(new Error('Cancelado.')); }); });
  /* A "IA do site" testa 5 IAs grátis em sequência (Pollinations, sem chave).
     Se uma estiver ocupada ou falhar, passa para a próxima; se todas falharem, o
     Assistente SSMA (sem internet) assume, então nunca trava. */
  D.IA_MODELOS_SITE = [
    { id: 'openai', nome: 'GPT (OpenAI)' },
    { id: 'mistral', nome: 'Mistral' },
    { id: 'llama', nome: 'Llama (Meta)' },
    { id: 'deepseek', nome: 'DeepSeek' },
    { id: 'qwen-coder', nome: 'Qwen' }
  ];
  D.iaUltimoModelo = '';
  async function chamarSite(sistema, usuario, sinal) {
    const ctrl = new AbortController();
    const limite = setTimeout(() => ctrl.abort(), 118000);
    if (sinal) sinal.addEventListener('abort', () => ctrl.abort());
    const base = { messages: [{ role: 'system', content: sistema }, { role: 'user', content: usuario }], jsonMode: true, response_format: { type: 'json_object' }, private: true, referrer: 'animados-ssma' };
    const urls = ['https://text.pollinations.ai/openai', 'https://gen.pollinations.ai/v1/chat/completions'];
    const modelos = D.IA_MODELOS_SITE;
    try {
      for (let passada = 0; passada < 2; passada++) {
        let ocupadas = 0;
        for (let i = 0; i < modelos.length; i++) {
          const m = modelos[i];
          if (D.iaProgresso) D.iaProgresso(`Gerando com a IA ${m.nome} (${i + 1} de ${modelos.length})…`);
          for (const url of urls) {
            let r;
            try { r = await fetch(url, { method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ model: m.id }, base)) }); }
            catch (e) { if (sinal && sinal.aborted) throw new Error('Cancelado.'); continue; }
            if (r.status === 429) { ocupadas++; break; } // ocupada: pula para a próxima IA
            if (!r.ok) continue;
            const txt = await r.text();
            let j = null; try { j = JSON.parse(txt); } catch (e) { /* texto puro */ }
            const msg = j && j.choices && j.choices[0] && j.choices[0].message;
            const conteudo = msg ? (typeof msg.content === 'string' ? msg.content : '') : (j && !j.choices ? JSON.stringify(j) : txt);
            try { const res = lerJSON(conteudo); D.iaUltimoModelo = m.nome; return res; } catch (e) { continue; } // sem JSON: tenta a próxima IA
          }
        }
        // ninguém respondeu. Se foi porque estavam ocupadas, espera e tenta tudo de novo uma vez.
        if (!ocupadas || passada === 1) break;
        if (D.iaProgresso) D.iaProgresso('As IAs gratuitas estão ocupadas; tentando de novo em alguns segundos…');
        await esperar(15000, sinal);
      }
    } finally { clearTimeout(limite); }
    const e = new Error('IA online indisponível'); e.fallback = true; throw e;
  }
  /* usa a IA online; se falhar (ou se o usuário escolheu o modo sem internet), usa o Assistente SSMA */
  D.iaUltimaFonte = '';
  async function comReserva(online, offline) {
    const c = D.iaConfig();
    const P = D.IA_PROVEDORES[c.provedor] || {};
    if (P.tipo === 'offline') { D.iaUltimaFonte = 'assistente'; return offline(); }
    if (P.tipo === 'site') {
      try { const r = await online(); D.iaUltimaFonte = 'online'; return r; }
      catch (e) { if (/Cancelado/.test(e.message)) throw e; D.iaUltimaFonte = 'assistente'; return offline(); }
    }
    D.iaUltimaFonte = 'online';
    return online();
  }

  async function chamarCompativel(P, cfg, modelo, sistema, usuario, sinal, comJson) {
    const url = ((P.urlEditavel && tem(cfg.url) ? cfg.url : P.url) || cfg.url || '').trim();
    if (!url) throw new Error('Informe o endereço (URL) do serviço em “IA”.');
    if (!modelo) throw new Error('Informe o nome do modelo em “IA”.');
    const corpo = { model: modelo, messages: [{ role: 'system', content: sistema }, { role: 'user', content: usuario }] };
    if (comJson) corpo.response_format = { type: 'json_object' };
    let r;
    try {
      r = await fetch(url, { method: 'POST', signal: sinal, headers: Object.assign({ 'Content-Type': 'application/json' }, tem(cfg.chave) ? { Authorization: 'Bearer ' + cfg.chave.trim() } : {}, url.indexOf('openrouter.ai') >= 0 ? { 'HTTP-Referer': location.origin === 'null' ? 'https://localhost' : location.origin, 'X-Title': 'Gerador de Apresentacoes SSMA' } : {}), body: JSON.stringify(corpo) });
    } catch (e) {
      if (e.name === 'AbortError') throw new Error('Cancelado.');
      if (P.semChave) throw new Error('Não consegui falar com a IA do seu computador. Confira se o programa (Ollama ou LM Studio) está aberto e liberado para o site (veja o passo a passo em “IA”).');
      throw new Error('Não consegui falar com a IA. Verifique a internet. Se for “Outro”, confira a URL; alguns serviços não aceitam chamadas direto do navegador.');
    }
    let j = null;
    try { j = await r.json(); } catch (e) { /* ok */ }
    if (!r.ok) {
      const det = (j && j.error && (j.error.message || j.error)) || '';
      if (r.status === 400 && comJson && /response_format|json/i.test(String(det))) return chamarCompativel(P, cfg, modelo, sistema, usuario, sinal, false);
      if (r.status === 401 || r.status === 403) throw new Error('A chave de API foi recusada (inválida ou sem permissão). Confira em “IA”.');
      if (r.status === 402) throw new Error('A conta do serviço de IA está sem crédito.');
      if (r.status === 404) throw new Error(`O modelo “${modelo}” não foi encontrado. Confira o nome em “IA”.`);
      if (r.status === 429) throw new Error('Limite de uso da IA atingido. Espere alguns minutos e tente de novo.');
      throw new Error('A IA recusou o pedido: ' + (String(det) || 'erro ' + r.status));
    }
    const msg = j && j.choices && j.choices[0] && j.choices[0].message;
    return lerJSON(msg ? (typeof msg.content === 'string' ? msg.content : (msg.content || []).map((c) => c.text || '').join('')) : '');
  }
  /* IA rodando dentro do navegador (WebLLM + WebGPU): grátis e sem limite */
  let motor = null, motorModelo = '';
  D.iaProgresso = null; // a tela pode mostrar o progresso do download
  async function chamarNavegador(modelo, sistema, usuario, sinal) {
    if (!navigator.gpu) throw new Error('Este navegador ou computador não tem WebGPU, necessário para a IA no navegador. Use o Chrome ou o Edge atualizados, ou escolha outra opção em “IA” (ex.: Gemini, grátis com limite).');
    let lib = window.DSS_WEBLLM;
    if (!lib) {
      try { lib = await import('https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm'); }
      catch (e) { throw new Error('Não consegui baixar a IA do navegador. Verifique a internet (só a primeira vez precisa baixar).'); }
    }
    if (!motor || motorModelo !== modelo) {
      const prog = (r) => { if (D.iaProgresso) D.iaProgresso(`Preparando a IA no seu computador: ${Math.round((r.progress || 0) * 100)}%. Na primeira vez baixa o modelo (pode levar alguns minutos); depois fica guardado.`); };
      try {
        motor = await lib.CreateMLCEngine(modelo, { initProgressCallback: prog }, { context_window_size: 8192 });
        motorModelo = modelo;
      } catch (e) { motor = null; throw new Error('Não deu para iniciar a IA no navegador (memória de vídeo insuficiente?). Tente o modelo “Leve” ou outra opção em “IA”. Detalhe: ' + (e.message || e)); }
    }
    if (D.iaProgresso) D.iaProgresso('A IA do navegador está escrevendo… (em computadores comuns pode levar alguns minutos)');
    if (sinal) sinal.addEventListener('abort', () => { try { motor.interruptGenerate(); } catch (e) { /* ok */ } });
    const r = await motor.chat.completions.create({ messages: [{ role: 'system', content: sistema }, { role: 'user', content: usuario }], response_format: { type: 'json_object' }, max_tokens: 5000 });
    if (sinal && sinal.aborted) throw new Error('Cancelado.');
    return lerJSON(r.choices[0].message.content);
  }
  function lerJSON(t) {
    t = String(t || '').trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    try { return JSON.parse(t); } catch (e) { /* tenta recortar */ }
    const a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { /* ok */ } }
    throw new Error('A resposta da IA veio incompleta. Tente de novo (se for uma apresentação muito grande, peça menos slides).');
  }
  D.iaTestar = async () => {
    const P = D.IA_PROVEDORES[D.iaConfig().provedor] || {};
    if (P.tipo === 'offline') return `✓ Pronto! O Assistente SSMA funciona sem internet. Temas que ele conhece: ${D.temasConhecidos().length}.`;
    if (P.tipo === 'site') {
      try { await chamarSite('Responda só com JSON.', 'Responda {"ok": true}'); return '✓ Funcionando! A IA do site respondeu.'; }
      catch (e) { if (/Cancelado/.test(e.message)) throw e; return '✓ Pronta. A parte online não respondeu agora; enquanto isso, o Assistente SSMA sem internet faz o trabalho.'; }
    }
    const r = await chamar('Responda só com JSON.', 'Responda {"ok": true}');
    if (!(r && r.ok)) throw new Error('A IA respondeu, mas de um jeito inesperado.');
    return '✓ Funcionando! A IA está pronta.';
  };

  /* ---------------- instruções para a IA ---------------- */
  const ICONES = Object.keys(D.ICONS).join(', ');
  const REGRAS_COMUNS = `
REGRAS OBRIGATÓRIAS
- Escreva em português do Brasil, simples e direto, para motoristas e equipes operacionais.
- Uma mensagem por slide. Frases curtas.
- NUNCA invente números, estatísticas, percentuais, valores, datas, nomes de pessoas, placas, nomes de empresas ou de clientes. Todo campo de número ("numero", "valor") fica vazio: "". O site mostra [PREENCHER] para o usuário colocar o dado real.
- Não cite número de norma, lei ou artigo, a não ser que o usuário tenha citado.
- O conteúdo precisa ser tecnicamente correto em segurança do trabalho e transporte. Na dúvida, seja genérico e oriente a consultar o procedimento da empresa e o SSMA.
- Não repita o mesmo formato em dois slides seguidos.
- Responda SOMENTE com JSON válido, sem texto fora do JSON.

FORMATOS DE SLIDE (campo "formato") E CAMPOS DE CADA UM
- "cards": "titulo" + "blocos" (1 a 4 itens {"icone","titulo","texto"}). Ícones possíveis: ${ICONES}.
- "passos": "titulo" + "blocos" (2 a 4 itens {"titulo","texto"}), em ordem.
- "foto": "titulo" + "frase" (o usuário coloca a foto depois).
- "mensagem": "sobretitulo" + "frase" de impacto.
- "numero": "titulo" + "legenda" (o que o número representa) + "unidade" opcional + "numero": "".
- "grafico": "titulo" + "itens" (2 a 6 {"rotulo","valor": ""}) + "unidade" opcional.
- "lista": "titulo" + "frase" com os itens separados por "\\n".
- "duas_colunas": "titulo" + "blocos" com EXATAMENTE 2 itens {"titulo","texto"}; no "texto", itens separados por "\\n" (ex.: Certo × Errado).
- "linha_tempo": "titulo" + "blocos" (3 a 6 {"titulo": etapa ou fase, "texto"}); não invente datas.
- "secao": "titulo" + "frase" (divisor de seção).
- "texto_imagem": "titulo" + "frase" (parágrafo de até 60 palavras).
- "imagem": "titulo" + "frase" (legenda; o usuário coloca a imagem).
- "tabela": "titulo" + "tabela" {"cab": [colunas], "linhas": [[...], ...]}, só com conteúdo qualitativo, sem números inventados.
- "anexo": "titulo" (o usuário anexa a imagem ou PDF do documento).
Todo slide pode ter "sobretitulo" (opcional) e DEVE ter "fala": o que o apresentador diz, de 2 a 5 frases naturais, sem ler o slide palavra por palavra.`;

  const FORMATO_JSON = (livre) => `
FORMATO DA RESPOSTA (JSON)
{
  "tema": "título curto da apresentação",
  ${livre ? `"subtitulo": "linha de apoio curta",
  "categoria": "ex.: Treinamento, Reunião de resultados, Integração",
  "visual": um de [${Object.keys(D.VISUAIS).filter((k) => k !== 'personalizado').map((k) => `"${k}"`).join(', ')}] que combine com o assunto,` : `"tipo": um de [${Object.keys(D.TIPOS).map((k) => `"${k}"`).join(', ')}],`}
  "objetivo": "uma frase",
  "mensagem": "a frase principal que todos devem lembrar",
  "capaFala": "fala de abertura (2 a 3 frases)",
  "fimFala": "fala de encerramento (1 a 2 frases)",
  "slides": [ { "formato": "...", ...campos do formato..., "fala": "..." } ],
  "quiz": [ 3 perguntas { "pergunta": "...", "alternativas": ["a","b","c","d"], "correta": índice de 0 a 3 } sobre o conteúdo, com alternativas erradas plausíveis ]
}
Os "slides" NÃO incluem capa nem encerramento (o site cria esses dois).`;

  const SISTEMA_DSS = `Você é especialista em SSMA (Segurança, Saúde e Meio Ambiente) de uma transportadora rodoviária de produtos perigosos e prepara o DSS (Diálogo de Segurança Semanal), apresentado em poucos minutos para motoristas e equipes de pátio.
REGRAS DO DSS
- Entre 6 e 13 slides de conteúdo (o total, com capa e encerramento, nunca passa de 15). Siga a quantidade pedida pelo usuário, se houver.
- No máximo 4 blocos e cerca de 40 palavras por slide.
- Varie os formatos (foto de impacto, cards, número em destaque, gráfico, passo a passo...).
- Tipo "violacao": inclua um slide "violacoes" ({"formato":"violacoes","tipos":[tipos de violação de telemetria pertinentes]}), sem números, e no máximo um slide "naoanunciadas" ({"formato":"naoanunciadas"}).
- Tipo "licao": inclua um slide "anexo" para o documento da lição aprendida.
- Formatos extras do DSS: "violacoes" e "naoanunciadas" (só no tipo violação).
${REGRAS_COMUNS}
${FORMATO_JSON(false)}`;

  const SISTEMA_LIVRE = `Você é especialista em criar apresentações corporativas claras e bem estruturadas, com foco em segurança, saúde, meio ambiente e operação de uma transportadora (mas atende qualquer assunto que o usuário pedir).
REGRAS DA APRESENTAÇÃO
- Siga a quantidade de slides pedida pelo usuário. Se ele não disser, use entre 8 e 14 slides de conteúdo.
- Organize em começo, meio e fim; use "secao" para separar partes em apresentações longas.
- Sem limite rígido de palavras, mas mantenha os slides fáceis de ler.
${REGRAS_COMUNS}
${FORMATO_JSON(true)}`;

  /* ---------------- limpeza: só campos permitidos e nenhum número inventado ---------------- */
  const str = (x, max) => String(x == null ? '' : x).slice(0, max || 600);
  function limparSlide(s, livre) {
    if (!s || !D.FORMATOS[s.formato]) return null;
    if (livre && D.SO_DSS.includes(s.formato)) return null;
    const o = { formato: s.formato, sobretitulo: str(s.sobretitulo, 80), titulo: str(s.titulo, 120), frase: str(s.frase, 900), fala: str(s.fala, 1500), unidade: str(s.unidade, 20), legenda: str(s.legenda, 200) };
    if (Array.isArray(s.blocos)) o.blocos = s.blocos.slice(0, s.formato === 'linha_tempo' ? 6 : 4).map((b) => ({ icone: D.ICONS[b && b.icone] ? b.icone : '', titulo: str(b && b.titulo, 90), texto: str(b && b.texto, 500) }));
    if (Array.isArray(s.itens)) o.itens = s.itens.slice(0, 6).map((i) => ({ rotulo: str(i && i.rotulo, 60), valor: '' }));
    if (Array.isArray(s.tipos)) o.tipos = s.tipos.slice(0, D.LIMITES.tipos).map((t) => str(t, 60));
    if (s.tabela && Array.isArray(s.tabela.cab)) {
      const cab = s.tabela.cab.slice(0, 6).map((c) => str(c, 60));
      o.tabela = { cab, linhas: (s.tabela.linhas || []).slice(0, 12).map((l) => cab.map((_, k) => str(Array.isArray(l) ? l[k] : '', 160))) };
    }
    if (s.formato === 'anexo') o.anexoTipo = ['licao', 'boletim', 'outro'].includes(s.anexoTipo) ? s.anexoTipo : (livre ? 'outro' : 'licao');
    o.numero = ''; // números sempre pelo usuário
    return D.novoSlide(o.formato, o);
  }
  function limparQuiz(q) {
    if (!Array.isArray(q)) return null;
    const out = q.slice(0, 3).map((x) => ({ pergunta: str(x && x.pergunta, 300), alternativas: [0, 1, 2, 3].map((k) => str(x && x.alternativas && x.alternativas[k], 300)), correta: Math.max(0, Math.min(3, parseInt(x && x.correta, 10) || 0)) }));
    while (out.length < 3) out.push({ pergunta: '', alternativas: ['', '', '', ''], correta: 0 });
    return out;
  }


  /* ---------------- foto de referência: a IA "olha" a foto ---------------- */
  D.iaDescreverFoto = async function (src, sinal) {
    const cfg = D.iaConfig(), P = D.IA_PROVEDORES[cfg.provedor] || {};
    const pedido = 'Descreva esta foto em português do Brasil, em até 80 palavras, para montar uma apresentação de segurança do trabalho: o que aparece, onde é, quem está (sem nomes), equipamentos, riscos e boas práticas visíveis. Não invente números.';
    const ctrl = new AbortController(); const lim = setTimeout(() => ctrl.abort(), 60000);
    if (sinal) sinal.addEventListener('abort', () => ctrl.abort());
    try {
      if (P.tipo === 'gemini' && tem(cfg.chave)) {
        const m = /^data:(image\/[a-z+]+);base64,(.*)$/.exec(src); if (!m) return '';
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(tem(cfg.modelo) ? cfg.modelo : P.modelo)}:generateContent`, { method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.chave.trim() },
          body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: pedido }, { inline_data: { mime_type: m[1], data: m[2] } }] }] }) });
        const j = await r.json(); const c = j.candidates && j.candidates[0];
        return c && c.content ? c.content.parts.map((x) => x.text || '').join('').trim().slice(0, 900) : '';
      }
      if (P.tipo === 'offline') return '';
      const corpo = { model: 'openai', messages: [{ role: 'user', content: [{ type: 'text', text: pedido }, { type: 'image_url', image_url: { url: src } }] }], private: true, referrer: 'animados' };
      for (const url of ['https://text.pollinations.ai/openai', 'https://gen.pollinations.ai/v1/chat/completions']) {
        try {
          const r = await fetch(url, { method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
          if (!r.ok) continue;
          const j = await r.json(); const msg = j.choices && j.choices[0] && j.choices[0].message;
          if (msg && typeof msg.content === 'string' && msg.content.trim()) return msg.content.trim().slice(0, 900);
        } catch (e) { if (sinal && sinal.aborted) throw new Error('Cancelado.'); }
      }
    } catch (e) { if (/Cancelado/.test(e.message)) throw e; } finally { clearTimeout(lim); }
    return '';
  };
  /* cores principais da foto, para o visual dos slides combinar com ela */
  D.coresDaFoto = function (src) {
    return new Promise((res) => {
      const im = new Image();
      im.onload = () => {
        const c = document.createElement('canvas'); c.width = 48; c.height = 48; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 48, 48);
        const d = g.getImageData(0, 0, 48, 48).data, cx = {};
        for (let i = 0; i < d.length; i += 4) { const k = [d[i] >> 5, d[i + 1] >> 5, d[i + 2] >> 5].join(','); (cx[k] = cx[k] || { n: 0, r: 0, g: 0, b: 0 }); cx[k].n++; cx[k].r += d[i]; cx[k].g += d[i + 1]; cx[k].b += d[i + 2]; }
        const cores = Object.values(cx).map((o) => { const r = o.r / o.n, gg = o.g / o.n, b = o.b / o.n, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b); return { r, g: gg, b, n: o.n, sat: mx ? (mx - mn) / mx : 0, lum: (0.299 * r + 0.587 * gg + 0.114 * b) / 255 }; });
        const hex = (o, f) => '#' + [o.r, o.g, o.b].map((v) => Math.round(Math.max(0, Math.min(255, v * (f || 1)))).toString(16).padStart(2, '0')).join('');
        const viva = cores.filter((o) => o.sat > 0.45 && o.lum > 0.3).sort((a, b) => b.n * b.sat - a.n * a.sat)[0];
        const escura = cores.filter((o) => o.n > 8).sort((a, b) => (a.lum - a.sat * 0.3) - (b.lum - b.sat * 0.3))[0] || cores[0];
        let principal = escura; let f = 1; if (principal.lum > 0.3) f = 0.3 / principal.lum;
        let acento = '#F59E0B';
        if (viva) { const k = viva.lum < 0.55 ? 0.55 / viva.lum : 1; acento = hex(viva, Math.min(k, 2.2)); }
        res({ principal: hex(principal, f), acento });
      };
      im.onerror = () => res(null); im.src = src;
    });
  };
  async function usarFoto(pedido, base, sinal) {
    if (!base.fotoRef) return pedido;
    if (D.iaProgresso) D.iaProgresso('Olhando a sua foto…');
    const desc = await D.iaDescreverFoto(base.fotoRef, sinal);
    base._descFoto = desc;
    return desc ? `${pedido}\n\nO usuário enviou uma FOTO. Monte os slides de acordo com o que aparece nela: ${desc}` : `${pedido}\n(O usuário enviou uma foto de referência; ela vai na capa e em um slide de foto.)`;
  }


  /* ---------------- PESQUISA: perguntas livres, com busca na internet quando possível ---------------- */
  const SIST_PESQ = 'Você é um assistente de pesquisa em português do Brasil, preciso e direto. Responda com base em fatos; quando houver normas brasileiras (NRs, leis, ANTT, ABNT), cite o número. Se não tiver certeza, diga. Organize com títulos curtos e listas quando ajudar. No fim, liste as fontes (links) que você usou, se houver.';
  D.iaPesquisar = async function (pergunta, historico, sinal) {
    const cfg = D.iaConfig(), P = D.IA_PROVEDORES[cfg.provedor] || {};
    const msgs = [{ role: 'system', content: SIST_PESQ }].concat((historico || []).slice(-8)).concat([{ role: 'user', content: pergunta }]);
    // Gemini com chave: usa a busca do Google embutida
    if (P.tipo === 'gemini' && tem(cfg.chave)) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(tem(cfg.modelo) ? cfg.modelo : P.modelo)}:generateContent`, { method: 'POST', signal: sinal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.chave.trim() },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: SIST_PESQ }] }, tools: [{ google_search: {} }], contents: msgs.slice(1).map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })) }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error((j.error && j.error.message) || 'A IA recusou o pedido.');
      const c = j.candidates && j.candidates[0];
      const texto = c && c.content ? c.content.parts.map((x) => x.text || '').join('') : '';
      const fontes = ((c && c.groundingMetadata && c.groundingMetadata.groundingChunks) || []).map((g) => g.web).filter(Boolean).map((w) => ({ titulo: w.title, url: w.uri }));
      return { texto, fontes, fonte: 'Gemini + Google' };
    }
    if (P.tipo !== 'offline') {
      for (const modelo of ['searchgpt', 'openai-large', 'openai']) {
        try {
          const ctrl = new AbortController(); const lim = setTimeout(() => ctrl.abort(), 90000);
          if (sinal) sinal.addEventListener('abort', () => ctrl.abort());
          const r = await fetch('https://text.pollinations.ai/openai', { method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: modelo, messages: msgs, private: true, referrer: 'animados' }) });
          clearTimeout(lim);
          if (!r.ok) continue;
          const j = await r.json(); const m = j.choices && j.choices[0] && j.choices[0].message;
          if (m && typeof m.content === 'string' && m.content.trim()) return { texto: m.content.trim(), fontes: [], fonte: 'IA do site' + (modelo === 'searchgpt' ? ' (com busca na internet)' : '') };
        } catch (e) { if (sinal && sinal.aborted) throw new Error('Cancelado.'); }
      }
    }
    // sem internet: responde com a base do Assistente SSMA
    const T = D.acharTema(pergunta);
    if (!T) return { texto: 'Sem internet, eu só consigo responder sobre os temas de segurança da base do Assistente SSMA (' + D.temasConhecidos().slice(0, 12).join(', ') + '…). Conecte-se à internet para pesquisar qualquer assunto, ou use os botões de pesquisa abaixo.', fontes: [], fonte: 'Assistente SSMA (sem internet)' };
    const li = (a) => a.map((x) => '- ' + (Array.isArray(x) ? x.filter(Boolean).join(': ') : x)).join('\n');
    return { texto: `## ${T.nome}\n\n**Mensagem principal:** ${T.msg}\n\n### Riscos\n${li([T.risco[1]])}\n\n### O que fazer\n${li(T.passos[1].map((b) => b.filter ? b.filter(Boolean).join(' — ') : b))}\n\n### Dicas\n${li(T.dicas[1])}\n\n### Errado x certo\n${li(T.errado.map((x) => '❌ ' + x))}\n${li(T.certo.map((x) => '' + x))}`, fontes: [], fonte: 'Assistente SSMA (sem internet)' };
  };

  /* ---------------- narração (voz lendo o texto das cenas) ---------------- */
  D.VOZES_NARR = { nova: 'Feminina clara', shimmer: 'Feminina suave', alloy: 'Neutra', echo: 'Masculina', onyx: 'Masculina grave', fable: 'Expressiva' };
  /* texto que será lido: junta as cenas e escreve números/siglas por extenso quando possível */
  D.roteiroNarracao = function (a) {
    const partes = (a.cenas || []).map((c) => D.textoCena(c)).filter(Boolean).map((t) => t.replace(/\[PREENCHER\]/gi, '').trim()).filter(Boolean);
    return partes.join('. ').replace(/\.{2,}/g, '.').replace(/\s+/g, ' ').trim().slice(0, 3000);
  };
  const VOZ_GEMINI = { nova: 'Kore', shimmer: 'Aoede', alloy: 'Zephyr', echo: 'Puck', onyx: 'Charon', fable: 'Fenrir' };
  const INSTR_NARR = 'Leia em voz alta, em português do Brasil, como narrador de vídeo de segurança do trabalho, com tom claro, firme e pausado. Leia exatamente o texto, sem comentar:';
  // áudio PCM 16 bits (o que o Gemini devolve) -> arquivo WAV
  function pcmParaWav(b64, taxa) {
    const bin = atob(b64), n = bin.length, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
    const txt = (o, t) => { for (let k = 0; k < t.length; k++) v.setUint8(o + k, t.charCodeAt(k)); };
    txt(0, 'RIFF'); v.setUint32(4, 36 + n, true); txt(8, 'WAVE'); txt(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, taxa, true); v.setUint32(28, taxa * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); txt(36, 'data'); v.setUint32(40, n, true);
    const u = new Uint8Array(buf, 44); for (let k = 0; k < n; k++) u[k] = bin.charCodeAt(k);
    return new Blob([buf], { type: 'audio/wav' });
  }
  const blobParaUrl = (b) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
  // divide o texto em pedaços curtos (para serviços que recebem o texto pelo endereço)
  function pedacos(txt, max) {
    const frases = txt.match(/[^.!?]+[.!?]*/g) || [txt], out = []; let atual = '';
    frases.forEach((f) => { f = f.trim(); if (!f) return; if ((atual + ' ' + f).length > max && atual) { out.push(atual); atual = f; } else atual = atual ? atual + ' ' + f : f; });
    if (atual) out.push(atual);
    return out.flatMap((p) => (p.length <= max ? [p] : p.match(new RegExp('.{1,' + max + '}(\\s|$)', 'g')) || [p]));
  }
  async function buscar(url, op, sinal, ms) {
    const ctrl = new AbortController(); const lim = setTimeout(() => ctrl.abort(), ms || 90000);
    const solta = () => ctrl.abort(); if (sinal) sinal.addEventListener('abort', solta);
    try { return await fetch(url, Object.assign({}, op, { signal: ctrl.signal })); }
    finally { clearTimeout(lim); if (sinal) sinal.removeEventListener('abort', solta); }
  }
  const VOZ_SERVICOS = {
    // 1) Gemini (chave grátis do Google AI Studio): a voz mais natural
    async gemini(script, v, sinal) {
      const chave = D.chaveDe('gemini'); if (!tem(chave)) return null;
      let ultimo = '';
      for (const modelo of ['gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts', 'gemini-2.5-pro-preview-tts']) {
        const r = await buscar(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave.trim() },
          body: JSON.stringify({ contents: [{ parts: [{ text: INSTR_NARR + '\n\n' + script }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOZ_GEMINI[v] || 'Kore' } } } } }) }, sinal, 180000);
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { ultimo = (j.error && j.error.message) || ('erro ' + r.status); if (r.status === 404 || r.status === 400) continue; throw new Error('Gemini: ' + ultimo); }
        const parte = (((j.candidates || [])[0] || {}).content || { parts: [] }).parts.find((x) => x.inlineData && x.inlineData.data);
        if (!parte) { ultimo = 'não devolveu áudio'; continue; }
        const taxa = +((/rate=(\d+)/.exec(parte.inlineData.mimeType || '') || [])[1]) || 24000;
        const wav = /wav|mpeg|mp3/.test(parte.inlineData.mimeType || '') ? null : pcmParaWav(parte.inlineData.data, taxa);
        return { url: wav ? await blobParaUrl(wav) : `data:${parte.inlineData.mimeType};base64,${parte.inlineData.data}`, nome: 'Narração (Gemini) — ' + D.VOZES_NARR[v] };
      }
      throw new Error('Gemini: ' + ultimo);
    },
    // 2) Pollinations com chave (grátis em enter.pollinations.ai)
    async pollChave(script, v, sinal) {
      const chave = D.chaveDe('pollinations'); if (!tem(chave)) return null;
      const r = await buscar('https://gen.pollinations.ai/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + chave.trim() },
        body: JSON.stringify({ model: 'openai-audio', modalities: ['text', 'audio'], audio: { voice: v, format: 'mp3' }, messages: [{ role: 'system', content: INSTR_NARR }, { role: 'user', content: script }] }) }, sinal, 150000);
      if (!r.ok) throw new Error('Pollinations (com chave): erro ' + r.status + (r.status === 401 || r.status === 403 ? ' — confira a chave' : r.status === 402 ? ' — sem saldo na conta' : ''));
      const j = await r.json(); const au = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.audio;
      if (au && au.data) return { url: 'data:audio/mpeg;base64,' + au.data, nome: 'Narração — ' + D.VOZES_NARR[v] };
      throw new Error('Pollinations (com chave): não devolveu o áudio');
    },
    // 3) Pollinations sem chave (antigo; às vezes ocupado ou fora do ar)
    async pollGratis(script, v, sinal) {
      try {
        const r = await buscar('https://text.pollinations.ai/openai', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'openai-audio', modalities: ['text', 'audio'], audio: { voice: v, format: 'mp3' }, messages: [{ role: 'system', content: INSTR_NARR }, { role: 'user', content: script }], private: true, referrer: 'animados-ssma' }) }, sinal, 120000);
        if (r.ok) { const j = await r.json().catch(() => ({})); const au = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.audio; if (au && au.data) return { url: 'data:audio/mpeg;base64,' + au.data, nome: 'Narração — ' + D.VOZES_NARR[v] }; }
      } catch (e) { if (sinal && sinal.aborted) throw e; }
      // por endereço, em pedaços curtos, juntando os MP3
      const partes = [];
      for (const p of pedacos(script, 380)) {
        const r = await buscar(`https://text.pollinations.ai/${encodeURIComponent(p)}?model=openai-audio&voice=${v}&referrer=animados-ssma`, {}, sinal, 90000);
        const tipo = r.headers.get('content-type') || '';
        if (!r.ok || !/audio/.test(tipo)) throw new Error('voz grátis da Pollinations indisponível (' + (r.ok ? 'sem áudio' : 'erro ' + r.status) + ')');
        partes.push(await r.arrayBuffer());
      }
      return { url: await blobParaUrl(new Blob(partes, { type: 'audio/mpeg' })), nome: 'Narração — ' + D.VOZES_NARR[v] };
    }
  };
  D.gerarNarracao = async function (a, sinal, voz) {
    const script = D.roteiroNarracao(a);
    if (!script) throw new Error('Não há texto para narrar. Preencha os títulos e textos das cenas.');
    const v = D.VOZES_NARR[voz] ? voz : 'nova';
    const motivos = [];
    for (const [k, fn] of Object.entries(VOZ_SERVICOS)) {
      try {
        if (D.iaProgresso) D.iaProgresso(k === 'gemini' ? 'Gerando a voz com o Gemini…' : 'Gerando a voz…');
        const r = await fn(script, v, sinal);
        if (r) return r;
      } catch (e) {
        if (sinal && sinal.aborted) throw new Error('Cancelado.');
        motivos.push(/Failed to fetch|NetworkError|Load failed|aborted/i.test(e.message) ? (k === 'gemini' ? 'Gemini: sem conexão' : 'Pollinations: sem conexão ou bloqueado') : e.message);
      }
    }
    const err = new Error('Não consegui gerar a narração online.' + (motivos.length ? ' (' + motivos.join('; ') + ')' : ''));
    err.semVoz = true; err.motivos = motivos;
    throw err;
  };

  /* voz do navegador (sem internet): toca no Play, cena por cena. Não entra no arquivo de vídeo. */
  D.vozNavegadorDisponivel = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
  D.vozPtBR = function () {
    if (!D.vozNavegadorDisponivel()) return null;
    const vs = speechSynthesis.getVoices();
    return vs.find((x) => /pt[-_]BR/i.test(x.lang) && /google|natural|online/i.test(x.name)) || vs.find((x) => /pt[-_]BR/i.test(x.lang)) || vs.find((x) => /^pt/i.test(x.lang)) || null;
  };
  D.falarNavegador = function (texto, vol) {
    if (!D.vozNavegadorDisponivel()) return;
    speechSynthesis.cancel();
    const t = String(texto || '').replace(/\[PREENCHER\]/gi, '').trim(); if (!t) return;
    const u = new SpeechSynthesisUtterance(t); const vz = D.vozPtBR();
    if (vz) u.voice = vz; u.lang = 'pt-BR'; u.rate = 1; u.volume = vol == null ? 1 : +vol;
    speechSynthesis.speak(u);
  };
  D.calarNavegador = () => { if (D.vozNavegadorDisponivel()) speechSynthesis.cancel(); };

  /* ---------------- gerar apresentação inteira ---------------- */
  D.iaGerarApresentacao = async (pedido0, base0, sinal) => {
    const base = Object.assign({}, base0); const foto = base.fotoRef; delete base.fotoRef;
    const pedido = foto ? await usarFoto(pedido0, Object.assign(base, { fotoRef: foto }), sinal) : pedido0;
    delete base.fotoRef; const desc = base._descFoto; delete base._descFoto;
    const p = await comReserva(() => gerarOnline(pedido, base, sinal), () => D.assistenteGerar(desc ? `${pedido0}. ${desc}` : pedido0, base));
    if (foto) {
      p.fotoCapa = foto;
      const alvoS = p.slides.find((x) => ['foto', 'texto_imagem'].includes(x.formato));
      if (alvoS) alvoS.foto = foto;
      else { const k = Math.min(2, p.slides.length); const cheio = p.modo !== 'livre' && p.slides.length >= D.LIMITES.slides - 2; p.slides.splice(k, cheio ? 1 : 0, D.novoSlide('foto', { titulo: p.tema, frase: p.mensagem || '', foto })); }
      if (p.modo === 'livre' && (!base0.visual || base0.visual === 'auto')) {
        const cs = await D.coresDaFoto(foto);
        if (cs) { p.visual = 'personalizado'; p.corPrincipal = cs.principal; p.corAcento = cs.acento; }
      }
    }
    p.figura = D.figuraDoTema([pedido, p.tema, p.objetivo].join(' '));
    D.prepararDesenhos(p);
    return p;
  };
  async function gerarOnline(pedido, base, sinal) {
    const livre = base.modo === 'livre';
    const extras = [];
    if (!livre && base.tipo && base.tipo !== 'auto') extras.push(`Tipo de DSS: ${base.tipo}.`);
    if (tem(base.publico)) extras.push(`Público: ${base.publico}.`);
    if (base.qtd) extras.push(`Quantidade de slides de conteúdo: ${base.qtd}.`);
    const j = await chamar(livre ? SISTEMA_LIVRE : SISTEMA_DSS, `Pedido do usuário: ${pedido}\n${extras.join('\n')}`, sinal);
    const dados = Object.assign({}, base, {
      tema: str(j.tema, 120) || pedido.slice(0, 90), objetivo: str(j.objetivo, 300), mensagem: str(j.mensagem, 300),
      capaFala: str(j.capaFala, 1000), fimFala: str(j.fimFala, 800)
    });
    if (livre) {
      dados.subtitulo = str(j.subtitulo, 140); dados.categoria = str(j.categoria, 40);
      if (!base.visual || base.visual === 'auto') dados.visual = D.VISUAIS[j.visual] && j.visual !== 'personalizado' ? j.visual : 'corporativo';
    } else if (!base.tipo || base.tipo === 'auto') dados.tipo = D.TIPOS[j.tipo] ? j.tipo : 'comportamental';
    delete dados.publico; delete dados.qtd;
    const p = D.normalizarProjeto(Object.assign({ modo: livre ? 'livre' : 'dss' }, dados));
    p.slides = (Array.isArray(j.slides) ? j.slides : []).map((s) => limparSlide(s, livre)).filter(Boolean);
    if (!livre) p.slides = p.slides.slice(0, D.LIMITES.slides - 2);
    if (!p.slides.length) throw new Error('A IA não devolveu slides. Tente descrever o tema com um pouco mais de detalhe.');
    const q = limparQuiz(j.quiz); if (q) p.quiz = q;
    if (p.slides.length < 3) throw new Error('Resposta curta demais.');
    p.geradoPorIA = true;
    return p;
  }

  /* ---------------- refazer um slide ---------------- */
  D.iaRefazerSlide = (p, idx, instrucao, sinal) => comReserva(() => refazerOnline(p, idx, instrucao, sinal), () => {
    const r = D.assistenteRefazer(p, idx, instrucao);
    if (!r) throw new Error('Para este formato o assistente sem internet não tem outra versão. Troque o formato na lista acima.');
    return r;
  });
  async function refazerOnline(p, idx, instrucao, sinal) {
    const livre = p.modo === 'livre';
    const s = p.slides[idx];
    const contexto = p.slides.map((x, k) => `${k + 2}. [${x.formato}] ${x.titulo || x.frase || ''}`.slice(0, 120)).join('\n');
    const atual = JSON.stringify({ formato: s.formato, sobretitulo: s.sobretitulo, titulo: s.titulo, frase: s.frase, blocos: s.blocos, itens: s.itens.map((i) => ({ rotulo: i.rotulo })), legenda: s.legenda, unidade: s.unidade, tabela: s.tabela, fala: s.fala });
    const sist = (livre ? SISTEMA_LIVRE : SISTEMA_DSS).replace(/FORMATO DA RESPOSTA \(JSON\)[\s\S]*$/, '') + `
FORMATO DA RESPOSTA: um único objeto JSON de slide, por exemplo {"formato":"cards","titulo":"...","blocos":[...],"fala":"..."}.`;
    const usuario = `Apresentação: “${p.tema}”${p.objetivo ? ' — objetivo: ' + p.objetivo : ''}.
Slides atuais:
${contexto}
Refaça o slide ${idx + 2}. Conteúdo atual: ${atual}
${tem(instrucao) ? 'Pedido do usuário para este slide: ' + instrucao : 'Melhore o texto e, se fizer sentido, escolha um formato mais adequado (diferente dos slides vizinhos).'}`;
    const j = await chamar(sist, usuario, sinal);
    const novo = limparSlide(j.slide || j, livre);
    if (!novo) throw new Error('A IA devolveu um slide inválido. Tente de novo.');
    novo.id = s.id;
    if (s.foto) novo.foto = s.foto;
    if (s.anexo) novo.anexo = s.anexo;
    if (s.formato === novo.formato && s.formato === 'violacoes') { novo.filiais = s.filiais; novo.tipos = s.tipos; }
    return D.normalizar(novo);
  }

  /* ---------------- quiz e falas ---------------- */
  const resumo = (p) => `Apresentação “${p.tema}”. Objetivo: ${p.objetivo || '-'}. Mensagem: ${p.mensagem || '-'}.
Conteúdo dos slides:
${p.slides.map((s, k) => `${k + 2}. ${[s.titulo, s.frase, ...s.blocos.map((b) => [b.titulo, b.texto].filter(tem).join(': '))].filter(tem).join(' | ')}`).join('\n')}`;
  D.iaGerarQuiz = (p, sinal) => comReserva(() => quizOnline(p, sinal), () => D.assistenteQuiz(p));
  async function quizOnline(p, sinal) {
    const j = await chamar(`Você cria quizzes de verificação de aprendizagem em português do Brasil, simples, para equipes operacionais. Nunca invente números. Responda SOMENTE com JSON: {"quiz":[3 itens {"pergunta","alternativas":[4 textos],"correta": índice 0-3}]}. Alternativas erradas plausíveis; varie a posição da correta.`, resumo(p), sinal);
    const q = limparQuiz(j.quiz || j);
    if (!q || !q[0].pergunta) throw new Error('Quiz vazio.');
    return q;
  }
  D.iaGerarFalas = (p, sinal) => comReserva(() => falasOnline(p, sinal), () => D.assistenteFalas(p));
  async function falasOnline(p, sinal) {
    const j = await chamar(`Você escreve a fala do apresentador de cada slide, em português do Brasil, natural, de 2 a 5 frases por slide, sem ler o slide palavra por palavra. Nunca invente números. Responda SOMENTE com JSON: {"capaFala":"...","falas":["fala do slide 2","fala do slide 3",...],"fimFala":"..."} com exatamente ${p.slides.length} falas.`, resumo(p), sinal);
    if (!Array.isArray(j.falas) || !j.falas.length) throw new Error('Falas vazias.');
    return { capa: str(j.capaFala, 1000), falas: j.falas.map((f) => str(f, 1500)), fim: str(j.fimFala, 800) };
  }

  /* ---------------- REELS: roteiro vertical ---------------- */
  D.iaGerarReel = (o, sinal) => comReserva(() => reelOnline(o, sinal), () => D.assistenteReel(o));
  async function reelOnline(o, sinal) {
    const modelos = Object.entries(D.MODELOS_CENA).map(([k, m]) => `"${k}": ${m.nome}. Campos: ${m.campos.map((x) => (x === 'imagem' ? 'descImagem (descrição do desenho, em inglês)' : x)).join(', ')}.`).join('\n');
    const dur = Math.max(15, Math.min(60, +o.dur || 30));
    const j = await chamar(`Você roteiriza Reels animados verticais da equipe de SSMA de uma transportadora rodoviária de produtos perigosos (estrada, caminhão-tanque, segurança). Público: motoristas e colaboradores.
TOM: formal, curto e respeitoso. Os motoristas já conhecem as regras: lembre, sem sermão. Exemplos de tom: "Motor ligado, celular desligado.", "A mensagem espera. A estrada, não.", "Parado no trânsito também é direção." Evite frases informais ou estranhas.
FIDELIDADE: não contradiga os procedimentos da empresa (PO SSMA 27 para Carga Líquida, PO SSMA 27.1 para Demais Operações). Exemplo: ver mensagens e ligar é permitido com o caminhão estacionado em local seguro; não escreva "só no horário de almoço". NUNCA invente números (velocidade, metros, quantidades): use [PREENCHER] se precisar de um número que o usuário não deu. Sem nomes de pessoas, placas ou clientes, a não ser os informados.
Textos na tela curtíssimos: título até 7 palavras, texto até 14 palavras.
Modelos de cena:
${modelos}
Comece com "abertura" e termine com "encerramento". Use cerca de uma cena a cada 4 a 5 segundos.
No tipo "Certo x errado e o porquê": as cenas do comportamento errado têm o título exatamente "Errado", as do comportamento certo "Certo" e a explicação "Por quê?" (o site desenha essas etiquetas).
Responda SOMENTE com JSON: {"tema":"...","figura":um de [${Object.keys(D.FIGURAS_NOMES).map((k) => '"' + k + '"').join(', ')}],"cenas":[{"modelo":"...","titulo":"...","texto":"...","icone":"...","descImagem":"...","duracao":4}]}. Na cena "lista", itens separados por "\n".`,
    `Tema: ${o.tema}\nTipo de vídeo: ${D.REELS_TIPOS[o.tipo] || o.tipo}\nDuração total: ${dur} segundos\nPúblico: ${D.REELS_PUBLICO[o.publico] || o.publico}${tem(o.frases) ? `\nFrases que precisam aparecer EXATAMENTE como escritas (cada uma numa cena "frase"):\n${o.frases}` : ''}`, sinal);
    let cenas = (j.cenas || []).filter((c) => c && D.MODELOS_CENA[c.modelo]).slice(0, 20).map((c) => {
      const extra = { titulo: str(c.titulo, 80), texto: str(c.texto, 200), numero: '', descImagem: c.modelo === 'ilustracao' ? str(c.descImagem || c.titulo, 300) : '', duracao: Math.max(2, Math.min(10, parseInt(c.duracao, 10) || 4)) };
      if (D.ICONS[c.icone]) extra.icone = c.icone;
      return D.novaCena(c.modelo, extra);
    });
    if (cenas.length < 3) throw new Error('Roteiro curto demais.');
    const obrig = String(o.frases || '').split('\n').map((x) => x.trim()).filter(Boolean);
    obrig.forEach((f) => { if (!cenas.some((c) => [c.titulo, c.texto].includes(f))) cenas.splice(Math.max(1, cenas.length - 1), 0, D.novaCena('frase', { texto: f, duracao: 3, obrigatoria: true })); });
    if (cenas[0].modelo !== 'abertura') cenas.unshift(D.novaCena('abertura', { titulo: str(j.tema, 80) || o.tema, texto: D.REELS_TIPOS[o.tipo] || '', duracao: 3 }));
    if (cenas[cenas.length - 1].modelo !== 'encerramento') cenas.push(D.novaCena('encerramento', { titulo: 'Segurança é um valor.', duracao: 3 }));
    const fig = D.FIGURAS_NOMES[j.figura] ? j.figura : D.figuraDoTema(o.tema);
    cenas.forEach((c) => { if (c.modelo === 'ilustracao' && !c.figura) c.figura = fig; });
    const a = { cenas }; D.ajustarDuracaoAnim(a, dur);
    return { tema: str(j.tema, 100) || o.tema, cenas: a.cenas, figura: fig };
  }

  /* ---------------- cenas da animação ---------------- */
  D.iaGerarCenas = (pedido, sinal, dur) => comReserva(() => cenasOnline(pedido, sinal, dur), () => D.assistenteCenas(pedido, dur));
  async function cenasOnline(pedido, sinal, dur) {
    const modelos = Object.entries(D.MODELOS_CENA).map(([k, m]) => `"${k}": ${m.nome} — ${m.dica} Campos: ${m.campos.map((x) => (x === 'imagem' ? 'descImagem (descrição do desenho, em inglês)' : x)).join(', ')}.`).join('\n');
    const j = await chamar(`Você roteiriza animações curtas (20 a 60 segundos), sem narração, de segurança para uma transportadora de produtos perigosos, em português do Brasil. Textos curtíssimos (título até 8 palavras, texto até 14 palavras). NUNCA invente números: o campo "numero" fica sempre "".
Modelos de cena disponíveis:
${modelos}
Ícones possíveis: ${ICONES}.
Comece com "abertura" e termine com "encerramento". Use de 5 a 40 cenas (siga a duração pedida: cerca de uma cena a cada 6 segundos), incluindo 2 ou 3 cenas "ilustracao" com desenhos do ASSUNTO pedido (ex.: num tema sobre cães, mostre cães). Duração de cada cena entre 3 e 7 segundos.
Informe também "figura": a figura principal do tema, uma de [${Object.keys(D.FIGURAS_NOMES).map((k) => '"' + k + '"').join(', ')}].
Responda SOMENTE com JSON: {"tema":"...","figura":"...","cenas":[{"modelo":"...","titulo":"...","texto":"...","icone":"...","descImagem":"...","duracao":4}]}. Na cena "lista", os itens vão no "texto" separados por "\\n".`, `Pedido: ${pedido}${dur ? `\nDuração desejada do vídeo: ${dur} segundos (cerca de ${Math.round(dur / 6)} cenas).` : ''}`, sinal);
    const cenas = (j.cenas || []).filter((c) => c && D.MODELOS_CENA[c.modelo]).slice(0, D.LIMITE_CENAS).map((c) => {
      const extra = { titulo: str(c.titulo, 90), texto: str(c.texto, 300), numero: '', descImagem: c.modelo === 'ilustracao' ? str(c.descImagem || c.titulo, 300) : '', duracao: Math.max(2, Math.min(12, parseInt(c.duracao, 10) || D.MODELOS_CENA[c.modelo].dur)) };
      if (D.ICONS[c.icone]) extra.icone = c.icone;
      return D.novaCena(c.modelo, extra);
    });
    if (!cenas.length) throw new Error('A IA não devolveu cenas. Tente descrever melhor.');
    const fig = D.FIGURAS_NOMES[j.figura] ? j.figura : D.figuraDoTema(pedido);
    if (!cenas.some((c) => c.modelo === 'ilustracao')) cenas.splice(1, 0, D.novaCena('ilustracao', { titulo: str(j.tema, 80), descImagem: pedido, duracao: 5 }));
    cenas.forEach((c) => { if (c.modelo === 'ilustracao' && !c.figura) c.figura = fig; });
    return { tema: str(j.tema, 100) || pedido.slice(0, 80), cenas, figura: fig };
  }
})();

/* ---------------- IMAGENS COM IA (estilo “Dreamina”) ---------------- */
(function () {
  const D = window.DSS;
  const tem = (s) => s != null && String(s).trim() !== '';
  D.ESTILOS_IMAGEM = {
    foto: 'Foto realista', ilustracao: 'Ilustração plana (flat)', colagem: 'Colagem de papel recortado (como a animação)', '3d': 'Ilustração 3D', aquarela: 'Aquarela'
  };
  const ESTILO_EN = {
    foto: 'realistic professional photograph, natural light, sharp focus',
    ilustracao: 'clean flat vector illustration, simple shapes, limited palette',
    colagem: 'cut paper collage, layered paper textures with soft shadows, stop-motion look',
    '3d': 'soft 3D render, clay style, studio lighting',
    aquarela: 'watercolor illustration, soft washes'
  };
  D.iaImagemPronta = () => { const c = D.iaConfig(); return c.img === 'site' || (c.img !== 'nenhum' && !!D.chaveDe(c.img === 'openai' ? 'openai' : 'gemini')); };
  async function imagemSite(prompt, modelo, sinal) {
    const ctrl = new AbortController();
    const limite = setTimeout(() => ctrl.abort(), 120000);
    if (sinal) sinal.addEventListener('abort', () => ctrl.abort());
    const q = `?width=1280&height=720&nologo=true&model=${encodeURIComponent(modelo || 'flux')}&seed=${Math.floor(Math.random() * 1e6)}&referrer=gerador-apresentacoes-ssma`;
    const enc = encodeURIComponent(prompt.slice(0, 1200));
    try {
      for (const base of ['https://image.pollinations.ai/prompt/', 'https://gen.pollinations.ai/image/']) {
        for (let tent = 0; tent < 2; tent++) {
          let r;
          try { r = await fetch(base + enc + q, { signal: ctrl.signal }); } catch (e) { if (sinal && sinal.aborted) throw new Error('Cancelado.'); break; }
          if (r.status === 429 && tent === 0) { if (D.iaProgresso) D.iaProgresso('O gerador gratuito está ocupado; tentando de novo em alguns segundos…'); await esperar(16000, sinal); continue; }
          if (!r.ok) break;
          const b = await r.blob();
          if (!/^image\//.test(b.type) && b.size < 2000) break;
          return await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); });
        }
      }
    } finally { clearTimeout(limite); }
    throw new Error('O gerador de imagens gratuito não respondeu agora. Tente de novo em alguns segundos.');
  }
  /* descrição inicial da imagem, montada a partir do slide */
  D.sugestaoImagem = function (p, s) {
    const partes = [s && s.titulo, s && s.frase].filter(tem).join('. ');
    return `${partes || p.tema}. Contexto: ${p.tema}${p.modo === 'livre' ? '' : ', transporte rodoviário de produtos perigosos (caminhão-tanque)'}.`;
  };
  D.iaGerarImagem = async function (descricao, estilo, cores, sinal) {
    const c = D.iaConfig();
    if (c.img === 'nenhum') throw new Error('A geração de imagens está desligada em “IA”.');
    const prompt = `${ESTILO_EN[estilo] || ESTILO_EN.foto}. Wide 16:9 landscape image for a workplace safety presentation slide. Scene: ${descricao}
Color accents: ${cores}. Show correct safety behavior and proper PPE when people appear. No text, no letters, no numbers, no logos, no brand names, no license plates, no recognizable real people.`;
    if (c.img === 'site') return imagemSite(prompt, c.imgModelo, sinal);
    const prov = c.img === 'openai' ? 'openai' : 'gemini';
    const chave = D.chaveDe(prov);
    if (!tem(chave)) { const e = new Error(`Para gerar imagens com ${D.IA_IMAGEM[prov].nome}, cadastre a chave desse serviço em “IA”.`); e.semChave = true; throw e; }
    const modelo = tem(c.imgModelo) ? c.imgModelo.trim() : D.IA_IMAGEM[prov].modelo;
    let r, j;
    const falha = (e) => { if (e.name === 'AbortError') throw new Error('Cancelado.'); throw new Error('Não consegui falar com o serviço de imagens. Verifique a internet.'); };
    if (prov === 'gemini') {
      const pedir = (comAspecto) => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`, {
        method: 'POST', signal: sinal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave.trim() },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: Object.assign({ responseModalities: ['IMAGE'] }, comAspecto ? { imageConfig: { aspectRatio: '16:9' } } : {}) })
      });
      try { r = await pedir(true); if (r.status === 400) { const t = await r.clone().text(); if (/imageConfig|aspect/i.test(t)) r = await pedir(false); } } catch (e) { falha(e); }
      try { j = await r.json(); } catch (e) { j = null; }
      if (!r.ok) erroImagem(r.status, j && j.error && j.error.message, modelo);
      const parts = (j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
      const im = parts.find((x) => x.inlineData || x.inline_data);
      if (!im) throw new Error('A IA não devolveu imagem (pode ter recusado o pedido). Tente descrever de outro jeito.');
      const d = im.inlineData || im.inline_data;
      return `data:${d.mimeType || d.mime_type || 'image/png'};base64,${d.data}`;
    }
    try {
      r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', signal: sinal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + chave.trim() }, body: JSON.stringify({ model: modelo, prompt, size: '1536x1024', n: 1 }) });
    } catch (e) { falha(e); }
    try { j = await r.json(); } catch (e) { j = null; }
    if (!r.ok) erroImagem(r.status, j && j.error && j.error.message, modelo);
    const b64 = j && j.data && j.data[0] && j.data[0].b64_json;
    if (b64) return 'data:image/png;base64,' + b64;
    if (j && j.data && j.data[0] && j.data[0].url) return j.data[0].url;
    throw new Error('A IA não devolveu imagem. Tente de novo.');
  };
  function erroImagem(st, det, modelo) {
    det = det || '';
    if (st === 400 && /api key/i.test(det)) throw new Error('A chave de API não é válida. Confira em “IA”.');
    if (st === 401 || st === 403) throw new Error('A chave foi recusada para gerar imagens. Em alguns serviços, gerar imagem exige faturamento (cartão) ativado.');
    if (st === 404) throw new Error(`O modelo de imagem “${modelo}” não foi encontrado. Em “IA”, confira o nome do modelo de imagem.`);
    if (st === 429) throw new Error('Limite de uso atingido. No plano gratuito, gerar imagem pode não estar liberado: ative o faturamento ou tente mais tarde.');
    throw new Error('O serviço de imagens recusou o pedido: ' + (det || 'erro ' + st));
  }
})();
