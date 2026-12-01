# Manual técnico — Folha de Pagamento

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
