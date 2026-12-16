# ANIMADOS · SSMA

Site para montar **DSS (Diálogo de Segurança Semanal)**, **apresentações de qualquer assunto** e **animações em vídeo**, com **IA opcional** que escreve tudo a partir do tema e cria imagens.

- Funciona sem login e sem servidor. O modo manual funciona até sem internet; a IA precisa de internet (ou roda no seu computador).
- Tudo o que você digita fica salvo **só no navegador** deste computador.
- Logo e fotos são enviados pela tela e também ficam só no navegador.

**Versão completa**: DSS e apresentações livres com 9 visuais, slides animados, PowerPoint, PDF, roteiro e quiz em Word, animação em vídeo e IA (textos e imagens).

---

## IA: o site escreve a apresentação

**Já vem pronta, sem chave e sem configurar nada.** Na tela inicial, escreva o pedido (ex.: “DSS sobre fadiga ao volante, 9 slides”), escolha **DSS** ou **Apresentação livre** e clique em **Gerar com IA**.

Como funciona a **IA do site** (opção padrão):
- **Com internet:** usa uma IA online gratuita (serviço público Pollinations), sem chave e sem cadastro, que escreve sobre qualquer assunto. Ela é gratuita, mas pode ficar lenta ou ocupada em alguns momentos.
- **Sem internet, ou quando a online não responde:** o **Assistente SSMA** do próprio site assume na hora, **sem limite** e sem erro. Ele tem uma base com 28 temas de segurança: direção defensiva, fadiga, velocidade, celular, chuva, álcool, EPI, cinto, vazamento, incêndio, carga e descarga, checklist, sinalização, calor, três pontos de apoio, altura, pátio, saúde mental, alimentação, meio ambiente, quase acidentes, direito de recusa, acidente na via, ultrapassagem, serra, mãos, tombamento, animais peçonhentos e ergonomia. Para assuntos fora da base, ele monta a estrutura com textos gerais e avisa.

No editor também tem:
- **Refazer com IA** em cada slide (ex.: “em lista”, “mais curto”);
- **Escrever as falas** de todos os slides;
- **Gerar quiz com IA**;
- **Gerar com IA** nos campos de foto, que cria imagens grátis e sem chave.

**Duração (30 s a 5 min):** escolha em **⏱ Duração** na caixa da IA. No vídeo, a IA ajusta o número de cenas e o tempo de cada uma; nos slides, ajusta a quantidade de slides, o **⏱ Automático** do ▶ Apresentar (os slides passam sozinhos) e o avanço automático do PowerPoint. Também dá para mudar depois: em “Dados do DSS” (slides) ou em “Duração total” (animação).

**Desenhos do tema:** as animações e os slides mostram o assunto pedido (ex.: DSS de cachorro → cachorros). Com internet, a IA do site cria os desenhos sozinha, sem chave, enquanto você edita (aparece “desenhando…”). Sem internet, o site usa figuras próprias: cachorro, gato, cobra, trabalhador com EPI, árvores, chuva, sol e caminhão. Em cada cena “Ilustração do tema” dá para pedir outro desenho, enviar a sua imagem ou escolher a figura.

**DSS em vídeo animado:** deixe marcada a opção **Também criar a animação em vídeo** na caixa da IA. Depois, no editor, clique em **Animação** e em **Exportar vídeo**: sai um MP4 (ou WebM) em colagem de papel, com caminhão, estrada e placas. O botão **Animação** também funciona em qualquer DSS feita à mão. Na tela **Animação**, dá para gerar as cenas direto, com **Gerar cenas com IA**.

**Escolha da IA:** fica na própria caixa “Criar com IA”, na tela inicial: **IA do site** ou **Assistente SSMA sem internet**, ambas grátis e sem chave. Opções avançadas (com chave ou programa instalado) ficam escondidas em **IA** e não são necessárias.

**Regras:** a IA nunca inventa números (indicadores ficam `[PREENCHER]`), e o site avisa se aparecer algum número no texto. **Revise sempre** antes de apresentar. Com a IA online, o pedido passa por um serviço público: não coloque dados pessoais ou sigilosos. Se quiser que nada saia do computador, escolha **“Assistente SSMA sem internet”** em **IA**.

**Para acrescentar temas ao assistente:** no arquivo `js/base-ssma.js`, copie um bloco `T(...)` e troque os textos.

## Apresentações livres

Na tela inicial, em **Nova apresentação livre**, escolha a estrutura inicial e um dos visuais. As estruturas disponíveis:
- em branco
- treinamento
- reunião de resultados
- integração
- proposta de projeto

Os visuais disponíveis:
- Corporativo
- Claro
- Escuro
- Natureza
- Elegante
- Vibrante
- Saúde
- Alerta
- Personalizado (com as suas cores)

Não há limite de slides. Os formatos extras também valem na DSS:
- divisor de seção
- texto + imagem
- duas colunas
- lista
- linha do tempo
- imagem inteira
- tabela

---

## Usar no seu computador (sem publicar)

1. Descompacte o arquivo .zip.
2. Abra a pasta `dss-ssma`.
3. Dê dois cliques em `index.html`. Ele abre no navegador (use Chrome ou Edge).

Importante: os projetos ficam guardados no navegador em que você criou. Se trocar de navegador ou de computador, leve o arquivo `.json` (botão **Salvar projeto (.json)**) e abra com **Abrir projeto (.json)**.

---

## Publicar no GitHub Pages (passo a passo)

Você precisa de uma conta gratuita em github.com.

1. Entre no GitHub e clique no **+** (canto superior direito) → **New repository**.
2. Em *Repository name*, escreva um nome, por exemplo `dss-ssma`.
3. Escolha **Private** se não quiser que outras pessoas vejam o código. (Atenção: no plano gratuito, o GitHub Pages só funciona com repositório **Public**. Como o código não tem nenhum dado da empresa, pode deixar público sem problema: seus projetos continuam só no seu navegador.)
4. Clique em **Create repository**.
5. Na página que abrir, clique no link **uploading an existing file**.
6. Abra a pasta `dss-ssma` no seu computador, selecione **tudo o que está dentro dela** (o `index.html` e as pastas `css`, `js`, `fonts`, `vendor`) e arraste para a página do GitHub.
   - O `index.html` precisa ficar na “raiz”, e não dentro de outra pasta.
7. Espere terminar de carregar e clique em **Commit changes**.
8. Vá em **Settings** (engrenagem, no topo do repositório) → no menu da esquerda, **Pages**.
9. Em *Branch*, escolha **main** e a pasta **/ (root)**. Clique em **Save**.
10. Aguarde 1 a 2 minutos e atualize a página. Vai aparecer o endereço do site, algo como `https://seu-usuario.github.io/dss-ssma/`.

### Atualizar para a próxima etapa

Quando receber o .zip da etapa 2 ou 3: no repositório, clique em **Add file → Upload files**, arraste de novo todo o conteúdo da pasta nova (os arquivos com o mesmo nome são substituídos) e clique em **Commit changes**. Seus projetos salvos no navegador não são apagados.

Dica: o site do GitHub e o `index.html` aberto direto do computador são “lugares” diferentes para o navegador. Cada um tem a sua própria lista de projetos. Use o `.json` para passar de um para o outro.

---

## Como usar

1. **Início** → preencha semana, tema, tipo, objetivo e mensagem principal → **Criar DSS**. Ou comece por um dos exemplos.
2. **Editor**:
   - Aba **Slides**: clique em um slide para editar. Use ↑ ↓ para reordenar, ⧉ para duplicar, × para excluir.
   - Na **Capa**, envie a foto e o logo (o logo vai para o rodapé de todos os slides e fica lembrado para as próximas DSS).
   - No **Encerramento**, preencha setor, telefone e e-mail.
   - Aba **Dados do DSS**: semana, tema, tipo e cor da campanha (só para Saúde e Campanha).
3. Os avisos embaixo da prévia mostram o que falta: mais de 15 slides, mais de 40 palavras num slide, dois slides seguidos com o mesmo formato, campos `[PREENCHER]`.
4. **Ver todos os slides** → **Apresentar**: os slides entram animados (setas do teclado, F = tela cheia, R = repetir a animação; dá para desligar a animação no botão da barra de baixo). No editor, o botão **Ver animação** mostra como o slide vai entrar.
5. Menu **Baixar ▾**:
   - **PowerPoint animado (.pptx)**: slides editáveis no padrão visual, com transição suave entre os slides e os elementos entrando em sequência sozinhos (efeito Esmaecer). A fala de cada slide fica nas anotações do apresentador. Para mudar as animações, use a aba **Animações** do PowerPoint.
   - **PDF**: na janela de impressão, escolha “Salvar como PDF”.
   - **Roteiro (Word)**: blocos “SLIDE N — TÍTULO”, fala entre aspas, duração estimada por slide e total. Números e siglas saem por extenso.
   - **Quiz (Word)**: 3 perguntas de múltipla escolha, com gabarito numa página separada.
   - **Projeto (.json)**: para reabrir depois ou em outro computador.

### Fala e roteiro

- Cada slide tem o campo **Fala do apresentador**. Se ficar vazio, o roteiro usa uma sugestão montada a partir do texto do slide.
- Marque **Sem narração** para o slide sair no roteiro como “Sem narração: só música de fundo.”
- Siglas próprias da empresa: aba **Dados do DSS → Siglas da empresa**, uma por linha (`SIGLA = significado`). Se o roteiro encontrar uma sigla sem significado, o site avisa.

### Quiz

Aba **Quiz** do editor: escreva as 3 perguntas e marque a alternativa correta, ou clique em **Sugerir perguntas a partir dos slides** e revise.
6. **Meus projetos**: busque por tema, filtre por tipo e mês, duplique, baixe o `.json` ou exclua.

### Regras que o site segue

- Máximo de 15 slides (contando capa e encerramento), até 4 blocos por slide, cerca de 40 palavras.
- O site **nunca inventa números**: campo de número vazio aparece como `[PREENCHER]`.
- Violações por filial: só a quantidade por tipo.
- Lição aprendida e boletim do cliente entram como imagem ou PDF, sem alterar o conteúdo (PDF com várias páginas vira um slide por página).

### Animação em vídeo (menu “Animação”)

1. Escreva o tema e a mensagem principal → **Criar animação**. Ou escolha uma DSS já montada → **Criar a partir desta DSS**.
2. No editor, cada cena tem um **modelo** pronto:
   - Abertura
   - Caminhão na estrada
   - Alerta / placa de risco
   - Lista de cuidados
   - Número em destaque
   - Ícone e mensagem
   - Não faça
   - Frase de impacto
   - Encerramento

   Escreva os textos e ajuste a **duração** de cada cena. O limite é de 12 cenas.
3. Use **▶ Play / Pausar**, a barra de tempo e os números das cenas para conferir.
4. **Música (opcional)**: envie um MP3 seu, com direito de uso. Ela toca em volta e diminui no final. Não há narração.
5. **Exportar vídeo**: grava em MP4 quando o navegador permite (Chrome e Edge atualizados); se não, grava em WebM. A gravação leva o mesmo tempo da animação: deixe a aba aberta e visível até terminar.

Números nunca são inventados: o modelo “Número em destaque” mostra só o número que você digitar (vazio = `[PREENCHER]`).

### Fonte

Os slides usam Calibri quando ela está instalada no computador. Se não estiver, usam a Carlito (incluída no site, licença SIL Open Font), que tem as mesmas medidas.

## Reels animados da SSMA

Menu **Reels**, ou o botão “Reels” na caixa da página inicial.

1. **Tema:** escreva o tema ou toque numa sugestão.
2. **Tipo:** Certo x errado e o porquê, Comunicado, Campanha ou Lição aprendida.
3. **Duração:** de 15 a 60 segundos (padrão: 30).
4. **Público:** Carga Líquida (PO SSMA 27) ou Demais Operações (PO SSMA 27.1).
5. **Frases obrigatórias:** aparecem exatamente como foram escritas.
6. **Estilo da arte:** recorte de papel, desenho plano, pixel art, caderno, lousa, infográfico, tipografia ou fotos da frota (as fotos são enviadas por você).
7. **Logo:** aparece em todas as cenas e grande, em branco, no encerramento.

O site monta o **roteiro** numa tabela que você pode editar. Depois pergunta “Posso criar o vídeo agora?”. O vídeo sai em **1080 × 1920 (vertical)**, sem narração. Na prévia, use “Exportar vídeo” para baixar em MP4 no Chrome ou no Edge.

Antes de publicar:
- A revisão da equipe de SSMA é obrigatória.
- Se o vídeo for para fora da empresa, passe também pela Comunicação & Marketing.
- A fonte Poppins substitui a Myriad Pro.

No editor de animação também dá para trocar o formato (horizontal ou vertical), o estilo e a logo de qualquer vídeo.

## Fundo e imagens nos vídeos (como no Canva)

No editor de animação:
- **Fundo de todas as cenas:** padrão do estilo, uma cor lisa ou uma imagem sua. A imagem pode ser escurecida para o texto aparecer.
- **Fundo de uma cena:** cada cena pode ter um fundo próprio, ou usar o do vídeo.
- **Imagens e ícones na cena:** use **+ Imagem**, ou copie uma imagem e aperte **Ctrl + V**. Também dá para usar **+ Ícone**.
  - Para mudar de lugar, arraste no vídeo.
  - Ajuste tamanho e giro, e escolha a entrada (surge, sobe, entra pela esquerda, aparece suave) e o movimento (flutuando, pulsando).
  - Fotos podem ter moldura branca.
- **Atalhos de busca:** Pexels, Magnific (Freepik), Pinterest e Canva, já com o tema do vídeo.
  - Pexels é de uso livre.
  - No Magnific/Freepik grátis, dê crédito ao autor.
  - No Pinterest e no Canva, confira o direito de uso de cada imagem.

## Qualidade do vídeo

Ao clicar em “Exportar vídeo”, escolha a qualidade:
- **Leve:** 720p, para o WhatsApp.
- **HD:** 720p.
- **Full HD:** 1080p, recomendado.
- **Full HD 60:** 1080p com 60 quadros por segundo.
- **2K:** 1440p.

O vídeo é desenhado na resolução escolhida, então não perde nitidez.

## Galeria de fotos e editor de imagem

Menu **Fotos**. As imagens ficam guardadas neste navegador e aparecem no botão **Galeria** dos slides e dos vídeos. Fotos enviadas nos slides entram na galeria automaticamente.

O botão **Editar** abre o editor de imagem:
- **Filtros prontos:** Vivo, P&B, Sépia, Frio, Quente, Suave e Dramático.
- **Ajustes:** brilho, contraste, saturação, cor, sépia e desfoque.
- **Girar, espelhar e recortar:** 16:9, 9:16, 1:1 ou 4:3.
- **Remover fundo:**
  - *Com IA* funciona em qualquer foto. Baixa um modelo grátis na primeira vez e precisa de internet.
  - *Fundo liso* funciona sem internet, para fundo branco ou de uma cor só.

## Slides a partir de uma foto

Na página inicial, use **Foto de referência**. A IA olha a foto e monta os slides de acordo com ela. A foto vai na capa e num slide. Na apresentação livre, as cores do visual saem da própria foto.

Cada slide entra com uma animação diferente, e o site nunca repete a mesma animação em dois slides seguidos.

## Músicas prontas

No editor de animação, use **Usar música pronta**. Há 6 estilos: corporativo, calmo, tensão, 8-bit, motivacional e lo-fi. O próprio site compõe a música, então ela é livre para usar.

Para outras músicas grátis, veja a Biblioteca de Áudio do YouTube, o Pixabay Music ou o Free Music Archive. Não dá para puxar música direto do YouTube.

## Pesquisa

Menu **Pesquisa**: um chat para perguntar qualquer coisa.
- **Com a IA do site:** grátis e sem chave.
- **Com o Google Gemini (chave grátis):** a pesquisa usa a busca do Google e mostra as fontes.
- **Sem internet:** responde com a base do Assistente SSMA.

Os botões **Virar DSS** e **Virar apresentação** transformam a resposta em slides. Também há atalhos para pesquisar no Perplexity, no ChatGPT, no Google (Modo IA) e no Google Acadêmico.


## Visual ilimitado (variação por sorteio)

Cada vídeo tem uma "semente" que sorteia cores, fundos e enfeites para cada cena. Assim, o mesmo tema nunca fica igual e as cenas seguidas não se repetem.

No editor de animação, o botão **Variar visual** sorteia um visual novo (mantendo o texto). Pode clicar quantas vezes quiser até gostar. Gerar o vídeo de novo também dá um visual diferente.

Observação: os desenhos feitos por código (como o cachorro) têm sempre o mesmo traço. Para imagens realmente diferentes a cada vez, use a **IA de imagem** (botão nas cenas e nos slides) ou envie suas próprias fotos pela galeria — aí dá para recortar e tirar o fundo.

## IA do site: 5 IAs em fila

A "IA do site" testa 5 IAs grátis em sequência (GPT, Mistral, Llama, DeepSeek e Qwen), sem chave. Se uma estiver ocupada, passa para a próxima sozinha. Se todas falharem, o Assistente SSMA assume, então nunca trava.

## Mais recursos do vídeo

No editor de animação:
- **Narração:** a voz lê o texto das cenas. Escolha a voz e clique em **Gerar narração**. O tempo do vídeo se ajusta à voz, e a música abaixa sozinha por baixo. Precisa de internet.
- **Legenda na tela:** mostra o texto da cena numa faixa embaixo, como nos vídeos de redes sociais.
- **Transição entre cenas:** folha de papel ou suave (escurece).
- **Mais músicas:** agora com épico, suspense, alegre e foco, além das anteriores.

## Bonecos de papel no DSS

O DSS em vídeo usa só desenhos de papel recortado (sem fotos). Agora são 20 bonecos: caminhão, cachorro, gato, cobra, trabalhador com EPI, capacete, óculos, mão (pare), placa de aviso, cone, extintor, fogo, eletricidade, produto químico, caixa/carga, empilhadeira, saúde, árvores, chuva e sol. O site escolhe o boneco de cada cena pelo texto dela, então o vídeo mostra bonecos variados.

## Compatibilidade do áudio

O vídeo é exportado em MP4 com áudio AAC quando o navegador permite (toca em todo lugar, inclusive WhatsApp). Em navegadores sem AAC, sai em WebM com áudio funcionando. Para o vídeo tocar com som no WhatsApp e no celular, use o Chrome ou o Edge atualizados no computador.
