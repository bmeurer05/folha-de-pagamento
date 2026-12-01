# Folha de pagamento

Projeto desenvolvido para a unidade curricular de Gestão e Qualidade de Software. A aplicação reúne cadastro e consulta de colaboradores, cálculo de remuneração e emissão de folhas individual, consolidada e resumo. A emissão reflete os cadastros atuais e pode ser impressa ou salva em PDF pelo navegador.

## Executar com Docker Compose

1. Na raiz do projeto, copie `.env.example` para `.env` e preencha `ADMIN_PASSWORD` e `DB_PASSWORD` com senhas próprias. O usuário padrão é `admin`.
2. Execute `docker compose up --build -d`.
3. Abra [a aplicação local](http://localhost:8081) e entre com o usuário e a senha configurados.

`docker compose down` encerra a aplicação. O volume `folha_mysql` mantém os cadastros entre execuções.

A edição moderna usa a porta local `8081` e um cookie de sessão próprio. Ela pode rodar junto com a edição clássica na porta `8080`. Execute o Compose a partir de cada diretório para manter projetos e volumes separados.

No Windows, inicie o Docker Desktop e abra o PowerShell na pasta que contém `compose.yaml`. Se o PowerShell não reconhecer `docker`, use o caminho completo do executável.

```powershell
& "$env:ProgramFiles\Docker\Docker\resources\bin\docker.exe" compose up --build -d
```

## Executar em desenvolvimento

- Backend: Java 17 ou posterior, Maven 3.9 e MySQL 8.4. Crie o banco `folha` e um usuário `folha` com acesso ao banco. Configure as variáveis de ambiente `DB_PASSWORD` e `ADMIN_PASSWORD`. As variáveis opcionais são `DB_URL`, `DB_USER` e `ADMIN_USER`. Em `backend`, execute `mvn spring-boot:run`.
- Frontend: Node.js 24. Em `frontend`, execute `npm ci` e `npm run dev`, depois abra [a interface de desenvolvimento](http://localhost:5173). O Vite encaminha a API para a porta 8080 do backend.

## Regras e validação

A comissão padrão é de 5% e uma comissão explícita de 0% é válida. Quantidade produzida é um número inteiro. Valores monetários e percentuais aceitam até duas casas decimais, e o adicional é arredondado para centavos pelo método de metade para cima. O total da folha é a soma das remunerações individuais arredondadas.

Em `backend`, execute `mvn verify` para executar os testes unitários e de integração, empacotar o JAR e gerar a cobertura JaCoCo em `target/site/jacoco/index.html`. Para medir somente a execução dos testes unitários, use `mvn clean verify "-Dtest=RemuneracaoTest,ColaboradorServiceTest,SegurancaTest,ControllersTest"`. Nos dois relatórios, o denominador é todo o código Java de produção do backend. Em `frontend`, execute `npm run build` para compilar a interface.

Para o teste de integração, inicie uma instância com banco MySQL exclusivo para testes, exporte `ADMIN_PASSWORD` e, se necessário, `ADMIN_USER` e `FOLHA_URL`. Em `frontend`, execute `node --test test/api.mjs`. O teste cadastra registros fictícios, verifica autenticação, validação, manutenção e emissão, e remove os registros que criou. Os casos de teste de aceitação CT001 a CT034 estão em [Requisitos](doc/requisitos.md#88-especificação-de-casos-de-teste).

Use instâncias descartáveis com volumes separados para os testes adicionais. Quando houver outra edição rodando, use um nome de projeto Compose exclusivo e uma porta local diferente.

- Interface: configure `FOLHA_URL`, `ADMIN_PASSWORD`, `CHROME_BIN` e, se necessário, `ADMIN_USER`. Na raiz, execute `node frontend/test/interface.mjs` com banco vazio.
- Persistência e desempenho: em outro banco vazio, execute `node frontend/test/operacao.mjs preparar`. Reinicie o backend de teste, aguarde a API responder e execute `node frontend/test/operacao.mjs persistencia` e `node frontend/test/operacao.mjs desempenho`.
- Compatibilidade: instale o Playwright 1.58.2 em um diretório de ferramentas e disponibilize Chrome e Firefox do Playwright em cada sistema. Configure `PLAYWRIGHT_MODULE` com o caminho absoluto de `playwright/index.mjs` e execute `node frontend/test/compatibilidade.mjs` em Windows e Linux.

Os dados fictícios das suítes de interface, operação e compatibilidade ficam no banco descartável. Consulte o [relatório de migração](doc/relatorio-migracao-moderna.md) para os resultados por caso.

O [relatório final de qualidade](../10_Qualidade/relatorio-final-de-qualidade.md) reúne os resultados e as evidências da entrega.
