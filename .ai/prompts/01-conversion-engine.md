# Prompt 01 — Motor de conversão

Leia `CLAUDE.md`, `PRODUCT.md`, `TECHNICAL.md`, `TESTING.md`, `DECISIONS.md` e tarefas da Fase 1.

## Pré-condições

- Fase 0 concluída.
- Dependências e estrutura técnica já validadas.
- Pendências de parsing, limites, precisão e arredondamento resolvidas ou submetidas para aprovação.

## Objetivo

Implementar o catálogo e o motor matemático puro, sem interface React Native.

## Escopo

- Tipos de categoria e unidade.
- Catálogo exato das 33 unidades e seus símbolos.
- Fatores e fórmulas de conversão.
- Conversões lineares e temperatura.
- Validações físicas e numéricas.
- Parsing e formatação localizados, conforme decisões aprovadas.
- Até 8 algarismos significativos e notação científica nos limites definidos.
- Testes de todas as 199 combinações intra-categoria.

## Restrições

- Não importar React, React Native, Expo ou UI no motor.
- Não implementar conversão entre categorias.
- Não arredondar valores intermediários.
- Não inferir regras pendentes.
- Não alterar o catálogo aprovado sem autorização.

## Processo

1. Inspecione o código e tarefas atuais.
2. Apresente brevemente a abordagem e eventuais bloqueios.
3. Peça aprovação para decisões ainda abertas.
4. Implemente em módulos pequenos e tipados.
5. Crie testes unitários abrangentes.
6. Execute testes, lint e typecheck.
7. Revise fatores, fórmulas, tolerâncias e casos extremos.
8. Atualize documentação e tarefas com fatos verificados.

## Critérios de conclusão

- Todas as categorias e unidades implementadas.
- Todas as 199 combinações testadas.
- Temperatura e zero absoluto validados.
- Parsing, formatação e limites testados.
- Sem `NaN`/infinito apresentado.
- Motor independente de UI.
- Verificações executadas e aprovadas.

Não implemente a tela principal nesta fase. Não faça commit ou push.
