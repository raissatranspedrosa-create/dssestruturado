# Gerador de DSS · SSMA

Site para montar o **Diálogo de Segurança Semanal (DSS)**: você preenche o tema, completa os slides no padrão visual da empresa, confere a prévia e apresenta ou baixa em PDF.

- Funciona sem internet, sem login, sem servidor e sem inteligência artificial.
- Tudo o que você digita fica salvo **só no navegador** deste computador.
- Logo e fotos são enviados pela tela e também ficam só no navegador.

**Versão: etapa 1 de 3** (telas e prévia dos slides). Etapa 2: PowerPoint, roteiro e quiz em Word. Etapa 3: animação e vídeo.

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
   - Aba **Slides**: clique em um slide para editar. Use ↑ ↓ para reordenar, ⧉ para duplicar, ✕ para excluir.
   - Na **Capa**, envie a foto e o logo (o logo vai para o rodapé de todos os slides e fica lembrado para as próximas DSS).
   - No **Encerramento**, preencha setor, telefone e e-mail.
   - Aba **Dados do DSS**: semana, tema, tipo e cor da campanha (só para Saúde e Campanha).
3. Os avisos embaixo da prévia mostram o que falta: mais de 15 slides, mais de 40 palavras num slide, dois slides seguidos com o mesmo formato, campos `[PREENCHER]`.
4. **Ver todos os slides** → **Apresentar** (setas do teclado, F = tela cheia) ou **Baixar PDF** (na janela de impressão escolha “Salvar como PDF”).
5. **Meus projetos**: busque por tema, filtre por tipo e mês, duplique, baixe o `.json` ou exclua.

### Regras que o site segue

- Máximo de 15 slides (contando capa e encerramento), até 4 blocos por slide, cerca de 40 palavras.
- O site **nunca inventa números**: campo de número vazio aparece como `[PREENCHER]`.
- Violações por filial: só a quantidade por tipo.
- Lição aprendida e boletim do cliente entram como imagem ou PDF, sem alterar o conteúdo (PDF com várias páginas vira um slide por página).

### Fonte

Os slides usam Calibri quando ela está instalada no computador. Se não estiver, usam a Carlito (incluída no site, licença SIL Open Font), que tem as mesmas medidas.
