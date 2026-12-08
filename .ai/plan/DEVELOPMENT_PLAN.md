# Plano de desenvolvimento — Medida

## Princípios de execução

- Desenvolver em fases pequenas, verificáveis e ordenadas.
- Não iniciar uma fase enquanto seus pré-requisitos estiverem pendentes.
- Não implementar fases futuras antecipadamente.
- Toda fase termina com testes, revisão do diff e atualização da documentação.
- Decisões pendentes devem ser apresentadas ao responsável antes de serem codificadas.

## Etapa documental — Wiki do repositório

Esta etapa é parte da organização do repositório e pode ser concluída antes da implementação do aplicativo.

Inclui:
- manter páginas da Wiki como Markdown em `docs/wiki/`;
- manter `Home.md` e `_Sidebar.md`;
- publicar automaticamente as alterações por `.github/workflows/publish-wiki.yml`;
- autenticar com o secret `WIKI_PAT`;
- sincronizar somente a partir da branch padrão;
- documentar que `docs/wiki/` é a fonte de verdade e que a sincronização é unidirecional.

Saída: documentação versionada no repositório e publicação automática na GitHub Wiki validada.

### Fase 0 — Preparação e validação técnica
Objetivo: criar o projeto mínimo e validar stack, versões e build Android.

Inclui:
- verificar documentação oficial e compatibilidade;
- selecionar SDK Expo e versões;
- criar projeto;
- configurar TypeScript, navegação e qualidade;
- confirmar API mínima 24 e identificador;
- verificar manifesto/permissões e build Android;
- registrar versões e comandos reais.

Saída: esqueleto executável, sem implementar conversor completo.

### Fase 1 — Catálogo e motor de conversão
Objetivo: implementar domínio matemático independente da UI.

Inclui:
- catálogo de categorias e unidades;
- fatores e fórmulas;
- validação física e de entrada numérica;
- parsing e formatação;
- testes abrangentes das 199 combinações;
- resolução das pendências matemáticas aprovadas.

Saída: motor puro, tipado e amplamente testado.

### Fase 2 — Interface principal
Objetivo: construir a experiência central de conversão.

Inclui:
- layout principal;
- categorias em grade;
- campos de origem/destino;
- seleção de unidades em bottom sheet;
- inversão, limpar e copiar;
- teclado e estados de entrada;
- acessibilidade e adaptação de tela.

Saída: fluxo principal funcional com testes.

### Fase 3 — Configurações e localização
Objetivo: implementar tema, idioma e persistência limitada.

Inclui:
- tela de configurações;
- tema system/light/dark;
- idioma system/pt-BR/en;
- armazenamento apenas dessas preferências;
- preservação da conversão ao navegar;
- mudança de idioma sem alterar valor ou unidades;
- fallback em falha de armazenamento.

Saída: preferências funcionais e testadas.

### Fase 4 — Auditoria integrada
Objetivo: verificar produto completo contra especificações.

Inclui:
- regressão matemática e de UI;
- acessibilidade;
- orientação e dimensões;
- operação offline;
- inspeção de dependências, permissões e manifesto;
- revisão de segurança e privacidade;
- build de produção.

Saída: lista de critérios atendidos, falhas e riscos restantes.

### Fase 5 — Preparação para publicação
Objetivo: preparar artefatos e informações de publicação, sem publicar automaticamente.

Inclui:
- confirmar requisitos atuais da Google Play;
- gerar AAB;
- validar identificador, versão, assinatura e artefatos;
- política de privacidade e Data Safety;
- ícone, screenshots e materiais de loja;
- checklist final de release.

Saída: pacote de publicação pronto para revisão humana.

## Dependências entre fases

`Fase 0 → Fase 1 → Fase 2 → Fase 3 → Fase 4 → Fase 5`

Algumas tarefas de documentação e design podem ocorrer em paralelo, mas não devem alterar requisitos aprovados.

## Critério de conclusão de uma fase

Uma fase só pode ser marcada como concluída quando:
1. tarefas da fase foram concluídas ou explicitamente justificadas;
2. testes pertinentes foram executados e passaram;
3. build/validação aplicável foi executada;
4. diff foi revisado;
5. documentação e `TASKS.md` foram atualizados;
6. pendências e riscos foram comunicados.

Nenhum commit, push, tag ou publicação deve ser feito sem autorização explícita do usuário.
