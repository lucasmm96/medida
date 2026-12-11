# Medida

Conversor de unidades simples e preciso para Android.

> O motor de conversão, a interface principal e as configurações estão implementados e cobertos por testes automatizados. O que **não** está validado é a execução em dispositivo ou emulador, e o build Android posterior às dependências nativas das Fases 2 e 3. Este repositório documenta o escopo aprovado; não considere funcionalidades ou decisões marcadas como pendentes como aprovadas. Ver `.ai/plan/TASKS.md` para o estado corrente.

## Objetivo

O Medida é um aplicativo Android gratuito, offline e sem anúncios para conversão de unidades em seis categorias: comprimento, massa, temperatura, volume, velocidade e área.

## Estado do projeto

- [x] Escopo funcional inicial definido
- [x] Categorias e unidades definidas
- [x] Interações principais definidas
- [x] Preferências de idioma e tema definidas
- [x] Especificações técnicas validadas contra a compatibilidade real das dependências
- [x] Esqueleto do projeto criado (Expo SDK 58, TypeScript, Expo Router, lint e testes)
- [x] Fase 1 — catálogo das 33 unidades e motor de conversão puro, com as 199 combinações cobertas
- [x] Fase 2 — interface principal: grade de categorias, origem e destino, bottom sheet, inverter, limpar e copiar
- [x] Fase 3 — configurações de tema e idioma, com persistência restrita a essas duas preferências
- [x] Fase 4 — auditoria integrada: verificações automatizadas, medição de contraste e revisão de acessibilidade por inspeção
- [x] Build Android da variante `debug` validado no ambiente Linux (Fase 0)
- [ ] Build Android posterior às dependências nativas das Fases 2 e 3 — **pendente (P-017)**
- [ ] Testes em dispositivos ou emuladores — **não executados**: o ambiente não tem emulador, `adb` com aparelho conectado nem `/dev/kvm`
- [ ] Build de produção e AAB
- [ ] Preparação para publicação

## Documentação do projeto

A documentação de engenharia fica em [`.ai/`](.ai/). A documentação destinada à Wiki do GitHub fica em [`docs/wiki/`](docs/wiki/) e é publicada automaticamente por GitHub Actions quando há alterações nessa pasta na branch padrão.

Estrutura da documentação de engenharia:

- `specs/PRODUCT.md`: requisitos funcionais do produto.
- `specs/TECHNICAL.md`: arquitetura e decisões técnicas; distingue propostas de decisões aprovadas.
- `specs/TESTING.md`: estratégia, cenários e critérios de aceite.
- `decisions/DECISIONS.md`: registro de decisões aprovadas e pendências.
- `plan/DEVELOPMENT_PLAN.md`: fases e dependências.
- `plan/TASKS.md`: tarefas rastreáveis.
- `prompts/`: prompts de execução para Claude Code.

A Wiki é mantida em `docs/wiki/`; não edite páginas diretamente na interface do GitHub, pois a publicação é unidirecional e a pasta local é a fonte de verdade.

## Princípios

1. O comportamento real do código é a fonte de verdade sobre o que está implementado.
2. Os requisitos aprovados são a fonte de verdade sobre o que deve ser implementado.
3. Não transformar propostas ou pendências em decisões sem aprovação.
4. Não implementar escopo futuro antecipadamente.
5. Não introduzir rede, backend, analytics, anúncios ou coleta de dados.
6. Manter o motor de conversão independente da interface.
7. Validar a compatibilidade real de versões e bibliotecas antes de fixá-las.

## Desenvolvimento

O projeto contém o aplicativo implementado (Expo SDK 58 + TypeScript + Expo Router), com lint, verificação de tipos e testes configurados:

- `src/core/` — motor puro: catálogo das 33 unidades, conversões linear e afim, validação física, parsing, formatação e retradução entre localidades. Não importa React, React Native nem Expo (regra imposta por lint);
- `src/features/` — estado da conversão, preferências (tema e idioma), textos da interface e informações de Sobre;
- `src/components/` e `src/theme/` — interface em Material Design 3;
- `app/` — rotas do Expo Router: tela principal e configurações.

O motor matemático é independente da interface, e o estado temporário da conversão vive apenas em memória: as únicas informações gravadas no aparelho são as preferências de tema e idioma.

### Requisitos

- Node.js `^22.13.0`, `^24.3.0` ou `>=26.0.0` — é a interseção dos `engines` de `expo@58.1.2` e `react-native@0.88.2`; as linhas 23 e 25 não são aceitas
- Para o build Android: JDK 17 (o Expo documenta 17) e o Android SDK, com `ANDROID_HOME` definido

### Instalação e verificações

```bash
npm install
npm run typecheck   # tsc --noEmit
npm run lint        # expo lint
npm test            # jest
```

### Execução e build Android

```bash
npx expo prebuild --platform android   # gera android/ a partir de app.json
npm run android                        # expo run:android
```

As pastas nativas `android/` e `ios/` **não são versionadas**: são geradas por `npx expo prebuild` e `app.json` é a fonte de verdade da configuração nativa (Continuous Native Generation).

> **Pendência P-017:** o projeto nativo em disco antecede as dependências nativas das Fases 2 e 3. Os módulos em si são resolvidos por autolinking durante o build, mas os efeitos dos *config plugins* — o tema automático do `expo-system-ui` e o `configChanges` do `expo-localization` — só existem depois de um novo `prebuild`. O procedimento operacional de build, com as precauções de recurso do ambiente, está em `.ai/specs/TECHNICAL.md` §14.11.

As versões efetivamente instaladas e os comandos usados estão registrados em `.ai/specs/TECHNICAL.md`. As instruções permanentes para Claude Code estão em [`CLAUDE.md`](CLAUDE.md).
