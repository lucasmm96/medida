# Prompt 03 — Configurações e localização

Leia `CLAUDE.md` e todas as especificações relevantes. Confirme que a Fase 2 está concluída.

## Objetivo

Implementar configurações de idioma e tema com persistência estritamente limitada.

## Escopo

- Tela separada de configurações.
- Tema `system`, `light`, `dark`.
- Idioma `system`, `pt-BR`, `en`.
- Persistir somente essas duas preferências.
- Carregar preferências antes da tela principal sempre que possível.
- Se armazenamento falhar, continuar com preferências automáticas sem travar.
- Preservar estado temporário da conversão ao navegar e retornar.
- Trocar idioma sem alterar valor numérico ou unidades; atualizar somente textos/formatação.
- Tela Sobre com versão, política de privacidade e licenças open source.

## Restrições

- Não persistir categoria, entrada, unidades escolhidas, conversão ou resultado.
- Não introduzir backend ou chamadas de rede.
- Não perder a conversão ao abrir configurações.
- Não reinterpretar o número formatado na localidade antiga como se fosse uma entrada na nova localidade.
- Antes de implementar, identifique explicitamente quais pendências da Fase 2 afetam a Fase 3. Não declare a Fase 2 integralmente concluída enquanto houver validações pendentes.
- A preservação da conversão deve ocorrer exclusivamente em memória, por meio de uma arquitetura compatível com a navegação existente. Não use armazenamento persistente como solução para preservar o estado entre telas.
- Na troca de idioma, preserve o valor numérico interpretado segundo a localidade anterior. Atualize sua representação textual conforme a nova localidade sem reinterpretar o texto antigo.
- Considere também os estados transitórios e inválidos da entrada durante a troca de idioma. Não descarte silenciosamente conteúdo digitado.

## Processo

1. Inspecione a navegação e estado existentes.
2. Defina como preservar estado em memória.
3. Verifique a estratégia de resolução do idioma do sistema.
4. Implemente persistência tolerante a falhas.
5. Teste troca de idioma com conversão preenchida.
6. Teste reinício e ausência de persistência dos dados de conversão.
7. Atualize tarefas e documentação.

## Critérios de conclusão

- Idioma e tema selecionáveis e persistidos.
- Falha de armazenamento não bloqueia o app.
- Estado de conversão sobrevive à ida e volta das configurações.
- Mudança de idioma preserva valor e unidades.
- Nenhum dado de conversão é persistido.

Não faça commit ou push.
