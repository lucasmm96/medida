# Backlog e rastreamento de tarefas — Medida

Estados permitidos: `TODO`, `IN_PROGRESS`, `BLOCKED`, `DONE`, `CANCELLED`.

No início, todas as tarefas estão em `TODO`. Atualizar somente com evidência real.

**Como ler este arquivo.** Cada fase tem uma seção de fechamento com as verificações executadas e uma tabela de pendências. Essas tabelas registram o estado **no momento do fechamento daquela fase**, e por isso podem citar como abertas pendências que fases posteriores fecharam — P-008 e P-016, por exemplo, aparecem abertas na Fase 2 e foram fechadas na Fase 3. O **estado corrente é o da última seção de fechamento**, e o histórico das pendências está em `.ai/decisions/DECISIONS.md`.

## Etapa documental — Wiki

- [ ] **WIKI-001** Criar a estrutura inicial em `docs/wiki/`.
- [ ] **WIKI-002** Criar a página inicial `Home.md` e navegação `_Sidebar.md`.
- [ ] **WIKI-003** Criar workflow para publicar `docs/wiki/` na GitHub Wiki.
- [ ] **WIKI-004** Confirmar que o secret `WIKI_PAT` possui acesso de escrita à Wiki.
- [ ] **WIKI-005** Executar uma publicação de teste e verificar as páginas na Wiki.
- [ ] **WIKI-006** Documentar o fluxo unidirecional e a fonte de verdade.

## Fase 0 — Preparação técnica

- [x] **SETUP-001** Verificar versões e matriz oficial Expo/React Native/React/Node. — `DONE` (ver `.ai/specs/TECHNICAL.md` §13)
- [x] **SETUP-002** Validar compatibilidade de Expo Router, Paper, AsyncStorage, Localization, Clipboard e testes. — `DONE` (Paper validado por teste; demais por versões empacotadas no SDK)
- [x] **SETUP-003** Resolver pendências técnicas que bloqueiem a criação do projeto. — `DONE` (P-001 e P-002 resolvidas)
- [x] **SETUP-004** Criar projeto Expo com TypeScript e identificador aprovado. — `DONE`
- [x] **SETUP-005** Configurar lint, TypeScript e testes. — `DONE` (executados sem erros)
- [x] **SETUP-006** Confirmar Android API 24 e orientação retrato/paisagem. — `DONE` (`minSdk` 24; `screenOrientation` `unspecified`)
- [x] **SETUP-007** Inspecionar manifesto, permissões e dependências. — `DONE` (auditoria em `.ai/specs/TECHNICAL.md` §14.8.1; as cinco permissões desnecessárias foram bloqueadas e `allowBackup=false` definido, conforme T-008/T-009/T-010. Verificado nos manifestos mesclados das duas variantes e no APK)
- [x] **SETUP-008** Gerar e executar build Android inicial. — `DONE` em 2026-12-11 no Workspace Coder (Linux): `CMAKE_BUILD_PARALLEL_LEVEL=4 ./gradlew assembleDebug --max-workers=4 --console=plain` → `BUILD SUCCESSFUL` em 9m32s, exit code 0, APK gerado e inspecionado (evidência em `.ai/specs/TECHNICAL.md` §14.7.1). O bloqueador `MAX_PATH` do Windows (P-014) não se manifesta no Linux. **Revalidado no GitHub Codespaces** em 2026-12-11 com um build Debug de uma ABI (`TECHNICAL.md` §19.7).
- [x] **SETUP-009** Atualizar documentação com versões e comandos efetivos. — `DONE`

## Fase 1 — Motor de conversão

- [x] **CORE-001** Modelar tipos de categoria e unidade. — `DONE` (`src/core/units/types.ts`: `LinearUnit` e `AffineUnit` com inclinação racional)
- [x] **CORE-002** Implementar catálogo completo de unidades. — `DONE` (`src/core/units/catalog.ts`: 33 unidades, 6 categorias, pares padrão e nomes pt-BR/en)
- [x] **CORE-003** Validar fatores e definições das unidades. — `DONE` (`__tests__/core/catalog-consistency.test.ts`: 25 relações independentes entre unidades; 22 exatas, 3 dentro de 1–2 ulp e corretas na apresentação. Ver `.ai/specs/TECHNICAL.md` §15.3)
- [x] **CORE-004** Implementar conversões lineares com unidades-base. — `DONE` (`src/core/conversion/convert.ts`)
- [x] **CORE-005** Implementar conversões de temperatura. — `DONE` (modelo afim racional; ordem das operações escolhida por medição contra aritmética exata — §15.2)
- [x] **CORE-006** Implementar validação de negativos e zero absoluto. — `DONE` (`src/core/validation/validation.ts`; D-016 e PRODUCT.md §5.2)
- [x] **CORE-007** Definir e implementar limites numéricos aprovados. — `DONE` (T-013: sem teto artificial; apenas limites físicos e de finitude)
- [x] **CORE-008** Implementar parsing localizado e estados transitórios. — `DONE` (`src/core/number-format/parse.ts`; T-012 e D-032)
- [x] **CORE-009** Implementar formatação com 8 algarismos significativos. — `DONE` (`src/core/number-format/format.ts`; D-014 e T-014)
- [x] **CORE-010** Implementar notação científica nos limites aprovados. — `DONE` (T-016; D-015)
- [x] **CORE-011** Cobrir todas as 199 combinações intra-categoria. — `DONE` (`__tests__/core/conversion-matrix.test.ts`: 199 pares enumerados, 1.375 conversões verificadas)
- [x] **CORE-012** Testar ida e volta, extremos e precisão. — `DONE` (`catalog-consistency`, `conversion-*`, `format` e `validation`; tolerâncias por classe em `.ai/specs/TESTING.md` §10)

## Fase 2 — Interface principal

- [x] **UI-001** Implementar estrutura visual principal. — `DONE` (`app/_layout.tsx` com `PaperProvider` e temas MD3; `app/index.tsx` como composição; 1.294 linhas em `app/` e `src/`, fora `src/core`)
- [x] **UI-002** Implementar grade de categorias. — `DONE` (`src/components/CategoryGrid.tsx` e `categoryIcon.ts`; ícones Material Community Icons por `@expo/vector-icons`, aprovado em T-019)
- [x] **UI-003** Implementar entrada de origem e resultado somente leitura. — `DONE` (`src/components/ConversionPanel.tsx`; destino é `Text`, não campo de entrada — verificado por teste)
- [x] **UI-004** Implementar seleção de unidades em bottom sheet. — `DONE` (`src/components/UnitSheet.tsx`; fecha ao tocar fora, ao deslizar para baixo e pelo botão voltar do Android)
- [x] **UI-005** Implementar mudança de categoria preservando entrada. — `DONE` (ação `change-category` em `src/features/conversion/state.ts`)
- [x] **UI-006** Implementar inversão com valor apresentado. — `DONE` (ação `invert`; usa `roundForDisplay` e `formatPlainNumber`, conforme D-017 e T-017)
- [x] **UI-007** Implementar limpar. — `DONE` (ação `clear`; preserva categoria e unidades)
- [x] **UI-008** Implementar copiar com unidade e confirmação discreta. — `DONE` (`src/features/conversion/clipboard.ts` com `expo-clipboard`, aprovado em T-018; confirmação por `Snackbar`)
- [x] **UI-009** Implementar estados inválidos/incompletos sem modal. — `DONE` (`errorMessageFor` em `src/features/localization/strings.ts`; mensagem discreta sob os campos, sem modal — D-030)
- [x] **UI-010** Validar teclado numérico e sinal negativo em temperatura. — `DONE` quanto ao que é verificável aqui: `keyboardType="numeric"` e o controle `+/−` são exercitados por teste. **O teclado efetivo de cada aparelho não foi observado**: não há dispositivo nem emulador no ambiente
- [ ] **UI-011** Testar acessibilidade, orientação e tamanhos de tela. — `IN_PROGRESS`. Verificado por teste: rótulos acessíveis, estado `selected` das categorias e unidades, alvos de toque de 48 pt no código, um único campo editável e a escolha de layout por dimensões. **Não verificado**: TalkBack, contraste real, fontes ampliadas, densidades e ausência de corte em dispositivo

## Fase 3 — Configurações e localização

- [x] **SET-001** Implementar rota/tela de configurações. — `DONE` (`app/settings.tsx`, com Aparência, Idioma e Sobre; alcançável pelo controle em `app/index.tsx`)
- [x] **SET-002** Implementar escolha de tema system/light/dark. — `DONE` (`resolveTheme` em `src/features/preferences/resolve.ts`; `expo-system-ui` adotado em T-023, fechando P-016)
- [x] **SET-003** Implementar escolha de idioma system/pt-BR/en. — `DONE` (`resolveLocale` e `localeFromSystemLanguages`; `expo-localization` adotado em T-022; P-008 fechada em T-024)
- [x] **SET-004** Persistir somente tema e idioma. — `DONE` (`src/features/preferences/storage.ts`, duas chaves; verificado por teste que nenhuma chave é gravada ao usar a conversão)
- [x] **SET-005** Implementar fallback para falha de armazenamento. — `DONE` (nenhuma função de `storage.ts` lança; verificado com leitura e gravação falhando)
- [x] **SET-006** Preservar estado temporário ao voltar das configurações. — `DONE` (provedores acima da pilha, em `app/_layout.tsx`, sem armazenamento; verificado com o roteador real)
- [x] **SET-007** Garantir troca de idioma sem alterar valor ou unidades. — `DONE` (T-025: o texto é retraduzido pelos separadores; válido preserva valor e dígitos, incompleto continua incompleto, inválido fica inalterado)
- [x] **SET-008** Testar preferências após reinício. — `DONE` por teste de nova montagem da aplicação (`navigation.test.tsx`): preferências restauradas, conversão vazia (D-022). **Não** verificado em aparelho, nem após encerrar o processo

## Fase 4 — Auditoria integrada

- [x] **QA-001** Executar suíte completa de testes. — `DONE` (24 suítes, 253 testes; typecheck e lint sem erros)
- [x] **QA-002** Revisar regressões de matemática e formatação. — `DONE` (fatores conferidos contra as definições exatas; casos extremos, limiares e parsing revisados por medição; nenhuma divergência. Ver `.ai/specs/TECHNICAL.md` §18.2)
- [ ] **QA-003** Validar acessibilidade e layouts. — `IN_PROGRESS`. Verificado por medição e inspeção: contraste dos dois temas (14 pares, todos acima do mínimo), alvos de toque de 48 pt, rótulos, estados e ausência de largura fixa de tela. **Não verificado**: TalkBack, fontes ampliadas, densidades, rotação e corte de texto em aparelho
- [x] **QA-004** Validar operação offline. — `DONE` quanto ao que é verificável no código: nenhuma chamada de rede, nenhum uso de `Linking`, `expo-updates` ausente, `INTERNET` bloqueada em `app.json` e nenhuma permissão declarada pelas dependências novas. **Não verificado** em aparelho sem rede
- [x] **QA-005** Auditar dependências, permissões e manifesto. — `DONE` em 2026-12-11: além das permissões declaradas pelas dependências novas (nenhuma), da configuração do `app.json`, das dependências e das licenças, o **manifesto mesclado** foi conferido após novo `prebuild`, nas variantes `debug` e `release` (`.ai/specs/TECHNICAL.md` §19.6). Permissões efetivas idênticas a §14.8.3; efeitos dos config plugins do `expo-localization` e do `expo-system-ui` confirmados em manifesto gerado; `localeConfig` ausente
- [x] **QA-006** Revisar privacidade e dados persistidos. — `DONE` (somente tema e idioma são gravados, em duas chaves; nenhuma chave é gravada ao usar a conversão; o texto de privacidade do aplicativo descreve o comportamento implementado)
- [ ] **QA-007** Gerar build de produção e testar em dispositivo/emulador. — `BLOCKED`: exige `prebuild` e build, que a Fase 4 não executa, e não há emulador, aparelho nem `/dev/kvm` no ambiente
- [x] **QA-008** Resolver bloqueadores e documentar riscos restantes. — `DONE` (sete defeitos e divergências corrigidos; riscos e validações adiadas registrados em `.ai/specs/TECHNICAL.md` §18.4 e §18.5)

## Fase 5 — Release

- [ ] **REL-001** Confirmar requisitos vigentes da Google Play.
- [ ] **REL-002** Confirmar disponibilidade do application ID no Play Console.
- [ ] **REL-003** Definir versão e versionCode.
- [ ] **REL-004** Configurar assinatura de release com segurança.
- [ ] **REL-005** Gerar e inspecionar AAB.
- [ ] **REL-006** Preparar política de privacidade e Data Safety.
- [ ] **REL-007** Preparar ícone, screenshots e materiais da loja.
- [ ] **REL-008** Executar checklist final de publicação.

## Ponto de interrupção — 2026-12-08 (registro histórico)

> **Interrupção encerrada em 2026-12-11.** A migração para o Coder (Linux) foi concluída e o build Android foi validado. O texto abaixo é registro histórico do ambiente Windows e **não** descreve o estado atual do projeto; para o estado corrente, ver "Fechamento da Fase 0 — 2026-12-11".

**O desenvolvimento local está temporariamente PAUSADO** para migração do ambiente de trabalho local (Windows) para o **Coder (Docker)**. Nenhuma funcionalidade nova deve ser iniciada antes da conclusão da migração. A configuração do Coder será tratada em etapa separada.

### Última etapa concluída

Fase 0 — Preparação e validação técnica, parcialmente. Concluídas `SETUP-001` a `SETUP-007` e `SETUP-009`. `SETUP-008` (build Android) está `BLOCKED`.

### O que está implementado

Apenas o esqueleto do projeto. Não há nenhuma funcionalidade de produto:

- projeto Expo SDK 58 com TypeScript em modo `strict`;
- navegação por Expo Router com rota principal (`app/index.tsx`) e layout raiz;
- tela provisória de placeholder, sem comportamento de conversão;
- configuração de qualidade: ESLint, Jest e verificação de tipos;
- dois testes de infraestrutura (esqueleto e compatibilidade do React Native Paper).

### O que NÃO está implementado

- Fase 1 — catálogo de unidades e motor de conversão (nada iniciado);
- Fase 2 — interface principal de conversão (nada iniciado);
- Fase 3 — tela de configurações, tema e idioma (nada iniciado);
- rota de configurações (`app/settings.tsx`) não existe;
- `react-native-paper` está instalado e validado por teste, mas **não integrado** à aplicação.

### Verificações executadas e resultados reais

| Comando | Resultado |
|---|---|
| `npm install` | concluído; 1350 pacotes |
| `npx tsc --noEmit` | sem erros |
| `npx eslint .` | sem erros |
| `npx jest` | 2 suítes, 2 testes, todos passando |
| `npx expo install --check` | dependências alinhadas ao SDK |
| `npx expo prebuild --platform android` | concluído; `android/` gerada |
| `./gradlew assembleDebug` | **FALHOU** em 14m53s — build Android **não validado** |

### Problemas conhecidos

1. **Build Android falha no Windows (bloqueador).** `MAX_PATH` de 260 caracteres: o CMake espelha o caminho absoluto do projeto duas vezes e o objeto mais profundo do `react-native-reanimated` chega a ~266 caracteres. O ninja 1.10.2 (do CMake 3.22.1 do SDK Android) não é *long-path aware*, mesmo com `LongPathsEnabled=1`. Decisão de correção pendente em P-014.
2. **Permissões herdadas do template Expo** no manifesto (`INTERNET`, `SYSTEM_ALERT_WINDOW`, `VIBRATE`, `READ`/`WRITE_EXTERNAL_STORAGE`). Não vêm do nosso código. `SYSTEM_ALERT_WINDOW` é sensível na Google Play. Ver P-015.
3. **`userInterfaceStyle` inoperante** sem `expo-system-ui`, que ainda não foi instalado (pertence à Fase 3). Ver P-016.
4. **Ícones são placeholders** do template Expo; o ícone definitivo depende de D-029 (Fase 5).

### Próximo passo previsto no plano (à época)

Retomar a Fase 0 concluindo `SETUP-008`: decidir a correção do bloqueador de `MAX_PATH` (P-014), executar o build Android com sucesso e registrar a evidência. Só depois iniciar a Fase 1 (catálogo e motor de conversão).

_Cumprido em 2026-12-11 — ver abaixo._

## Fechamento da Fase 0 — 2026-12-11

Fase 0 — Preparação e validação técnica: **CONCLUÍDA** no Workspace Coder (Linux). Todas as tarefas `SETUP-001` a `SETUP-009` estão `DONE`, e as decisões aprovadas T-008 a T-011 foram aplicadas e verificadas.

### Verificações executadas e resultados reais (2026-12-11)

| Comando | Resultado |
|---|---|
| `npm ci` | concluído; lockfile em sincronia com `package.json` |
| `npx expo install --check` | *Dependencies are up to date* |
| `npm run typecheck` (`tsc --noEmit`) | sem erros |
| `npm run lint` (`expo lint`) | sem erros |
| `npm test` (`jest`) | 2 suítes, 2 testes, todos passando (2,3 s) |
| `npx expo prebuild --platform android` | concluído; `android/` regenerada a partir de `app.json` |
| `./gradlew :app:processDebugManifest :app:processReleaseManifest` | concluído; manifestos mesclados das duas variantes para auditoria |
| `./gradlew help` | versões efetivas: buildTools 37.0.0, minSdk 24, compileSdk 37, targetSdk 36, ndk 27.1.12297006, kotlin 2.2.10, ksp 2.2.10-2.0.2 |
| `./gradlew assembleDebug` | **`BUILD SUCCESSFUL`** em 9m32s, exit code 0 |

### Build Android — evidência

| Item | Valor |
|---|---|
| Comando | `CMAKE_BUILD_PARALLEL_LEVEL=4 ./gradlew assembleDebug --max-workers=4 --console=plain` |
| Resultado | `BUILD SUCCESSFUL` (exit code 0) |
| Tarefas | 459 no total: 89 executadas, 370 já atualizadas |
| Duração | 9m32s (573 s de tempo de parede) |
| APK | `android/app/build/outputs/apk/debug/app-debug.apk` |
| Tamanho | 245.468.697 bytes (~234 MiB) |
| SHA-256 | `6957d2e38f47824a773eb0cabd782ceab134b581d910d9363846483ba00b02fd` |
| ABIs empacotadas | `arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64` |
| `applicationId` | `io.github.lucasmm96.medida` |
| `versionCode` / `versionName` | 1 / "1.0.0" |
| `compileSdk` / `targetSdk` / `minSdk` | 37 / 36 / 24 |
| `allowBackup` | `false` |
| Erros / avisos | nenhum erro; apenas o aviso de recursos obsoletos do Gradle 9 e `Detected multiple Kotlin daemon sessions` |
| Pico de memória | 8.271 MB de RSS somado (mediana 4.143 MB); 1.468 MB de swap; −9 GB de disco |

`compileSdk`, `targetSdk`, `minSdk` e `allowBackup` foram lidos do próprio APK com `aapt2`. Integridade verificada com `unzip -t` (sem erros). Uma execução anterior no mesmo dia, com 8m22s e pico de 6.818 MB, está registrada como linha de base em `TECHNICAL.md` §14.7.2.

**Limitação observada:** `--max-workers=4` restringe a concorrência entre tarefas do Gradle, mas **não** a paralelização interna de Ninja/Clang — o pico não foi contido. Investigação de `reactNativeArchitectures` como alternativa está em andamento e não foi implementada.

### Permissões efetivas

| Permissão | `debug` | `release` |
|---|:--:|:--:|
| `INTERNET`, `VIBRATE`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` | ausentes | ausentes |
| `SYSTEM_ALERT_WINDOW` | presente (uso do React Native) | ausente |
| `ACCESS_LOCAL_NETWORK` | presente (Metro) | ausente |
| `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` | presente | presente |

Detalhamento e origem em `TECHNICAL.md` §14.8.

### O que está implementado

Inalterado em relação à seção histórica acima: apenas o esqueleto (`app/_layout.tsx`, `app/index.tsx`), configuração de qualidade e dois testes de infraestrutura. `src/` continua inexistente e `app/settings.tsx` não existe.

### Problemas conhecidos — estado atual

1. **`MAX_PATH` do Windows (P-014)** — **fechado**: não se manifesta no Linux.
2. **Permissões no manifesto (P-015)** — **fechado**: cinco permissões bloqueadas e `allowBackup=false`. Resta apenas `SYSTEM_ALERT_WINDOW` na variante `debug`, por uso legítimo do React Native; não é removida à força.
3. **`userInterfaceStyle` sem efeito (P-016)** — inalterado; depende da Fase 3.
4. **Ícones placeholder** — inalterado; depende de D-029 (Fase 5).
5. **Pico de memória dos builds Android** — o build de quatro ABIs chega a 8,3 GB de RSS agregado e usa swap numa máquina de 7,6 GiB. **Causa apurada:** o AGP invoca o `ninja` diretamente, sem `-j`, e o ninja usa 14 jobs por invocação; `--max-workers` não contém essa paralelização e `CMAKE_BUILD_PARALLEL_LEVEL` é ignorado nesse caminho. O procedimento operacional de build e as evidências estão em `.ai/specs/TECHNICAL.md` §14.11.

### Pendências

| ID | Assunto | Situação |
|---|---|---|
| P-013 | JDK do build Android | **Fechada** — Temurin JDK 17.0.21.1+2 |
| P-014 | Bloqueador `MAX_PATH` | **Fechada** — resolvido pela migração para Linux |
| P-015 | Permissões no manifesto | **Fechada** — T-008/T-009/T-010 aplicadas e verificadas |
| — | Ganho de memória de um build de uma ABI em compilação fria | **Não medido** — exigiria build frio, que destrói caches; aguarda autorização (`TECHNICAL.md` §14.11.7) |
| — | Tornar a restrição de ABI permanente | **Não decidido** — hoje a restrição é apenas por linha de comando; torná-la permanente exige `app.json` ou config plugin (`TECHNICAL.md` §14.11.1) |
| — | **Validação de runtime em dispositivo/emulador** | **PENDENTE** — não há dispositivo, emulador, system-image nem `/dev/kvm` no container |

### Critérios de conclusão do Prompt 00

| Critério | Situação |
|---|---|
| Projeto executável | **Parcial** — compila, empacota e produz APK válido e inspecionado; a **execução em dispositivo/emulador não foi validada**, por indisponibilidade de infraestrutura |
| Versões e comandos reais documentados | Atendido — `TECHNICAL.md` §13 e §14 |
| Build Android inicial validado | Atendido para a variante `debug`; build de release/produção não validado |
| API mínima e identificador conferidos | Atendido — `minSdk` 24 e `applicationId` `io.github.lucasmm96.medida` |
| Nenhuma funcionalidade de produto implementada prematuramente | Atendido — sem catálogo, motor, parsing, formatação ou interface de conversão |
| Testes/lint/typecheck configurados e executados | Atendido — reexecutados em 2026-12-11, todos sem erro |

### Próximo passo

Iniciar a Fase 1 (catálogo e motor de conversão). A validação de runtime em dispositivo/emulador permanece pendente e não bloqueia o início da Fase 1, mas deve ser resolvida antes da Fase 4 (QA-007).

**Para qualquer build Android a partir daqui, seguir o procedimento operacional de `.ai/specs/TECHNICAL.md` §14.11** — comandos por tipo de build, precauções de recurso e validação obrigatória do artefato. Não repetir as investigações já registradas ali.

## Fase 1 — Motor de conversão: CONCLUÍDA — 2026-12-11

Todas as tarefas `CORE-001` a `CORE-012` estão `DONE`. O motor foi implementado, testado e verificado; a interface principal (Fase 2) **não** foi iniciada.

### Verificações executadas e resultados reais

| Comando | Resultado |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | sem erros |
| `npm run lint` (`expo lint`) | sem erros |
| `npm test` (`jest`) | **11 suítes, 109 testes, todos passando** (1,4 s) |

Nenhum build Android foi executado nesta fase: o motor é TypeScript puro e não altera configuração nativa. O último build validado continua sendo o de `.ai/specs/TECHNICAL.md` §14.7.1.

### O que está implementado

`src/core/` (1.089 linhas), sem nenhuma importação de React, React Native, Expo ou UI — todos os imports são relativos:

- `locale.ts` — `LocaleId` e separadores por idioma;
- `units/types.ts`, `units/catalog.ts` — as 33 unidades aprovadas, com identificador, símbolo, nome pt-BR/en, fatores, pares padrão e buscas;
- `conversion/convert.ts` — conversões lineares e de temperatura, com unidade para ela mesma devolvendo o valor inalterado;
- `conversion/convert-input.ts` — `convertInput`: texto digitado → resultado;
- `validation/validation.ts` — negativos, zero absoluto e finitude;
- `number-format/parse.ts`, `number-format/format.ts` — parsing estrito, normalização ao perder foco, 8 algarismos significativos e notação científica;
- `index.ts` — API pública.

Nove suítes de teste em `__tests__/core/`, descritas em `.ai/specs/TECHNICAL.md` §15.6.

### O que NÃO está implementado

- Fase 2 — interface principal (nada iniciado). `app/index.tsx` continua sendo a tela provisória da Fase 0.
- Fase 3 — configurações, tema e idioma (nada iniciado).
- `app/settings.tsx` não existe; `react-native-paper` continua instalado e não integrado.
- Nenhuma tela, componente, hook ou estado de conversão foi criado.

### Critérios de conclusão do Prompt 01

| Critério | Situação |
|---|---|
| Todas as categorias e unidades implementadas | Atendido — 6 categorias, 33 unidades, conferidas contra PRODUCT.md §3 |
| Todas as 199 combinações testadas | Atendido — `conversion-matrix.test.ts` enumera os 199 pares e verifica 1.375 conversões |
| Temperatura e zero absoluto validados | Atendido — pontos canônicos exatos e zero absoluto em 0 K = −273,15 °C = −459,67 °F |
| Parsing, formatação e limites testados | Atendido — `parse.test.ts`, `format.test.ts`, `validation.test.ts` |
| Sem `NaN`/infinito apresentado | Atendido — 5.572 conversões varridas nas duas localidades; todo resultado `ok` é finito e sem `NaN`/`Infinity` |
| Motor independente de UI | Atendido — imports exclusivamente relativos, imposto por `no-restricted-imports` e verificado por execução |
| Verificações executadas e aprovadas | Atendido — typecheck, lint e testes sem erro |

### Pendências

| ID | Assunto | Situação |
|---|---|---|
| P-006 | Valores das tolerâncias numéricas | **Aguarda ratificação.** A estratégia está implementada e documentada; os valores (`1e-12` relativa; piso `1e-9` em temperatura) foram propostos em 2026-12-11 |
| P-008 | Fallback de idioma do sistema | **Aberta, não bloqueia.** O motor recebe a localidade por parâmetro; a resolução pertence à Fase 3 (SET-003) |
| — | Cobertura dos glifos sobrescritos da notação científica | **Não verificada** — não há fontes, emulador ou dispositivo no container. Conferir em dispositivo antes da publicação |
| — | Validação de runtime em dispositivo/emulador | **PENDENTE** — sem infraestrutura no container (§14.6); resolver antes de QA-007 |

### Próximo passo

Fase 2 — interface principal (`UI-001` a `UI-011`), que consumirá `src/core` por `convertInput`, `formatValueWithUnit`, `roundForDisplay` e `formatPlainNumber`. A inversão (D-017) deve usar o valor apresentado, disponível por `roundForDisplay`, e não o valor de precisão plena.

## Fase 2 — Interface principal: CONCLUÍDA — 2026-12-11

`UI-001` a `UI-010` estão `DONE`; `UI-011` está `IN_PROGRESS`, porque a verificação em dispositivo não foi possível. A interface principal foi implementada sobre o motor da Fase 1, que **não** foi alterado.

### Verificações executadas e resultados reais

| Comando | Resultado |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | sem erros |
| `npm run lint` (`expo lint`) | sem erros |
| `npm test` (`jest`) | **15 suítes, 177 testes, todos passando** (10,1 s) |
| `npx expo install --check` | *Dependencies are up to date* |

Nenhum build Android foi executado nesta fase. O último build validado continua sendo o de `.ai/specs/TECHNICAL.md` §14.7.1, anterior às dependências nativas acrescentadas aqui.

### O que está implementado

Interface principal em `app/` e `src/` (1.294 linhas, fora `src/core`), sem alterar nenhuma linha do motor:

- `src/theme/palettes.ts` — temas claro e escuro derivados das três cores aprovadas;
- `src/features/conversion/` — estado com `useReducer` (`state.ts`), ligação com o React (`useConversion.ts`) e cópia (`clipboard.ts`);
- `src/features/localization/` — idioma ativo por um único ponto (`locale.ts`, `pt-BR` provisório) e textos da interface em pt-BR e en (`strings.ts`);
- `src/components/` — grade de categorias, botão de unidade, painel de conversão e bottom sheet;
- `app/index.tsx` — composição da tela; `app/_layout.tsx` — `PaperProvider` com tema do Material 3.

O resultado é **derivado** do texto digitado por `convertInput`; nenhuma regra de conversão, parsing ou formatação foi duplicada na interface.

### O que NÃO está implementado

- Fase 3 — tela de configurações, preferência de tema e de idioma, persistência: nada iniciado. `app/settings.tsx` não existe.
- Resolução do idioma do sistema (`system`) e o fallback P-008: pertencem a SET-003.
- Nenhuma persistência de qualquer natureza: o estado da conversão vive apenas enquanto a tela existe.

### Critérios de conclusão do Prompt 02

| Critério | Situação |
|---|---|
| Fluxos principais conforme `PRODUCT.md` | Atendido por teste automatizado para todos os fluxos de §5; ver a matriz em `.ai/specs/TESTING.md` §12.1 |
| Testes relevantes e sem regressões | Atendido — 177 testes passando; as nove suítes do motor continuam passando sem alteração |
| Visual minimalista azul, Material Design 3 | Atendido em código (temas, componentes do Paper); **não revisado visualmente** |
| Grade de categorias com ícones | Atendido (T-019) |
| Bottom sheet com nomes, símbolos e regras de §5.4 | Atendido |
| Mudança de categoria preservando o valor digitado | Atendido |
| Inversão usando o valor apresentado | Atendido (D-017) |
| Limpar e copiar com confirmação discreta | Atendido (T-018) |
| Estados vazios, transitórios, inválidos e limites | Atendido (D-030) |
| Sinal negativo em temperatura | Atendido |
| Adaptação a retrato/paisagem, telas e acessibilidade | **Parcial** — lógica de layout e rótulos verificados por teste; verificação em dispositivo pendente (`UI-011`) |
| Não implementar configurações nem persistência | Atendido |
| Não duplicar lógica matemática na UI | Atendido — toda conversão vem de `src/core` |
| Não alterar o motor sem justificar e testar | Atendido — `src/core` não foi modificado |

### Decisões tomadas nesta fase

T-018 (área de transferência), T-019 (ícones e suas dependências), T-020 (idioma `pt-BR` provisório) e T-021 (inverter desabilitado sem resultado), registradas em `.ai/decisions/DECISIONS.md`.

### Pendências

| ID | Assunto | Situação |
|---|---|---|
| P-017 | Build Android com os módulos nativos novos | **Pendente** — `expo-clipboard`, `expo-font` e `expo-asset` exigem `npx expo prebuild` e um build antes de qualquer validação em dispositivo |
| — | Validação de runtime em dispositivo/emulador | **PENDENTE** — sem infraestrutura no container (§14.6); resolver antes de QA-007 |
| — | Revisão visual, contraste e TalkBack | **Não executada** — depende de dispositivo; ver `UI-011` |
| P-009 | Paleta final e detalhes visuais | **Aberta** — temas implementados a partir das três cores aprovadas |
| P-016 | `userInterfaceStyle` sem efeito sem `expo-system-ui` | **Aberta** — pertence a SET-002 (Fase 3) |
| P-006 | Valores das tolerâncias numéricas | **Aguarda ratificação** — inalterada desde a Fase 1 |

### Próximo passo

Fase 3 — configurações e localização (`SET-001` a `SET-008`). Ela substitui `getActiveLocale` pela preferência persistida, resolve `system` e o fallback P-008, e troca `useColorScheme` pela preferência de tema. Ao trocar o idioma, o texto digitado precisa ser reescrito a partir do valor (SET-007): o teste em `__tests__/features/conversion-state.test.ts` registra essa costura.

## Fase 3 — Configurações e localização: CONCLUÍDA — 2026-12-11

`SET-001` a `SET-008` estão `DONE`. **A Fase 2 não está integralmente concluída** e continua assim declarada: `UI-011` segue `IN_PROGRESS` e P-017 segue pendente, agora agravada por três dependências nativas novas.

### Pendências da Fase 2 que afetaram esta fase

| Pendência | Como foi tratada aqui |
|---|---|
| **UI-011** — verificação em dispositivo pendente | **Não resolvida.** A Fase 3 acrescentou telas e controles a essa mesma pendência; o tema em tela real, o contraste e o TalkBack continuam não observados |
| **P-017** — `android/` desatualizado | **Agravada.** Subiu de três para **seis** dependências nativas não incorporadas ao projeto gerado |
| **P-016** — `userInterfaceStyle` sem efeito | **Resolvida** (T-023): `expo-system-ui` instalado |
| **T-020** — idioma `pt-BR` fixo por `getActiveLocale` | **Substituída.** O módulo foi removido; o idioma vem das preferências. A tabela `en`, antes não usada em execução, passou a ser |
| **Costura de SET-007** — o texto digitado é específico da localidade | **Fechada** por `retranslateNumber` (T-025), com o teste que antes registrava a costura reescrito para o contrato novo |
| **P-009** — paleta final | **Aberta.** A preferência de tema foi exercida sobre as paletas atuais |
| **P-006** — tolerâncias numéricas | **Inalterada**, sem impacto nesta fase |

### Verificações executadas e resultados reais

| Comando | Resultado |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | sem erros |
| `npm run lint` (`expo lint`) | sem erros |
| `npm test` (`jest`) | **23 suítes, 246 testes, todos passando** (9,2 s) |
| `npx expo install --check` | *Dependencies are up to date* |
| `npm run licenses:generate` | 18 dependências diretas, todas com licença declarada |

Nenhum build Android foi executado nesta fase.

### O que está implementado

- `src/features/preferences/` — tipos, resolução, persistência tolerante a falha e o provedor;
- `src/features/conversion/ConversionContext.tsx` — estado da conversão acima da pilha de navegação;
- `src/features/about/` — versão do aplicativo e lista de licenças gerada;
- `src/core/number-format/retranslate.ts` — a única adição ao motor, justificada em `TECHNICAL.md` §17.3;
- `app/settings.tsx` — Aparência, Idioma e Sobre;
- `scripts/generate-licenses.mjs` e o script `licenses:generate`;
- `jest.setup.js` — mocks oficiais de AsyncStorage e `expo-localization` fixado em pt-BR.

### O que NÃO está implementado

- Nada da Fase 4 (auditoria) nem da Fase 5 (publicação).
- A política de privacidade definitiva: o texto no aplicativo descreve o comportamento implementado, mas precisa de revisão em REL-006.
- As licenças das dependências transitivas.

### Critérios de conclusão do Prompt 03

| Critério | Situação |
|---|---|
| Idioma e tema selecionáveis e persistidos | Atendido — verificado por teste, inclusive a propagação do tema à interface renderizada |
| Falha de armazenamento não bloqueia o app | Atendido — verificado nas duas direções, com leitura e gravação falhando |
| Estado de conversão sobrevive à ida e volta das configurações | Atendido — verificado com o roteador real, sem armazenamento envolvido |
| Mudança de idioma preserva valor e unidades | Atendido — verificado de ponta a ponta, incluindo os estados incompleto e inválido |
| Nenhum dado de conversão é persistido | Atendido — verificado: nenhuma chave gravada após usar a conversão |
| Não reinterpretar o número na localidade antiga | Atendido (T-025) |
| Tela Sobre com versão, política e licenças | Atendido; a redação final da política é da Fase 5 (T-026) |
| Não introduzir backend ou rede | Atendido — nenhuma dependência de rede; a cópia usa a área de transferência local |

### Pendências

| ID | Assunto | Situação |
|---|---|---|
| P-017 | Build Android com os módulos nativos novos | **Pendente e agravada** — seis dependências nativas não incorporadas a `android/`; exige `expo prebuild` e um build |
| — | Auditoria do manifesto após o `prebuild` | **Pendente** — o plugin do `expo-localization` altera `configChanges` e `supportsRtl`; os efeitos foram lidos no código do plugin, não observados em manifesto gerado (`TECHNICAL.md` §17.5) |
| — | Validação de runtime em dispositivo/emulador | **PENDENTE** — sem infraestrutura no container (§14.6); resolver antes de QA-007 |
| — | Revisão visual, contraste e TalkBack | **Não executada** — herda `UI-011` |
| P-009 | Paleta final e detalhes visuais | **Aberta** |
| P-006 | Valores das tolerâncias numéricas | **Aguarda ratificação** — inalterada desde a Fase 1 |
| — | Política de privacidade definitiva | **Pendente** — REL-006 (Fase 5) |

### Próximo passo

Fase 4 — auditoria integrada (`QA-001` a `QA-008`). Ela depende de resolver P-017 antes de QA-007, e a auditoria de manifesto prevista em QA-005 precisa incluir os efeitos do plugin do `expo-localization` registrados em `TECHNICAL.md` §17.5.

## Fase 4 — Auditoria integrada: CONCLUÍDA COM PENDÊNCIAS — 2026-12-11

`QA-001`, `QA-002`, `QA-004`, `QA-006` e `QA-008` estão `DONE`. `QA-003` e `QA-005` estão `IN_PROGRESS` e `QA-007` está `BLOCKED`, porque dependem de aparelho, emulador ou build — atividades que esta fase não executa.

**Nenhuma fase anterior está integralmente concluída**: `UI-011` segue `IN_PROGRESS` e P-017 segue pendente. A auditoria **não** fecha pendências por elas existirem na implementação.

### Verificações executadas e resultados reais

| Comando | Resultado |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | sem erros |
| `npm run lint` (`expo lint`) | sem erros |
| `npm test` (`jest`) | **24 suítes, 253 testes, todos passando** (12,3 s) |
| `npm run licenses:generate` | 18 dependências diretas, sem divergência |

Nenhum `prebuild`, build, execução em emulador ou geração de artefato foi executado, conforme a restrição da fase.

### Defeitos encontrados e corrigidos

1. Botão de configurações com alvo de toque de 40 pt, enquanto os outros três botões de ícone usam 48 pt — estilo extraído para `iconButtonTouchTarget` e aplicado aos quatro, com guarda de regressão.
2. Título do bottom sheet sem `flexShrink`: com fonte ampliada poderia empurrar o botão de fechar para fora da tela — corrigido, com guarda de regressão.
3. `selectedUnit` em `UiStrings`, em pt-BR e em inglês, sem nenhuma referência — removido.
4. `README.md` declarando que nenhuma funcionalidade foi implementada, que o desenvolvimento estava pausado e que o build falhava por `MAX_PATH` (P-014, fechada) — reescrito para o estado real.
5. P-017 descrito como se o aplicativo não rodasse sem `prebuild` — precisado: os módulos são resolvidos por autolinking no build, e o que depende de `prebuild` são os efeitos dos config plugins (`expo-system-ui` e `expo-localization`).
6. `TECHNICAL.md` §17.5 afirmando que o plugin do `expo-localization` altera `supportsRtl`, quando o manifesto em disco já traz esse atributo — corrigido.
7. Contradição em `TASKS.md`: a tabela de pendências da Fase 2 dizia P-016 "Aberta", contra a Fase 3 — nota de leitura acrescentada; `DECISIONS.md` passou a registrar que T-020 foi substituída.

### Verificações sem defeito

Fatores das 30 unidades lineares contra as definições exatas; parâmetros afins de temperatura; casos extremos de precisão, estouro e subnormais; limiares de notação científica; zero absoluto; parsing estrito; contraste de 14 pares nos dois temas; permissões declaradas pelas dependências novas (nenhuma); ausência de chamadas de rede; persistência restrita; ausência de código morto.

### Pendências

| ID | Assunto | Situação |
|---|---|---|
| P-017 | Build Android com os módulos nativos novos | **Pendente** — alcance precisado em `TECHNICAL.md` §18.3. Exige `prebuild` e build |
| — | Conferência do manifesto mesclado | **Pendente** — depende de `prebuild`: permissões efetivas, `configChanges`, `supportsRtl`, `allowBackup` e `localeConfig` |
| — | Validação de runtime em dispositivo/emulador | **PENDENTE** — sem infraestrutura no container; bloqueia QA-007 |
| — | Revisão visual, contraste percebido e TalkBack | **Não executada** — herda `UI-011` |
| P-009 | Paleta final e detalhes visuais | **Aberta** |
| P-006 | Valores das tolerâncias numéricas | **Aguarda ratificação** |
| — | Política de privacidade definitiva | **Pendente** — REL-006 (Fase 5) |
| — | Licenças das dependências transitivas | **Pendente** — T-026 restringiu a lista às diretas |

### Próximo passo

Resolver P-017 em etapa própria e autorizada: executar `npx expo prebuild --platform android` seguindo `.ai/specs/TECHNICAL.md` §14.11, rodar o build, auditar o manifesto mesclado e então executar QA-007 com aparelho ou emulador. A Fase 5 (publicação) depende disso.

## Integração nativa no GitHub Codespaces — 2026-12-11

Etapa própria e autorizada. **Não é a Fase 5** e não autoriza publicação. Resolve **P-017 no escopo Debug/arm64-v8a**. Evidências completas em `.ai/specs/TECHNICAL.md` §19 e `.ai/specs/TESTING.md` §15.

### Verificações executadas e resultados reais

| Comando | Resultado |
|---|---|
| `npx expo prebuild --platform android` | exit 0, **9 s**, `package.json` inalterado |
| `./gradlew help` | buildTools 37.0.0, minSdk 24, compileSdk 37, targetSdk 36, ndk 27.1.12297006, kotlin 2.2.10, ksp 2.2.10-2.0.2 |
| `./gradlew :app:assembleDebug -PreactNativeArchitectures=arm64-v8a --max-workers=2 --console=plain` | **`BUILD SUCCESSFUL`**, exit 0, **14m19s** (3ª tentativa) |
| `./gradlew :app:processReleaseManifest` | exit 0 — manifesto mesclado de `release` para auditoria |
| `npm run typecheck` (`tsc --noEmit`) | sem erros |
| `npm run lint` (`expo lint`) | sem erros |
| `npm test` (`jest`) | **24 suítes, 253 testes, todos passando** (12,3 s) |
| `npx expo install --check` | *Dependencies are up to date* |

### Build Debug — evidência

| Item | Valor |
|---|---|
| Comando | `./gradlew :app:assembleDebug -PreactNativeArchitectures=arm64-v8a --max-workers=2 --console=plain` |
| Resultado | `BUILD SUCCESSFUL` (exit code 0) na 3ª tentativa |
| Tarefas | 328: 135 executadas, 193 já atualizadas |
| Duração | 14m19s (860 s) |
| APK | `android/app/build/outputs/apk/debug/app-debug.apk` |
| Tamanho | 78.493.227 bytes (~74,9 MiB) |
| SHA-256 | `856783a5f1c64b99dce4471632d225eac3a9ff58f7c53b29217c56b9a3d1bc6c` |
| ABI empacotada | **somente `arm64-v8a`** |
| Bibliotecas nativas / dex | 24 / 20 |
| `applicationId` | `io.github.lucasmm96.medida` |
| `versionCode` / `versionName` | 1 / `1.0.0` |
| `compileSdk` / `targetSdk` / `minSdk` | 37 / 36 / 24 |
| `allowBackup` | `false` |
| Erros | nenhum |
| Recursos | memória disponível mínima 1.848 MB de 7.942 MB; **0 swap**; maior JVM 1.613 MB; PSI CPU até 97,7%; disco −6,7 GB |

### Tentativas 1 e 2 — falhas e o que foi apurado

O mesmo comando falhou duas vezes antes de concluir, sempre com o daemon do Gradle terminado no meio do build (`Gradle build daemon disappeared unexpectedly`), em 169 s e 335 s. Apurado: **nenhum** OOM no kernel, `oom_kill` do cgroup = 0, **nenhum** `hs_err_pid*.log`, **nenhum** `OutOfMemoryError`; o daemon saiu por *shutdown hook*. **A causa não foi estabelecida e não deve ser preenchida por inferência** (`TECHNICAL.md` §19.7). O que mudou na 3ª tentativa: **não havia daemons residentes** — o item 3 de §14.11.5 (`./gradlew --stop`) foi aplicado.

### Pendências

| ID | Assunto | Situação |
|---|---|---|
| P-017 | Build Android com os módulos nativos novos | **Resolvida no escopo Debug/arm64-v8a** — `prebuild`, build e auditoria do manifesto mesclado executados |
| — | Conferência do manifesto mesclado | **Feita** — permissões, `configChanges`, `supportsRtl`, `allowBackup` e ausência de `localeConfig`, nas duas variantes |
| — | Build de release, AAB e assinatura | **Não executados** — pertencem à Fase 5 e estão fora do limite da etapa |
| — | **Validação de runtime em dispositivo/emulador** | **PENDENTE** — o APK não foi instalado nem executado; sem aparelho, emulador ou `/dev/kvm` |
| — | Causa da morte do daemon do Gradle nas tentativas 1 e 2 | **Não estabelecida** |
| — | Pico de RSS dos processos nativos no Codespaces | **Não medido** — defeito do amostrador |
| — | Ganho de um build frio de uma ABI (§14.11.7) | **Segue não medido** para o Coder — a medição do Codespaces é de outra máquina, sem comparação com quatro ABIs |
| — | Toolchain Android em área efêmera (`/tmp`) | **Pendente** — some em *rebuild*; local definitivo não decidido |
| P-009 | Paleta final e detalhes visuais | **Aberta** |
| P-006 | Valores das tolerâncias numéricas | **Aguarda ratificação** |

### Próximo passo

`QA-007` — executar o aplicativo em aparelho ou emulador e cumprir o restante de §7 e §8 de `TESTING.md`. Ela **segue bloqueada**: exige infraestrutura de execução que este ambiente não tem, e o build de release/AAB pertence à Fase 5.

## Estabilização do ambiente GitHub Codespaces — 2026-12-11

Etapa de auditoria e medição. **Não é a Fase 5.** Nada foi movido, apagado ou reconfigurado: as mudanças são documentais. Diagnóstico completo em `.ai/specs/TECHNICAL.md` §20 e `.ai/specs/TESTING.md` §16.

### Auditoria de armazenamento

Achado estrutural: `/` e `/workspaces` **não são volumes independentes** — vivem no mesmo dispositivo `/dev/loop4` (32 GB), junto com os dados do Docker. O `df` de um é o `df` do outro. Corrige a leitura de `TECHNICAL.md` §19.8, que atribuiu 6,7 GB a "`/workspaces`".

Origem do consumo do build frio (~7,8 GB medidos por diretório; queda de 6,7 GB em `df` — diferença de ~1,1 GB **não reconciliada**):

| Componente | Delta | Onde |
|---|---:|---|
| `~/.gradle` (transforms 3,1 GB + artefatos 1,1 GB) | +3,1 GB | overlay → loop4 |
| Saídas nativas em `node_modules/*/android/` | +3,4 GB | `/workspaces` → loop4 |
| `android/app/build` + `.cxx` | +1,3 GB | `/workspaces` → loop4 |

`node_modules` tem 4,1 GB, dos quais **3,44 GB são saída de compilação nativa** gravada dentro dos pacotes — e que **sobrevive a rebuild**, por estar em `/workspaces`.

### Medições de build

| Execução | Natureza | Duração | Tarefas | Memória disp. mínima |
|---|---|---:|---|---:|
| Frio (tentativa 3) | frio | 860 s | 328 (135 exec.) | 1.848 MB |
| **Incremental 1** | sem alteração | **103 s** | 328 (21 exec., 307 up-to-date) | 3.727 MB |
| **Incremental 2** | sem alteração | **51 s** | 328 (21 exec., 307 up-to-date) | 3.519 MB |

O incremental **não consome disco** e **não regera o APK** (tamanho, SHA-256 e carimbo idênticos). **21 tarefas executam sempre** — piso de qualquer invocação. **Não medido:** build após alteração em `src/`/`app/`, e recuperação após rebuild.

### Capacidade da máquina

`basicLinux32gb` — 2 CPUs, 8 GiB, 32 GiB de armazenamento (lido da API do GitHub). O frio é limitado por **CPU** (PSI até 97,7%), não por memória. **Recomendação:** manter 2 núcleos no uso cotidiano (~1 min de incremental não justifica dobrar o custo/hora) e considerar máquina maior apenas para builds frios, que são raros. Mais núcleos aumentam o paralelismo do ninja e, com ele, o pico de memória. **Não é possível afirmar** que uma máquina maior resolveria o desaparecimento do daemon: a causa não foi estabelecida.

### Pendências que exigem decisão

| # | Assunto | Situação |
|---|---|---|
| 1 | Onde manter a toolchain de forma persistente | **Aguarda decisão** — recomendação: manter em `/tmp` com script de bootstrap (`TECHNICAL.md` §20.7) |
| 2 | Criar `.devcontainer/devcontainer.json` e script de bootstrap | **Aguarda decisão** — mudança estrutural, não implementada |
| 3 | Mover `GRADLE_USER_HOME` para `/tmp` (libera 4,5 GB em loop4) | **Aguarda decisão** — troca espaço por re-download após rebuild |
| 4 | Causa do desaparecimento do daemon nas tentativas frias | **Não estabelecida** |
| 5 | Tempo de build após alteração em `src/`/`app/` | **Não medido** |
| 6 | Diferença de ~1,1 GB entre medições e `df` | **Não reconciliada** |

**Classificação do ambiente: FUNCIONAL, MAS COM LIMITAÇÕES OPERACIONAIS.** Não é declarado pronto para release.

## Automação e política permanente do ambiente — 2026-12-11

Etapa de automação. **Não é a Fase 5.** Documentação em `TECHNICAL.md` §21 e `TESTING.md` §17; política permanente em `CLAUDE.md` §8.

### Scripts criados

| Caminho | Função |
|---|---|
| `scripts/setup-android-toolchain.sh` | Reconstrói a toolchain em `/tmp/medida-toolchain` nas versões de `TECHNICAL.md` §19.1 e gera o `env.sh`. Idempotente, com checksums oficiais e portão de licença |
| `scripts/verify-android-env.sh` | Verificação de prontidão, **somente leitura**: toolchain, projeto, artefatos nativos, recursos e processos |

Códigos de saída do bootstrap: `0` sucesso · `1` validação/checksum/versão · `2` argumento inválido · `3` licença não confirmada. Da verificação: `0` sem ERRO · `1` com ERRO.

### Validações executadas

| Cenário | Resultado |
|---|---|
| Sintaxe (`bash -n`) | ambas OK |
| Permissões de execução | `-rwxrwxrwx` |
| Verificação no ambiente real | 29 OK, 2 AVISO (sessão sem `env.sh` carregado), **0 ERRO**, exit 0 |
| Bootstrap com a toolchain completa (idempotência) | 4 `[PRONTO]`, **0 downloads**, 3–4 s, exit 0 |
| Reexecução do bootstrap | idem — nenhuma alteração |
| `--help` / argumento inválido | exit 0 / exit 2 com mensagem |
| Toolchain ausente (raiz de teste) | baixou, **verificou checksums**, extraiu, gerou `env.sh`, parou no portão de licença — 12 s |
| Arquivo local íntegro | `[PRONTO] arquivo local íntegro` — **não** rebaixou |
| Arquivo local corrompido | `[AVISO] arquivo local divergente`, rebaixou e reverificou |
| Portão de licença sem `--confirm-sdk-license` | exit 3, **nada instalado** |
| JDK presente com versão inesperada | exit 1, **não sobrescreveu** |

As raízes de teste foram removidas; a toolchain real não foi tocada.

### Medições de referência

| Natureza | Duração | Tarefas | Memória disp. mínima |
|---|---:|---|---:|
| Frio (uma ABI) | 860 s | 328 (135 exec.) | 1.848 MB |
| Incremental, sem alteração | 103 s / 51 s / **49 s** | 328 (21 exec., 307 up-to-date) | 3.399–3.727 MB |

As três medições incrementais — duas antes e uma **depois** dos scripts — concordam, e o APK permaneceu idêntico (78.493.227 bytes, SHA-256 `856783a5…bc6c`, carimbo 21:52). Os scripts não prejudicaram o estado existente.

### Política permanente registrada em `CLAUDE.md` §8

Build incremental é o fluxo padrão; build frio é excepcional; caches nativos são ativos valiosos; operações destrutivas exigem diagnóstico e autorização; builds concorrentes são proibidos; a capacidade limitada do Codespaces deve ser considerada; a recuperação da toolchain usa os scripts versionados; relatar medições, não impressões.

### Pendências

| # | Assunto | Situação |
|---|---|---|
| 1 | Bootstrap com `--confirm-sdk-license` de ponta a ponta | **Não executado** — provocaria reinstalação completa; a etapa proíbe |
| 2 | Tempo de build após alteração em `src/`/`app/` | **Não medido** |
| 3 | Recuperação real após rebuild do Codespaces | **Não medida** |
| 4 | Causa do desaparecimento do daemon nos builds frios | **Não estabelecida** |
| 5 | `.devcontainer` | **Não criado**, conforme decisão aprovada |

**Classificação: ESTABILIZAÇÃO CONCLUÍDA**, com as ressalvas acima.

## Regras de atualização

- Marcar `DONE` somente após executar e verificar.
- Em `BLOCKED`, explicar o bloqueio e a decisão necessária.
- Não apagar tarefas concluídas; preservar rastreabilidade.
- Novas tarefas devem ter ID único e fase definida.
