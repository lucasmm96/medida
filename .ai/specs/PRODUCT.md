# Especificação do produto — Medida

**Status:** escopo funcional inicial aprovado; itens explicitamente pendentes permanecem não aprovados.  
**Produto:** Medida  
**Plataforma inicial:** Android

## 1. Visão geral

Medida é um conversor de unidades simples, preciso, gratuito, sem anúncios e integralmente utilizável offline. Seu foco é converter valores entre unidades de uma mesma categoria com resposta imediata e interface simples.

Não fazem parte do produto: contas, login, backend, sincronização, histórico, favoritos, anúncios, compras internas ou serviços em segundo plano.

## 2. Público e distribuição

- Público geral.
- Distribuição pretendida pela Google Play.
- Nome exibido: **Medida**.
- Identificador Android aprovado: `io.github.lucasmm96.medida`.
- A disponibilidade do identificador no Google Play ainda deve ser confirmada ao criar o app no Play Console.

## 3. Categorias e unidades

| Categoria | Unidades disponíveis |
|---|---|
| Comprimento | milímetro (mm), centímetro (cm), metro (m), quilômetro (km), polegada (in), pé (ft), jarda (yd), milha (mi) |
| Massa | miligrama (mg), grama (g), quilograma (kg), tonelada métrica (t), onça (oz), libra (lb) |
| Temperatura | Celsius (°C), Fahrenheit (°F), Kelvin (K) |
| Volume | mililitro (ml), litro (L), metro cúbico (m³), galão americano (gal), onça fluida americana (fl oz) |
| Velocidade | metro por segundo (m/s), quilômetro por hora (km/h), milha por hora (mph), nó (kn) |
| Área | milímetro quadrado (mm²), centímetro quadrado (cm²), metro quadrado (m²), quilômetro quadrado (km²), hectare (ha), acre, pé quadrado (ft²) |

Os qualificadores “americano” de galão e onça fluida são parte da definição das unidades; não substituir por unidades imperiais ou britânicas.

## 4. Pares padrão e estado inicial

| Categoria | Origem padrão | Destino padrão |
|---|---|---|
| Comprimento | Metro (m) | Pé (ft) |
| Massa | Quilograma (kg) | Libra (lb) |
| Temperatura | Celsius (°C) | Fahrenheit (°F) |
| Volume | Litro (L) | Galão americano (gal) |
| Velocidade | Quilômetro por hora (km/h) | Milha por hora (mph) |
| Área | Metro quadrado (m²) | Pé quadrado (ft²) |

Ao abrir ou reiniciar o aplicativo:
- categoria inicial: Comprimento;
- origem: Metro;
- destino: Pé;
- campos sem valor;
- não restaurar conversões anteriores.

## 5. Tela principal e interação

### 5.1 Layout e hierarquia

- Interface minimalista baseada em Material Design 3.
- Identidade visual azul.
- Categorias apresentadas em grade de cartões com ícones.
- Resultado visualmente destacado, com fonte maior que a origem.
- Campos de origem e destino com ação para inverter.
- Tela deve adaptar-se a diferentes dimensões, densidades e orientação.

A composição visual exata, espaçamentos, ícones finais e detalhes de acabamento ainda podem ser refinados sem alterar os comportamentos aprovados.

### 5.2 Entrada e conversão

- Teclado numérico nativo do Android.
- Somente o campo de origem é editável.
- Destino é somente leitura.
- Converter instantaneamente durante a digitação.
- Campo vazio não mostra zero artificial nem resultado.
- Entradas incompletas, como `-` ou separador decimal isolado, aguardam finalização e não geram resultado.
- Texto inválido não deve ser convertido; apresentar erro discreto, sem modal.
- Valores negativos são permitidos somente na categoria Temperatura.
- Temperatura não pode ficar abaixo do zero absoluto.
- Se o teclado não oferecer sinal negativo, disponibilizar controle `+/−` junto ao campo de temperatura.
- Colagem aceita números com separador de milhar, interpretados segundo a localidade ativa.
- Não tentar adivinhar uma localidade alternativa para interpretar texto colado.
- Zeros à esquerda são mantidos durante a digitação e normalizados ao perder foco.
- Conversões de uma unidade para ela mesma preservam o valor.
- Resultados não finitos ou fora dos limites suportados devem ser sinalizados; nunca apresentar `NaN` ou infinito.

### 5.3 Mudança de categoria

Ao selecionar outra categoria:
- preservar o conteúdo numérico/textual atualmente digitado;
- carregar o par padrão da nova categoria;
- reinterpretar o valor preservado na unidade de origem padrão da nova categoria;
- não tentar converter semanticamente a grandeza anterior para a nova categoria.

### 5.4 Seleção de unidade

- Abrir em bottom sheet.
- Exibir nome completo e símbolo.
- Destacar a unidade atualmente selecionada.
- Fechar ao tocar fora ou deslizar para baixo.
- Permitir rolagem quando necessário.
- Não oferecer pesquisa.
- Mostrar somente unidades da categoria atual.
- Selecionar uma unidade fecha o bottom sheet e recalcula o resultado.

### 5.5 Inverter

- Trocar as unidades de origem e destino.
- O valor apresentado no resultado passa a ser o novo valor de origem.
- Usar o número apresentado/arredondado, não o valor interno de maior precisão.
- Atualizar a conversão após a inversão.

### 5.6 Limpar e copiar

- Limpar apaga origem e resultado.
- Copiar inclui número e unidade, por exemplo `328,084 ft`.
- Mostrar confirmação discreta após copiar.

## 6. Precisão e apresentação numérica

- Exibir até 8 algarismos significativos.
- Remover zeros decimais desnecessários.
- Não exibir casas decimais inúteis em inteiros.
- Não arredondar valores intermediários; arredondar somente para apresentação.
- Usar notação científica para valores não nulos menores que `10⁻⁶` ou maiores/iguais a `10¹²`.
- Separadores conforme idioma ativo:
  - pt-BR: `1.234,56`
  - en: `1,234.56`
- O cálculo interno deve manter precisão suficiente para evitar arredondamentos sucessivos na cadeia de conversão.
- A implementação deve validar resultados finitos e limites físicos.

A estratégia exata para parsing, arredondamento decimal e limites numéricos deve ser detalhada e validada na etapa técnica/matemática antes de ser considerada fechada.

## 7. Idioma e tema

### 7.1 Idioma

Opções:
- `system`: acompanhar idioma do Android;
- `pt-BR`: português do Brasil;
- `en`: inglês.

Idioma inicial: automático (`system`).

Quando o idioma for alterado:
- preservar valor numérico e unidades selecionadas;
- atualizar somente a formatação e os textos;
- não alterar o significado da conversão.

Exemplo: `1.234,56 m` em pt-BR deve ser apresentado como `1,234.56 m` em inglês, mantendo o mesmo valor.

### 7.2 Tema

Opções:
- `system`: acompanhar tema do Android;
- `light`: claro;
- `dark`: escuro.

Tema inicial: automático (`system`).

### 7.3 Persistência

Persistir localmente somente:
- preferência de tema;
- preferência de idioma.

Não persistir:
- valores digitados;
- categoria;
- unidades escolhidas;
- conversões ou resultados.

Preferências devem ser carregadas antes da tela principal, sempre que possível. Se o armazenamento falhar, o aplicativo deve continuar com configurações automáticas, sem travar.

## 8. Configurações

Tela separada, simples, contendo:
- Aparência: tema automático/claro/escuro;
- Idioma: automático/português/inglês;
- Sobre: versão, política de privacidade e licenças open source.

Ao voltar das configurações, preservar o estado temporário da conversão que estava aberto.

## 9. Identidade visual e acessibilidade

- Minimalista, azul, Material Design 3.
- Resultado em destaque.
- Tipografia padrão Android/Material 3; não adicionar fonte externa sem aprovação.
- Preferir números tabulares.
- Suportar tema claro e escuro com paletas próprias.
- Adaptar-se a tamanhos de tela, densidades e orientação.
- Considerar fontes ampliadas, TalkBack, contraste e alvos de toque acessíveis.
- Ícone conceitual aprovado: setas de conversão formando símbolo geométrico minimalista.
- Paleta inicial sugerida, ainda não final:
  - primário `#2456A6`;
  - container `#DCE8FF`;
  - primário escuro `#183D78`.
- Rascunhos visuais anteriores são referências ilustrativas, não especificações finais de pixel.

## 10. Privacidade, rede e permissões

- Aplicativo deve funcionar integralmente offline.
- Não realizar comunicação de rede em tempo de execução.
- Não incluir backend, analytics, publicidade, telemetria ou coleta intencional de dados.
- Não implementar serviços em segundo plano.
- Não solicitar permissões que não sejam necessárias às funções aprovadas.
- Verificar o Manifest final e dependências transitivas; a presença técnica de uma permissão de rede no manifesto não autoriza realizar chamadas de rede.
- Política de privacidade e declarações da Google Play devem refletir o comportamento efetivamente implementado.

## 11. Requisitos Android e publicação

- Android mínimo: Android 7.0 / API 24.
- Orientação: retrato prioritário, mas paisagem permitida.
- Formato de publicação pretendido: Android App Bundle (AAB).
- Identificador: `io.github.lucasmm96.medida`.
- Requisitos atuais da Google Play e target SDK devem ser reconfirmados na preparação da publicação.
- Não declarar publicação concluída antes de validar build, testes, política de privacidade e Play Console.

## 12. Fora do escopo

- iOS como plataforma inicial.
- Backend ou banco de dados.
- Conta, login ou sincronização.
- Histórico e favoritos.
- Anúncios e compras internas.
- Analytics, telemetria ou coleta intencional de dados.
- Serviços em segundo plano.
- Conversões entre categorias diferentes.
