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
- [x] **SETUP-007** Inspecionar manifesto, permissões e dependências. — `DONE` (5 permissões herdadas do template Expo; ver pendência P-015)
- [ ] **SETUP-008** Gerar e executar build Android inicial. — `BLOCKED`: falha por limite `MAX_PATH` do Windows ao compilar C++ do `react-native-reanimated`. **O build Android NÃO foi validado.** Decisão de correção pendente (P-014).
- [x] **SETUP-009** Atualizar documentação com versões e comandos efetivos. — `DONE`

## Fase 1 — Motor de conversão

- [ ] **CORE-001** Modelar tipos de categoria e unidade.
- [ ] **CORE-002** Implementar catálogo completo de unidades.
- [ ] **CORE-003** Validar fatores e definições das unidades.
- [ ] **CORE-004** Implementar conversões lineares com unidades-base.
- [ ] **CORE-005** Implementar conversões de temperatura.
- [ ] **CORE-006** Implementar validação de negativos e zero absoluto.
- [ ] **CORE-007** Definir e implementar limites numéricos aprovados.
- [ ] **CORE-008** Implementar parsing localizado e estados transitórios.
- [ ] **CORE-009** Implementar formatação com 8 algarismos significativos.
- [ ] **CORE-010** Implementar notação científica nos limites aprovados.
- [ ] **CORE-011** Cobrir todas as 199 combinações intra-categoria.
- [ ] **CORE-012** Testar ida e volta, extremos e precisão.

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

## Ponto de interrupção — 2026-12-08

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

### Próximo passo previsto no plano

Retomar a Fase 0 concluindo `SETUP-008`: decidir a correção do bloqueador de `MAX_PATH` (P-014), executar o build Android com sucesso e registrar a evidência. Só depois iniciar a Fase 1 (catálogo e motor de conversão).

## Regras de atualização

- Marcar `DONE` somente após executar e verificar.
- Em `BLOCKED`, explicar o bloqueio e a decisão necessária.
- Não apagar tarefas concluídas; preservar rastreabilidade.
- Novas tarefas devem ter ID único e fase definida.
