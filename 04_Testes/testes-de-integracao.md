# Testes de integração — Folha de Pagamento

| Suíte | Integração verificada | Resultado registrado |
| --- | --- | --- |
| [api.mjs](../05_Codigo_Fonte/frontend/test/api.mjs) | HTTP, sessão, CSRF, validação, JPA/MySQL, manutenção e emissão | Suíte aprovada com banco dedicado. Inclui os casos complementares de matrícula e nome. |
| [interface.mjs](../05_Codigo_Fonte/frontend/test/interface.mjs) | Chrome, formulário, grade, confirmação, API e geração de folha | Rodada de referência cobriu 19 casos. A validação complementar passou no Chrome. |
| [operacao.mjs](../05_Codigo_Fonte/frontend/test/operacao.mjs) | API, backend reiniciado e recriado, banco persistente e medições de resposta | Registro de R$ 2.500,00 preservado. As 90 operações ficaram abaixo de 2 segundos, tanto no histórico quanto na nova execução. |
| [compatibilidade.mjs](../05_Codigo_Fonte/frontend/test/compatibilidade.mjs) | Navegador, proxy, API e banco no fluxo de login até emissão | Chrome e Firefox passaram em Windows e Ubuntu, em quatro combinações. |

Execute as suítes em instância com banco descartável e use as variáveis e comandos do [README](../05_Codigo_Fonte/README.md#regras-e-validação). Com a instância isolada configurada, a suíte de API pode ser executada com `node --test frontend/test/api.mjs` na raiz da edição. A suíte de interface conferiu os dados e os valores exibidos nas folhas individual, consolidada e resumida. A impressão e a exportação em PDF ficaram fora dessa execução automatizada.

A suíte JUnit `PagamentoWebTest` integra Spring MVC, validação, autenticação, sessão, tratamento de erros e regras de negócio com repositório simulado. A suíte `AplicacaoTest` chama o método principal pelo Spring Boot, autentica por HTTP simulado, altera um colaborador via API e recarrega o registro via JPA. O teste usa um banco H2 em memória. Na reexecução de ponta a ponta, a aplicação compilada foi servida pelo Vite Preview no Linux com JDK 21, Node.js 24 e MariaDB 10.11.18 descartável. Confira as saídas da [API](../04_Testes/evidencias/reexecucao-api.txt), da [interface no Chromium](../04_Testes/evidencias/reexecucao-interface.txt) e da [persistência e desempenho](../04_Testes/evidencias/reexecucao-operacao.txt). O histórico de MySQL, Docker Compose e compatibilidade Windows/Linux consta do [relatório de migração](../04_Testes/relatorio-migracao-moderna.md).
