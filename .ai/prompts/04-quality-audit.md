# Prompt 04 — Auditoria integrada de qualidade

Leia `CLAUDE.md`, especificações, decisões e tarefas. Confirme que as Fases 1–3 estão concluídas.

## Objetivo

Auditar o aplicativo implementado contra o escopo aprovado. Esta fase é de verificação e correção de defeitos, não de expansão de escopo.

## Auditoria

1. Executar testes, lint e typecheck.
2. Revisar as 199 combinações de conversão e casos extremos.
3. Revisar parsing, precisão, arredondamento e localização.
4. Verificar todos os fluxos da interface.
5. Verificar tema, idioma, persistência e navegação.
6. Verificar TalkBack, fonte ampliada, contraste e alvos de toque.
7. Verificar telas pequenas/grandes e retrato/paisagem.
8. Executar em emulador ou dispositivo Android.
9. Inspecionar dependências, manifesto, permissões e serviços.
10. Verificar operação sem rede e ausência de chamadas de rede.
11. Confirmar que somente tema e idioma são persistidos.
12. Gerar build de produção e registrar resultado.

## Regras

- Não declarar aprovado algo não testado.
- Não esconder falhas com supressões.
- Não adicionar funcionalidade para “melhorar” o produto.
- Defeitos podem ser corrigidos dentro do escopo aprovado.
- Se a correção exigir mudança de requisito ou nova dependência relevante, solicitar aprovação.

## Entrega

Produza um relatório conciso com:
- verificações executadas e comandos;
- resultado de cada uma;
- defeitos encontrados e corrigidos;
- defeitos pendentes;
- riscos e limitações;
- estado atualizado de `TASKS.md`.

Não faça commit ou push.
