# Testes unitários — Folha de Pagamento

A suíte original [RemuneracaoTest.java](../05_Codigo_Fonte/backend/src/test/java/com/meurer/folhapagamento/model/RemuneracaoTest.java) contém sete execuções JUnit.

| Grupo | Execuções | Verificação |
| --- | ---: | --- |
| Remuneração e totalização | 1 | Três categorias e total de R$ 7.000,00 |
| Comissão | 4 | Limites de 0% e 100% e arredondamento em torno de meio centavo |
| Produção | 2 | Quantidade zero e valor unitário zero mantêm o salário base |

O [relatório da migração](../04_Testes/relatorio-migracao-moderna.md#resultados-individuais) registra **7 de 7 aprovados** em 30/11/2026. Para reproduzir, execute `mvn test` no diretório `backend` com Java e Maven disponíveis. O Maven gera a saída detalhada em `target/surefire-reports/`. A execução de 01/12/2026 confirmou 7 testes aprovados, sem falhas, erros ou testes ignorados. Consulte a [saída do Surefire](../04_Testes/evidencias/testes-unitarios.txt). A reexecução para a entrega com `mvn verify` registrou 13 execuções JUnit. São 11 testes unitários e 2 testes de integração MVC com repositório simulado. Somente os unitários cobriram 59,5% das linhas (66/111) e ficaram abaixo de 80%. Com a integração MVC, a cobertura sobre o mesmo código Java de produção foi a seguinte. Linhas 95,5% (106/111). Instruções 96,5% (546/566). Ramos 81,2% (13/16). A cobertura combinada ultrapassou a meta de 80% de linhas. Consulte o [relatório combinado](../04_Testes/cobertura-jacoco/index.html), o [relatório dos unitários](../04_Testes/cobertura-somente-unitarios/index.html) e as [saídas do Surefire](../04_Testes/execucao-unitaria).
