# Medida

Conversor de unidades simples e preciso para Android.

> Projeto em fase de especificação e planejamento. Este repositório documenta o escopo aprovado e orienta a implementação. Não considere funcionalidades ou decisões marcadas como pendentes como aprovadas.

## Objetivo

O Medida é um aplicativo Android gratuito, offline e sem anúncios para conversão de unidades em seis categorias: comprimento, massa, temperatura, volume, velocidade e área.

## Estado do projeto

- [x] Escopo funcional inicial definido
- [x] Categorias e unidades definidas
- [x] Interações principais definidas
- [x] Preferências de idioma e tema definidas
- [ ] Especificações técnicas validadas contra a compatibilidade real das dependências
- [ ] Auditoria final de fatores, parsing, limites e arredondamento
- [ ] Implementação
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

O projeto ainda não possui uma implementação. A primeira etapa de desenvolvimento deve validar o ambiente Expo/React Native e registrar as versões efetivamente escolhidas.

As instruções permanentes para Claude Code estão em [`CLAUDE.md`](CLAUDE.md).
