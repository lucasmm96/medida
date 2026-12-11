# Estratégia de testes e critérios de aceite — Medida

## 1. Objetivo

Validar integralmente as conversões suportadas, os estados de entrada, as regras de formatação, a persistência restrita de preferências e os fluxos essenciais da interface.

Não usar uma porcentagem arbitrária de cobertura como substituto para cobertura real dos comportamentos. O motor matemático deve ter cobertura abrangente de todas as combinações de unidades.

## 2. Matriz de conversões

| Categoria | Unidades | Combinações origem × destino |
|---|---:|---:|
| Comprimento | 8 | 64 |
| Massa | 6 | 36 |
| Temperatura | 3 | 9 |
| Volume | 5 | 25 |
| Velocidade | 4 | 16 |
| Área | 7 | 49 |
| **Total** | **33** | **199** |

Testar todas as combinações intra-categoria, incluindo conversões da unidade para ela mesma.

## 3. Testes do motor matemático

### 3.1 Catálogo
- Todas as categorias existem.
- Todas as unidades estão presentes uma única vez por categoria.
- Símbolos e identificadores estão corretos.
- Cada categoria tem o par padrão definido em `PRODUCT.md`.
- Não há conversões entre categorias diferentes.

### 3.2 Fatores e fórmulas
- Testar fatores de referência.
- Testar conversões diretas e inversas.
- Testar ida e volta dentro da tolerância definida.
- Testar valores zero, inteiros e decimais.
- Testar valores muito pequenos e muito grandes.
- Testar conversão de uma unidade para ela mesma.
- Temperatura: testar fórmulas entre todos os pares e equivalência de zero absoluto.

### 3.3 Limites e validação
- Negativos são rejeitados em todas as categorias exceto temperatura.
- Temperatura abaixo do zero absoluto é rejeitada.
- Resultado não finito nunca é exibido.
- Entrada fora dos limites definidos é sinalizada.
- Não produzir `NaN` ou `Infinity` na interface.
- Estados vazios e transitórios não produzem resultados artificiais.

### 3.4 Precisão
- Até 8 algarismos significativos na apresentação.
- Sem arredondamento intermediário.
- Zeros decimais desnecessários removidos.
- Inteiros sem casas inúteis.
- Notação científica abaixo de `10⁻⁶` e a partir de `10¹²`, exceto zero.
- Testar limites imediatamente abaixo, exatamente no limite e imediatamente acima.
- Definir tolerâncias numéricas por tipo de conversão, considerando ponto flutuante.

## 4. Parsing e formatação

Testar separadamente em `pt-BR` e `en`:
- separador decimal;
- separador de milhar;
- números inteiros e decimais;
- zeros à esquerda;
- entrada incompleta;
- texto inválido;
- colagem;
- normalização ao perder foco;
- formatação com até 8 algarismos significativos;
- notação científica;
- remoção de zeros finais.

Testar a mudança de idioma com uma conversão preenchida:
- valor numérico deve permanecer idêntico;
- unidades devem permanecer selecionadas;
- origem e resultado devem ser reformatados;
- significado da conversão não deve mudar.

Casos ambíguos de colagem devem seguir a política aprovada, sem inferência automática de localidade.

## 5. Testes de estado e interação

- Inicialização em Comprimento, Metro → Pé, campos vazios.
- Mudança de categoria preserva o texto/valor digitado e aplica par padrão.
- Mudança de unidade recalcula.
- Bottom sheet mostra somente unidades da categoria.
- Bottom sheet destaca a unidade selecionada e fecha nos gestos definidos.
- Inversão troca unidades e usa o resultado apresentado/arredondado como nova origem.
- Limpar remove origem e resultado.
- Copiar inclui número e símbolo da unidade.
- Confirmação de cópia é discreta.
- Campo destino não é editável.
- Navegar para configurações e voltar preserva o estado temporário.

## 6. Preferências

- Primeiro uso: idioma e tema automáticos.
- Selecionar pt-BR, en ou system.
- Selecionar light, dark ou system.
- Preferências sobrevivem ao reinício.
- Falha no armazenamento não bloqueia o app.
- Não persistir categoria, valores, unidades ou resultados.
- Alterar idioma não altera valor nem unidades.

## 7. Interface, acessibilidade e dispositivo

Verificar:
- Android API 24 e versão Android atual suportada;
- dimensões de tela pequenas e grandes;
- retrato e paisagem;
- densidades diferentes;
- fonte ampliada;
- TalkBack e rótulos acessíveis;
- contraste em tema claro/escuro;
- teclado numérico e comportamento do sinal negativo;
- bottom sheet com conteúdo rolável;
- ausência de corte ou sobreposição de controles.

## 8. Privacidade e operação offline

- Executar o app sem conexão de rede.
- Inspecionar código e dependências para garantir ausência de chamadas de rede.
- Inspecionar manifesto e permissões.
- Confirmar ausência de analytics, publicidade, telemetria e serviços em segundo plano.
- Confirmar que nenhum dado de conversão é persistido.
- Confirmar que somente preferências aprovadas são armazenadas.

## 9. Qualidade e entrega

Critérios mínimos:
- TypeScript sem erros.
- Lint sem erros.
- Testes automatizados pertinentes passando.
- Build Android de produção concluído.
- AAB gerado e inspecionado.
- Teste manual em emulador ou aparelho.
- Nenhum crash ou bloqueio nos fluxos principais.
- Documentação atualizada para refletir o código real.

Os comandos efetivos devem ser descobertos no projeto e registrados. Não alegar que um critério foi atendido se não foi verificado.

## 10. Tolerâncias numéricas efetivas

Definidas em `__tests__/core/tolerance.ts` e aplicadas por **classe de conversão**, conforme §3.4. Os valores foram propostos em 2026-12-11 e aguardam ratificação (P-006); a estratégia é a de PRODUCT.md §6.

| Classe | Tolerância | Justificativa |
|---|---|---|
| Linear | relativa `1e-12` | duas passagens pela unidade-base; o erro é proporcional ao valor |
| Temperatura | relativa `1e-12` com piso absoluto `1e-9` | cancelamento catastrófico perto do zero em °F, com intermediário em ~273 K |

O piso absoluto da temperatura foi **medido**: `1e-6 °F` convertido para °C e de volta difere do original em ~9,6e-15 absolutos, o que reprovaria uma tolerância puramente relativa de `1e-12` (erro relativo ~9,6e-9).

Pontos canônicos são verificados com igualdade **exata**, e não por tolerância: `0 °C = 32 °F`, `100 °C = 212 °F`, `−40 °C = −40 °F`, `37 °C = 98,6 °F`, `0 K = −273,15 °C = −459,67 °F` e as conversões de 1 unidade para a unidade-base com fator decimal exato. Quando a igualdade exata não vale — `36,6 °C` produz `97,88000000000004` em vez de `97,88` — o teste verifica a tolerância **e** registra que a diferença existe, para que ela não seja mascarada.

## 11. Comandos efetivos e estado da Fase 1

Comandos reais do projeto, executados em 2026-12-11 sobre o motor implementado:

| Comando | Resultado |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | sem erros |
| `npm run lint` (`expo lint`) | sem erros |
| `npm test` (`jest`) | 11 suítes, 109 testes, todos passando |

A independência do motor em relação à interface (§3.1 e critério "Motor independente de UI") é imposta por lint, não por convenção: `no-restricted-imports` com escopo em `src/core/**/*.ts` proíbe React, React Native, React DOM, Expo e os pacotes de UI. A regra foi verificada por execução — um import de `react-native` em `src/core` produz erro.

Ainda **não** verificado nesta fase, e que não deve ser declarado como atendido: execução em dispositivo ou emulador (§7), build Android de produção e AAB (§9), e a cobertura dos glifos sobrescritos da notação científica pela fonte do Android.

## 12. Estado da Fase 2 — interface principal

Comandos reais do projeto, executados em 2026-12-11 sobre a interface implementada:

| Comando | Resultado |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | sem erros |
| `npm run lint` (`expo lint`) | sem erros |
| `npm test` (`jest`) | **15 suítes, 177 testes, todos passando** (10,1 s) |
| `npx expo install --check` | *Dependencies are up to date* |

### 12.1 O que os testes cobrem de §5

| Comportamento de PRODUCT.md | Onde é verificado |
|---|---|
| Estado inicial: Comprimento, Metro → Pé, campos vazios (§4, D-022) | `main-screen.test.tsx`, `conversion-state.test.ts` |
| Conversão instantânea durante a digitação (§5.2) | `main-screen.test.tsx` |
| Campo vazio sem zero artificial nem resultado (§5.2) | `main-screen.test.tsx` |
| Entrada incompleta sem resultado nem erro (§5.2) | `main-screen.test.tsx`, `conversion-state.test.ts` |
| Texto inválido com erro discreto, sem modal (D-030) | `main-screen.test.tsx` |
| Negativos recusados fora de temperatura (D-016) | `main-screen.test.tsx`, `conversion-state.test.ts` |
| Zero absoluto recusado (§5.2) | `main-screen.test.tsx` |
| Controle `+/−` em temperatura (§5.2) | `main-screen.test.tsx` |
| Teclado numérico solicitado ao sistema (D-010) | `main-screen.test.tsx` |
| Zeros à esquerda mantidos na digitação e normalizados ao perder foco (D-032) | `main-screen.test.tsx`, `conversion-state.test.ts` |
| Mudança de categoria preservando o texto e aplicando o par padrão (§5.3) | `main-screen.test.tsx`, `conversion-state.test.ts` |
| Bottom sheet com as unidades da categoria, nome e símbolo, seleção destacada, fechar ao tocar fora e pelo botão voltar (§5.4) | `unit-sheet.test.tsx`, `main-screen.test.tsx` |
| Inversão com o valor apresentado (§5.5, D-017) | `main-screen.test.tsx`, `conversion-state.test.ts` |
| Inverter desabilitado sem resultado (T-021) | `main-screen.test.tsx` |
| Limpar apaga origem e resultado (§5.6) | `main-screen.test.tsx`, `conversion-state.test.ts` |
| Copiar número e símbolo com confirmação discreta (§5.6, D-018) | `main-screen.test.tsx`, `conversion-clipboard.test.ts` |
| Destino somente leitura (§5.2) | `main-screen.test.tsx` |
| Adaptação a retrato e paisagem (§5.1, D-027) | `main-screen.test.tsx`, `layout.test.ts` |
| Rótulos acessíveis de categorias e campos (§9) | `main-screen.test.tsx`, `unit-sheet.test.tsx` |

Os valores esperados de conversão estão escritos **literalmente** nos testes, apurados executando o motor — e não recalculados pela própria função sob teste.

### 12.2 O que segue não verificado

- **§5 — o gesto de deslizar para baixo** não é simulado: a decisão de fechar está isolada em `shouldDismissOnSwipe`, testada diretamente em `layout.test.ts`. Fabricar um `gestureState` do `PanResponder` testaria a simulação, não o componente.
- **§7 — interface, acessibilidade e dispositivo:** teclado numérico efetivo, TalkBack, contraste real, fontes ampliadas, densidades, ausência de corte ou sobreposição e bottom sheet rolável **não** foram observados. Não há dispositivo nem emulador no ambiente.
- **§7 — tema escuro:** os dois temas estão implementados e são escolhidos por `useColorScheme`; nenhum dos dois foi visto em execução (depende também de P-016).
- **§8 — operação offline:** não executada nesta fase; a cópia usa a área de transferência local, que não é rede.
- **§9 — build Android e AAB:** não executados. O projeto gerado `android/` está desatualizado em relação às dependências nativas novas (P-017).
- **Revisão visual:** não houve prototipação nem captura de tela.

Nada do que consta em §12.2 pode ser declarado como atendido.

## 13. Estado da Fase 3 — configurações e localização

Comandos reais do projeto, executados em 2026-12-11 sobre as configurações implementadas:

| Comando | Resultado |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | sem erros |
| `npm run lint` (`expo lint`) | sem erros |
| `npm test` (`jest`) | **23 suítes, 246 testes, todos passando** (9,2 s) |
| `npx expo install --check` | *Dependencies are up to date* |
| `npm run licenses:generate` | 18 dependências diretas, todas com licença declarada |

### 13.1 O que os testes cobrem de §6, §7 e §8

| Comportamento de PRODUCT.md | Onde é verificado |
|---|---|
| Primeiro uso: tema e idioma automáticos (§7.1, §7.2, D-019, D-020) | `preferences-context.test.tsx` |
| Selecionar pt-BR, en ou system (§7.1) | `settings-screen.test.tsx`, `navigation.test.tsx` |
| Selecionar light, dark ou system (§7.2) | `settings-screen.test.tsx`, `navigation.test.tsx` |
| Preferências sobrevivem ao reinício (§6) | `navigation.test.tsx` (nova montagem da aplicação com o mesmo armazenamento) |
| Falha no armazenamento não bloqueia o app (§6 e §7.3) | `preferences-storage.test.ts`, `preferences-context.test.tsx` |
| Não persistir categoria, valores, unidades ou resultados (§6, §7.3) | `navigation.test.tsx` (nenhuma chave gravada após usar a conversão) |
| Somente tema e idioma são gravados (§7.3, D-021) | `preferences-storage.test.ts`, `navigation.test.tsx` |
| Alterar idioma não altera valor nem unidades (§7.1, D-024) | `navigation.test.tsx`, `conversion-state.test.ts`, `retranslate.test.ts` |
| Estados transitórios e inválidos preservados na troca de idioma | `navigation.test.tsx`, `conversion-state.test.ts`, `retranslate.test.ts` |
| Estado temporário preservado ao voltar das configurações (§8, D-023) | `navigation.test.tsx` |
| Sobre com versão, política de privacidade e licenças (§8) | `settings-screen.test.tsx`, `licenses.test.ts` |
| Idioma do sistema não suportado cai em en (P-008) | `preferences-resolve.test.ts` |
| Idioma automático acompanha o aparelho sem reiniciar | `preferences-system-locale.test.tsx` |

### 13.2 O que segue não verificado

- **§6 — preferências após reinício:** verificado por nova montagem da aplicação no teste, com o armazenamento simulado. **Não** verificado em aparelho, nem após encerrar o processo de verdade.
- **§7 — interface e dispositivo:** tema claro e escuro em tela real, contraste, fontes ampliadas, densidades, TalkBack e o cabeçalho nativo da tela de configurações continuam **não observados**. O cabeçalho é configurado como propriedade da navegação nativa e não é alcançável pelas consultas dos testes.
- **§8 — operação offline:** não executada.
- **§9 — build Android e AAB:** não executados; `android/` está desatualizado em relação a seis dependências nativas (P-017).
- **Política de privacidade:** o texto implementado precisa de revisão em REL-006 antes da publicação.
- **Licenças:** apenas as dependências diretas de produção estão listadas (T-026).

Nada do que consta em §13.2 pode ser declarado como atendido.

## 14. Estado da Fase 4 — auditoria integrada

Comandos executados em 2026-12-11 sobre o aplicativo completo:

| Comando | Resultado |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | sem erros |
| `npm run lint` (`expo lint`) | sem erros |
| `npm test` (`jest`) | **24 suítes, 253 testes, todos passando** (12,3 s) |
| `npm run licenses:generate` | 18 dependências diretas, sem divergência |

### 14.1 Auditoria das conversões, da precisão e da localização

Os itens de §2, §3 e §4 foram revisados por medição, e não apenas por leitura:

- **Fatores (§3.2).** As 30 unidades lineares foram conferidas contra a definição exata de cada uma, escrita como fração de inteiros a partir das referências internacionais, comparada com a divisão IEEE-754 corretamente arredondada do racional exato. Todas conferem exatamente. É mais forte que a verificação de relações já existente, que não pegaria um conjunto inteiro de fatores deslocado de forma consistente. Virou o teste `catalog-definitions.test.ts`.
- **Limites e validação (§3.3).** Entrada não representável em `double` e resultado que estoura são sinalizados, nunca como `NaN` ou infinito. Zero absoluto exato nas três escalas.
- **Precisão (§3.4).** Limiares de notação científica exatos nos dois lados; zero negativo normalizado; subnormais formatados sem `NaN`.
- **Parsing e formatação (§4).** Agrupamento estrito, `+` recusado, notação científica recusada, espaços das pontas ignorados, zeros à esquerda mantidos na digitação e normalizados ao perder o foco.

Nenhuma divergência foi encontrada nesses itens.

### 14.2 Auditoria de acessibilidade, contraste e adaptação de tela

Verificado por medição e inspeção, sem dispositivo:

- **Contraste:** 14 pares medidos pela fórmula de luminância relativa da WCAG, nos dois temas. O menor par de texto é 5,48:1 e o menor de não-texto é 4,44:1 — acima dos mínimos de 4,5:1 e 3:1.
- **Alvos de toque:** todos os controles interativos com pelo menos 48 pt. Um defeito foi encontrado e corrigido: o botão de configurações estava em 40 pt.
- **Fontes ampliadas:** um defeito foi encontrado e corrigido — o título do bottom sheet não encolhia e poderia empurrar o botão de fechar para fora da tela.
- **Rótulos e estados:** todos os controles rotulados; categorias e opções expõem `selected`/`checked`; o destino é somente leitura com rótulo que descreve o valor; a confirmação de cópia usa região viva, portanto é anunciada.
- **Adaptação:** o modo de layout é decidido por comparação entre largura e altura (tela dividida incluída); não há largura fixa de tela; a grade em paisagem vira faixa rolável.

### 14.3 O que a auditoria **não** cobriu

Permanecem sem verificação, exatamente como em §12.2 e §13.2, e não podem ser declarados como atendidos:

- §7 — execução em dispositivo ou emulador: TalkBack, contraste percebido, fontes ampliadas, densidades, telas pequenas e grandes, rotação, teclado numérico, gesto de deslizar, confirmação de cópia audível e preferências após encerrar o processo;
- §8 — operação sem rede em aparelho;
- §9 — build Android de produção, AAB e teste manual em emulador ou aparelho;
- a cobertura dos glifos sobrescritos da notação científica pela fonte do Android (T-016);
- a conferência do manifesto mesclado depois de um novo `prebuild` (P-017).

Os itens de §9 que dependem de build seguem bloqueados por P-017.

## 15. Estado da integração nativa — GitHub Codespaces (2026-12-11)

`prebuild`, build Debug e auditoria do manifesto mesclado foram executados no GitHub Codespaces. **Isto não é a Fase 5** e não autoriza publicação. Evidências completas em `.ai/specs/TECHNICAL.md` §19.

### 15.1 Comandos executados

| Comando | Resultado |
|---|---|
| `npx expo prebuild --platform android` | exit 0, 9 s, `package.json` inalterado |
| `./gradlew help` | versões efetivas: buildTools 37.0.0, minSdk 24, compileSdk 37, targetSdk 36, ndk 27.1.12297006, kotlin 2.2.10, ksp 2.2.10-2.0.2 |
| `./gradlew :app:assembleDebug -PreactNativeArchitectures=arm64-v8a --max-workers=2 --console=plain` | **`BUILD SUCCESSFUL`** na 3ª tentativa, exit 0, 14m19s |
| `./gradlew :app:processReleaseManifest` | exit 0, 1m34s — manifesto mesclado de release para auditoria |
| `npm run typecheck` (`tsc --noEmit`) | sem erros |
| `npm run lint` (`expo lint`) | sem erros |
| `npm test` (`jest`) | **24 suítes, 253 testes, todos passando** (12,3 s) |
| `npx expo install --check` | *Dependencies are up to date* |

### 15.2 O que passou a estar verificado

- **P-017 — resolvida no escopo Debug/arm64-v8a.** Os seis módulos nativos das Fases 2 e 3 entram no build por autolinking e o APK é gerado.
- **Efeitos dos config plugins, observados em manifesto gerado** (antes só lidos no código do plugin): `|locale|layoutDirection` em `android:configChanges`, `expo_system_ui_user_interface_style=automatic`, `supportsRtl=true`, ausência de `localeConfig`.
- **Permissões efetivas** nos manifestos mesclados das duas variantes: idênticas a §14.8.3. `INTERNET`, `VIBRATE`, `READ_EXTERNAL_STORAGE` e `WRITE_EXTERNAL_STORAGE` ausentes nas duas; `SYSTEM_ALERT_WINDOW` e `ACCESS_LOCAL_NETWORK` apenas em `debug`; `allowBackup=false` nas duas.
- **Artefato**: APK `arm64-v8a` somente, 24 bibliotecas nativas, `unzip -t` sem erro, `applicationId`/versão/SDKs/`allowBackup` lidos do próprio APK.

### 15.3 O que segue **não** verificado

Nada abaixo pode ser declarado como atendido.

- **§7 — execução em dispositivo ou emulador:** TalkBack, contraste percebido, fontes ampliadas, densidades, telas pequenas e grandes, rotação, teclado numérico, gesto de deslizar do bottom sheet, anúncio da confirmação de cópia e preferências após encerrar o processo. O APK **não foi instalado nem executado**.
- **§8 — operação sem rede em aparelho.**
- **§9 — build de produção (release) e AAB:** não executados; a etapa os proíbe. O build validado é **Debug**.
- **Tema claro e escuro em tela real** (herda `UI-011`).
- **Compatibilidade em execução do React Native Paper 5.15.5** com RN 0.88.2 + New Architecture: o Paper não tem código nativo, então o build **não** a verifica; depende de execução.
- **Cobertura dos glifos sobrescritos da notação científica** pela fonte do Android (T-016).
- **Build de quatro ABIs neste ambiente** — não tentado, por limite da etapa e por inviabilidade com 2 vCPU e sem swap.

### 15.4 Riscos medidos que afetam a validação

- **Sem swap, 2 vCPU, ~1 GB de memória consumida pelo editor.** O build Debug de uma ABI **falhou duas vezes** com o daemon do Gradle sendo terminado (§19.7); a causa não foi estabelecida. O build de quatro ABIs **não é viável** neste ambiente.
- **Toolchain em `/tmp`, efêmera:** some em *rebuild* do Codespaces.

## 16. Medições de build no Codespaces (2026-12-11)

Complementa §15. Nenhuma linha de código foi alterada entre as medições; os números de §16 não substituem os de §15. Detalhamento e mapa de armazenamento em `.ai/specs/TECHNICAL.md` §20.

### 16.1 Comandos e resultados

Comando idêntico em todas as execuções: `./gradlew :app:assembleDebug -PreactNativeArchitectures=arm64-v8a --max-workers=2 --console=plain`.

| Execução | Natureza | Duração | Tarefas | Memória disp. mínima | Disco | Resultado |
|---|---|---:|---|---:|---:|---|
| Tentativa 1 | frio | 169 s | — | 980 MB | +2,0 GB | daemon terminado |
| Tentativa 2 | frio | 335 s | — | 1.007 MB | +0,2 GB | daemon terminado |
| Tentativa 3 | frio | 860 s | 328 (135 exec.) | 1.848 MB | −4,5 GB | `BUILD SUCCESSFUL` |
| Incremental 1 | sem alteração | **103 s** | 328 (21 exec., 307 up-to-date) | 3.727 MB | ~0 | `BUILD SUCCESSFUL` |
| Incremental 2 | sem alteração | **51 s** | 328 (21 exec., 307 up-to-date) | 3.519 MB | ~0 | `BUILD SUCCESSFUL` |

### 16.2 O que as medições incrementais estabelecem

- O build incremental **sem alteração de código** leva **51–103 s**, contra **860 s** do frio — fator de ~10×.
- Ele **não consome disco** (7.122 → 7.123 MB livres) e **não regera o APK**: tamanho (78.493.227 bytes), SHA-256 (`856783a5…bc6c`) e carimbo de tempo (21:52) permaneceram idênticos nas duas medições.
- **21 tarefas executam mesmo sem alteração** (verificação de versão do React Native e do Worklets, `preBuild`, `generateInlineModules`) — é o piso de qualquer invocação.
- As duas medições **concordam** em contagem de tarefas e ordem de grandeza da duração: o build é estável quando não há trabalho pendente.

### 16.3 O que **não** está estabelecido

- **Build após alteração em `src/` ou `app/`**: não medido. Recompila Kotlin/Java e reempacota, sem tocar no nativo — o tempo é desconhecido.
- **Build após `prebuild` ou `npm ci`**: não medido; é o caminho frio (§15.3), de ~14 min.
- **Recuperação após rebuild do Codespace**: não medida — exigiria reconstruir o ambiente. O que sobrevive a rebuild é inferido da documentação oficial, não observado (`TECHNICAL.md` §20.4).
- **Build de quatro ABIs**: não executado, por limite da etapa.
- **Validação em dispositivo ou emulador**: continua não executada. Nada de §15.3 mudou.

## 17. Procedimento de build e medições de referência

Regras permanentes em `CLAUDE.md` §8. Scripts em `TECHNICAL.md` §21. Esta seção é o procedimento operacional.

### 17.1 Preparação de sessão

```bash
# somente se a toolchain estiver ausente ou incompleta
bash scripts/setup-android-toolchain.sh --confirm-sdk-license

source /tmp/medida-toolchain/env.sh
bash scripts/verify-android-env.sh          # tratar qualquer [ERRO] antes de compilar
```

### 17.2 Build incremental (fluxo padrão)

```bash
cd android
./gradlew :app:assembleDebug -PreactNativeArchitectures=arm64-v8a --max-workers=2 --console=plain
```

Antes: confirmar que não há build ativo e registrar memória e disco. **Não** executar `./gradlew --stop` com daemons saudáveis.

Registrar, ao final: duração, tarefas executadas e UP-TO-DATE, tamanho do APK, disco antes/depois e memória mínima disponível.

### 17.3 Medições de referência (Codespaces, 2026-12-11)

| Natureza | Duração | Tarefas | Memória disp. mínima | Disco |
|---|---:|---|---:|---:|
| **Frio** — uma ABI, tudo do zero | **860 s** | 328 (135 exec.) | 1.848 MB | −4,5 GB |
| **Incremental** — sem alteração | **103 s** | 328 (21 exec., 307 up-to-date) | 3.727 MB | ~0 |
| **Incremental** — sem alteração (repetição) | **51 s** | 328 (21 exec., 307 up-to-date) | 3.519 MB | ~0 |

O incremental **não regera o APK** quando nada muda: tamanho, SHA-256 e carimbo de tempo permanecem idênticos. **21 tarefas executam sempre** — é o piso de qualquer invocação.

### 17.4 Build frio (excepcional)

Só após confirmar a necessidade e identificar qual operação invalidou os caches. Antes de iniciar: espaço, memória, ausência de build ativo, e `./gradlew --stop` **se** não houver build ativo e houver motivo. Durante: monitorar memória e `/proc/pressure/memory`; se a memória disponível se aproximar de 1 GB, avaliar interrupção controlada e preservar os logs. Depois: validar o artefato (código de saída, `unzip -t`, ABIs, identificador, tamanho, SHA-256).

**Não atribuir falhas a OOM sem evidência** — ver `TECHNICAL.md` §19.7.

### 17.5 Limites destas medições

- Build após alteração em `src/`/`app/`: **não medido**.
- Recuperação após rebuild do Codespaces: **não medida**.
- Build de quatro ABIs: **não executado** neste ambiente.
- Validação em dispositivo ou emulador: **não executada**.
- Os números valem para este Codespace (`basicLinux32gb`). Não extrapolar para outra máquina.
