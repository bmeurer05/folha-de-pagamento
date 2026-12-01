# Banco de dados

O Docker Compose provisiona o MySQL 8.4 com o banco `folha` e o usuário da aplicação. O Hibernate cria ou atualiza a tabela `colaborador` na inicialização. A instalação manual pode aplicar `01_esquema_mysql.sql` com uma conta que tenha permissão de criar o banco e a tabela. Para arquitetura e manutenção, consulte o [manual técnico](../08_Manuais/manual-tecnico.md).
