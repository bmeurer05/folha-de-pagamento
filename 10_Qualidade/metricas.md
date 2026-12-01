# Métricas e indicadores — Folha de Pagamento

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
