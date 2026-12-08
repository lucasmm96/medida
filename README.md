# Medida

Conversor de unidades simples e preciso para Android.

> Projeto em fase inicial de implementação: o esqueleto do aplicativo existe, mas **nenhuma funcionalidade de produto foi implementada**. Este repositório documenta o escopo aprovado e orienta a implementação. Não considere funcionalidades ou decisões marcadas como pendentes como aprovadas.
>
> **Desenvolvimento temporariamente pausado** para migração do ambiente local (Windows) para o Coder (Docker). Ver `.ai/plan/TASKS.md`, seção "Ponto de interrupção".

## Objetivo

O Medida é um aplicativo Android gratuito, offline e sem anúncios para conversão de unidades em seis categorias: comprimento, massa, temperatura, volume, velocidade e área.

## Estado do projeto

- [x] Escopo funcional inicial definido
- [x] Categorias e unidades definidas
- [x] Interações principais definidas
- [x] Preferências de idioma e tema definidas
- [x] Especificações técnicas validadas contra a compatibilidade real das dependências
- [x] Esqueleto do projeto criado (Expo SDK 58, TypeScript, Expo Router, lint e testes)
- [ ] Build Android validado — **falhou por limite de caminho do Windows** (ver pendência P-014)
- [ ] Auditoria final de fatores, parsing, limites e arredondamento
- [ ] Implementação (motor de conversão, interface, configurações)
- [ ] Testes em dispositivos/emuladores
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

O projeto contém o esqueleto do aplicativo (Expo SDK 58 + TypeScript + Expo Router), com lint, verificação de tipos e testes configurados. O motor de conversão, a interface e as configurações ainda não foram implementados.

### Requisitos

- Node.js 22.13+ ou 24.3+ (o Expo SDK 58 não suporta as linhas ímpares 23 e 25)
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

> **Atenção (Windows):** o build Android falha atualmente por limite de 260 caracteres de caminho (`MAX_PATH`) ao compilar o C++ do `react-native-reanimated`. Repositórios clonados em caminhos curtos (por exemplo `C:\dev\medida`) evitam o problema. Ver pendência P-014 em `.ai/decisions/DECISIONS.md`.

As versões efetivamente instaladas e os comandos usados estão registrados em `.ai/specs/TECHNICAL.md`, seção 13. As instruções permanentes para Claude Code estão em [`CLAUDE.md`](CLAUDE.md).
