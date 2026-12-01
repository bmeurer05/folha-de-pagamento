# Registro de defeitos — Folha de Pagamento

Severidade e prioridade abaixo foram atribuídas nesta consolidação. O status reflete as correções e evidências registradas na documentação de migração.

| ID | Descrição | Severidade | Prioridade | Status | Solução aplicada e evidência |
| --- | --- | --- | --- | --- | --- |
| DEF-01 | O proxy mantinha o IP antigo do backend após a recriação do contêiner. | Alta | Alta | Corrigido | Nginx passou a atualizar o endereço via DNS do Docker. A API respondeu após a recriação do backend com o frontend em execução. |
| DEF-02 | A edição moderna precisava restringir a matrícula a seis dígitos e preservar zeros iniciais. | Média | Alta | Corrigido | Validação no formulário e na API, tratando matrícula como texto. CT033 verificou rejeição e preservação dos dados. |
| DEF-03 | Era necessário rejeitar nomes com números em cadastro e alteração. | Média | Média | Corrigido | Validação no formulário e na API. CT034 verificou rejeição de número e aceitação de letras acentuadas. |
| DEF-04 | A evidência da edição inválida precisava demonstrar que os dados anteriores permaneciam armazenados. | Baixa | Média | Corrigido | A suíte de API passou a consultar novamente o cadastro após o HTTP 400 e confirmou a base e o total originais em CT018. |
| DEF-05 | O teste de interface poderia escolher uma aba inicial diferente da de teste no Chromium. | Média | Alta | Corrigido | A suíte aguarda a aba `about:blank` e executa com a tela de primeiro uso desabilitada. Consulte a [reexecução](../04_Testes/evidencias/reexecucao-interface.txt). |
| DEF-06 | A auditoria do npm sinalizou uma vulnerabilidade de severidade alta no Vite 6.4.2, dependência de desenvolvimento. | Alta | Alta | Corrigido | Atualização para Vite 6.4.6, com [auditoria](../04_Testes/evidencias/auditoria-npm.txt) e [recompilação](../04_Testes/evidencias/build-frontend.txt). |
