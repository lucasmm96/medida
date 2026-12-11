# Instruções para Claude Code — Medida

## 1. Fonte de verdade e precedência

Leia estes arquivos antes de trabalhar:

1. `.ai/specs/PRODUCT.md`
2. `.ai/specs/TECHNICAL.md`
3. `.ai/specs/TESTING.md`
4. `.ai/decisions/DECISIONS.md`
5. `.ai/plan/DEVELOPMENT_PLAN.md`
6. `.ai/plan/TASKS.md`

Precedência:
- `PRODUCT.md` define o comportamento funcional aprovado.
- `TECHNICAL.md` registra decisões técnicas aprovadas e propostas explicitamente identificadas.
- `TESTING.md` define validação e critérios de aceite.
- `DECISIONS.md` registra o histórico de decisões.
- Plano e tarefas organizam a execução, mas não podem alterar requisitos.

**Prompts de fase.** Os arquivos de `.ai/prompts/` (`00-project-setup` a `06-wiki-publishing`) contêm as instruções detalhadas de cada fase e etapa do projeto. Quando a solicitação identificar uma fase ou tarefa de implementação:

- consulte o prompt correspondente **antes** de iniciar alterações;
- trate-o como parte das instruções da tarefa, junto com as especificações, decisões e plano;
- respeite os limites de escopo, os critérios de conclusão e os pontos de aprovação descritos nele;
- não avance automaticamente para fases ou tarefas posteriores;
- se não for possível identificar com segurança o prompt correspondente, peça esclarecimento antes de implementar.

Se houver conflito, ambiguidade relevante ou informação ausente, não escolha arbitrariamente. Explique o conflito e solicite decisão.

## 2. Regras obrigatórias

- Não invente requisitos, fluxos, telas, unidades, permissões ou funcionalidades.
- Não altere decisões aprovadas sem autorização explícita.
- Não interprete sugestões técnicas como decisões aprovadas.
- Não implemente tarefas de fases futuras sem autorização.
- Não faça mudanças visuais ou de escopo por iniciativa própria.
- Não aproveite uma tarefa para refatorar, reorganizar arquitetura ou melhorar código não solicitado.
- Não adicione backend, banco de dados, login, sincronização, analytics, anúncios, telemetria ou comunicação de rede.
- Não adicione dependências sem necessidade demonstrável.
- Não altere versões ou configurações de Expo, React Native, Gradle, Kotlin, NDK, Android SDK ou do toolchain sem necessidade demonstrada e justificativa.
- Não introduza gerenciamento de estado global externo.
- Não persista valores digitados, categoria, unidades selecionadas, conversões ou resultados.
- Não adicione permissões Android sem justificar sua necessidade e pedir aprovação.
- Nunca inclua segredos, tokens, keystores, senhas, arquivos `.env` ou dados pessoais no repositório.
- Não afirme que testes, builds ou auditorias passaram sem executá-los.

## 3. Processo de trabalho

Antes de alterar arquivos:
1. Identifique a fase e as tarefas autorizadas.
2. Leia os arquivos relevantes e inspecione o estado atual do repositório.
3. Resuma brevemente o que pretende fazer.
4. Liste bloqueios ou decisões necessárias antes de prosseguir.

Durante o trabalho:
- Faça alterações pequenas e coerentes.
- Preserve o comportamento existente fora do escopo autorizado.
- Escreva testes junto com a implementação.
- Execute as verificações pertinentes.
- Não esconda falhas com supressões de TypeScript, lint ou testes.
- Não atualize dependências incidentalmente.

Ao concluir:
- Atualize `TASKS.md` com o estado real.
- Atualize especificações somente se uma decisão aprovada ou o comportamento implementado exigir isso.
- Registre decisões novas em `DECISIONS.md` apenas após aprovação.
- Informe arquivos alterados, comandos executados, resultados e limitações de forma concisa.
- Diferencie claramente concluído, parcialmente concluído e não executado.

## 4. Reality-only

Documentação de implementação deve descrever o código existente, não uma intenção futura. Requisitos ainda não implementados devem permanecer identificados como requisitos, nunca como funcionalidades concluídas.

Não alegue compatibilidade de biblioteca, versão, API ou plataforma sem verificar documentação oficial ou evidência do projeto. Registre versões realmente instaladas no `package.json` e lockfile.

Não apresente dedução como medição. Ao relatar, distinga o que foi **executado**, o que foi **observado** e o que é **inferência** ou permanece **pendente**.

## 5. Ambiente de execução e builds Android

O ambiente de desenvolvimento é o **Workspace Coder (Linux)**. Procedimentos de Windows ou de máquina local **não** se aplicam. Em caso de divergência entre valores de ambiente registrados em `TECHNICAL.md`, prevalecem os de §14, que descreve o ambiente vigente; §13 é registro histórico.

Antes de executar qualquer build Android:

1. Leia `.ai/specs/TECHNICAL.md` **§14.11** — procedimento operacional, comandos por tipo de build, comportamento do AGP/Ninja e precauções de recurso.
2. Escolha o procedimento de ABI adequado ao objetivo: build de uma ABI quando ele basta; build completo de quatro ABIs antes de release ou de marco de fase.
3. Confirme que não há outro build ativo e registre memória, swap e disco antes de começar.

Builds nativos são pesados e podem acionar swap e instabilizar o Workspace. Siga `.ai/specs/TECHNICAL.md` §14.11.5 e não execute outras tarefas pesadas em paralelo.

Não execute `npm ci`, `npx expo prebuild` nem remoção de caches ou diretórios nativos por rotina: essas ações provocam recompilação fria e regeneram arquivos nativos. Execute-as somente quando o objetivo exigir e depois de entender a consequência.

Ao terminar, valide o artefato — código de saída, integridade, ABIs, identificador, tamanho. Ausência de erro no terminal não é evidência de sucesso.

## 6. Wiki do GitHub

- A fonte de verdade das páginas da Wiki é `docs/wiki/`.
- Quando criar ou alterar documentação destinada à Wiki, editar os arquivos em `docs/wiki/`, não diretamente na interface web da Wiki.
- Manter `docs/wiki/Home.md` como página inicial e `docs/wiki/_Sidebar.md` como navegação, quando aplicável.
- A publicação para a Wiki é feita pelo workflow `.github/workflows/publish-wiki.yml`.
- O workflow usa o secret `WIKI_PAT`; nunca ler, imprimir, copiar ou registrar o valor desse secret.
- Não editar diretamente a Wiki no GitHub como fluxo normal: alterações manuais podem ser sobrescritas pela próxima sincronização.
- Não alterar o workflow de publicação nem seu escopo sem necessidade e revisão.
- Não colocar conteúdo interno/confidencial em páginas da Wiki; o repositório e a Wiki são públicos.

## 7. Segurança do repositório público

Commit, push, release e publicação exigem **autorização explícita**, caso a caso. Não os execute por iniciativa própria nem por parecerem um passo natural da tarefa.

Antes de cada commit autorizado, verifique:
- `git status`
- conteúdo do diff
- ausência de credenciais e arquivos sensíveis
- ausência de arquivos gerados ou locais não intencionais
