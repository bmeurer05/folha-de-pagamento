# Entregáveis de qualidade e operação — Folha de Pagamento

**Data do documento** 01 de dezembro de 2026

**Edição avaliada** `folha-de-pagamento-design-moderno`

## 6.1 Sistema implementado

O sistema Folha de Pagamento atende ao fluxo administrativo de login, cadastro, edição, exclusão com confirmação, consulta, cálculo da remuneração e emissão de folhas individual, consolidada e resumida. Os relatórios refletem os cadastros atuais e podem ser impressos ou salvos em PDF pelo navegador. O executável da entrega é a implantação via Docker Compose. A interface moderna é publicada em http://localhost:8081.

## 6.2 Código-fonte e banco

| Artefato | Local |
| --- | --- |
| Backend Java e testes JUnit | [backend](../05_Codigo_Fonte/backend) |
| Frontend React e suítes de integração | [frontend](../05_Codigo_Fonte/frontend) |
| Serviços, rede e volume | [compose.yaml](../05_Codigo_Fonte/compose.yaml) |
| Modelo de variáveis de ambiente | [.env.example](../05_Codigo_Fonte/.env.example) |
| Configuração da conexão e geração do esquema | [application.properties](../05_Codigo_Fonte/backend/src/main/resources/application.properties) |
| Script de referência para inicialização manual | [01_esquema_mysql.sql](../06_Banco_Dados/01_esquema_mysql.sql) |
| Instalação e execução das suítes | [README](../README.md) e manual abaixo |

No Compose, o MySQL cria o banco `folha` a partir de `MYSQL_DATABASE`. O Hibernate cria ou atualiza as tabelas a partir das entidades JPA. O script SQL fornece uma opção de criação inicial para uma instância MySQL 8.4 vazia. A implantação padrão já faz esse provisionamento automaticamente.

## 6.3 Testes unitários

A suíte original [RemuneracaoTest.java](../05_Codigo_Fonte/backend/src/test/java/com/meurer/folhapagamento/model/RemuneracaoTest.java) contém sete execuções JUnit.

| Grupo | Execuções | Verificação |
| --- | ---: | --- |
| Remuneração e totalização | 1 | Três categorias e total de R$ 7.000,00 |
| Comissão | 4 | Limites de 0% e 100% e arredondamento em torno de meio centavo |
| Produção | 2 | Quantidade zero e valor unitário zero mantêm o salário base |

O [relatório da migração](../04_Testes/relatorio-migracao-moderna.md#resultados-individuais) registra **7 de 7 aprovados** em 30/11/2026. Para reproduzir, execute `mvn test` no diretório `backend` com Java e Maven disponíveis. O Maven gera a saída detalhada em `target/surefire-reports/`. A execução de 01/12/2026 confirmou 7 testes aprovados, sem falhas, erros ou testes ignorados. Consulte a [saída do Surefire](../04_Testes/evidencias/testes-unitarios.txt). A reexecução para a entrega com `mvn verify` registrou 13 execuções JUnit. São 11 testes unitários e 2 testes de integração MVC com repositório simulado. Somente os unitários cobriram 59,5% das linhas (66/111) e ficaram abaixo de 80%. Com a integração MVC, a cobertura sobre o mesmo código Java de produção foi a seguinte. Linhas 95,5% (106/111). Instruções 96,5% (546/566). Ramos 81,2% (13/16). A cobertura combinada ultrapassou a meta de 80% de linhas. Consulte o [relatório combinado](../04_Testes/cobertura-jacoco/index.html), o [relatório dos unitários](../04_Testes/cobertura-somente-unitarios/index.html) e as [saídas do Surefire](../04_Testes/execucao-unitaria).

## 6.4 Testes de integração

| Suíte | Integração verificada | Resultado registrado |
| --- | --- | --- |
| [api.mjs](../05_Codigo_Fonte/frontend/test/api.mjs) | HTTP, sessão, CSRF, validação, JPA/MySQL, manutenção e emissão | Suíte aprovada com banco dedicado. Inclui os casos complementares de matrícula e nome. |
| [interface.mjs](../05_Codigo_Fonte/frontend/test/interface.mjs) | Chrome, formulário, grade, confirmação, API e geração de folha | Rodada de referência cobriu 19 casos. A validação complementar passou no Chrome. |
| [operacao.mjs](../05_Codigo_Fonte/frontend/test/operacao.mjs) | API, backend reiniciado e recriado, banco persistente e medições de resposta | Registro de R$ 2.500,00 preservado. As 90 operações ficaram abaixo de 2 segundos, tanto no histórico quanto na nova execução. |
| [compatibilidade.mjs](../05_Codigo_Fonte/frontend/test/compatibilidade.mjs) | Navegador, proxy, API e banco no fluxo de login até emissão | Chrome e Firefox passaram em Windows e Ubuntu, em quatro combinações. |

Execute as suítes em instância com banco descartável e use as variáveis e comandos do [README](../README.md#regras-e-validação). Com a instância isolada configurada, a suíte de API pode ser executada com `node --test frontend/test/api.mjs` na raiz da edição. A execução automatizada verificou a visualização da folha. O funcionamento da impressão e da opção de salvar em PDF pelo navegador foi confirmado pelo usuário em 01/12/2026.

A suíte JUnit `PagamentoWebTest` integra Spring MVC, validação, autenticação, sessão, tratamento de erros e regras de negócio com repositório simulado. Na reexecução de ponta a ponta, a aplicação compilada foi servida pelo Vite Preview no Linux com JDK 21, Node.js 24 e MariaDB 10.11.18 descartável. Confira as saídas da [API](../04_Testes/evidencias/reexecucao-api.txt), da [interface no Chromium](../04_Testes/evidencias/reexecucao-interface.txt) e da [persistência e desempenho](../04_Testes/evidencias/reexecucao-operacao.txt). O histórico de MySQL, Docker Compose e compatibilidade Windows/Linux consta do [relatório de migração](../04_Testes/relatorio-migracao-moderna.md).

## 6.5 Testes de aceitação

Os resultados abaixo vêm do [relatório de execução](../04_Testes/relatorio-migracao-moderna.md). CT001–CT032 correspondem à rodada de 30/11/2026. CT033 e CT034 correspondem à validação complementar. Parte da rodada de referência usou matrículas alfanuméricas de teste, como P001 e C001. Essas entradas foram substituídas por matrículas de seis dígitos na especificação atual. A tabela conserva os valores observados no relato, e os resultados das duas rodadas devem ser considerados ao avaliar a versão final.

| ID | Cenário | Resultado esperado | Resultado obtido | Situação |
| --- | --- | --- | --- | --- |
| CT001 | Login válido — RF016, RNF010 | Autenticação aceita e funcionalidades administrativas acessíveis. | Login válido liberou as operações administrativas. | Aprovado no relato |
| CT002 | Login inválido — RF016, RNF010 | Login recusado e acesso administrativo bloqueado. | Senha incorreta exibiu mensagem no Chrome e manteve a consulta protegida bloqueada. | Aprovado no relato |
| CT003 | Acesso direto sem autenticação — RNF010 | Interface exige autenticação; API rejeita a operação; nenhum registro criado. | Sem sessão, a interface exigiu login e a API recusou consulta e criação, inclusive com CSRF válido. O banco permaneceu vazio. | Aprovado no relato |
| CT004 | Cadastro padrão — RF001, RF004, RN010 | Registro salvo com os dados informados e remuneração de R$ 2.000,00. | Cadastro padrão retornou R$ 2.000,00. | Aprovado no relato |
| CT005 | Cadastro comissionado — RF005, RF011, RN011 | Registro salvo e remuneração de R$ 3.000,00. | Cadastro comissionado retornou R$ 3.000,00. | Aprovado no relato |
| CT006 | Cadastro por produção — RF006, RF011, RN012 | Registro salvo e remuneração de R$ 2.000,00. | Cadastro por produção retornou R$ 2.000,00. | Aprovado no relato |
| CT007 | Matrícula duplicada — RN001, RNF002, RNF007 | Operação rejeitada; registro original preservado; mensagem informa duplicidade. | A duplicidade de P001 foi indicada e o cadastro original foi preservado. | Aprovado no relato |
| CT008 | Nome obrigatório — RN002, RNF002 | Cadastro rejeitado e campo obrigatório indicado. | Nome vazio foi sinalizado no formulário e rejeitado pela API. | Aprovado no relato |
| CT009 | Salário negativo — RN003, RNF002 | Operação rejeitada e nenhum registro criado. | Salário negativo foi sinalizado e rejeitado. A contagem de registros permaneceu igual. | Aprovado no relato |
| CT010 | Salário zero — RN003, RN010 | Cadastro aceito e remuneração de R$ 0,00. | Salário base zero foi aceito e retornou R$ 0,00. | Aprovado no relato |
| CT011 | Vendas negativas — RN004 | Operação rejeitada e valor de vendas sinalizado. | Venda negativa foi sinalizada e rejeitada. | Aprovado no relato |
| CT012 | Comissão fora da faixa — RN005 | As duas tentativas são rejeitadas e não persistem. | Comissões de −0,01% e 100,01% foram sinalizadas e rejeitadas. | Aprovado no relato |
| CT013 | Limites válidos da comissão — RN005, RN011 | Ambas aceitas; remunerações de R$ 2.000,00 e R$ 12.000,00. | Comissões de 0% e 100% retornaram R$ 2.000,00 e R$ 12.000,00. | Aprovado no relato |
| CT014 | Comissão padrão — RF005, RN009, RN011 | Sistema atribui 5% e calcula R$ 2.500,00. | A comissão omitida aplicou 5%, com salário final de R$ 2.500,00. | Aprovado no relato |
| CT015 | Quantidade negativa — RN006 | Operação rejeitada e quantidade sinalizada. | Quantidade negativa foi sinalizada e rejeitada. | Aprovado no relato |
| CT016 | Valor unitário negativo — RN007 | Operação rejeitada e valor sinalizado. | Valor unitário negativo foi sinalizado e rejeitado. | Aprovado no relato |
| CT017 | Alteração e recálculo — RF002, RF011 | Dados persistidos e remuneração recalculada para R$ 4.000,00. | A alteração das vendas de Bruno de R$ 10.000,00 para R$ 20.000,00 elevou a remuneração para R$ 4.000,00. | Aprovado no relato |
| CT018 | Validação na alteração — RF002, RN003, RNF007 | Alteração rejeitada; base anterior de R$ 2.000,00 preservada. | A alteração inválida de P001 retornou 400. O salário base e o final foram consultados novamente e permaneceram em R$ 2.000,00. | Aprovado no relato |
| CT019 | Cancelamento da exclusão — RF003 | Colaborador permanece cadastrado e aparece na consulta. | Cancelar a exclusão de P001 preservou a linha na grade e o registro na API. | Aprovado no relato |
| CT020 | Exclusão confirmada — RF002, RF003 | Registro excluído e ausente da lista e da folha atual gerada posteriormente. | Confirmar a exclusão retirou P001 da grade e da folha seguinte. | Aprovado no relato |
| CT021 | Listagem — RF007 | Os três aparecem com dados cadastrais e remuneratórios corretos. | A grade exibiu as três matrículas, nomes, categorias, salários base e salários finais esperados. | Aprovado no relato |
| CT022 | Pesquisa por nome e matrícula — RF008 | Cada busca retorna o colaborador correspondente. | Ana e C001 foram localizados separadamente pelos campos de nome e matrícula. | Aprovado no relato |
| CT023 | Pesquisa sem resultados — RF008, RNF001 | Lista sem resultados e mensagem compreensível, sem erro de aplicação. | X999 retornou lista vazia e mensagem de ausência de resultados. | Aprovado no relato |
| CT024 | Filtro por categoria — RF009 | Em cada seleção aparecem apenas os colaboradores da categoria escolhida. | As três categorias filtraram somente suas respectivas matrículas. | Aprovado no relato |
| CT025 | Ordenação — RF010 | Nome e matrícula seguem a ordem correspondente; salário segue ordem numérica, mantendo empates sem exigir desempate não especificado. | A ordem crescente por nome, matrícula e salário foi conferida, incluindo o empate salarial. | Aprovado no relato |
| CT026 | Detalhamento da remuneração — RF012 | 010001 mostra base 2.000, vendas 10.000, comissão 10%, adicional 1.000 e total 3.000; 030001 mostra base 1.500, quantidade 100, valor 5, adicional 500 e total 2.000. | Os insumos de cálculo e os adicionais de R$ 1.000,00 e R$ 500,00 apareceram no detalhamento. | Aprovado no relato |
| CT027 | Folha individual — RF013, RF014 | Documento ou visualização apresenta apenas 010001, com matrícula, nome, categoria e remuneração de R$ 3.000,00. | A folha individual exibiu somente C001, com nome, categoria e R$ 3.000,00. | Aprovado no relato |
| CT028 | Folha consolidada e resumo — RF013–RF015 | Os três registros são apresentados uma vez cada; folha e resumo totalizam R$ 7.000,00. | A folha consolidada exibiu uma linha por matrícula. Folha e resumo exibiram R$ 7.000,00. | Aprovado no relato |
| CT029 | Persistência após reinicialização — RNF003, RNF007 | Dados permanecem disponíveis e remuneração é de R$ 2.500,00. | Após reiniciar e depois recriar o backend, P001 manteve o salário base e o final de R$ 2.500,00. | Aprovado no relato |
| CT030 | Produção sem adicional — RN006, RN007, RN012 | Ambos aceitos e com remuneração de R$ 1.500,00. | Quantidade zero e valor unitário zero mantiveram o salário em R$ 1.500,00. | Aprovado no relato |
| CT031 | Compatibilidade dos fluxos — RNF009 | Fluxos concluídos, sem falhas que impeçam o uso; versões e evidências registradas por combinação. | Login, cadastro, consulta e folha individual passaram nas quatro combinações da matriz. | Aprovado no relato |
| CT032 | Tempo de resposta — RNF005 | Em cada operação, pelo menos 29 das 30 medições ficam em até 2 segundos. Nenhuma resposta incorreta. Meta sujeita à confirmação da equipe. | As 90 operações responderam corretamente. Cada grupo de 30 ficou integralmente abaixo de 2 segundos. | Aprovado no relato |
| CT033 | Formato da matrícula — RN013, RNF002 | Os formatos inválidos são rejeitados e o cadastro anterior permanece. As matrículas de seis dígitos são aceitas e os zeros iniciais são preservados. | O formulário e a API rejeitaram `A12345`, `1234` e `1234567`. A API rejeitou alterações com esses formatos e com hífen, preservou o cadastro original e aceitou `123456` e uma matrícula de seis dígitos com zero à esquerda. | Aprovado no relato |
| CT034 | Formato do nome — RN014, RNF002 | O nome com número é rejeitado e o cadastro anterior permanece. O nome com letras acentuadas e espaços é aceito. | O formulário sinalizou o nome com número. A API recusou o formato no cadastro e na alteração, preservou o cadastro original e aceitou João da Silva. | Aprovado no relato |

## 6.6 Registro de defeitos

Severidade e prioridade abaixo foram atribuídas nesta consolidação. O status reflete as correções e evidências registradas na documentação de migração.

| ID | Descrição | Severidade | Prioridade | Status | Solução aplicada e evidência |
| --- | --- | --- | --- | --- | --- |
| DEF-01 | O proxy mantinha o IP antigo do backend após a recriação do contêiner. | Alta | Alta | Corrigido | Nginx passou a atualizar o endereço via DNS do Docker. A API respondeu após a recriação do backend com o frontend em execução. |
| DEF-02 | A edição moderna precisava restringir a matrícula a seis dígitos e preservar zeros iniciais. | Média | Alta | Corrigido | Validação no formulário e na API, tratando matrícula como texto. CT033 verificou rejeição e preservação dos dados. |
| DEF-03 | Era necessário rejeitar nomes com números em cadastro e alteração. | Média | Média | Corrigido | Validação no formulário e na API. CT034 verificou rejeição de número e aceitação de letras acentuadas. |
| DEF-04 | A evidência da edição inválida precisava demonstrar que os dados anteriores permaneciam armazenados. | Baixa | Média | Corrigido | A suíte de API passou a consultar novamente o cadastro após o HTTP 400 e confirmou a base e o total originais em CT018. |
| DEF-05 | O teste de interface poderia escolher uma aba inicial diferente da de teste no Chromium. | Média | Alta | Corrigido | A suíte aguarda a aba `about:blank` e executa com a tela de primeiro uso desabilitada. Consulte a [reexecução](../04_Testes/evidencias/reexecucao-interface.txt). |
| DEF-06 | A auditoria do npm sinalizou uma vulnerabilidade de severidade alta no Vite 6.4.2, dependência de desenvolvimento. | Alta | Alta | Corrigido | Atualização para Vite 6.4.6, com [auditoria](../04_Testes/evidencias/auditoria-npm.txt) e [recompilação](../04_Testes/evidencias/build-frontend.txt). |

## 6.7 Métricas e indicadores

| Indicador | Resultado | Base |
| --- | --- | --- |
| Testes unitários | 11/11 aprovados | JUnit, incluindo cálculo e serviço com repositório simulado |
| Integração MVC | 2/2 aprovados | Spring MVC, segurança, regras e contratos da API |
| Cobertura só com testes unitários | 59,5% das linhas (66/111) | JaCoCo sobre o backend Java. Abaixo dos 80% recomendados. |
| Cobertura com unitários e integração MVC | Linhas 95,5% (106/111). Instruções 96,5% (546/566). Ramos 81,2% (13/16). | JaCoCo sobre o mesmo código. A cobertura combinada ultrapassou a meta de 80% de linhas. |
| Aceitação | 34/34 aprovados nos relatos | 32 da rodada de referência e 2 da validação complementar |
| Requisitos funcionais | 16/16 com evidência nos casos registrados | Matriz da seção 6.12 |
| Requisitos não funcionais | 7 com evidência de execução, 3 com avaliação qualitativa | Matriz da seção 6.12 |
| Defeitos e lacunas de verificação | 6 identificados e 6 tratados neste registro | Seção 6.6 |
| Compatibilidade | 4/4 combinações aprovadas | Windows e Ubuntu, Chrome e Firefox |
| Desempenho local | 90/90 operações abaixo de 2 s | 30 cadastros, 30 consultas e 30 cálculos |

No ensaio local, o P95 foi de **18,2 ms** para cadastro, **9,5 ms** para consulta e **7,4 ms** para cálculo. O cenário medido usou uma base de 1 a 31 colaboradores. Consulte o [ambiente do ensaio](../04_Testes/relatorio-migracao-moderna.md#compatibilidade-e-desempenho).

## 6.8 Relatório de revisão técnica

| Achado | Tratamento | Lição para a próxima revisão |
| --- | --- | --- |
| O endereço do backend podia mudar durante a operação. | Resolução dinâmica no proxy e teste de recriação. | Incluir recriação isolada de serviços no teste do ambiente. |
| As validações de matrícula e nome precisavam cobrir operações de cadastro e alteração. | Regras na interface e na API, com CT033 e CT034. | Verificar também os valores persistidos após uma rejeição. |
| A documentação histórica contém matrículas anteriores à regra de seis dígitos. | Registrada a diferença entre rodada de referência e validação complementar. | Vincular relatório, massa de teste e versão do código na mesma execução. |
| A cobertura precisava ser medida. | JaCoCo integrado ao Maven e relatório arquivado. | Acompanhar linhas e ramos a cada revisão. |
| A entrega ainda carece de aceite formal. | O [termo de homologação](../09_Homologacao/termo-de-homologacao.md) está disponível para assinatura. | Registrar a decisão e colher as assinaturas. |
| A suíte de interface selecionava a primeira aba devolvida pelo Chromium. | O teste passou a aguardar a aba de teste. | Identificar a aba pelo tipo e pela URL antes de navegar. |
| O npm sinalizou a versão do Vite na instalação. | A versão foi atualizada e a auditoria reexecutada. | Anexar a auditoria de dependências à evidência do build. |

## 6.9 Manual do usuário

### Instalação e configuração

1. Inicie o Docker com Compose. No Windows, inicie o Docker Desktop.
2. Abra um terminal na pasta `05_Codigo_Fonte`.
3. Copie `.env.example` para `.env` com `Copy-Item .env.example .env` no PowerShell ou `cp .env.example .env` no Linux. Preencha `ADMIN_PASSWORD` e `DB_PASSWORD` com senhas próprias. O usuário padrão é `admin`.
4. Execute `docker compose up --build -d` e abra http://localhost:8081.
5. Entre com o usuário e a senha administrativa. Para encerrar, use `docker compose down`. O volume do MySQL preserva os registros.

### Operação

1. Selecione **Novo colaborador**. Informe matrícula de seis dígitos, nome, categoria e salário base.
2. Para comissionado, informe o total de vendas e a comissão. O percentual omitido usa 5%, e 0% pode ser informado explicitamente. Para produção, informe a quantidade inteira e o valor por unidade.
3. Salve e confira o registro na grade. Pesquise por nome ou matrícula, filtre por categoria e ordene por nome, matrícula ou salário final.
4. Selecione um colaborador para abrir **Detalhes**, editar os dados ou excluir. A exclusão exige confirmação e afeta as próximas folhas emitidas.
5. Use **Sair** ao terminar.

### Geração de relatórios

Selecione um colaborador e escolha a folha individual para consultar os valores dele. Na seção de folha, use a emissão consolidada para listar todos os colaboradores ou o resumo para consultar o total. Na visualização, clique em **Imprimir** e selecione uma impressora ou a opção de salvar em PDF do navegador. Confira o total e o destino antes de confirmar.

## 6.10 Manual técnico

### Arquitetura

O navegador acessa a interface React servida pelo Nginx. O Nginx encaminha `/api` ao Spring Boot. A API usa Spring Security para sessão e CSRF, valida os dados antes da persistência, calcula remuneração no domínio Java e usa JPA/Hibernate para acessar o MySQL.

| Camada | Estrutura e dependências |
| --- | --- |
| Interface | `frontend/src/main.jsx`, `components/`, `services/api.js` e `formatos.js`. React 19.1, Vite 6.4.6 e Node.js 24 para build. |
| API | `controller/` expõe colaboradores, folhas, sessão e token CSRF. `config/` centraliza segurança. Spring Boot 3.5.16, Java 17 como alvo e Java 21 na imagem Docker. |
| Negócio | `model/Colaborador.java` e `model/Tipo.java` calculam o adicional. `service/` valida operações e totaliza a folha. |
| Persistência | `repository/` usa Spring Data JPA e MySQL Connector/J. MySQL 8.4 e volume nomeado `folha_mysql`. |

### Modelo de dados

A tabela `colaborador` tem chave primária `id` gerada pelo banco e restrição de unicidade para `matricula`. Nome, tipo e salário base são obrigatórios. `vendas` e `comissao` atendem à categoria comissionada. `quantidade` e `valor_unidade` atendem à categoria de produção. O salário final é calculado a partir dos dados armazenados. O adicional é arredondado a centavos com `HALF_UP` antes da totalização da folha.

| Ambiente | Conexão e arquivos |
| --- | --- |
| Compose | `jdbc:mysql://db:3306/folha`. Volume `folha_mysql` montado em `/var/lib/mysql`, com o diretório do banco em `/var/lib/mysql/folha`. |
| Desenvolvimento | Conexão padrão `jdbc:mysql://localhost:3306/folha`, configurável por `DB_URL`. |

### Manutenção

Para diagnosticar a execução, use `docker compose ps` e `docker compose logs backend db frontend` na pasta que contém o Compose. Para acessar o console SQL, use `docker compose exec db mysql -u folha -p folha` e informe `DB_PASSWORD` quando solicitado. Faça backup lógico antes de trocar o MySQL ou modificar o esquema. Preserve o volume ao atualizar a aplicação e valide a restauração em uma instância isolada. Para mudanças no cálculo, execute JUnit e as suítes de integração relacionadas antes de registrar a versão da entrega.

## 6.11 Termo de homologação

**Sistema** Folha de Pagamento — edição moderna

**Versão ou revisão avaliada** ________________________________________

**Representante do Departamento Pessoal** ____________________________

**Representante da equipe técnica** ___________________________________

**Data da homologação** ____/____/________

**Situação atual** Pendente de decisão e assinatura

Após conferir a versão indicada e as evidências deste documento, as partes declaram que o sistema foi avaliado quanto ao cadastro e à manutenção de colaboradores, à consulta, ao cálculo de remuneração, à emissão de folhas e à autenticação administrativa.

- [ ] Aprovado
- [ ] Aprovado com ressalvas registradas abaixo
- [ ] Reprovado

**Ressalvas e evidências anexadas** ____________________________________

**Assinatura do representante do Departamento Pessoal** ____________________

**Assinatura do representante da equipe técnica** __________________________

## 6.12 Relatório final de qualidade

### Matriz de rastreabilidade

| Requisito | Evidência | Situação |
| --- | --- | --- |
| RF001 Cadastro | CT004–CT006, CT033–CT034 | Evidenciado |
| RF002 Manutenção | CT017–CT018, CT020 | Evidenciado |
| RF003 Confirmação da exclusão | CT019–CT020 | Evidenciado |
| RF004 Categoria padrão | CT004, CT010 | Evidenciado |
| RF005 Categoria comissionada | CT005, CT013–CT014 | Evidenciado |
| RF006 Categoria produção | CT006, CT030 | Evidenciado |
| RF007 Listagem | CT021 | Evidenciado |
| RF008 Pesquisa | CT022–CT023 | Evidenciado |
| RF009 Filtro | CT024 | Evidenciado |
| RF010 Ordenação | CT025 | Evidenciado |
| RF011 Cálculo | CT005–CT006, CT017, CT030 e JUnit | Evidenciado |
| RF012 Detalhamento | CT026 | Evidenciado |
| RF013 Geração de folha | CT027–CT028 | Evidenciado |
| RF014 Emissão individual e consolidada | CT027–CT028 | Evidenciado na interface |
| RF015 Resumo | CT028 | Evidenciado |
| RF016 Autenticação | CT001–CT002 | Evidenciado |
| RNF001 Usabilidade | CT023, confirmação e navegação exercitadas no Chrome | Evidência qualitativa |
| RNF002 Validação | CT007–CT009, CT011–CT012, CT015–CT016, CT018, CT033–CT034 | Evidenciado |
| RNF003 Persistência | CT029 | Evidenciado |
| RNF004 Extensibilidade | Estratégias de cálculo em `Tipo.java` | Evidência qualitativa |
| RNF005 Desempenho | CT032 | Evidenciado no cenário local |
| RNF006 Confiabilidade dos cálculos | CT004–CT006, CT013–CT014, CT026, CT028, CT030 e JUnit | Evidenciado |
| RNF007 Integridade | CT007, CT018, CT020, CT029, CT033–CT034 | Evidenciado |
| RNF008 Manutenibilidade | Estrutura modular, testes e revisão técnica | Evidência qualitativa |
| RNF009 Compatibilidade | CT031 | Evidenciado na matriz registrada |
| RNF010 Acesso protegido | CT001–CT003 | Evidenciado |

| Regra de negócio | Evidência | Situação |
| --- | --- | --- |
| RN001 Matrícula única | CT007 | Evidenciada |
| RN002 Nome obrigatório | CT008 | Evidenciada |
| RN003 Salário base não negativo | CT009–CT010, CT018 | Evidenciada |
| RN004 Vendas não negativas | CT011 | Evidenciada |
| RN005 Comissão de 0% a 100% | CT012–CT013 | Evidenciada |
| RN006 Quantidade não negativa | CT015, CT030 | Evidenciada |
| RN007 Valor unitário não negativo | CT016, CT030 | Evidenciada |
| RN008 Cálculo automático | CT005–CT006, CT017 | Evidenciada |
| RN009 Comissão padrão | CT014 | Evidenciada |
| RN010 Remuneração padrão | CT004, CT010 | Evidenciada |
| RN011 Remuneração comissionada | CT005, CT013–CT014 | Evidenciada |
| RN012 Remuneração por produção | CT006, CT030 | Evidenciada |
| RN013 Matrícula com seis dígitos | CT033 | Evidenciada |
| RN014 Nome com letras e espaços | CT034 | Evidenciada |

Os procedimentos completos estão na [especificação](../01_Requisitos/requisitos.md#88-especificação-de-casos-de-teste). O repositório também contém [diagramas UML](../03_Projeto/plantUML) e o [plano de qualidade e testes](../01_Requisitos/requisitos.md#8-plano-de-garantia-de-qualidade-pgq).

### Conclusão

A entrega passou em 11 testes unitários, 2 de integração MVC e nas suítes locais de API e interface. Os ensaios com MariaDB descartável confirmaram persistência após reiniciar o backend e 90 de 90 operações em até 2 segundos. A cobertura de linhas do backend foi de 59,5% com os unitários e 95,5% (106/111) na medição combinada. Os 34 cenários de aceitação estão aprovados nos registros históricos. A validação conjunta dos 34 cenários na versão empacotada, incluindo a matriz de compatibilidade em Windows, e a decisão formal de homologação seguem pendentes.
