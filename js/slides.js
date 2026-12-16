/* =========================================================
   DESENHO DOS SLIDES (HTML 1280 x 720) + ÍCONES E ARTE EM CÓDIGO
   ========================================================= */
(function () {
  const D = (window.DSS = window.DSS || {});

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const txt = (s) => esc(s).replace(/\n/g, '<br>');
  const PH = '<span class="ph">[PREENCHER]</span>';
  const tem = (s) => s != null && String(s).trim() !== '';
  const val = (s) => (tem(s) ? txt(String(s).trim()) : PH);
  const phTxt = (s) => esc(s).replace(/\[PREENCHER\]/g, PH);
  D.esc = esc;

  /* ---------- ícones desenhados em código (traço) ---------- */
  D.ICONS = {
    alerta: '<path d="M12 3 2 21h20L12 3z"/><path d="M12 10v5"/><circle cx="12" cy="18" r=".7"/>',
    placa: '<path d="M12 2 22 12 12 22 2 12z"/><path d="M12 8v5"/><circle cx="12" cy="16" r=".7"/>',
    caminhao: '<rect x="1.5" y="6" width="13" height="10" rx="1"/><path d="M14.5 9h4l3 3.5V16h-7z"/><circle cx="6" cy="17.5" r="2"/><circle cx="17.5" cy="17.5" r="2"/>',
    capacete: '<path d="M3 17.5h18"/><path d="M5 17.5a7 7 0 0 1 14 0"/><path d="M10 6.5h4v4h-4z"/>',
    mao: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7c-3 0-4.5-1.5-6-4l-2-3.5a1.5 1.5 0 0 1 2.5-1.5L8 13"/>',
    olho: '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    agua: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
    coracao: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    proibido: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
    telefone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    fogo: '<path d="M12 21a6 6 0 0 0 6-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-3-2 2-3 4-3 7a6 6 0 0 0 6 6z"/>',
    cone: '<path d="M9 4h6l4 15H5L9 4z"/><path d="M7.5 10h9M6.4 14.5h11.2"/><path d="M3 19h18"/>',
    celular: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
    escudo: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    pessoa: '<circle cx="12" cy="6" r="3"/><path d="M6 21v-5a6 6 0 0 1 12 0v5"/>'
  };
  D.icon = function (nome, cls) {
    const p = D.ICONS[nome];
    if (!p) return '';
    return `<svg class="${cls || 'ico'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  };

  /* ---------- arte em código: estrada + caminhão-tanque (estilo papel) ---------- */
  D.arteEstrada = function (ac) {
    ac = ac || D.COR_PADRAO;
    const sh = 'fill="#000" opacity=".22"';
    return `<svg viewBox="0 0 800 656" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
<rect width="800" height="656" fill="#123E6A"/>
<circle cx="626" cy="156" r="84" fill="${ac}"/>
<path d="M0 420 C140 330 260 360 380 400 S640 330 800 380 V656 H0Z" transform="translate(6 8)" ${sh}/>
<path d="M0 420 C140 330 260 360 380 400 S640 330 800 380 V656 H0Z" fill="#1B4F80"/>
<path d="M0 470 C200 420 420 470 800 440 V656 H0Z" fill="#0F345A"/>
<rect x="0" y="548" width="800" height="108" fill="#0A2540"/>
<g fill="${ac}">${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${i * 150 + 10}" y="596" width="80" height="10" rx="2"/>`).join('')}</g>
<g transform="translate(110 0)">
 <rect x="56" y="440" width="330" height="104" rx="52" transform="translate(6 8)" ${sh}/>
 <rect x="56" y="440" width="330" height="104" rx="52" fill="#E9EEF5"/>
 <rect x="56" y="482" width="330" height="16" fill="${ac}"/>
 <g transform="translate(220 491) rotate(45)"><rect x="-26" y="-26" width="52" height="52" fill="#fff" stroke="#0A2540" stroke-width="4"/></g>
 <rect x="40" y="532" width="380" height="16" fill="#0A2540"/>
 <path d="M400 458 h70 l42 44 v52 h-112z" transform="translate(6 8)" ${sh}/>
 <path d="M400 458 h70 l42 44 v52 h-112z" fill="${ac}"/>
 <path d="M418 470 h46 l30 32 h-76z" fill="#BFD3E6"/>
 ${[110, 170, 330, 450].map((x) => `<circle cx="${x}" cy="560" r="24" fill="#0A2540"/><circle cx="${x}" cy="560" r="9" fill="#D5DCE6"/>`).join('')}
</g>
</svg>`;
  };

  /* ---------- utilidades ---------- */
  D.accent = function (p) {
    if (['saude', 'campanha'].includes(p.tipo) && /^#[0-9a-f]{6}$/i.test(p.corAcento || '')) return p.corAcento;
    return D.COR_PADRAO;
  };
  D.onAccent = function (hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) > 170 ? '#0A2540' : '#FFFFFF';
  };
  D.semanaTexto = function (p) {
    const s = p.semana || {};
    const n = tem(s.n) ? `${s.n}ª` : '[PREENCHER]';
    const m = s.mes !== '' && s.mes != null && D.MESES[s.mes] ? D.MESES[s.mes] : '[PREENCHER]';
    const a = tem(s.ano) ? s.ano : '[PREENCHER]';
    return `${n} semana de ${m}/${a}`;
  };
  D.allSlides = (p) => [{ formato: 'capa' }].concat(p.slides, [{ formato: 'encerramento' }]);
  D.numVal = (v) => {
    let s = String(v || '').replace('%', '').trim();
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');
    return parseFloat(s.replace(',', '.'));
  };

  const fit = (t, a, b) => { const n = String(t || '').length; return n > b ? 'xl' : n > a ? 'l' : ''; };

  function cabecalho(p, s, tituloPadrao, compacto) {
    const kicker = tem(s.sobretitulo) ? txt(s.sobretitulo) : txt(p.tema || '');
    const titulo = tem(s.titulo) ? txt(s.titulo) : (tituloPadrao ? esc(tituloPadrao) : PH);
    return `<div class="s-head${compacto ? ' compacto' : ''}"><div class="s-mark"></div><div class="s-kicker">${kicker}</div><h1 class="s-title ${fit(s.titulo, 38, 60)}">${titulo}</h1></div>`;
  }

  function rodape(p, i, total) {
    return `<div class="s-foot"><span class="s-sem">DSS | ${phTxt(D.semanaTexto(p))}</span><span class="s-num">${i + 1} / ${total}</span><span class="s-logo">${p.logo ? `<img src="${p.logo}" alt="">` : ''}</span><div class="s-prog" style="width:${((i + 1) / total) * 100}%"></div></div>`;
  }

  const blocoVazio = (b) => !tem(b.titulo) && !tem(b.texto);

  const R = {
    capa(p) {
      return `<div class="capa-foto">${p.fotoCapa ? `<img src="${p.fotoCapa}" alt="">` : D.arteEstrada(D.accent(p))}</div>
<div class="capa-txt"><div class="s-mark"></div><div class="capa-kicker">${esc(D.TIPOS[p.tipo] || '')}</div>
<h1 class="capa-title">DIÁLOGO DE<br>SEGURANÇA<br>SEMANAL</h1>
<div class="capa-tema ${fit(p.tema, 34, 60)}">${val(p.tema)}</div>
<div class="capa-sem">${phTxt(D.semanaTexto(p))}</div></div>`;
    },
    foto(p, s) {
      return `<div class="foto-bg">${s.foto ? `<img src="${s.foto}" alt="">` : D.arteEstrada(D.accent(p)) + `<div class="foto-falta">${PH} foto</div>`}</div>
<div class="foto-grad"></div>
<div class="foto-txt"><div class="s-mark"></div><div class="s-kicker">${tem(s.sobretitulo) ? txt(s.sobretitulo) : txt(p.tema)}</div>
<h1 class="s-title ${fit(s.titulo, 30, 50)}">${val(s.titulo)}</h1>${tem(s.frase) ? `<p class="foto-frase">${txt(s.frase)}</p>` : ''}</div>`;
    },
    mensagem(p, s) {
      return `<div class="msg-wrap"><div class="msg-aspas">“</div><div class="s-kicker">${tem(s.sobretitulo) ? txt(s.sobretitulo) : txt(p.tema)}</div>
<p class="msg-frase ${fit(s.frase, 70, 130)}">${val(s.frase)}</p>${tem(s.titulo) ? `<div class="msg-autor">${txt(s.titulo)}</div>` : ''}<div class="s-mark"></div></div>`;
    },
    cards(p, s) {
      const bl = s.blocos.slice(0, D.LIMITES.blocos);
      return cabecalho(p, s) + `<div class="s-body"><div class="cards n${bl.length}">${bl.map((b) => `<div class="card">${b.icone ? `<div class="card-ico">${D.icon(b.icone)}</div>` : ''}
${blocoVazio(b) ? `<h3>${PH}</h3>` : `${tem(b.titulo) ? `<h3>${txt(b.titulo)}</h3>` : ''}${tem(b.texto) ? `<p>${txt(b.texto)}</p>` : ''}`}</div>`).join('')}</div></div>`;
    },
    passos(p, s) {
      const bl = s.blocos.slice(0, D.LIMITES.blocos);
      return cabecalho(p, s) + `<div class="s-body"><div class="passos n${bl.length}">${bl.map((b, i) => `<div class="passo"><div class="passo-n">${i + 1}</div><h3>${val(b.titulo)}</h3>${tem(b.texto) ? `<p>${txt(b.texto)}</p>` : ''}</div>`).join('')}</div></div>`;
    },
    numero(p, s) {
      return cabecalho(p, s) + `<div class="s-body num-body"><div class="num-box"><div class="num-big"><span class="num-v">${val(s.numero)}</span>${tem(s.unidade) ? `<span class="num-u">${txt(s.unidade)}</span>` : ''}</div>
<div class="num-leg">${val(s.legenda)}</div></div>${tem(s.frase) ? `<div class="num-side"><p>${txt(s.frase)}</p></div>` : ''}</div>`;
    },
    grafico(p, s) {
      const it = s.itens.slice(0, D.LIMITES.itensGrafico);
      const vals = it.map((i) => D.numVal(i.valor)).filter((v) => !isNaN(v));
      const max = Math.max(1, ...vals.map(Math.abs));
      return cabecalho(p, s) + `<div class="s-body graf-body"><div class="graf n${it.length}">${it.map((i) => {
        const v = D.numVal(i.valor);
        const w = isNaN(v) ? 0 : Math.max(1.5, (Math.abs(v) / max) * 100);
        return `<div class="bar-row"><div class="bar-lbl">${val(i.rotulo)}</div><div class="bar-track"><div class="bar" style="width:${w * 0.82}%"></div><span class="bar-v">${tem(i.valor) ? esc(i.valor) + (tem(s.unidade) ? ' ' + esc(s.unidade) : '') : PH}</span></div></div>`;
      }).join('')}</div>${tem(s.frase) ? `<div class="graf-nota">${txt(s.frase)}</div>` : ''}</div>`;
    },
    anexo(p, s) {
      return cabecalho(p, s, D.ANEXO_TIPOS[s.anexoTipo] || 'Documento', true) + `<div class="anexo-box">${s.anexo ? `<img src="${s.anexo}" alt="">` : `<div class="anexo-falta">${PH}<br>Envie a imagem ou o PDF da ${esc((D.ANEXO_TIPOS[s.anexoTipo] || 'documento').toLowerCase())}</div>`}</div>`;
    },
    violacoes(p, s) {
      const fil = s.filiais.slice(0, D.LIMITES.filiais);
      const tipos = s.tipos.slice(0, D.LIMITES.tipos);
      const soma = (arr) => { if (arr.some((v) => isNaN(D.numVal(v)))) return '—'; return String(arr.reduce((a, v) => a + D.numVal(v), 0)).replace('.', ','); };
      return cabecalho(p, s, 'Violações por filial') + `<div class="s-body"><table class="vt"><thead><tr><th>Tipo de violação</th>${fil.map((f) => `<th>${val(f.nome)}</th>`).join('')}<th class="tot">Total</th></tr></thead>
<tbody>${tipos.map((t, r) => `<tr><td class="vt-tipo">${val(t)}</td>${fil.map((f) => `<td>${val(f.qtds[r])}</td>`).join('')}<td class="tot">${soma(fil.map((f) => f.qtds[r]))}</td></tr>`).join('')}</tbody>
<tfoot><tr><td>Total da filial</td>${fil.map((f) => `<td>${soma(f.qtds.slice(0, tipos.length))}</td>`).join('')}<td class="tot">${soma([].concat(...fil.map((f) => f.qtds.slice(0, tipos.length))))}</td></tr></tfoot></table>
<div class="vt-nota">Quantidade de ocorrências por tipo. Totais calculados a partir dos números digitados.</div></div>`;
    },
    naoanunciadas(p, s) {
      const ds = s.na.desvios.filter(tem);
      return cabecalho(p, s, 'Não Anunciadas') + `<div class="s-body na-body"><div class="kpis">
<div class="kpi"><div class="kpi-v">${val(s.na.realizadas)}</div><div class="kpi-l">inspeções realizadas</div></div>
<div class="kpi ok"><div class="kpi-v">${val(s.na.conformes)}</div><div class="kpi-l">sem desvio</div></div>
<div class="kpi nok"><div class="kpi-v">${val(s.na.desvio)}</div><div class="kpi-l">com desvio</div></div></div>
${ds.length ? `<div class="na-desv"><h3>Principais desvios encontrados</h3><ul>${ds.map((d) => `<li>${txt(d)}</li>`).join('')}</ul></div>` : ''}</div>`;
    },
    encerramento(p) {
      const c = p.contato || {};
      return `<div class="end-wrap"><div class="s-mark"></div><h1 class="end-title">Obrigado(a)!</h1>
<div class="end-tema">${txt(p.tema || '')}</div>
<div class="end-contato"><div class="end-setor">${tem(c.setor) ? txt(c.setor) : 'SSMA Corporativo'}</div>
<div class="end-linha">${D.icon('telefone')}<span>${val(c.telefone)}</span></div>
<div class="end-linha">${D.icon('email')}<span>${val(c.email)}</span></div></div></div>
<div class="end-arte">${D.arteEstrada(D.accent(p))}</div>`;
    }
  };

  const ESCUROS = ['capa', 'foto', 'mensagem', 'encerramento'];

  /* Desenha o slide i (0 = capa) do projeto p. Retorna HTML. */
  D.renderSlide = function (p, i, opts) {
    opts = opts || {};
    const all = D.allSlides(p);
    const s = all[i];
    if (!s) return '';
    const ac = D.accent(p);
    const fn = R[s.formato] || R.cards;
    const corpo = fn(p, s);
    return `<div class="slide f-${s.formato}${ESCUROS.includes(s.formato) ? ' escuro' : ''}" style="--acento:${ac};--sobre-acento:${D.onAccent(ac)}">${corpo}${opts.semRodape ? '' : rodape(p, i, all.length)}</div>`;
  };

  /* Envolve o slide numa caixa que se ajusta à largura (ver app.js: ajustarEscalas) */
  D.caixaSlide = function (html, extraClasse) {
    return `<div class="sw ${extraClasse || ''}"><div class="sw-in">${html}</div></div>`;
  };
})();
