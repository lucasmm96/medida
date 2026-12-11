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

O ambiente de desenvolvimento é o **GitHub Codespaces** (`basicLinux32gb`: 2 vCPU, 8 GiB de RAM, 32 GiB de armazenamento **compartilhado** entre `/`, `/workspaces` e o Docker, **sem swap**). O Workspace Coder é registro histórico. Procedimentos de Windows ou de máquina local **não** se aplicam. Em caso de divergência entre valores de ambiente registrados em `TECHNICAL.md`, prevalecem os de **§19 e §20**, que descrevem o ambiente vigente; §13 e §14 são registro histórico.

**Leia §8 antes de qualquer tarefa que compile, instale ou remova algo.** É a política permanente de recursos, caches e builds.

Antes de executar qualquer build Android:

1. Leia `.ai/specs/TECHNICAL.md` **§14.11** — procedimento operacional, comandos por tipo de build, comportamento do AGP/Ninja e precauções de recurso — e **§20** — mapa de armazenamento, medições de referência e o que é caro reconstruir.
2. Carregue a toolchain: `source /tmp/medida-toolchain/env.sh`. Se estiver ausente, recupere com o script versionado (§8.6) — não reinstale manualmente.
3. Rode `bash scripts/verify-android-env.sh` e trate qualquer ERRO antes de compilar.
4. Confirme que **não há outro build ativo** e registre memória, swap e disco antes de começar.
5. Use **ARM64** como ABI padrão de desenvolvimento: `-PreactNativeArchitectures=arm64-v8a --max-workers=2`. Build de quatro ABIs é excepcional e exige autorização.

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

## 8. Política permanente de recursos, caches e builds

O Codespaces é um ambiente **limitado**: 2 vCPU, 8 GiB de RAM, **sem swap**, e 32 GiB de armazenamento **compartilhado** entre `/`, `/workspaces` e o Docker. Toda decisão técnica deve considerar essa capacidade. Medições de referência: `TECHNICAL.md` §20.5.

### 8.1 O build incremental é o fluxo padrão

Medido: **~1 min** sem alterações, contra **~14 min** do build frio. Preserve o que torna isso possível:

- `node_modules` — inclusive as **saídas nativas** gravadas dentro dos pacotes (~3,3 GB);
- `~/.gradle` — cache de dependências e de transforms (~4,5 GB);
- `android/app/build` e `android/app/.cxx`.

Comando de referência:

`./gradlew :app:assembleDebug -PreactNativeArchitectures=arm64-v8a --max-workers=2 --console=plain`

Não altere o número de workers nem o paralelismo nativo por iniciativa própria.

### 8.2 O build frio é excepcional

Antes de qualquer operação que invalide caches, **identifique a menor ação que resolve o problema** e confirme que ela é realmente necessária. São potencialmente caras:

`npm ci` · `npx expo prebuild` · `npx expo prebuild --clean` · `./gradlew clean` · remover `node_modules` · remover `~/.gradle` · remover `.cxx` · remover `android/app/build` · trocar de ABI · alterar NDK, CMake, Gradle, AGP ou dependência nativa.

Nenhuma delas é rotina, e nenhuma deve ser tentada como forma de "resolver" um problema sem diagnóstico. **Se a ação puder destruir caches caros, solicite autorização antes de executá-la**, apresentando o custo estimado de reconstrução.

### 8.3 Nunca execute builds concorrentes

Um build por vez. Não rode `npm`, `prebuild` e Gradle simultaneamente sem necessidade comprovada. Antes de iniciar, confirme que não há `ninja`, `clang`, `cmake` ou build do Gradle em execução.

### 8.4 Monitore e interrompa sob pressão

Durante builds longos, acompanhe a memória disponível e `/proc/pressure/memory`. Se a memória disponível se aproximar de **1 GB**, avalie interrupção controlada e preserve os logs. `./gradlew --stop` **somente** quando não houver build ativo e houver motivo para liberar daemons — daemons saudáveis devem ser preservados. **Não atribua falhas a OOM sem evidência.**

### 8.5 Diferencie a natureza da alteração

Não presuma que toda mudança exige `prebuild` ou build frio:

| Alteração | Impacto esperado |
|---|---|
| `src/` ou `app/` (só JS/TS) | build incremental; não toca no nativo |
| dependência JavaScript | `npm install` (não `npm ci`) e build incremental |
| plugin Expo ou `app.json` | exige `prebuild` → caminho frio |
| dependência nativa | autolinking + recompilação nativa → caminho frio |
| Gradle, NDK, CMake, configuração Android | caminho frio |

### 8.6 Recuperação da toolchain

A toolchain vive em `/tmp/medida-toolchain` — deliberadamente fora do volume compartilhado. Ela sobrevive a stop/start e **não** sobrevive a rebuild. A recuperação usa **sempre** os scripts versionados:

- `bash scripts/setup-android-toolchain.sh --confirm-sdk-license` — instala o que faltar (~2–3 min), reutilizando o que já está íntegro, e regenera o `env.sh`;
- `bash scripts/verify-android-env.sh` — confere o ambiente e não modifica nada.

**Não** reinstale componentes manualmente, **não** invente versões nem checksums: as versões estão fixadas em `TECHNICAL.md` §19.1. **Não** coloque instalações pesadas em comandos executados a cada abertura de terminal.

### 8.7 Relate medições, não impressões

Em tarefas que executem builds, informe: natureza (frio, incremental ou sem tarefas pendentes), comando executado, duração, tarefas executadas e UP-TO-DATE, tamanho do APK, espaço antes e depois, memória mínima disponível e ocorrências relevantes de pressão de CPU ou memória. **Não afirme que um build foi otimizado sem medições comparáveis.**
