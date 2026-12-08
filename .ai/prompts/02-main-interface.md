# Prompt 02 — Interface principal

Leia `CLAUDE.md` e todas as especificações relevantes. Confirme que a Fase 1 está concluída.

## Objetivo

Implementar a tela principal do Medida e os fluxos de conversão definidos em `PRODUCT.md`.

## Escopo

- Visual minimalista azul baseado em Material Design 3.
- Grade de categorias com ícones.
- Origem editável e destino somente leitura.
- Teclado numérico nativo.
- Conversão instantânea usando o motor existente.
- Bottom sheet para escolher unidades, com nomes/símbolos e regras aprovadas.
- Mudança de categoria preservando o valor digitado.
- Inversão usando o valor apresentado/arredondado.
- Limpar.
- Copiar número e símbolo da unidade, com confirmação discreta.
- Estados vazios, transitórios, inválidos e limites.
- Sinal negativo em temperatura quando necessário.
- Adaptação a retrato/paisagem, telas e acessibilidade.

## Restrições

- Não implementar configurações ou persistência nesta fase.
- Não criar novos comportamentos não descritos.
- Não duplicar lógica matemática na UI.
- Não persistir dados de conversão.
- Não alterar o motor para acomodar a UI sem justificar e testar.

## Processo

1. Inspecione o estado real do projeto.
2. Planeje a implementação por componentes/fluxos.
3. Sinalize dúvidas antes de decidir.
4. Implemente e teste cada fluxo.
5. Execute testes, lint e typecheck.
6. Faça revisão visual e de acessibilidade quando possível.
7. Atualize `TASKS.md` e documentação baseada no código real.

## Critérios de conclusão

Todos os fluxos principais funcionam conforme `PRODUCT.md`, com testes relevantes e sem regressões.

Não implemente configurações nesta fase. Não faça commit ou push.
