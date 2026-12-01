# Relatório da migração funcional para a interface moderna

Em 30/11/2026, a versão moderna compilou e passou nos **32 de 32 casos de aceitação** em ambientes isolados. A referência clássica registrava 32 de 32 aprovados no commit `830c8c1`. As alterações partiram de `507f9ec`, na branch `feature/sistema-folha-pagamento`, e foram aplicadas apenas no diretório moderno.

## Análise comparativa

O histórico entre `507f9ec` e `830c8c1` contém dois commits. `f728e34` adicionou os controles da interface clássica e corrigiu a resolução DNS do proxy. `830c8c1` documentou os resultados de aceitação e acrescentou as suítes automatizadas. A comparação dos arquivos de backend, Compose, manifesto e lockfile do frontend, configuração do Vite, cliente HTTP, formulário de cadastro e utilitários de remuneração foi vazia entre esses commits.

| Área | Diferença funcional | Aplicação na versão moderna |
|---|---|---|
| Grade e navegação | Seleção de um colaborador e comandos associados ao registro | Seleção por clique ou por controle de rádio com nome acessível. A barra contextual reúne detalhes, edição, exclusão e folha individual. Os atalhos por linha e os botões de emissão da versão moderna continuam disponíveis. |
| Exclusão | Confirmação integrada à aplicação, com cancelamento | Diálogo nativo com rótulos acessíveis, foco inicial em Cancelar, suporte a Escape e restauração de foco. |
| Estado | Contagem de registros, usuário e estado da operação | Barra inferior responsiva com quantidade filtrada e total, usuário e mensagens de andamento ou conclusão. |
| Relatórios | Cabeçalhos associados às colunas e alinhamento de moeda | Identificação semântica e alinhamento numérico. As ações de voltar e imprimir permanecem no cabeçalho moderno. |
| Operação | O proxy antigo guardava o endereço do backend após troca de contêiner | Nginx atualiza o endereço pelo DNS interno do Docker. A API voltou a responder após a recriação isolada do backend, com o frontend em execução. |
| Backend e dados | Autenticação, CSRF, validações, cálculo, persistência e estrutura do banco já eram equivalentes | Reutilizados como estavam. A migração usa o mesmo esquema e as mesmas dependências do projeto. |
| Qualidade | A edição clássica acrescentou automação de interface, persistência, compatibilidade e desempenho | As suítes foram adaptadas aos controles modernos. CT018 passou a verificar especificamente a atualização inválida de P001 e os valores preservados. |

A tipografia Segoe UI com fallback de sistema, a paleta azul e branca, os painéis, a largura centralizada, o login e os controles modernos foram preservados. Os menus e ícones de desktop clássico correspondem a uma apresentação diferente dos mesmos comandos. Na edição moderna, os atalhos usam a barra contextual e os botões das seções. As verificações de compatibilidade também conferiram a declaração de fonte, o estado de sessão e a rolagem da tabela contida no painel a 390 px, sem rolagem horizontal da página.

## Arquivos alterados

| Arquivo | Alteração |
|---|---|
| `frontend/src/main.jsx` | Seleção da grade, ações contextuais, integração do diálogo, barra de status e semântica da tabela. |
| `frontend/src/components/ConfirmarExclusao.jsx` | Novo diálogo de exclusão. |
| `frontend/src/components/Folha.jsx` | Associação entre título e tabela, escopo dos cabeçalhos e formatação visual de valores. |
| `frontend/src/styles.css` | Estilos modernos para a seleção, a barra de ações, o diálogo e a barra de status. |
| `frontend/nginx.conf` | Resolução dinâmica do endereço do backend. |
| `frontend/test/api.mjs` | Asserções específicas para reprovação de alteração e preservação de P001. |
| `frontend/test/interface.mjs` | Suíte de autenticação, validação, exclusão, grade e emissão no Chrome. |
| `frontend/test/operacao.mjs` | Suíte de persistência após reinicialização e medição de desempenho. |
| `frontend/test/compatibilidade.mjs` | Suíte de Chrome e Firefox, com checagens do layout responsivo. |
| `README.md` | Instruções das suítes e referência ao relatório. |
| `doc/relatorio-migracao-moderna.md` | Análise, evidências e resultados da migração. |

## Resultados individuais

O [plano de testes](../01_Requisitos/requisitos.md#88-especificação-de-casos-de-teste) define os cenários de referência. O backend passou em **7 testes JUnit**, a suíte agregada de API passou com MySQL, e a suíte de interface verificou **19 casos**, com sobreposição aos casos da API. A API e o build do frontend foram executados em projetos Docker temporários com porta 18082, redes, credenciais fictícias e volumes dedicados. Os volumes temporários foram removidos ao final.

| Caso | Resultado | Evidência |
|---|---|---|
| CT001 | Aprovado | Login válido liberou as operações administrativas. |
| CT002 | Aprovado | Senha incorreta exibiu mensagem no Chrome e manteve a consulta protegida bloqueada. |
| CT003 | Aprovado | Sem sessão, a interface exigiu login e a API recusou consulta e criação, inclusive com CSRF válido. O banco permaneceu vazio. |
| CT004 | Aprovado | Cadastro padrão retornou R$ 2.000,00. |
| CT005 | Aprovado | Cadastro comissionado retornou R$ 3.000,00. |
| CT006 | Aprovado | Cadastro por produção retornou R$ 2.000,00. |
| CT007 | Aprovado | A duplicidade de P001 foi indicada e o cadastro original foi preservado. |
| CT008 | Aprovado | Nome vazio foi sinalizado no formulário e rejeitado pela API. |
| CT009 | Aprovado | Salário negativo foi sinalizado e rejeitado. A contagem de registros permaneceu igual. |
| CT010 | Aprovado | Salário base zero foi aceito e retornou R$ 0,00. |
| CT011 | Aprovado | Venda negativa foi sinalizada e rejeitada. |
| CT012 | Aprovado | Comissões de −0,01% e 100,01% foram sinalizadas e rejeitadas. |
| CT013 | Aprovado | Comissões de 0% e 100% retornaram R$ 2.000,00 e R$ 12.000,00. |
| CT014 | Aprovado | A comissão omitida aplicou 5%, com salário final de R$ 2.500,00. |
| CT015 | Aprovado | Quantidade negativa foi sinalizada e rejeitada. |
| CT016 | Aprovado | Valor unitário negativo foi sinalizado e rejeitado. |
| CT017 | Aprovado | A alteração das vendas de Bruno de R$ 10.000,00 para R$ 20.000,00 elevou a remuneração para R$ 4.000,00. |
| CT018 | Aprovado | A alteração inválida de P001 retornou 400. O salário base e o final foram consultados novamente e permaneceram em R$ 2.000,00. |
| CT019 | Aprovado | Cancelar a exclusão de P001 preservou a linha na grade e o registro na API. |
| CT020 | Aprovado | Confirmar a exclusão retirou P001 da grade e da folha seguinte. |
| CT021 | Aprovado | A grade exibiu as três matrículas, nomes, categorias, salários base e salários finais esperados. |
| CT022 | Aprovado | Ana e C001 foram localizados separadamente pelos campos de nome e matrícula. |
| CT023 | Aprovado | X999 retornou lista vazia e mensagem de ausência de resultados. |
| CT024 | Aprovado | As três categorias filtraram somente suas respectivas matrículas. |
| CT025 | Aprovado | A ordem crescente por nome, matrícula e salário foi conferida, incluindo o empate salarial. |
| CT026 | Aprovado | Os insumos de cálculo e os adicionais de R$ 1.000,00 e R$ 500,00 apareceram no detalhamento. |
| CT027 | Aprovado | A folha individual exibiu somente C001, com nome, categoria e R$ 3.000,00. |
| CT028 | Aprovado | A folha consolidada exibiu uma linha por matrícula. Folha e resumo exibiram R$ 7.000,00. |
| CT029 | Aprovado | Após reiniciar e depois recriar o backend, P001 manteve o salário base e o final de R$ 2.500,00. |
| CT030 | Aprovado | Quantidade zero e valor unitário zero mantiveram o salário em R$ 1.500,00. |
| CT031 | Aprovado | Login, cadastro, consulta e folha individual passaram nas quatro combinações da matriz. |
| CT032 | Aprovado | As 90 operações responderam corretamente. Cada grupo de 30 ficou integralmente abaixo de 2 segundos. |

## Compatibilidade e desempenho

Os navegadores executaram a mesma sequência de login, cadastro, consulta e validação do valor de uma folha individual. O Ubuntu foi executado em contêiner. O Firefox foi fornecido pelo Playwright 1.58.2. Os navegadores foram executados em modo headless.

| Sistema | Navegador | Versão | Resultado |
|---|---|---|---|
| Windows build 26300 | Chrome | 158.0.8127.37 | Aprovado |
| Windows build 26300 | Firefox | 146.0.1 | Aprovado |
| Ubuntu 24.04.3 LTS | Chrome | 158.0.8127.88 | Aprovado |
| Ubuntu 24.04.3 LTS | Firefox | 146.0.1 | Aprovado |

O ensaio de desempenho usou o cliente Node.js 24.21.0 em Windows build 26300, na máquina Intel Core Ultra 5 235 com 31,5 GiB de RAM, com o servidor Java 21 e o MySQL 8.4 em Docker Desktop. A base cresceu de 1 a 31 colaboradores. A duração inclui a leitura da resposta completa. O cadastro inclui a solicitação do token CSRF e o cálculo usa a emissão de folha individual.

| Operação | Até 2 s | Mediana | P95 | Máximo |
|---|---:|---:|---:|---:|
| Cadastro | 30/30 | 13,7 ms | 18,2 ms | 99,5 ms |
| Consulta | 30/30 | 7,2 ms | 9,5 ms | 9,6 ms |
| Cálculo | 30/30 | 5,5 ms | 7,4 ms | 15,8 ms |

O resultado de desempenho se aplica ao cenário local descrito. A conferência do relatório impresso se limitou à folha na interface. O aceite formal da equipe continua sendo uma etapa de homologação.

## Integridade do diretório clássico

| Verificação | Antes e depois |
|---|---|
| Branch | `interface-classica` |
| HEAD | `830c8c1e0a95e95b749e41015b4731c1ac0ee818` |
| Estado Git | Limpo e sincronizado com a referência local `origin/interface-classica` |
| Inventário | 552 arquivos, incluindo ocultos, ignorados e metadados do Git |
| SHA-256 do inventário | `2717AD11949205B18A25EED7287EA4D47EC6474DEE7FA5EE8F75669E43B1AD6A` nas duas leituras |

O inventário inclui caminho relativo, tamanho, data de modificação e SHA-256 do conteúdo de cada arquivo. A versão clássica foi usada somente para leitura. Nenhum comando de execução foi direcionado aos seus contêineres ou banco. As alterações modernas permanecem na cópia de trabalho local.

## Validação complementar de matrícula e nome

Os casos CT033 e CT034 passaram na API com MySQL e na interface com Chrome, em uma instância descartável. Esta execução complementa os 32 casos da rodada de referência acima.

| Caso | Resultado | Evidência |
|---|---|---|
| CT033 | Aprovado | O formulário e a API rejeitaram `A12345`, `1234` e `1234567`. A API rejeitou alterações com esses formatos e com hífen, preservou o cadastro original e aceitou `123456` e uma matrícula de seis dígitos com zero à esquerda. |
| CT034 | Aprovado | O formulário sinalizou o nome com número. A API recusou o formato no cadastro e na alteração, preservou o cadastro original e aceitou João da Silva. |
