# Prompt 00 — Setup do projeto

Leia integralmente `CLAUDE.md` e os documentos de `.ai/specs/`, `.ai/decisions/` e `.ai/plan/`.

## Objetivo

Executar exclusivamente a Fase 0 — Preparação e validação técnica.

## Instruções

1. Inspecione o repositório e confirme que está no estado esperado.
2. Consulte fontes oficiais atuais do Expo e das bibliotecas relevantes.
3. Verifique a matriz de compatibilidade Expo SDK, React Native, React, Node, Expo Router, React Native Paper, AsyncStorage, Expo Localization, Expo Clipboard e ferramentas de teste.
4. Considere os requisitos aprovados: Android API 24, identificador `io.github.lucasmm96.medida`, retrato prioritário com paisagem permitida e ausência de comunicação de rede em runtime.
5. Não presuma versões com base em conversas anteriores.
6. Antes de instalar bibliotecas ou criar a estrutura, apresente incompatibilidades, decisões técnicas ainda necessárias e a proposta objetiva de versões.
7. Aguarde aprovação para decisões que não estejam cobertas pelas especificações.
8. Após aprovação, crie o esqueleto mínimo do projeto, configure TypeScript, navegação e qualidade.
9. Não implemente ainda o motor de conversão nem a interface final.
10. Inspecione manifesto, permissões, dependências e build Android.
11. Atualize `TASKS.md` e `TECHNICAL.md` com o que foi realmente criado e verificado.

## Critérios de conclusão

- Projeto executável.
- Versões e comandos reais documentados.
- Build Android inicial validado.
- API mínima e identificador conferidos.
- Nenhuma funcionalidade de produto implementada prematuramente.
- Testes/lint/typecheck configurados e executados quando aplicável.

Não faça commit ou push.
