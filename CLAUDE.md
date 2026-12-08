# Instruções para Claude Code — Medida

## 1. Fonte de verdade e precedência

Leia estes arquivos antes de trabalhar:

1. `.ai/specs/PRODUCT.md`
2. `.ai/specs/TECHNICAL.md`
3. `.ai/specs/TESTING.md`
4. `.ai/decisions/DECISIONS.md`
5. `.ai/plan/DEVELOPMENT_PLAN.md`
6. `.ai/plan/TASKS.md`

Precedência:
- `PRODUCT.md` define o comportamento funcional aprovado.
- `TECHNICAL.md` registra decisões técnicas aprovadas e propostas explicitamente identificadas.
- `TESTING.md` define validação e critérios de aceite.
- `DECISIONS.md` registra o histórico de decisões.
- Plano e tarefas organizam a execução, mas não podem alterar requisitos.

Se houver conflito, ambiguidade relevante ou informação ausente, não escolha arbitrariamente. Explique o conflito e solicite decisão.

## 2. Regras obrigatórias

- Não invente requisitos, fluxos, telas, unidades, permissões ou funcionalidades.
- Não altere decisões aprovadas sem autorização explícita.
- Não interprete sugestões técnicas como decisões aprovadas.
- Não implemente tarefas de fases futuras sem autorização.
- Não faça mudanças visuais ou de escopo por iniciativa própria.
- Não adicione backend, banco de dados, login, sincronização, analytics, anúncios, telemetria ou comunicação de rede.
- Não adicione dependências sem necessidade demonstrável.
- Não introduza gerenciamento de estado global externo.
- Não persista valores digitados, categoria, unidades selecionadas, conversões ou resultados.
- Não adicione permissões Android sem justificar sua necessidade e pedir aprovação.
- Nunca inclua segredos, tokens, keystores, senhas, arquivos `.env` ou dados pessoais no repositório.
- Não afirme que testes, builds ou auditorias passaram sem executá-los.

## 3. Processo de trabalho

Antes de alterar arquivos:
1. Identifique a fase e as tarefas autorizadas.
2. Leia os arquivos relevantes e inspecione o estado atual do repositório.
3. Resuma brevemente o que pretende fazer.
4. Liste bloqueios ou decisões necessárias antes de prosseguir.

Durante o trabalho:
- Faça alterações pequenas e coerentes.
- Preserve o comportamento existente fora do escopo autorizado.
- Escreva testes junto com a implementação.
- Execute as verificações pertinentes.
- Não esconda falhas com supressões de TypeScript, lint ou testes.
- Não atualize dependências incidentalmente.

Ao concluir:
- Atualize `TASKS.md` com o estado real.
- Atualize especificações somente se uma decisão aprovada ou o comportamento implementado exigir isso.
- Registre decisões novas em `DECISIONS.md` apenas após aprovação.
- Informe arquivos alterados, comandos executados, resultados e limitações de forma concisa.
- Diferencie claramente concluído, parcialmente concluído e não executado.

## 4. Reality-only

Documentação de implementação deve descrever o código existente, não uma intenção futura. Requisitos ainda não implementados devem permanecer identificados como requisitos, nunca como funcionalidades concluídas.

Não alegue compatibilidade de biblioteca, versão, API ou plataforma sem verificar documentação oficial ou evidência do projeto. Registre versões realmente instaladas no `package.json` e lockfile.

## 5. Wiki do GitHub

- A fonte de verdade das páginas da Wiki é `docs/wiki/`.
- Quando criar ou alterar documentação destinada à Wiki, editar os arquivos em `docs/wiki/`, não diretamente na interface web da Wiki.
- Manter `docs/wiki/Home.md` como página inicial e `docs/wiki/_Sidebar.md` como navegação, quando aplicável.
- A publicação para a Wiki é feita pelo workflow `.github/workflows/publish-wiki.yml`.
- O workflow usa o secret `WIKI_PAT`; nunca ler, imprimir, copiar ou registrar o valor desse secret.
- Não editar diretamente a Wiki no GitHub como fluxo normal: alterações manuais podem ser sobrescritas pela próxima sincronização.
- Não alterar o workflow de publicação nem seu escopo sem necessidade e revisão.
- Não colocar conteúdo interno/confidencial em páginas da Wiki; o repositório e a Wiki são públicos.

## 6. Segurança do repositório público

Antes de cada commit, verifique:
- `git status`
- conteúdo do diff
- ausência de credenciais e arquivos sensíveis
- ausência de arquivos gerados ou locais não intencionais

Não faça push, release ou publicação sem solicitação explícita.
