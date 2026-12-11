# Backlog e rastreamento de tarefas — Medida

Estados permitidos: `TODO`, `IN_PROGRESS`, `BLOCKED`, `DONE`, `CANCELLED`.

No início, todas as tarefas estão em `TODO`. Atualizar somente com evidência real.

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
- [x] **SETUP-008** Gerar e executar build Android inicial. — `DONE` em 2026-12-11 no Workspace Coder (Linux): `CMAKE_BUILD_PARALLEL_LEVEL=4 ./gradlew assembleDebug --max-workers=4 --console=plain` → `BUILD SUCCESSFUL` em 9m32s, exit code 0, APK gerado e inspecionado (evidência em `.ai/specs/TECHNICAL.md` §14.7.1). O bloqueador `MAX_PATH` do Windows (P-014) não se manifesta no Linux.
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

- [ ] **UI-001** Implementar estrutura visual principal.
- [ ] **UI-002** Implementar grade de categorias.
- [ ] **UI-003** Implementar entrada de origem e resultado somente leitura.
- [ ] **UI-004** Implementar seleção de unidades em bottom sheet.
- [ ] **UI-005** Implementar mudança de categoria preservando entrada.
- [ ] **UI-006** Implementar inversão com valor apresentado.
- [ ] **UI-007** Implementar limpar.
- [ ] **UI-008** Implementar copiar com unidade e confirmação discreta.
- [ ] **UI-009** Implementar estados inválidos/incompletos sem modal.
- [ ] **UI-010** Validar teclado numérico e sinal negativo em temperatura.
- [ ] **UI-011** Testar acessibilidade, orientação e tamanhos de tela.

## Fase 3 — Configurações e localização

- [ ] **SET-001** Implementar rota/tela de configurações.
- [ ] **SET-002** Implementar escolha de tema system/light/dark.
- [ ] **SET-003** Implementar escolha de idioma system/pt-BR/en.
- [ ] **SET-004** Persistir somente tema e idioma.
- [ ] **SET-005** Implementar fallback para falha de armazenamento.
- [ ] **SET-006** Preservar estado temporário ao voltar das configurações.
- [ ] **SET-007** Garantir troca de idioma sem alterar valor ou unidades.
- [ ] **SET-008** Testar preferências após reinício.

## Fase 4 — Auditoria integrada

- [ ] **QA-001** Executar suíte completa de testes.
- [ ] **QA-002** Revisar regressões de matemática e formatação.
- [ ] **QA-003** Validar acessibilidade e layouts.
- [ ] **QA-004** Validar operação offline.
- [ ] **QA-005** Auditar dependências, permissões e manifesto.
- [ ] **QA-006** Revisar privacidade e dados persistidos.
- [ ] **QA-007** Gerar build de produção e testar em dispositivo/emulador.
- [ ] **QA-008** Resolver bloqueadores e documentar riscos restantes.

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

## Regras de atualização

- Marcar `DONE` somente após executar e verificar.
- Em `BLOCKED`, explicar o bloqueio e a decisão necessária.
- Não apagar tarefas concluídas; preservar rastreabilidade.
- Novas tarefas devem ter ID único e fase definida.
