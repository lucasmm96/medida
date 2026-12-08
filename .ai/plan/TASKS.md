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

- [ ] **SETUP-001** Verificar versões e matriz oficial Expo/React Native/React/Node.
- [ ] **SETUP-002** Validar compatibilidade de Expo Router, Paper, AsyncStorage, Localization, Clipboard e testes.
- [ ] **SETUP-003** Resolver pendências técnicas que bloqueiem a criação do projeto.
- [ ] **SETUP-004** Criar projeto Expo com TypeScript e identificador aprovado.
- [ ] **SETUP-005** Configurar lint, TypeScript e testes.
- [ ] **SETUP-006** Confirmar Android API 24 e orientação retrato/paisagem.
- [ ] **SETUP-007** Inspecionar manifesto, permissões e dependências.
- [ ] **SETUP-008** Gerar e executar build Android inicial.
- [ ] **SETUP-009** Atualizar documentação com versões e comandos efetivos.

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

## Regras de atualização

- Marcar `DONE` somente após executar e verificar.
- Em `BLOCKED`, explicar o bloqueio e a decisão necessária.
- Não apagar tarefas concluídas; preservar rastreabilidade.
- Novas tarefas devem ter ID único e fase definida.
