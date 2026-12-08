# Prompt 06 — Configuração e publicação da Wiki

Leia `CLAUDE.md`, `README.md` e as instruções desta etapa.

## Objetivo

Manter a Wiki do GitHub do repositório sincronizada automaticamente a partir de `docs/wiki/`.

## Regras

- `docs/wiki/` é a única fonte de verdade para as páginas publicadas.
- A sincronização é unidirecional: repositório principal → GitHub Wiki.
- Não tentar importar alterações feitas diretamente na Wiki para o repositório.
- Não acessar, imprimir ou expor o valor de `WIKI_PAT`.
- Não incluir segredos nas páginas.
- Publicar somente a partir da branch padrão.
- Não executar publicação em eventos de pull request.
- Não sobrescrever a Wiki com um push forçado.
- A sincronização deve preservar o histórico da Wiki e evitar commits quando não houver diferenças.
- Se a Wiki ainda não tiver sido inicializada no GitHub, explicar que é necessário criar a primeira página da Wiki pela interface antes do clone/push automático.

## Implementação

1. Criar/validar `docs/wiki/Home.md` e `docs/wiki/_Sidebar.md`.
2. Criar `.github/workflows/publish-wiki.yml`.
3. Acionar em push que altere `docs/wiki/**` ou o próprio workflow, na branch padrão.
4. Adicionar `workflow_dispatch` para publicação manual.
5. Usar `actions/checkout` em versão estável atual.
6. Clonar `https://github.com/${GITHUB_REPOSITORY}.wiki.git` com `WIKI_PAT`.
7. Sincronizar o conteúdo de `docs/wiki/` para o clone da Wiki, incluindo exclusões para que a Wiki reflita a pasta-fonte.
8. Configurar identidade `github-actions[bot]`.
9. Criar commit e push somente quando houver diferenças.
10. Usar concorrência para evitar duas publicações simultâneas.
11. Atualizar a documentação e tarefas.

## Critérios de conclusão

- Workflow YAML válido.
- Execução limitada à branch padrão.
- Secret consumido sem exposição em logs.
- Conteúdo sincronizado corretamente.
- Exclusões na pasta-fonte refletidas na Wiki.
- Nenhum push forçado.
- Publicação sem alterações não cria commit vazio.
- Resultado da execução verificado na aba Actions e na Wiki.

Não faça commit ou push no repositório principal.
