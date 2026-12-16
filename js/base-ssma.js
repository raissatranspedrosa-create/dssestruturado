/* =========================================================
   BASE DE CONHECIMENTO DO ASSISTENTE SSMA (conteúdo próprio do site)
   Cada tema traz: objetivo, mensagem, riscos, sinais, passo a passo,
   certo × errado, dicas, indicadores sugeridos (sem números) e quiz.
   Para acrescentar um tema, copie um bloco T(...) e ajuste.
   ========================================================= */
(function () {
  const D = (window.DSS = window.DSS || {});
  const B = (D.BASE_SSMA = []);
  /* T(id, nome, palavras-chave, tipo, ícone principal, conteúdo) */
  const T = (id, nome, palavras, tipo, icone, c) => B.push(Object.assign({ id, nome, palavras: palavras.split(/\s*,\s*/), tipo, icone }, c));

  T('direcao-defensiva', 'Direção defensiva', 'direção defensiva, direcao defensiva, dirigir, condução, conduzir, motorista, trânsito, transito, estrada, rodovia', 'comportamental', 'caminhao', {
    obj: 'Reforçar atitudes que evitam acidentes, mesmo quando o erro é de outra pessoa.',
    msg: 'Dirigir na defensiva é chegar em casa todos os dias.',
    risco: ['Na estrada, o imprevisto é a regra', 'Com carga perigosa, um erro pequeno pode virar uma emergência grande.'],
    sinais: ['Os cinco pilares', [['olho', 'Atenção', 'Olhos na via e nos espelhos o tempo todo.'], ['relogio', 'Previsão', 'Antecipe o que os outros podem fazer.'], ['escudo', 'Decisão', 'Na dúvida, não ultrapasse e não acelere.']]],
    passos: ['Como dirigir na defensiva', [['Mantenha distância', 'Espaço para frear com segurança.'], ['Respeite o limite', 'Velocidade compatível com a via e a carga.'], ['Sinalize sempre', 'Avise antes de mudar de faixa ou parar.'], ['Descanse', 'Faça as pausas da jornada.']]],
    certo: ['Manter distância segura do veículo da frente', 'Reduzir antes de curvas e cruzamentos', 'Usar setas com antecedência'],
    errado: ['Colar na traseira de outro veículo', 'Ultrapassar sem visibilidade', 'Responder a provocações no trânsito'],
    dicas: ['Dicas para a viagem', ['Planeje a rota e as paradas antes de sair', 'Regule espelhos e banco antes de partir', 'Ligue os faróis, mesmo de dia', 'Evite manobras bruscas com tanque parcialmente cheio', 'Comunique atrasos em vez de correr']],
    num: ['O que os números mostram', 'ocorrências de trânsito no período', ''],
    graf: ['Principais causas de ocorrências', ['Distância insuficiente', 'Velocidade', 'Distração', 'Ultrapassagem']],
    comp: [['check', 'Eu mantenho distância', 'Espaço é tempo para reagir.'], ['mao', 'Eu não aceito provocação', 'Deixo passar e sigo em segurança.']],
    quiz: [['O que é direção defensiva?', 'Dirigir de forma a evitar acidentes, apesar dos erros dos outros', 'Dirigir sempre devagar na faixa da esquerda', 'Revidar quando alguém comete erro', 'Buzinar para alertar todos os veículos'],
      ['Por que manter distância do veículo da frente?', 'Para ter espaço e tempo para frear', 'Para economizar combustível apenas', 'Porque é exigido só à noite', 'Para poder ultrapassar mais rápido'],
      ['Diante de uma provocação no trânsito, o certo é:', 'Deixar passar e seguir com calma', 'Acelerar para não ser ultrapassado', 'Frear bruscamente na frente', 'Parar para discutir']]
  });

  T('fadiga', 'Fadiga e sono ao volante', 'fadiga, sono, cansaço, cansaco, dormir, cochilo, descanso, jornada, pausa, sonolência', 'saude', 'relogio', {
    obj: 'Reconhecer os sinais de sono e parar antes que ele cause um acidente.',
    msg: 'Cansou? Pare em local seguro.',
    risco: ['Um cochilo de segundos', 'Com os olhos fechados por um instante, o caminhão segue sem ninguém no controle.'],
    sinais: ['Sinais de alerta', [['olho', 'Olhos pesados', 'Piscar devagar e esfregar os olhos.'], ['relogio', 'Lapsos', 'Não lembrar dos últimos quilômetros.'], ['alerta', 'Bocejos seguidos', 'Dificuldade de manter a faixa.']]],
    passos: ['O que fazer ao sentir sono', [['Pare em local seguro', 'Posto, ponto de apoio ou área de descanso.'], ['Descanse', 'Um cochilo curto ajuda a recuperar a atenção.'], ['Comunique', 'Avise a programação sobre o atraso.'], ['Retome com atenção', 'Só volte quando estiver alerta.']]],
    certo: ['Dormir bem antes da viagem', 'Fazer as pausas da jornada', 'Parar ao primeiro sinal de sono'],
    errado: ['Abrir a janela e seguir viagem', 'Usar estimulantes para não dormir', 'Esticar a jornada para chegar antes'],
    dicas: ['Para chegar descansado', ['Durma bem na noite anterior', 'Evite refeições pesadas antes de dirigir', 'Beba água ao longo do dia', 'Respeite os intervalos de descanso', 'Atenção redobrada de madrugada e após o almoço']],
    num: ['Você sabia?', 'ocorrências relacionadas a fadiga no período', ''],
    graf: ['Horários de maior risco', ['Madrugada', 'Início da tarde', 'Fim da jornada']],
    comp: [['relogio', 'Eu respeito as pausas', 'Descanso faz parte da viagem.'], ['telefone', 'Eu aviso quando preciso parar', 'Atraso se resolve; acidente, não.']],
    quiz: [['Qual destes é um sinal de fadiga ao volante?', 'Não lembrar dos últimos quilômetros', 'Sentir fome', 'Ouvir música', 'Conferir os espelhos'],
      ['Ao sentir sono dirigindo, o certo é:', 'Parar em local seguro e descansar', 'Abrir a janela e seguir', 'Aumentar o volume do rádio', 'Acelerar para chegar logo'],
      ['Em quais horários o risco de sono costuma ser maior?', 'Madrugada e início da tarde', 'Só no começo da manhã', 'Somente depois do jantar', 'Não há horário de maior risco']]
  });

  T('velocidade', 'Velocidade segura', 'velocidade, limite, excesso, rápido, rapido, correr, telemetria, radar, acelerar', 'comportamental', 'caminhao', {
    obj: 'Mostrar por que respeitar o limite protege a vida, a carga e a estrada.',
    msg: 'Respeitar o limite é proteger a carga, a estrada e a sua vida.',
    risco: ['Mais velocidade, menos tempo para reagir', 'O caminhão carregado precisa de muito mais espaço para parar.'],
    sinais: ['Por que reduzir', [['relogio', 'Tempo de reação', 'Quanto mais rápido, menos tempo para desviar.'], ['alerta', 'Distância de frenagem', 'O espaço para parar cresce muito com a velocidade.'], ['placa', 'Carga perigosa', 'Um tombamento pode causar vazamento e incêndio.']]],
    passos: ['Como manter a velocidade segura', [['Planeje a viagem', 'Saia com tempo para não precisar correr.'], ['Respeite as placas', 'Inclusive em trechos urbanos e serras.'], ['Adapte ao clima', 'Chuva e neblina pedem velocidade menor.'], ['Comunique atrasos', 'A programação ajusta; você não corre.']]],
    certo: ['Reduzir antes das curvas', 'Seguir o limite da via e da empresa', 'Diminuir com chuva ou neblina'],
    errado: ['Compensar atraso acelerando', 'Entrar rápido em curvas com carga líquida', 'Ignorar a velocidade em trechos urbanos'],
    dicas: ['Lembretes', ['O limite da empresa pode ser menor que o da via', 'Em descidas, use o freio motor', 'Carga líquida se movimenta: curvas devagar', 'A telemetria registra cada excesso', 'Atraso se comunica, não se compensa']],
    num: ['Excessos de velocidade no período', 'registros de excesso na telemetria', ''],
    graf: ['Excessos por trecho', ['Rodovia', 'Perímetro urbano', 'Serra']],
    comp: [['check', 'Eu respeito o limite', 'Em qualquer trecho, com qualquer prazo.'], ['telefone', 'Eu comunico atrasos', 'Sem correr para compensar.']],
    quiz: [['Por que a velocidade é ainda mais perigosa com carga perigosa?', 'Porque um tombamento pode causar vazamento e incêndio', 'Porque a carga fica mais leve', 'Porque o motor esquenta menos', 'Não há diferença de risco'],
      ['Diante de um atraso, o motorista deve:', 'Comunicar a programação e manter a velocidade segura', 'Acelerar para recuperar o tempo', 'Pular a pausa de descanso', 'Fazer ultrapassagens arriscadas'],
      ['Com carga líquida, nas curvas o certo é:', 'Reduzir antes de entrar na curva', 'Acelerar no meio da curva', 'Frear bruscamente dentro da curva', 'Manter a velocidade da reta']]
  });

  T('celular', 'Celular ao volante', 'celular, telefone, whatsapp, mensagem, distração, distracao, distraído, rede social, ligação', 'comportamental', 'celular', {
    obj: 'Eliminar o uso do celular com o veículo em movimento.',
    msg: 'Nenhuma mensagem vale uma vida. Celular só com o veículo parado.',
    risco: ['Olhar o celular é dirigir de olhos fechados', 'Em poucos segundos olhando a tela, o caminhão percorre uma longa distância sem controle.'],
    sinais: ['Tipos de distração', [['olho', 'Visual', 'Tirar os olhos da via para olhar a tela.'], ['mao', 'Manual', 'Tirar a mão do volante para digitar.'], ['alerta', 'Mental', 'Pensar na conversa e não no trânsito.']]],
    passos: ['Como evitar a distração', [['Antes de sair', 'Avise que estará dirigindo e ajuste o GPS.'], ['Silencie', 'Ative o modo direção ou não perturbe.'], ['Guarde o aparelho', 'Fora do alcance das mãos.'], ['Precisa atender?', 'Pare em local seguro primeiro.']]],
    certo: ['Ajustar o GPS antes de partir', 'Parar em local seguro para ligar', 'Usar o modo direção do celular'],
    errado: ['Digitar mensagens no semáforo ou no trânsito lento', 'Gravar áudio dirigindo', 'Segurar o celular para ver o mapa'],
    dicas: ['Combinados', ['Avise a família e a programação dos seus horários', 'Celular no suporte, só para navegação já programada', 'Mensagem urgente? Pare antes de responder', 'Trânsito parado também é trânsito', 'Um olhar para a tela já é distração']],
    num: ['Flagrantes de uso de celular', 'ocorrências de uso de celular registradas no período', ''],
    graf: ['Momentos de maior distração', ['Trânsito lento', 'Rodovia livre', 'Manobras no pátio']],
    comp: [['celular', 'Eu dirijo sem celular', 'Só uso com o veículo parado.'], ['pessoa', 'Eu aviso a família', 'Quem me espera sabe que não atendo dirigindo.']],
    quiz: [['Quais são os três tipos de distração ao volante?', 'Visual, manual e mental', 'Rápida, lenta e média', 'Diurna, noturna e mista', 'Simples, dupla e tripla'],
      ['Precisa atender uma ligação dirigindo. O certo é:', 'Parar em local seguro antes de atender', 'Atender rapidamente no viva-voz segurando o aparelho', 'Responder por mensagem de texto', 'Atender só no trânsito lento'],
      ['Quando ajustar o GPS?', 'Antes de colocar o veículo em movimento', 'Durante a viagem, em retas', 'Quando estiver perdido, dirigindo', 'Nunca é preciso ajustar']]
  });

  T('chuva', 'Direção em dias de chuva', 'chuva, molhada, molhado, aquaplanagem, tempestade, temporal, pista molhada, alagamento, neblina, visibilidade, cerração', 'comportamental', 'agua', {
    obj: 'Reforçar os cuidados para dirigir com segurança na chuva e com baixa visibilidade.',
    msg: 'Na chuva, quem chega primeiro não é quem corre mais. É quem chega.',
    risco: ['Pista molhada muda tudo', 'O veículo precisa de mais espaço para frear e a visibilidade diminui.'],
    sinais: ['Perigos da chuva', [['agua', 'Aquaplanagem', 'Os pneus perdem contato com a pista.'], ['olho', 'Pouca visibilidade', 'Você vê menos e é menos visto.'], ['alerta', 'Frenagem longa', 'O caminhão demora mais para parar.']]],
    passos: ['Como dirigir com segurança na chuva', [['Reduza a velocidade', 'Ajuste às condições da pista.'], ['Aumente a distância', 'Mais espaço do veículo da frente.'], ['Faróis acesos', 'Veja e seja visto, mesmo de dia.'], ['Pare em local seguro', 'Se a visibilidade cair muito, saia da pista com segurança.']]],
    certo: ['Reduzir a velocidade', 'Manter os faróis baixos acesos', 'Conferir limpadores e pneus antes de sair'],
    errado: ['Ligar o pisca-alerta com o veículo em movimento', 'Parar no acostamento sem sinalizar', 'Atravessar trecho alagado sem conhecer a profundidade'],
    dicas: ['Antes de pegar a estrada', ['Confira palhetas e o lavador do para-brisa', 'Verifique os sulcos dos pneus', 'Na neblina, use farol baixo e não o alto', 'Desembace o para-brisa antes de partir', 'Evite frear bruscamente em pista molhada']],
    num: ['Ocorrências em dias de chuva', 'ocorrências registradas com pista molhada', ''],
    graf: ['Ocorrências por condição da pista', ['Pista seca', 'Pista molhada', 'Neblina']],
    comp: [['agua', 'Eu reduzo na chuva', 'Velocidade de acordo com a pista.'], ['olho', 'Eu me mantenho visível', 'Faróis acesos o tempo todo.']],
    quiz: [['O que é aquaplanagem?', 'Quando os pneus perdem o contato com a pista por causa da água', 'Quando o motor puxa água do radiador', 'Um tipo de freio para chuva', 'Quando o limpador para de funcionar'],
      ['Na neblina, qual farol usar?', 'Farol baixo', 'Farol alto', 'Apenas o pisca-alerta', 'Nenhum farol'],
      ['Se a visibilidade ficar muito baixa, o certo é:', 'Sair da pista e parar em local seguro', 'Parar na faixa de rolamento com pisca-alerta', 'Seguir o veículo da frente bem de perto', 'Acelerar para sair logo da chuva']]
  });

  T('alcool', 'Álcool e drogas', 'álcool, alcool, bebida, beber, drogas, entorpecente, remédio, medicamento, rebite, cerveja, bafômetro', 'saude', 'proibido', {
    obj: 'Reforçar que álcool, drogas e alguns remédios não combinam com o trabalho.',
    msg: 'Se beber, não dirija. Se for dirigir, não beba.',
    risco: ['Reflexos mais lentos, decisões piores', 'Mesmo em pequena quantidade, o álcool altera a percepção e o tempo de reação.'],
    sinais: ['O que muda no corpo', [['olho', 'Visão', 'Visão turva e menor noção de distância.'], ['relogio', 'Reação', 'Reflexos mais lentos para frear e desviar.'], ['alerta', 'Julgamento', 'Falsa sensação de controle e confiança.']]],
    passos: ['Como agir', [['Planeje', 'Não beba nas horas que antecedem a jornada.'], ['Remédios', 'Confira com o médico se o remédio causa sono.'], ['Estimulantes, nunca', 'Rebite e similares escondem o cansaço e viciam.'], ['Peça ajuda', 'A empresa e o SSMA apoiam quem precisa.']]],
    certo: ['Chegar para a jornada sem ter bebido', 'Avisar o SSMA se tomar remédio que dá sono', 'Procurar ajuda em caso de dependência'],
    errado: ['Beber "só uma" antes de dirigir', 'Usar rebite para aguentar a viagem', 'Achar que café ou banho cortam o efeito do álcool'],
    dicas: ['Fatos importantes', ['Café e banho não eliminam o álcool do corpo', 'O efeito do álcool pode durar até o dia seguinte', 'Alguns remédios comuns causam sonolência', 'Estimulantes causam dependência e "apagões"', 'Pedir ajuda é atitude de quem cuida da vida']],
    num: ['Testes realizados', 'testes de bafômetro realizados no período', ''],
    graf: ['Resultados dos testes', ['Negativos', 'Positivos']],
    comp: [['proibido', 'Eu não misturo álcool e direção', 'Nem uma dose antes da jornada.'], ['coracao', 'Eu peço ajuda', 'E apoio o colega que precisar.']],
    quiz: [['Café forte ou banho frio eliminam o álcool do corpo?', 'Não, só o tempo elimina o álcool', 'Sim, em poucos minutos', 'Sim, se tomar os dois juntos', 'Só o café elimina'],
      ['Tomou um remédio que pode dar sono. O certo é:', 'Avisar o SSMA e não dirigir sob efeito do remédio', 'Dirigir com a janela aberta', 'Tomar um estimulante junto', 'Não falar nada para ninguém'],
      ['Por que o uso de "rebite" é perigoso?', 'Esconde o cansaço, causa dependência e apagões', 'Porque deixa o motorista mais lento', 'Porque é caro', 'Não é perigoso se usado pouco']]
  });

  T('epi', 'Uso correto de EPI', 'epi, epis, equipamento de proteção, proteção individual, luva, capacete, óculos, oculos, bota, protetor, máscara, mascara, respirador, uniforme', 'procedimento', 'capacete', {
    obj: 'Reforçar o uso correto e a conservação dos equipamentos de proteção individual.',
    msg: 'EPI só protege quando está no corpo, do jeito certo.',
    risco: ['A última barreira entre você e o risco', 'Quando tudo mais falha, é o EPI que evita a lesão.'],
    sinais: ['EPI certo para cada risco', [['capacete', 'Cabeça e olhos', 'Capacete e óculos nas áreas de operação.'], ['mao', 'Mãos', 'Luvas adequadas ao produto manuseado.'], ['escudo', 'Corpo e pés', 'Botas, vestimenta e respirador quando exigido.']]],
    passos: ['Antes de usar', [['Escolha o EPI certo', 'Conforme a ficha do produto e o procedimento.'], ['Inspecione', 'Sem furos, rasgos, trincas ou validade vencida.'], ['Vista corretamente', 'Ajuste ao corpo, sem improvisos.'], ['Guarde e higienize', 'Limpo, seco e longe do produto.']]],
    certo: ['Conferir o EPI antes de cada uso', 'Trocar o EPI danificado', 'Usar o EPI durante toda a tarefa'],
    errado: ['Tirar o EPI "só por um minuto"', 'Usar luva furada ou óculos riscado', 'Emprestar ou adaptar o EPI'],
    dicas: ['Lembretes', ['Consulte a ficha de emergência do produto', 'EPI danificado se troca, não se conserta', 'Respirador precisa de vedação no rosto', 'Guarde o EPI longe de calor e produtos', 'Dúvida sobre o EPI? Pergunte ao SSMA']],
    num: ['Inspeções de EPI', 'inspeções de uso de EPI realizadas', ''],
    graf: ['Desvios de EPI encontrados', ['Sem óculos', 'Sem luva', 'EPI danificado', 'Uso incorreto']],
    comp: [['capacete', 'Eu uso o EPI completo', 'Do início ao fim da tarefa.'], ['check', 'Eu inspeciono antes de usar', 'E troco o que estiver danificado.']],
    quiz: [['Quando conferir o estado do EPI?', 'Antes de cada uso', 'Uma vez por ano', 'Só quando acontecer um acidente', 'Nunca, o EPI não estraga'],
      ['Encontrou a luva furada. O que fazer?', 'Trocar por uma em bom estado antes de trabalhar', 'Colar uma fita e usar', 'Trabalhar sem luva', 'Usar duas luvas furadas juntas'],
      ['Onde descobrir o EPI exigido para um produto?', 'Na ficha de emergência e no procedimento da empresa', 'Perguntando a qualquer pessoa no posto', 'Pela cor do caminhão', 'Não é preciso saber']]
  });

  T('cinto', 'Cinto de segurança', 'cinto, cinto de segurança, afivelar, afivelado', 'comportamental', 'escudo', {
    obj: 'Garantir o uso do cinto do primeiro ao último quilômetro.',
    msg: 'Cinto afivelado do primeiro ao último quilômetro.',
    risco: ['Sem cinto, o corpo vira projétil', 'Numa freada ou colisão, o corpo é lançado contra o volante e o para-brisa.'],
    sinais: ['O que o cinto faz', [['escudo', 'Segura o corpo', 'Mantém você no banco numa batida.'], ['pessoa', 'Protege órgãos', 'Distribui a força no tórax e no quadril.'], ['check', 'Mantém o controle', 'Ajuda a continuar no comando do veículo.']]],
    passos: ['Como usar certo', [['Ajuste o banco', 'Antes de colocar o cinto.'], ['Faixa no ombro', 'Passando pelo meio do ombro, não no pescoço.'], ['Faixa no quadril', 'Baixa, sobre o quadril, não na barriga.'], ['Sem folga', 'Nada de prendedores ou folgas.']]],
    certo: ['Afivelar antes de ligar o motor', 'Faixa no meio do ombro', 'Exigir o cinto de quem estiver na cabine'],
    errado: ['Usar o cinto atrás das costas', 'Prendedor para deixar o cinto frouxo', 'Tirar o cinto em trechos curtos'],
    dicas: ['Lembretes', ['Cinto vale em todo trecho, inclusive no pátio', 'Cinto com defeito: comunique e não saia', 'Passageiro na cabine também usa', 'Faixa torcida não protege', 'Afivelar leva segundos']],
    num: ['Uso do cinto nas inspeções', 'motoristas flagrados sem cinto no período', ''],
    graf: ['Uso do cinto por turno', ['Manhã', 'Tarde', 'Noite']],
    comp: [['escudo', 'Eu afivelo antes de ligar', 'Sempre, em qualquer trecho.'], ['pessoa', 'Eu cobro de quem está comigo', 'Ninguém viaja sem cinto.']],
    quiz: [['Onde deve passar a faixa diagonal do cinto?', 'No meio do ombro', 'No pescoço', 'Atrás das costas', 'Embaixo do braço'],
      ['Quando colocar o cinto?', 'Antes de colocar o veículo em movimento', 'Só na rodovia', 'Só à noite', 'Quando ver a fiscalização'],
      ['O cinto está com defeito. O certo é:', 'Comunicar e não sair até resolver', 'Seguir viagem com cuidado', 'Amarrar com uma corda', 'Usar o do passageiro']]
  });

  T('vazamento', 'Vazamento de produto perigoso', 'vazamento, derramamento, emergência, emergencia, produto perigoso, produtos perigosos, químico, quimico, contaminação, plano de emergência, pae, ficha de emergência', 'procedimento', 'placa', {
    obj: 'Relembrar como agir com segurança diante de um vazamento de produto perigoso.',
    msg: 'Em um vazamento: afaste-se, isole, sinalize e acione a emergência.',
    risco: ['Cada produto tem um perigo diferente', 'Inflamável, tóxico ou corrosivo: agir sem informação pode piorar a situação.'],
    sinais: ['Primeiras atitudes', [['alerta', 'Avalie a distância', 'Não se aproxime do produto vazado.'], ['cone', 'Isole e sinalize', 'Afaste pessoas e sinalize a via.'], ['telefone', 'Acione a emergência', 'Plano de emergência da empresa e 193.']]],
    passos: ['Passo a passo no vazamento', [['Pare e desligue', 'Em local seguro, motor desligado.'], ['Posicione-se contra o risco', 'Fique com o vento nas costas, longe do produto.'], ['Consulte a ficha de emergência', 'Ela indica riscos e primeiras ações.'], ['Acione e informe', 'Empresa, bombeiros e autoridades: local, produto e situação.']]],
    certo: ['Manter distância e o vento nas costas', 'Usar a ficha de emergência', 'Afastar curiosos e sinalizar a via'],
    errado: ['Fumar ou usar chamas perto do local', 'Tentar conter o produto sem EPI e treinamento', 'Lavar o produto para o bueiro ou rio'],
    dicas: ['Tenha sempre à mão', ['Ficha de emergência e documentos da carga', 'Kit de emergência completo e conferido', 'Telefones da empresa e de emergência', 'Cones e sinalização', 'EPI indicado para o produto']],
    num: ['Simulados de emergência', 'simulados realizados no período', ''],
    graf: ['Itens do kit de emergência conferidos', ['Cones', 'Extintores', 'EPI', 'Material absorvente']],
    comp: [['placa', 'Eu conheço a carga que levo', 'Leio a ficha de emergência antes de sair.'], ['telefone', 'Eu sei quem acionar', 'Telefones de emergência sempre à mão.']],
    quiz: [['Em um vazamento, onde o motorista deve se posicionar?', 'Longe do produto, com o vento nas costas', 'Perto do tanque para fechar a válvula sem EPI', 'Do lado para onde o vento leva o produto', 'Dentro da cabine com o motor ligado'],
      ['Onde encontrar os riscos e as primeiras ações para o produto?', 'Na ficha de emergência', 'No manual do rádio', 'Na nota de abastecimento', 'Não existe essa informação'],
      ['O que nunca fazer perto de um vazamento?', 'Fumar ou acender chamas', 'Sinalizar a via', 'Afastar as pessoas', 'Acionar a emergência']]
  });

  T('incendio', 'Prevenção e combate a incêndio', 'incêndio, incendio, fogo, extintor, extintores, chama, inflamável, inflamavel, combustível, explosão, faísca', 'procedimento', 'fogo', {
    obj: 'Prevenir incêndios e saber usar o extintor em um princípio de fogo.',
    msg: 'Sem fonte de ignição, sem incêndio. Na dúvida, afaste-se e acione.',
    risco: ['Fogo e carga inflamável', 'Uma faísca perto de vapores inflamáveis pode causar um incêndio em segundos.'],
    sinais: ['O triângulo do fogo', [['fogo', 'Calor', 'Faíscas, chamas, superfícies quentes.'], ['agua', 'Combustível', 'Produto, vapores, óleo e materiais.'], ['alerta', 'Oxigênio', 'Presente no ar: tire um lado e o fogo apaga.']]],
    passos: ['Uso do extintor', [['Avalie', 'Só combata princípio de incêndio e com rota de fuga.'], ['Retire o lacre', 'Puxe o pino de segurança.'], ['Mire na base', 'Jato na base das chamas, não na fumaça.'], ['Aperte e varra', 'Movimentos de um lado para o outro.']]],
    certo: ['Conferir extintores na inspeção diária', 'Desligar o motor ao carregar e descarregar', 'Manter distância de fontes de ignição'],
    errado: ['Fumar no pátio ou perto do veículo', 'Usar celular em área classificada', 'Combater fogo grande sem treinamento'],
    dicas: ['Prevenção no dia a dia', ['Confira validade e lacre dos extintores', 'Nada de fumar nas áreas de risco', 'Aterramento antes de carregar e descarregar', 'Desligue o motor durante a operação', 'Fogo grande: afaste-se e chame os bombeiros']],
    num: ['Extintores inspecionados', 'extintores inspecionados no período', ''],
    graf: ['Desvios em extintores', ['Validade vencida', 'Lacre rompido', 'Fora do suporte']],
    comp: [['fogo', 'Eu elimino fontes de ignição', 'Sem cigarro, sem faísca, motor desligado.'], ['check', 'Eu confiro meus extintores', 'Lacre, validade e pressão.']],
    quiz: [['Para onde deve ser direcionado o jato do extintor?', 'Para a base das chamas', 'Para a fumaça', 'Para cima do fogo', 'Para longe do fogo'],
      ['Quais são os três elementos do triângulo do fogo?', 'Calor, combustível e oxigênio', 'Água, areia e vento', 'Fumaça, faísca e gás', 'Óleo, metal e plástico'],
      ['Diante de um incêndio grande, o certo é:', 'Afastar-se, isolar e chamar os bombeiros', 'Tentar apagar sozinho com o extintor', 'Jogar água em qualquer produto', 'Tirar foto e esperar']]
  });

  T('carga-descarga', 'Carregamento e descarregamento seguro', 'carregamento, descarregamento, descarga, carga, carregar, descarregar, aterramento, plataforma, cliente, operação', 'procedimento', 'caminhao', {
    obj: 'Padronizar os cuidados nas operações de carregamento e descarregamento.',
    msg: 'Operação segura começa antes de abrir a primeira válvula.',
    risco: ['O momento de maior exposição', 'Na operação, você está perto do produto, de válvulas e de mangotes.'],
    sinais: ['Antes de começar', [['caminhao', 'Veículo posicionado', 'Freado, motor desligado e calçado.'], ['alerta', 'Aterramento', 'Ligado antes de qualquer operação.'], ['capacete', 'EPI completo', 'Conforme a ficha do produto e o cliente.']]],
    passos: ['Sequência segura', [['Posicione e calce', 'Freio de estacionamento e calços.'], ['Aterre', 'Antes de conectar mangotes.'], ['Confira conexões', 'Mangotes, válvulas e vedações em bom estado.'], ['Acompanhe a operação', 'Do início ao fim, sem se afastar.']]],
    certo: ['Seguir as regras do cliente e da empresa', 'Acompanhar toda a operação', 'Conferir válvulas fechadas ao final'],
    errado: ['Operar com o motor ligado sem necessidade', 'Deixar a operação sem acompanhamento', 'Improvisar conexões e vedações'],
    dicas: ['Atenção redobrada', ['Respeite a sinalização da área do cliente', 'Não fume e não use celular na área', 'Tenha o kit de emergência por perto', 'Comunique qualquer vazamento na hora', 'Feche e confira tudo antes de sair']],
    num: ['Operações acompanhadas', 'operações auditadas no período', ''],
    graf: ['Desvios nas operações', ['Sem aterramento', 'Sem calço', 'EPI incompleto', 'Operação sem acompanhamento']],
    comp: [['check', 'Eu sigo a sequência segura', 'Calço, aterramento, conexões.'], ['olho', 'Eu acompanho a operação', 'Do início ao fim.']],
    quiz: [['Quando fazer o aterramento do veículo?', 'Antes de conectar mangotes e iniciar a operação', 'Depois de terminar a operação', 'Só em dias de chuva', 'Não é necessário'],
      ['Durante a descarga, o motorista deve:', 'Acompanhar a operação do início ao fim', 'Aproveitar para dormir na cabine', 'Ir ao restaurante', 'Deixar o cliente cuidar de tudo'],
      ['Percebeu um vazamento na conexão. O certo é:', 'Interromper, comunicar e seguir o plano de emergência', 'Continuar e resolver depois', 'Apertar com a operação em andamento sem EPI', 'Ignorar se for pouco']]
  });

  T('checklist', 'Checklist e inspeção do veículo', 'checklist, check list, inspeção, inspecao, vistoria, pneu, pneus, freio, freios, manutenção, manutencao, pré-viagem, pre viagem', 'procedimento', 'check', {
    obj: 'Garantir que o veículo sai em condições seguras para a viagem.',
    msg: 'Cinco minutos de checklist evitam horas de problema na estrada.',
    risco: ['Defeito escondido vira acidente', 'Pneu, freio ou vazamento não percebidos aparecem no pior momento.'],
    sinais: ['O que conferir', [['caminhao', 'Pneus e rodas', 'Calibragem, sulcos e porcas.'], ['alerta', 'Freios e luzes', 'Funcionamento e vazamentos de ar.'], ['placa', 'Carga e sinalização', 'Painéis, rótulos, documentos e kit de emergência.']]],
    passos: ['Checklist pré-viagem', [['Volta no veículo', 'Olhe por baixo e ao redor.'], ['Teste os sistemas', 'Freios, luzes, buzina e limpadores.'], ['Confira a carga', 'Válvulas fechadas e lacres.'], ['Registre', 'Anote e comunique o que encontrar.']]],
    certo: ['Fazer o checklist antes de toda viagem', 'Registrar e comunicar defeitos', 'Não sair com item crítico com problema'],
    errado: ['Marcar o checklist sem olhar', 'Sair com pneu careca "só até o próximo posto"', 'Esconder um defeito para não atrasar'],
    dicas: ['Itens críticos', ['Pneus: calibragem, sulcos e cortes', 'Freios e vazamentos de ar', 'Luzes e setas funcionando', 'Painéis de segurança e rótulos de risco', 'Kit de emergência e extintores']],
    num: ['Checklists realizados', 'checklists registrados no período', ''],
    graf: ['Defeitos mais encontrados', ['Pneus', 'Iluminação', 'Freios', 'Vazamentos']],
    comp: [['check', 'Eu faço o checklist de verdade', 'Olhando item por item.'], ['telefone', 'Eu comunico defeitos', 'E não saio com item crítico com problema.']],
    quiz: [['Encontrou um defeito em item crítico no checklist. O certo é:', 'Comunicar e não sair até resolver', 'Sair e resolver no próximo posto', 'Não registrar para não atrasar', 'Pedir para outro motorista levar'],
      ['Qual destes itens faz parte do checklist pré-viagem?', 'Pneus, freios, luzes e kit de emergência', 'Só o nível de combustível', 'Só a limpeza da cabine', 'Só o rádio'],
      ['Para que serve registrar o checklist?', 'Para comunicar problemas e garantir a manutenção', 'Só para cumprir burocracia', 'Para punir o motorista', 'Não serve para nada']]
  });

  T('sinalizacao', 'Sinalização e documentação de produtos perigosos', 'sinalização, sinalizacao, rótulo, rotulo, painel de segurança, placa laranja, número onu, onu, documentação, documentos, ficha, simbologia', 'procedimento', 'placa', {
    obj: 'Reforçar a importância de sinalização e documentos corretos no transporte de produtos perigosos.',
    msg: 'Sinalização correta informa quem vai socorrer. Confira antes de sair.',
    risco: ['Sinalização errada confunde o socorro', 'Em uma emergência, os bombeiros identificam o produto pelos painéis e rótulos.'],
    sinais: ['O que identifica a carga', [['placa', 'Rótulos de risco', 'Mostram a classe de risco do produto.'], ['alerta', 'Painel de segurança', 'Placa laranja com o número de risco e o número ONU.'], ['check', 'Documentos', 'Ficha de emergência e documento fiscal da carga.']]],
    passos: ['Antes de sair', [['Confira o produto', 'O que está escrito nos documentos.'], ['Confira os painéis', 'Números correspondentes ao produto carregado.'], ['Confira os rótulos', 'Classe de risco correta, limpos e visíveis.'], ['Veículo vazio', 'Siga a regra da empresa para sinalização após a descarga.']]],
    certo: ['Painéis e rótulos limpos e visíveis', 'Documentos da carga na cabine', 'Conferir se a sinalização corresponde à carga'],
    errado: ['Rodar com sinalização de outra carga', 'Painel sujo, solto ou encoberto', 'Deixar documentos fora do veículo'],
    dicas: ['Lembretes', ['A sinalização deve corresponder ao produto transportado', 'Ficha de emergência sempre na cabine', 'Rótulo rasgado ou apagado deve ser trocado', 'Dúvida sobre a sinalização? Pergunte antes de sair', 'Fiscalização confere sinalização e documentos']],
    num: ['Inspeções de sinalização', 'veículos inspecionados no período', ''],
    graf: ['Desvios de sinalização', ['Painel ilegível', 'Rótulo faltando', 'Documento ausente']],
    comp: [['placa', 'Eu confiro a sinalização', 'Antes de cada saída.'], ['check', 'Eu levo os documentos', 'Ficha de emergência sempre na cabine.']],
    quiz: [['Para que serve o painel de segurança (placa laranja)?', 'Identificar o produto e o risco para o socorro', 'Decorar o caminhão', 'Mostrar o nome da empresa', 'Indicar a velocidade máxima'],
      ['Onde deve ficar a ficha de emergência?', 'Na cabine, de fácil acesso', 'No escritório da empresa', 'Dentro do tanque', 'Não precisa levar'],
      ['O rótulo de risco está apagado. O certo é:', 'Trocar antes de sair', 'Seguir viagem assim mesmo', 'Escrever à mão por cima', 'Retirar o rótulo']]
  });

  T('calor', 'Hidratação e calor', 'calor, hidratação, hidratacao, água, agua, sede, desidratação, sol, temperatura, insolação', 'saude', 'agua', {
    obj: 'Mostrar como o calor afeta o corpo e a atenção ao volante.',
    msg: 'Cuidar do corpo também é cuidar da viagem.',
    risco: ['Calor também é risco', 'Pouca água no corpo causa cansaço, dor de cabeça e queda de atenção.'],
    sinais: ['Sinais de alerta', [['agua', 'Sede e boca seca', 'O corpo já está pedindo água.'], ['relogio', 'Cansaço fora do normal', 'Atenção e reflexos mais lentos.'], ['alerta', 'Tontura ou dor de cabeça', 'Pare e se hidrate em local seguro.']]],
    passos: ['O que fazer', [['Beba água aos poucos', 'Não espere sentir sede.'], ['Leve sua garrafa', 'Reabasteça nas paradas.'], ['Faça pausas', 'Descanse à sombra, em local fresco.'], ['Passou mal?', 'Pare em local seguro e peça ajuda.']]],
    certo: ['Beber água ao longo do dia', 'Usar protetor solar nas operações ao ar livre', 'Fazer pausas à sombra'],
    errado: ['Esperar sentir sede para beber água', 'Trocar água por refrigerante ou energético', 'Ignorar tontura e seguir trabalhando'],
    dicas: ['No dia a dia', ['Tenha sempre água na cabine', 'Prefira refeições leves', 'Use roupas adequadas e protetor solar', 'Urina escura é sinal de pouca água', 'Confirme com seu médico a quantidade ideal de água']],
    num: ['Você sabia?', 'litros de água por dia: confirme a quantidade ideal com seu médico', 'litros'],
    graf: ['Queixas relacionadas ao calor', ['Dor de cabeça', 'Cansaço', 'Tontura']],
    comp: [['agua', 'Eu me hidrato o dia todo', 'Garrafa sempre por perto.'], ['coracao', 'Eu respeito meus limites', 'Passou mal, paro e aviso.']],
    quiz: [['Quando beber água no calor?', 'Ao longo do dia, antes de sentir sede', 'Só quando sentir muita sede', 'Só no fim da jornada', 'Só nas refeições'],
      ['Qual é um sinal de desidratação?', 'Tontura e dor de cabeça', 'Mais disposição', 'Fome', 'Vontade de correr'],
      ['Sentiu tontura dirigindo no calor. O certo é:', 'Parar em local seguro, se hidratar e pedir ajuda', 'Seguir viagem até o destino', 'Tomar energético', 'Abrir a janela e acelerar']]
  });

  T('cabine-3-pontos', 'Subir e descer da cabine (três pontos de apoio)', 'subir, descer, cabine, três pontos, tres pontos, pontos de apoio, escada, degrau, queda, pular', 'comportamental', 'pessoa', {
    obj: 'Evitar quedas e torções ao subir e descer do veículo.',
    msg: 'Três pontos de apoio, sempre. Nunca pule da cabine.',
    risco: ['Um pulo pode afastar você do trabalho', 'Quedas da cabine e do tanque causam torções, fraturas e lesões na coluna.'],
    sinais: ['Por que acontece', [['alerta', 'Pressa', 'Descer de costas para a rua ou pulando.'], ['agua', 'Degraus escorregadios', 'Barro, óleo ou chuva nos degraus.'], ['mao', 'Mãos ocupadas', 'Descer segurando objetos.']]],
    passos: ['Três pontos de apoio', [['De frente para o veículo', 'Sempre de frente para a cabine.'], ['Duas mãos e um pé', 'Ou dois pés e uma mão, sempre três apoios.'], ['Mãos livres', 'Entregue ou coloque os objetos antes.'], ['Olhe antes de pisar', 'Confira o chão e o trânsito.']]],
    certo: ['Descer de frente para a cabine', 'Manter os degraus limpos', 'Usar os puxadores'],
    errado: ['Pular da cabine', 'Descer com objetos nas mãos', 'Usar a porta ou o volante como apoio'],
    dicas: ['Lembretes', ['Calçado firme e amarrado', 'Degraus e puxadores em bom estado', 'Cuidado redobrado na chuva e à noite', 'Olhe o trânsito antes de abrir a porta', 'Vale também para subir no tanque']],
    num: ['Quedas registradas', 'ocorrências de queda no período', ''],
    graf: ['Onde as quedas acontecem', ['Cabine', 'Escada do tanque', 'Pátio']],
    comp: [['pessoa', 'Eu desço de frente', 'Com três pontos de apoio.'], ['check', 'Eu mantenho os degraus limpos', 'E comunico o que estiver danificado.']],
    quiz: [['O que significa usar três pontos de apoio?', 'Manter duas mãos e um pé, ou dois pés e uma mão, sempre apoiados', 'Usar três degraus de uma vez', 'Pular com os dois pés juntos', 'Descer em três segundos'],
      ['Como descer da cabine?', 'De frente para o veículo', 'De costas, olhando a rua', 'Pulando do último degrau', 'Segurando objetos nas mãos'],
      ['Degrau danificado. O certo é:', 'Comunicar para manutenção', 'Pular o degrau', 'Ignorar', 'Usar a porta como apoio']]
  });

  T('altura', 'Trabalho em altura (subida no tanque)', 'altura, trabalho em altura, tanque, passarela, cinto paraquedista, linha de vida, boca de visita, escada do tanque', 'procedimento', 'alerta', {
    obj: 'Reforçar os cuidados ao subir no tanque e trabalhar em altura.',
    msg: 'Em cima do tanque, só com proteção contra queda.',
    risco: ['Altura não perdoa', 'Uma queda de cima do tanque pode causar lesões graves.'],
    sinais: ['Condições para subir', [['check', 'Autorização', 'Treinamento e autorização para trabalho em altura.'], ['escudo', 'Proteção contra queda', 'Linha de vida, guarda-corpo ou cinto conforme o local.'], ['agua', 'Clima', 'Não subir com chuva forte, raios ou vento forte.']]],
    passos: ['Antes de subir', [['Avalie a necessidade', 'Só suba se a tarefa exigir.'], ['Use o sistema de proteção', 'Conecte-se antes de sair da escada.'], ['Superfície segura', 'Passarela seca e sem óleo.'], ['Desça com cuidado', 'Três pontos de apoio na escada.']]],
    certo: ['Conectar-se ao sistema antes de subir', 'Usar a plataforma do cliente quando houver', 'Suspender a tarefa com chuva forte ou raios'],
    errado: ['Subir sem proteção "porque é rápido"', 'Andar sobre o tanque molhado', 'Levar ferramentas soltas nas mãos'],
    dicas: ['Lembretes', ['Somente pessoas treinadas e autorizadas', 'Inspecione o cinto e o talabarte antes de usar', 'Use bolsa para ferramentas', 'Atenção ao vento e à chuva', 'Na dúvida, não suba: consulte o SSMA']],
    num: ['Atividades em altura', 'atividades em altura acompanhadas no período', ''],
    graf: ['Desvios em altura', ['Sem conexão', 'Equipamento danificado', 'Superfície escorregadia']],
    comp: [['escudo', 'Eu me protejo contra queda', 'Conectado do início ao fim.'], ['mao', 'Eu paro se não for seguro', 'Direito de recusa é para usar.']],
    quiz: [['Quando conectar o cinto ao sistema de proteção?', 'Antes de sair da escada para o tanque', 'Só depois de terminar a tarefa', 'Somente à noite', 'Não é preciso em tarefas rápidas'],
      ['Chuva forte com raios durante a tarefa no tanque. O certo é:', 'Suspender a atividade e descer com segurança', 'Terminar rápido', 'Subir sem cinto para ganhar tempo', 'Ficar em pé no tanque esperando'],
      ['Quem pode trabalhar em altura?', 'Pessoas treinadas e autorizadas', 'Qualquer pessoa com experiência', 'Só os mais jovens', 'Quem estiver disponível']]
  });

  T('patio', 'Segurança no pátio e manobras', 'pátio, patio, manobra, manobras, marcha à ré, marcha a re, ré, pedestre, pedestres, atropelamento, estacionar, garagem, base', 'comportamental', 'cone', {
    obj: 'Prevenir atropelamentos e colisões no pátio e nas manobras.',
    msg: 'No pátio, devagar e atento: pedestre sempre tem prioridade.',
    risco: ['Ponto cego mata', 'Ao redor do caminhão existem áreas que o motorista não enxerga.'],
    sinais: ['Riscos do pátio', [['pessoa', 'Pedestres', 'Pessoas circulando perto dos veículos.'], ['olho', 'Pontos cegos', 'Laterais, frente baixa e traseira.'], ['alerta', 'Marcha à ré', 'A manobra mais perigosa.']]],
    passos: ['Manobra segura', [['Olhe ao redor', 'Dê a volta no veículo antes de manobrar.'], ['Peça ajuda', 'Use um sinaleiro na marcha à ré.'], ['Velocidade de passo', 'Respeite o limite do pátio.'], ['Na dúvida, desça e olhe', 'Melhor perder um minuto.']]],
    certo: ['Respeitar faixas e limite do pátio', 'Usar sinaleiro na marcha à ré', 'Fazer contato visual com pedestres'],
    errado: ['Manobrar com pessoas atrás do veículo', 'Correr no pátio', 'Passar por áreas de pedestres'],
    dicas: ['Para pedestres e motoristas', ['Pedestre: use as faixas e o colete', 'Nunca passe atrás de veículo em manobra', 'Motorista: buzina curta antes da ré', 'Estacione de frente para a saída quando possível', 'Iluminação e espelhos limpos']],
    num: ['Ocorrências no pátio', 'ocorrências de manobra registradas', ''],
    graf: ['Tipos de ocorrência no pátio', ['Colisão em manobra', 'Quase atropelamento', 'Danos a estruturas']],
    comp: [['pessoa', 'Eu respeito o pedestre', 'Prioridade sempre.'], ['olho', 'Eu olho antes de manobrar', 'E peço ajuda na ré.']],
    quiz: [['Qual é a manobra mais perigosa no pátio?', 'A marcha à ré', 'Seguir em frente devagar', 'Estacionar de frente', 'Ligar o motor'],
      ['Antes de manobrar, o motorista deve:', 'Olhar ao redor do veículo e pedir apoio na ré', 'Buzinar e sair rápido', 'Confiar só nos espelhos', 'Manobrar sem olhar'],
      ['No pátio, quem tem prioridade?', 'O pedestre', 'O caminhão maior', 'Quem chegar primeiro', 'Quem buzinar']]
  });

  T('saude-mental', 'Saúde mental e estresse', 'saúde mental, saude mental, estresse, stress, ansiedade, depressão, depressao, emocional, preocupação, cansaço mental, bem-estar', 'saude', 'coracao', {
    obj: 'Falar sobre estresse e saúde mental e mostrar onde buscar apoio.',
    msg: 'Cuidar da mente também é segurança. Peça ajuda, ofereça ajuda.',
    risco: ['A cabeça cheia vai junto para a estrada', 'Preocupação e estresse tiram a atenção do volante.'],
    sinais: ['Sinais para observar', [['relogio', 'Sono ruim', 'Dificuldade para dormir ou descansar.'], ['alerta', 'Irritação', 'Impaciência e reações explosivas.'], ['coracao', 'Desânimo', 'Perda de interesse no que antes fazia bem.']]],
    passos: ['O que ajuda', [['Converse', 'Fale com alguém de confiança.'], ['Cuide do básico', 'Sono, alimentação e pausas.'], ['Respire', 'Pare alguns minutos em local seguro.'], ['Procure apoio', 'Serviços de saúde e o canal de apoio da empresa.']]],
    certo: ['Falar sobre o que preocupa', 'Respeitar o descanso', 'Oferecer escuta ao colega'],
    errado: ['Dirigir com raiva depois de uma discussão', 'Esconder que não está bem', 'Fazer piada com quem pede ajuda'],
    dicas: ['Pequenas atitudes', ['Mantenha contato com família e amigos', 'Reserve um tempo para descanso de verdade', 'Evite álcool para "aliviar" o estresse', 'Perceba o colega diferente e pergunte', 'Em crise, procure ajuda imediatamente: CVV 188']],
    num: ['Você sabia?', 'colaboradores atendidos pelo programa de apoio no período', ''],
    graf: ['Principais fontes de estresse citadas', ['Prazo', 'Trânsito', 'Distância da família']],
    comp: [['coracao', 'Eu cuido de mim', 'E peço ajuda quando preciso.'], ['pessoa', 'Eu cuido do colega', 'Escuto sem julgar.']],
    quiz: [['Qual destes pode ser um sinal de estresse?', 'Dormir mal e ficar irritado com facilidade', 'Ter fome no horário do almoço', 'Gostar de música', 'Conferir o checklist'],
      ['Percebeu um colega diferente e calado. O certo é:', 'Perguntar como ele está e oferecer escuta', 'Fazer piada', 'Ignorar', 'Contar para todos'],
      ['Depois de uma discussão forte, antes de dirigir, o ideal é:', 'Respirar e se acalmar antes de seguir', 'Sair acelerando', 'Dirigir para esquecer', 'Brigar no trânsito']]
  });

  T('alimentacao', 'Alimentação e saúde do motorista', 'alimentação, alimentacao, comida, pressão, pressao, diabetes, colesterol, peso, obesidade, coração, exame, saúde, saude', 'saude', 'coracao', {
    obj: 'Incentivar hábitos que protegem a saúde de quem passa o dia na estrada.',
    msg: 'Saúde em dia é viagem segura.',
    risco: ['Pressão alta e diabetes não avisam', 'Muitas doenças silenciosas aparecem no volante como mal-estar súbito.'],
    sinais: ['Cuidados essenciais', [['coracao', 'Pressão e glicose', 'Meça periodicamente.'], ['agua', 'Alimentação', 'Refeições leves e regulares.'], ['pessoa', 'Movimento', 'Alongue nas paradas.']]],
    passos: ['Na estrada', [['Planeje as refeições', 'Prefira pratos com verduras e proteína.'], ['Evite excesso', 'Frituras e refeições pesadas dão sono.'], ['Hidrate-se', 'Água no lugar de refrigerante.'], ['Faça os exames', 'Exames periódicos e consultas em dia.']]],
    certo: ['Comer em horários regulares', 'Fazer os exames periódicos', 'Alongar nas paradas'],
    errado: ['Pular refeições e comer muito de uma vez', 'Ignorar remédios de uso contínuo', 'Abandonar o tratamento sem orientação médica'],
    dicas: ['Dicas simples', ['Leve frutas para os lanches', 'Reduza sal e frituras', 'Tome os remédios no horário certo', 'Leve receitas e remédios na viagem', 'Sentiu algo diferente? Pare e procure atendimento']],
    num: ['Exames periódicos', 'exames periódicos realizados no período', ''],
    graf: ['Participação nas campanhas de saúde', ['Aferição de pressão', 'Glicemia', 'Vacinação']],
    comp: [['coracao', 'Eu cuido da minha saúde', 'Exames e tratamentos em dia.'], ['agua', 'Eu como melhor na estrada', 'Refeições leves e água.']],
    quiz: [['Por que evitar refeições muito pesadas antes de dirigir?', 'Porque causam sono e diminuem a atenção', 'Porque deixam o motorista mais alerta', 'Porque aumentam a velocidade', 'Não há motivo'],
      ['Quem usa remédio contínuo deve:', 'Levar receita e remédios e tomar no horário', 'Parar de tomar durante a viagem', 'Tomar só quando lembrar', 'Dobrar a dose para compensar'],
      ['Sentiu mal-estar súbito dirigindo. O certo é:', 'Parar em local seguro e buscar atendimento', 'Seguir até o destino', 'Acelerar para chegar logo', 'Esperar passar dirigindo']]
  });

  T('meio-ambiente', 'Meio ambiente e resíduos', 'meio ambiente, ambiental, resíduo, residuo, resíduos, lixo, descarte, óleo, oleo, contaminação do solo, reciclagem, coleta seletiva', 'comportamental', 'agua', {
    obj: 'Reforçar o descarte correto de resíduos e a prevenção de contaminação.',
    msg: 'O que a gente descarta errado volta para a natureza e para nós.',
    risco: ['Pequenos vazamentos, grandes danos', 'Óleo e produto no solo ou na água contaminam por muito tempo.'],
    sinais: ['Fontes de impacto', [['agua', 'Óleo e combustível', 'Vazamentos do veículo e na manutenção.'], ['alerta', 'Resíduos contaminados', 'Panos, luvas e absorventes usados.'], ['check', 'Lixo comum', 'Embalagens e restos de comida.']]],
    passos: ['Descarte correto', [['Separe', 'Resíduo contaminado longe do comum.'], ['Acondicione', 'Em recipiente fechado e identificado.'], ['Leve ao ponto certo', 'Coletores da base ou do cliente.'], ['Comunique vazamentos', 'Mesmo pequenos.']]],
    certo: ['Usar o kit de absorção em pequenos vazamentos', 'Separar resíduos contaminados', 'Comunicar qualquer derramamento'],
    errado: ['Jogar resíduo na beira da estrada', 'Lavar produto para o bueiro', 'Misturar resíduo contaminado com lixo comum'],
    dicas: ['No dia a dia', ['Confira vazamentos do veículo no checklist', 'Leve o lixo até um ponto de coleta', 'Luvas e panos sujos de produto são resíduo perigoso', 'Economize água na lavagem', 'Derramou? Contenha, recolha e comunique']],
    num: ['Ocorrências ambientais', 'ocorrências ambientais registradas no período', ''],
    graf: ['Resíduos gerados', ['Contaminados', 'Recicláveis', 'Comuns']],
    comp: [['agua', 'Eu descarto certo', 'Cada resíduo no seu lugar.'], ['telefone', 'Eu comunico derramamentos', 'Mesmo os pequenos.']],
    quiz: [['Luvas e panos sujos de produto químico devem ser:', 'Descartados como resíduo contaminado', 'Jogados no lixo comum', 'Queimados no pátio', 'Deixados na estrada'],
      ['Houve um pequeno derramamento de óleo. O certo é:', 'Conter com absorvente, recolher e comunicar', 'Lavar com água para o bueiro', 'Cobrir com terra e ir embora', 'Ignorar se for pouco'],
      ['Por que não descartar resíduos na beira da estrada?', 'Porque contamina solo e água e é proibido', 'Porque estraga o caminhão', 'Porque atrasa a viagem', 'Não há problema']]
  });

  T('quase-acidente', 'Relato de quase acidentes e desvios', 'quase acidente, quase-acidente, incidente, desvio, relato, relatar, comunicar, reportar, ocorrência, perigo, condição insegura', 'comportamental', 'telefone', {
    obj: 'Incentivar o relato de quase acidentes e condições inseguras.',
    msg: 'Todo quase acidente é um aviso. Relatar é prevenir.',
    risco: ['O acidente avisa antes', 'Muitos quase acidentes e desvios acontecem antes de um acidente grave.'],
    sinais: ['O que relatar', [['alerta', 'Quase acidente', 'Algo que quase machucou alguém.'], ['olho', 'Condição insegura', 'Buraco, vazamento, equipamento quebrado.'], ['pessoa', 'Ato inseguro', 'Atitude de risco que você observou.']]],
    passos: ['Como relatar', [['Garanta a segurança', 'Corrija ou isole se puder fazer isso com segurança.'], ['Registre', 'O que, onde e quando, pelo canal da empresa.'], ['Descreva os fatos', 'Sem buscar culpados.'], ['Acompanhe', 'Veja a ação tomada.']]],
    certo: ['Relatar no mesmo dia', 'Descrever fatos, não culpados', 'Sugerir uma melhoria'],
    errado: ['Achar que "não deu nada, então não precisa"', 'Esconder o ocorrido por medo', 'Esperar alguém se machucar para falar'],
    dicas: ['Lembretes', ['Relato não é dedo-duro: é prevenção', 'Use o canal oficial da empresa', 'Fotos ajudam a entender', 'Quanto antes, melhor', 'Sua ideia pode evitar o próximo acidente']],
    num: ['Relatos registrados', 'relatos de quase acidente no período', ''],
    graf: ['Relatos por tipo', ['Quase acidente', 'Condição insegura', 'Ato inseguro']],
    comp: [['telefone', 'Eu relato', 'Todo quase acidente e desvio.'], ['pessoa', 'Eu valorizo quem relata', 'Sem julgamento.']],
    quiz: [['Por que relatar um quase acidente?', 'Para corrigir a causa antes que alguém se machuque', 'Para punir o colega', 'Só para aumentar estatística', 'Não é preciso relatar se ninguém se feriu'],
      ['Um bom relato descreve:', 'Os fatos: o que, onde e quando', 'Quem é o culpado', 'Apenas a opinião pessoal', 'Nada, basta avisar'],
      ['Viu um vazamento no pátio. O certo é:', 'Isolar se for seguro e relatar imediatamente', 'Esperar o fim do turno', 'Fingir que não viu', 'Resolver sem EPI']]
  });

  T('direito-recusa', 'Direito de recusa', 'direito de recusa, recusa, recusar, parar a tarefa, risco grave, iminente, não fazer, nao fazer', 'comportamental', 'mao', {
    obj: 'Explicar o direito de recusa diante de risco grave e iminente.',
    msg: 'Risco grave? Pare, comunique e não execute.',
    risco: ['Nenhuma tarefa vale uma vida', 'Diante de risco grave e iminente, parar é a atitude correta.'],
    sinais: ['Quando usar', [['alerta', 'Risco grave', 'Possibilidade real de lesão séria.'], ['proibido', 'Sem condições', 'Falta de EPI, equipamento ou treinamento.'], ['relogio', 'Pressão', 'Ordem para "fazer rápido" sem segurança.']]],
    passos: ['Como agir', [['Pare a tarefa', 'Com segurança.'], ['Comunique', 'Ao líder e ao SSMA.'], ['Explique o risco', 'O que você viu e por quê.'], ['Retome só com segurança', 'Depois que o risco for controlado.']]],
    certo: ['Parar diante de risco grave', 'Comunicar imediatamente', 'Apoiar o colega que recusou'],
    errado: ['Executar "só desta vez"', 'Pressionar o colega a continuar', 'Não comunicar o motivo da recusa'],
    dicas: ['Lembretes', ['O direito de recusa é para proteger a vida', 'Comunicar faz parte do processo', 'Ninguém deve ser punido por recusa de boa-fé', 'Na dúvida, pergunte ao SSMA', 'Segurança acima do prazo']],
    num: ['Recusas registradas', 'recusas comunicadas no período', ''],
    graf: ['Motivos das recusas', ['Falta de EPI', 'Equipamento danificado', 'Condição do local']],
    comp: [['mao', 'Eu paro diante do risco grave', 'E comunico na hora.'], ['pessoa', 'Eu apoio quem para', 'Segurança acima do prazo.']],
    quiz: [['Quando usar o direito de recusa?', 'Diante de risco grave e iminente', 'Quando a tarefa for cansativa', 'Quando não gostar do cliente', 'Nunca'],
      ['Depois de recusar uma tarefa, o trabalhador deve:', 'Comunicar ao líder e ao SSMA', 'Ir embora sem avisar', 'Fazer escondido', 'Não falar nada'],
      ['O colega parou a tarefa por risco grave. O certo é:', 'Apoiar e ajudar a comunicar', 'Pressionar para continuar', 'Fazer a tarefa no lugar dele', 'Rir da situação']]
  });

  T('primeiros-socorros', 'Acidente na via: sinalização e socorro', 'primeiros socorros, socorro, acidente na via, acidente, vítima, vitima, ferido, samu, 192, 193, triângulo', 'procedimento', 'telefone', {
    obj: 'Orientar o que fazer ao presenciar ou se envolver em um acidente na via.',
    msg: 'Sinalize, proteja-se e acione o socorro. Não vire a segunda vítima.',
    risco: ['O segundo acidente', 'Muitas vítimas surgem depois, por falta de sinalização no local.'],
    sinais: ['Prioridades', [['cone', 'Sinalizar', 'Triângulo e pisca-alerta a uma boa distância.'], ['escudo', 'Proteger-se', 'Colete refletivo e fora da faixa.'], ['telefone', 'Acionar', 'SAMU 192, Bombeiros 193 e a empresa.']]],
    passos: ['O que fazer', [['Pare em segurança', 'Fora da pista, pisca-alerta ligado.'], ['Sinalize o local', 'Triângulo e, se houver, cones.'], ['Acione o socorro', 'Informe local, número de vítimas e se há produto perigoso.'], ['Não mova a vítima', 'Salvo risco imediato, como fogo.']]],
    certo: ['Sinalizar antes de qualquer coisa', 'Informar se há produto perigoso envolvido', 'Seguir orientações do atendente do socorro'],
    errado: ['Parar na pista sem sinalizar', 'Retirar o capacete de motociclista ferido', 'Oferecer água ou comida à vítima'],
    dicas: ['Lembretes', ['Use colete refletivo ao sair do veículo', 'Fique fora da pista de rolamento', 'Fale com calma ao telefone de emergência', 'Não toque em produto vazado', 'Comunique a empresa assim que possível']],
    num: ['Atendimentos na via', 'ocorrências atendidas no período', ''],
    graf: ['Acionamentos de emergência', ['SAMU', 'Bombeiros', 'Polícia']],
    comp: [['cone', 'Eu sinalizo primeiro', 'Para não ter uma segunda vítima.'], ['telefone', 'Eu sei os números de emergência', 'SAMU 192 e Bombeiros 193.']],
    quiz: [['Ao presenciar um acidente, qual é a primeira atitude?', 'Parar em segurança e sinalizar o local', 'Retirar as vítimas dos veículos', 'Filmar o acidente', 'Passar rápido'],
      ['Qual é o número do SAMU?', '192', '190', '188', '199'],
      ['Em motociclista ferido, o certo é:', 'Não retirar o capacete e aguardar o socorro', 'Retirar o capacete para ele respirar', 'Sentar a vítima', 'Dar água']]
  });

  T('ultrapassagem', 'Ultrapassagem segura', 'ultrapassagem, ultrapassar, ultrapassando, faixa contínua, faixa dupla, pista simples, contramão', 'comportamental', 'caminhao', {
    obj: 'Reforçar quando e como ultrapassar com segurança.',
    msg: 'Na dúvida, não ultrapasse.',
    risco: ['A manobra mais arriscada da estrada', 'Uma ultrapassagem mal calculada pode terminar em colisão frontal.'],
    sinais: ['Quando não ultrapassar', [['proibido', 'Faixa contínua', 'Sinalização proíbe a manobra.'], ['olho', 'Sem visibilidade', 'Curvas, aclives, pontes e neblina.'], ['alerta', 'Sem espaço', 'Distância insuficiente do veículo que vem.']]],
    passos: ['Como ultrapassar', [['Avalie', 'Visibilidade, sinalização e espaço.'], ['Sinalize', 'Seta acionada com antecedência.'], ['Execute', 'Com potência e sem hesitar.'], ['Retorne com distância', 'Só volte quando enxergar o veículo no espelho.']]],
    certo: ['Ultrapassar só com visibilidade total', 'Facilitar a ultrapassagem de quem vem atrás', 'Respeitar a faixa contínua'],
    errado: ['Ultrapassar em curva ou aclive', 'Fazer fila dupla de ultrapassagem', 'Forçar a volta para a faixa'],
    dicas: ['Lembretes', ['Caminhão carregado precisa de mais distância', 'Não ultrapasse pelo acostamento', 'Desista se surgir qualquer dúvida', 'Ajude quem está sendo ultrapassado', 'Cuidado com o vácuo de outros caminhões']],
    num: ['Ultrapassagens indevidas', 'registros de ultrapassagem indevida no período', ''],
    graf: ['Locais de maior risco', ['Curvas', 'Aclives', 'Pontes']],
    comp: [['proibido', 'Eu respeito a faixa contínua', 'Sem exceção.'], ['check', 'Eu desisto na dúvida', 'Esperar é seguro.']],
    quiz: [['Quando é proibido ultrapassar?', 'Com faixa contínua, curvas, aclives e sem visibilidade', 'Somente à noite', 'Sempre que chover', 'Nunca é proibido'],
      ['Teve dúvida no meio da avaliação da ultrapassagem. O certo é:', 'Desistir e aguardar um local seguro', 'Arriscar rápido', 'Buzinar e ultrapassar', 'Ultrapassar pelo acostamento'],
      ['Quando retornar à faixa após ultrapassar?', 'Quando enxergar o veículo ultrapassado no espelho', 'Logo que passar a cabine dele', 'No meio da manobra', 'Quando o outro buzinar']]
  });

  T('serra', 'Descida de serra e uso do freio motor', 'serra, descida, ladeira, freio motor, freio-motor, declive, superaquecimento, freio quente, banguela, ponto morto', 'comportamental', 'caminhao', {
    obj: 'Orientar o uso correto de marchas e freio motor em descidas.',
    msg: 'Na descida, marcha engatada e freio motor. Banguela nunca.',
    risco: ['Freio quente não para', 'Usar só o freio de serviço na descida superaquece e reduz a frenagem.'],
    sinais: ['Sinais de perigo', [['fogo', 'Freio superaquecido', 'Cheiro de queimado e perda de eficiência.'], ['alerta', 'Velocidade subindo', 'O caminhão "embala" na descida.'], ['proibido', 'Banguela', 'Ponto morto tira o controle do veículo.']]],
    passos: ['Como descer a serra', [['Reduza antes', 'Engate a marcha adequada antes de iniciar a descida.'], ['Use o freio motor', 'Ele segura o peso sem aquecer o freio.'], ['Freio de serviço com moderação', 'Em toques, não continuamente.'], ['Pare se aquecer', 'Em local seguro, para o freio esfriar.']]],
    certo: ['Engatar a marcha antes da descida', 'Usar o freio motor', 'Manter velocidade baixa e constante'],
    errado: ['Descer em ponto morto', 'Pisar no freio o tempo todo', 'Trocar de marcha no meio da descida forte'],
    dicas: ['Lembretes', ['A mesma marcha que sobe é a que desce', 'Planeje as paradas nas áreas de escape e de descanso', 'Conheça a localização das áreas de escape', 'Com carga líquida, curvas ainda mais devagar', 'Freio com problema: pare e comunique']],
    num: ['Excessos em trechos de serra', 'registros de excesso em serra no período', ''],
    graf: ['Ocorrências em serra', ['Superaquecimento de freio', 'Excesso de velocidade', 'Saída de pista']],
    comp: [['caminhao', 'Eu desço engatado', 'Com freio motor.'], ['proibido', 'Eu nunca faço banguela', 'Controle total na descida.']],
    quiz: [['Qual é o jeito certo de descer a serra?', 'Com marcha engatada e uso do freio motor', 'Em ponto morto para economizar', 'Pisando no freio o tempo todo', 'Acelerando para passar rápido'],
      ['Por que não usar só o freio de serviço na descida?', 'Porque ele superaquece e perde eficiência', 'Porque gasta combustível', 'Porque é proibido usar freio', 'Porque o caminhão fica mais leve'],
      ['O freio começou a cheirar queimado. O certo é:', 'Parar em local seguro para esfriar e comunicar', 'Continuar mais rápido', 'Jogar água no freio quente', 'Colocar em ponto morto']]
  });

  T('maos', 'Proteção das mãos', 'mãos, maos, mão, mao, dedo, dedos, prensamento, esmagamento, corte, luva, ferramenta, ferramentas', 'comportamental', 'mao', {
    obj: 'Prevenir cortes, prensamentos e esmagamentos nas mãos.',
    msg: 'Suas mãos fazem tudo por você. Proteja-as.',
    risco: ['Um segundo de descuido', 'Portas, tampas, engates e ferramentas podem esmagar ou cortar os dedos.'],
    sinais: ['Pontos de perigo', [['alerta', 'Linha de fogo', 'Mãos entre partes que se movem.'], ['mao', 'Bordas e rebarbas', 'Peças metálicas com cantos vivos.'], ['proibido', 'Ferramenta improvisada', 'Ferramenta errada escapa e machuca.']]],
    passos: ['Para proteger as mãos', [['Olhe onde coloca a mão', 'Fora de pontos de prensamento.'], ['Use a luva certa', 'Para corte, produto ou impacto.'], ['Ferramenta adequada', 'Em bom estado e para a tarefa.'], ['Peça ajuda', 'Para peças pesadas.']]],
    certo: ['Usar a luva adequada à tarefa', 'Manter as mãos fora da linha de fogo', 'Usar a ferramenta certa'],
    errado: ['Usar a mão como calço ou batente', 'Trabalhar com anéis e alianças', 'Usar luva comum para produto químico'],
    dicas: ['Lembretes', ['Retire anéis antes de trabalhar', 'Feche portas e tampas segurando pela alça', 'Ferramenta danificada não se usa', 'Luva química só para produto químico', 'Pare a tarefa se não for seguro']],
    num: ['Lesões nas mãos', 'lesões nas mãos registradas no período', ''],
    graf: ['Tipos de lesão nas mãos', ['Corte', 'Prensamento', 'Queimadura química']],
    comp: [['mao', 'Eu tiro a mão da linha de fogo', 'Olho antes de agir.'], ['capacete', 'Eu uso a luva certa', 'Para cada tipo de risco.']],
    quiz: [['O que é "linha de fogo" para as mãos?', 'Posição entre partes que podem se mover e prensar', 'Uma linha pintada no chão', 'O local do extintor', 'O painel do caminhão'],
      ['Por que retirar anéis antes de trabalhar?', 'Porque podem prender e causar lesões graves', 'Para não sujar', 'Porque é moda', 'Não é preciso retirar'],
      ['Para manusear produto químico, qual luva usar?', 'A luva indicada para o produto', 'Qualquer luva de pano', 'Luva de couro comum', 'Sem luva']]
  });

  T('tombamento', 'Prevenção de tombamento', 'tombamento, tombar, capotamento, curva, curvas, carga líquida, efeito onda, estabilidade, centro de gravidade, rodovia sinuosa', 'comportamental', 'alerta', {
    obj: 'Entender por que caminhões-tanque tombam e como evitar.',
    msg: 'Curva se faz devagar. Com carga líquida, mais devagar ainda.',
    risco: ['A carga líquida se movimenta', 'Em curvas e frenagens, o produto balança e empurra o tanque para o lado.'],
    sinais: ['O que aumenta o risco', [['caminhao', 'Centro de gravidade alto', 'Tanque carregado é mais instável.'], ['agua', 'Efeito onda', 'O líquido se desloca nas curvas e freadas.'], ['alerta', 'Velocidade na curva', 'A principal causa de tombamento.']]],
    passos: ['Como evitar', [['Reduza antes da curva', 'Freie na reta, não dentro da curva.'], ['Mantenha velocidade constante', 'Sem acelerar ou frear na curva.'], ['Evite manobras bruscas', 'Desvios e mudanças de faixa suaves.'], ['Atenção a rotatórias e alças', 'São curvas fechadas.']]],
    certo: ['Frear antes da curva', 'Trajetória suave', 'Atenção redobrada em alças de acesso'],
    errado: ['Frear forte dentro da curva', 'Fazer curva com velocidade de reta', 'Mudar de faixa bruscamente'],
    dicas: ['Lembretes', ['Tanque parcialmente cheio tem mais efeito onda', 'Alças e rotatórias exigem velocidade bem baixa', 'Pista molhada aumenta o risco', 'Conheça a rota e suas curvas', 'Respeite a placa de velocidade da curva']],
    num: ['Ocorrências de tombamento', 'tombamentos registrados no período', ''],
    graf: ['Onde os tombamentos acontecem', ['Curvas', 'Alças de acesso', 'Rotatórias']],
    comp: [['alerta', 'Eu reduzo antes da curva', 'Freio na reta.'], ['caminhao', 'Eu dirijo suave', 'Sem manobras bruscas.']],
    quiz: [['O que é o efeito onda na carga líquida?', 'O deslocamento do líquido dentro do tanque em curvas e freadas', 'Uma onda no mar', 'Vibração do motor', 'Barulho da suspensão'],
      ['Onde frear ao se aproximar de uma curva?', 'Na reta, antes de entrar na curva', 'No meio da curva', 'Na saída da curva', 'Não é preciso frear'],
      ['Qual é a principal causa de tombamento?', 'Velocidade inadequada na curva', 'Pneu novo', 'Rádio ligado', 'Banco desregulado']]
  });


  T('animais', 'Animais peçonhentos', 'cobra, cobras, serpente, picada, escorpião, escorpiao, aranha, aranhas, peçonhento, peconhento, peçonhentos, animal, animais, abelha, marimbondo, lagarta, taturana', 'saude', 'alerta', {
    obj: 'Prevenir acidentes com cobras, escorpiões e aranhas e saber como agir em caso de picada.',
    msg: 'Olhe antes de colocar a mão. Picada é caso de atendimento médico imediato.',
    risco: ['Eles se escondem onde a gente não olha', 'Mato, entulho, pallets, calçados e cantos escuros do pátio e das paradas.'],
    sinais: ['Onde ficam', [['alerta', 'Mato e entulho', 'Restos de material, madeira e pedras.'], ['mao', 'Buracos e frestas', 'Embaixo de equipamentos e pallets.'], ['pessoa', 'Calçados e roupas', 'Deixados no chão ou fora da cabine.']]],
    passos: ['Em caso de picada', [['Afaste-se do animal', 'Sem tentar capturar ou matar.'], ['Mantenha a calma e lave o local', 'Com água e sabão, deitado e em repouso.'], ['Procure atendimento médico já', 'Ligue 192 ou vá ao serviço de saúde mais próximo.'], ['Informe o animal', 'Se possível, uma foto à distância ajuda o tratamento.']]],
    certo: ['Usar botas e luvas ao mexer em materiais', 'Sacudir calçados e roupas antes de usar', 'Manter o pátio limpo e sem entulho'],
    errado: ['Fazer torniquete ou cortar o local da picada', 'Chupar o veneno ou passar produtos caseiros', 'Colocar a mão em buracos e frestas sem olhar'],
    dicas: ['Prevenção', ['Use lanterna em locais escuros', 'Mantenha mato baixo e entulho longe das áreas de trabalho', 'Feche a cabine ao parar em área de mato', 'Olhe antes de pegar materiais empilhados', 'Comunique o SSMA se vir animais no pátio']],
    num: ['Ocorrências com animais', 'ocorrências com animais peçonhentos no período', ''],
    graf: ['Animais encontrados', ['Escorpiões', 'Cobras', 'Aranhas']],
    comp: [['olho', 'Eu olho antes de pôr a mão', 'Em materiais, buracos e calçados.'], ['telefone', 'Eu procuro atendimento na hora', 'Picada não espera.']],
    quiz: [['Em caso de picada de cobra, o certo é:', 'Lavar o local, manter a vítima em repouso e buscar atendimento médico imediato', 'Fazer um torniquete bem apertado', 'Cortar o local e chupar o veneno', 'Passar pó de café no local'],
      ['Antes de calçar a bota deixada fora da cabine, o certo é:', 'Sacudir e olhar dentro', 'Calçar rápido', 'Bater no chão com a mão dentro', 'Não há cuidado necessário'],
      ['Onde esses animais costumam se esconder?', 'Em mato, entulho, frestas e materiais empilhados', 'Só dentro da água', 'Apenas em florestas distantes', 'Somente à luz do sol']]
  });

  T('ergonomia', 'Ergonomia e cuidado com a coluna', 'ergonomia, coluna, postura, lombar, dor nas costas, costas, levantamento, levantar peso, peso, alongamento, alongar, banco, assento, ler', 'saude', 'pessoa', {
    obj: 'Prevenir dores e lesões na coluna ao dirigir e ao levantar cargas.',
    msg: 'Coluna cuidada hoje é trabalho sem dor amanhã.',
    risco: ['Horas sentado e esforço sem preparo', 'Postura errada no banco e levantamento de peso de qualquer jeito machucam a coluna.'],
    sinais: ['Fique atento', [['alerta', 'Dor lombar', 'Dor no fim das costas depois de dirigir.'], ['mao', 'Formigamento', 'Nas pernas ou nos braços.'], ['relogio', 'Rigidez', 'Dificuldade de se mexer ao descer da cabine.']]],
    passos: ['Para levantar peso', [['Avalie a carga', 'Pesada ou desajeitada? Peça ajuda ou use equipamento.'], ['Aproxime-se', 'Carga junto ao corpo, pés afastados.'], ['Dobre os joelhos', 'Use a força das pernas, costas retas.'], ['Não gire o tronco', 'Vire com os pés.']]],
    certo: ['Regular banco e volante antes de sair', 'Alongar nas paradas', 'Pedir ajuda para cargas pesadas'],
    errado: ['Levantar peso com as costas curvadas', 'Girar o tronco segurando carga', 'Dirigir horas sem pausa para se movimentar'],
    dicas: ['No dia a dia', ['Encosto apoiando toda a coluna', 'Joelhos levemente dobrados ao dirigir', 'Alongue pescoço, ombros e pernas nas paradas', 'Use carrinhos e equipamentos de movimentação', 'Dor que não passa: procure o médico']],
    num: ['Queixas de dor', 'atendimentos por dores nas costas no período', ''],
    graf: ['Principais queixas', ['Lombar', 'Pescoço e ombros', 'Joelhos']],
    comp: [['pessoa', 'Eu ajusto meu posto', 'Banco, volante e espelhos.'], ['check', 'Eu levanto do jeito certo', 'Joelhos dobrados e carga junto ao corpo.']],
    quiz: [['Qual é o jeito certo de levantar uma carga do chão?', 'Dobrar os joelhos, manter as costas retas e a carga junto ao corpo', 'Curvar as costas com as pernas esticadas', 'Girar o tronco segurando a carga', 'Levantar com um braço só'],
      ['A carga é pesada demais. O certo é:', 'Pedir ajuda ou usar equipamento de movimentação', 'Tentar sozinho de uma vez', 'Arrastar com as costas curvadas', 'Deixar cair no chão'],
      ['O que ajuda a prevenir dor lombar de quem dirige?', 'Banco bem regulado e pausas com alongamento', 'Dirigir sem pausas', 'Banco o mais longe possível do volante', 'Não há o que fazer']]
  });


  T('caes', 'Cães e animais soltos', 'cachorro, cachorros, cão, cao, cães, caes, cadela, mordida, mordedura, latido, animal solto, animais soltos, raiva, cão bravo, cachorro bravo', 'saude', 'alerta', {
    obj: 'Evitar mordidas de cães nas entregas, nos pátios de clientes e nas paradas.',
    msg: 'Cachorro solto? Pare, não corra e peça para prender antes de descer.',
    risco: ['Território de cachorro', 'Ao entrar no pátio de um cliente ou numa parada, o cão pode ver você como ameaça.'],
    sinais: ['Sinais de que o cão pode atacar', [['olho', 'Olhar fixo e corpo rígido', 'Orelhas para trás ou em pé, pelos eriçados.'], ['alerta', 'Rosnado e dentes', 'Lábios puxados, latido forte e contínuo.'], ['mao', 'Aproximação rápida', 'Vem correndo na sua direção.']]],
    passos: ['Se um cão vier na sua direção', [['Não corra', 'Correr faz o cão perseguir.'], ['Fique de lado e parado', 'Braços junto ao corpo, sem encarar.'], ['Use uma barreira', 'Prancheta ou mochila entre você e o cão.'], ['Afaste-se devagar', 'De lado, sem dar as costas de repente.']]],
    certo: ['Pedir ao cliente para prender o animal antes de descer', 'Buzinar e observar antes de sair da cabine', 'Lavar a mordida com água e sabão e procurar atendimento'],
    errado: ['Correr ou gritar perto do cão', 'Estender a mão para fazer carinho em cão desconhecido', 'Ignorar uma mordida pequena'],
    dicas: ['Lembretes', ['Observe o local antes de abrir a porta', 'Não alimente cães nas paradas', 'Mantenha distância de cães comendo ou com filhotes', 'Mordida sempre exige avaliação médica', 'Comunique o SSMA e registre a ocorrência']],
    num: ['Ocorrências com cães', 'ocorrências com cães registradas no período', ''],
    graf: ['Onde acontecem', ['Clientes', 'Paradas e postos', 'Vias públicas']],
    comp: [['olho', 'Eu observo antes de descer', 'E peço para prenderem o animal.'], ['telefone', 'Eu comunico e procuro atendimento', 'Mordida nunca é pequena demais.']],
    quiz: [['Um cão vem correndo na sua direção. O certo é:', 'Ficar parado, de lado, sem encarar e usar uma barreira', 'Correr para a cabine de costas para o cão', 'Gritar e agitar os braços', 'Estender a mão para ele cheirar'],
      ['Foi mordido por um cão. O que fazer?', 'Lavar com água e sabão, procurar atendimento médico e comunicar', 'Colocar um curativo e esquecer', 'Esperar para ver se infecciona', 'Passar pomada caseira e seguir'],
      ['Antes de descer no pátio de um cliente com cães soltos:', 'Pedir para prenderem o animal', 'Descer rápido antes que ele veja', 'Levar comida para distraí-lo', 'Não há cuidado especial']]
  });

  /* ---------------- tema genérico (para assuntos fora da base) ---------------- */
  D.temaGenerico = function (tema) {
    const t = tema.charAt(0).toLowerCase() + tema.slice(1);
    return {
      id: 'generico', nome: tema, tipo: 'comportamental', icone: 'escudo', generico: true,
      obj: `Conversar sobre ${t} e combinar atitudes seguras para o dia a dia.`,
      msg: `Com ${t}, segurança vem antes da pressa.`,
      risco: [`Os riscos de ${t}`, 'Conhecer o risco é o primeiro passo para evitar o acidente.'],
      sinais: ['Pontos de atenção', [['olho', 'Conheça os riscos', 'Entenda o que pode dar errado antes de começar.'], ['alerta', 'Observe o ambiente', 'Condições mudam: pare e avalie antes de agir.'], ['mao', 'Pare se não for seguro', 'O direito de recusa vale diante de risco grave.']]],
      passos: ['Como fazer com segurança', [['Planeje', 'Pense na tarefa e nos riscos antes de começar.'], ['Use o EPI', 'O indicado para a atividade.'], ['Siga o procedimento', 'Do jeito combinado, sem atalhos.'], ['Comunique', 'Desvios, dúvidas e quase acidentes.']]],
      certo: ['Seguir o procedimento da empresa', 'Usar o EPI indicado', 'Comunicar qualquer desvio'],
      errado: ['Pular etapas para ganhar tempo', 'Improvisar ferramentas ou equipamentos', 'Esconder um problema'],
      dicas: ['Lembretes', ['Na dúvida, pergunte antes de fazer', 'Mantenha o local organizado', 'Respeite a sinalização', 'Cuide também do colega', 'Segurança é responsabilidade de todos']],
      num: ['O que os números mostram', `ocorrências relacionadas a ${t} no período`, ''],
      graf: ['Ocorrências por tipo', ['Tipo 1', 'Tipo 2', 'Tipo 3']],
      comp: [['check', 'Eu sigo o procedimento', 'Sem atalhos.'], ['telefone', 'Eu comunico', 'Desvios e dúvidas na hora.']],
      quiz: [['Diante de uma dúvida sobre como fazer a tarefa com segurança, o certo é:', 'Parar e perguntar ao líder ou ao SSMA', 'Fazer do seu jeito', 'Pedir para outra pessoa fazer sem orientação', 'Ignorar a dúvida'],
        ['O que fazer ao perceber um risco grave?', 'Parar, comunicar e não executar até controlar o risco', 'Continuar com mais cuidado', 'Avisar só no fim do dia', 'Esperar alguém perceber'],
        ['Por que seguir o procedimento sem atalhos?', 'Porque ele foi feito para controlar os riscos', 'Porque é mais demorado', 'Só por causa da fiscalização', 'Não há motivo']]
    };
  };
})();
