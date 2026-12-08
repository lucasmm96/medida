# Prompt 05 — Preparação para publicação

Leia `CLAUDE.md`, especificações, decisões e tarefas. Confirme que a auditoria integrada foi concluída.

## Objetivo

Preparar os artefatos de release Android para revisão humana. Não publicar automaticamente.

## Verificações

- Reconfirmar requisitos atuais da Google Play, especialmente target SDK.
- Confirmar disponibilidade/registro do application ID `io.github.lucasmm96.medida`.
- Revisar `versionCode`, `versionName`, package/application ID e configurações de release.
- Revisar assinatura e armazenamento seguro de credenciais.
- Gerar AAB de produção.
- Inspecionar AAB, manifesto, permissões e compatibilidade.
- Confirmar operação offline e ausência de chamadas de rede.
- Preparar política de privacidade e respostas Data Safety conforme comportamento real.
- Preparar checklist de ícone, screenshots, feature graphic e textos da loja.
- Não inventar que um material existe; listar o que estiver faltando.

## Segurança

- Nunca imprimir, commitar ou incluir segredos no repositório.
- Não incluir keystore, senha, token ou credenciais em arquivos versionados.
- Não fazer upload para Play Console nem iniciar rollout sem autorização explícita.
- Não criar commit, tag ou release sem autorização.

## Entrega

Relatório final conciso:
- artefatos gerados e caminhos;
- versões e configurações efetivas;
- verificações executadas;
- itens prontos;
- pendências;
- riscos;
- próximos passos manuais no Play Console.

Atualize `TASKS.md` com o estado real.
