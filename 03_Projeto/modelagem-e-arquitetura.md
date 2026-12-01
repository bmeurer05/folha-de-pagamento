# Modelagem e arquitetura

## 6 Modelagem UML

![Usecase UML](plantUML/usecase-diagram.png)

### 6.1 Diagrama de Classes UML

![Class Diagram UML](plantUML/class-diagram.png)
> O diagrama de classes abstrai classes de implementação e outras partes da implementação.

### 6.2 Diagramas de Sequência UML

#### 6.2.1 Cadastrar Colaborador

![Sequence Diagram 1 UML](plantUML/sequence-diagram-cadastrar-colaborador.png)

#### 6.2.2 Gerar Folha de Pagamento

![Sequence Diagram 2 UML](plantUML/sequence-diagram-gerar-folha.png)

---

## 7 Arquitetura de Software

### 7.1 Arquitetura Adotada

O sistema de Folha de Pagamento será baseado em uma arquitetura em camadas, com separação entre frontend e backend monolítico. Esse modelo de arquitetura foi escolhido com o objetivo de organizar as responsabilidades do sistema, facilitando sua implementação, manutenção e realização de testes. A arquitetura será dividida em quatro camadas: 

- **Camada de Apresentação**: interface gráfica e interação com o usuário.

- **Camada de Controle**: responsável por expor os endpoints da API REST, receber as requisições HTTP da interface, validar o formato dos dados recebidos e encaminhar as operações à camada de negócio. Também será responsável por devolver as respostas HTTP ao frontend.

- **Camada de Negócio**: responsável pelas regras de negócio e pela coordenação das operações do sistema, incluindo o gerenciamento de colaboradores, o cálculo das remunerações e a geração das folhas de pagamento.

- **Camada de Persistência**: responsável pelo acesso, armazenamento e recuperação dos dados, utilizando repositórios com Spring Data JPA e o mapeamento entre os objetos Java e o banco de dados relacional.

![Arquitetura em camadas](plantUML/arq-diagram.png)

### 7.2 Comunicação entre Camadas

A comunicação entre frontend e backend será feita com requisições HTTP, utilizando JSON para troca de dados. Enquanto as camadas internas usarão métodos Java sem novas requisições HTTP.

No backend, a camada de controle irá encaminhar as solicitações à camada de negócios, que irá executar as operações necessárias e utilizará a camada de persistência quando existir a necessidade de guardar ou consultar dados.

Essa separação de responsabilidades reduz o acoplamento, facilita a manutenção e evolução do sistema.

### 7.3 Tecnologias selecionadas

| Tecnologia | Finalidade |
|:-----------|:-----------|
| **React** | Desenvolvimento da interface web. |
| **Java** | Implementação do backend e regras de negócio. |
| **Spring Boot** | Estruturação e execução da aplicação backend. |
| **MySQL** | Armazenamento dos dados no sistema. |
| **Maven** | Gerenciamento de dependências no backend. |

### 7.4 Justificativas técnicas

A arquitetura e as tecnologias foram selecionadas considerando o escopo do projeto, o prazo de desenvolvimento e os requisitos de manutenção, persistência e confiabilidade dos cálculos.

- **Arquitetura em camadas com backend monolítico**: permite separar as responsabilidades, controle, negócio e persistência, facilitando a manutenção e testes. A organização do backend em uma única aplicação simplifica a execução e implantação, sendo adequada ao escopo do projeto.

- **React**: permite construir a interface utilizando componentes reutilizáveis, como formulários, tabelas e filtros. Essa abordagem facilita a padronização das telas e a atualização das informações apresentadas ao usuário.

- **Java**: a linguagem oferece tipagem estática e recursos de orientação a objetos permitindo representar as categorias de colaboradores e suas regras de remuneração de forma detalhada.

- **Spring Boot**: framework open-source baseado em Java que simplifica a configuração e execução do backend. Oferece, também, integração com os recursos necessários para a construção da API REST e o acesso ao banco de dados. Isso reduz o trabalho de configuração e facilita o desenvolvimento dentro do prazo do projeto.

- **MySQL**: permite armazenar os dados dos colaboradores. Oferece restrições de integridade, como impedir o cadastro de matrículas repetidas e suporte a transações, contribuindo para a consistência dos dados nas operações do sistema.

- **Maven**: centraliza o gerenciamento de dependências do projeto backend Java, facilitando a preparação do ambiente de desenvolvimento.

### 7.5 Organização do Projeto

O projeto será organizado na seguinte árvore de pastas, começando em `/folha-de-pagamento`, raiz do projeto que ramifica para as seções de documentação, frontend e backend. Sendo respectivamente `/doc`, `/frontend` e `/backend`.


```
folha-de-pagamento/
├─ doc/
│   └─ plantUML/
├─ frontend/
│   └─ ...
└─ backend/
    └─ ...
```

#### 7.5.1 Documentação

Na pasta `/doc` estão os arquivos de modelagem e engenharia que demonstram teoricamente o funcionamento do sistema. As subpastas incluem: `/plantUML`, onde se encontram os diagramas e arquivos contendo o código do plantUML. Também inclui `/prototipos`, que contém os protótipos de baixa fidelidade e os arquivos que guardam a formatação dos protótipos. 

```
doc/
├─ plantUML/
│   ├─ arq-diagram.plantUML
│   ├─ arq-diagram.png
│   ├─ class-diagram.plantUML
│   ├─ class-diagram.png
│   └─ ... 
└─ prototipos/
    └─ ...
```

#### 7.5.2 Frontend

Na pasta `/frontend` ficarão os arquivos necessários para o funcionamento do sistema React que rodará a interface do usuário. 

```
frontend/
 └── src/
      ├── components/
      ├── pages/
      ├── services/
      └── routes/
```
> **Aviso**: A estrutura do diretório poderá mudar conforme o desenvolvimento do projeto.

#### 7.5.3 Backend

```
backend/
    ├── pom.xml
    └── src/
         ├── main/
         │    ├── java/
         │    │    └── com/
         │    │         └── meurer/
         │    │              └── folhapagamento/
         │    │                   ├── controller/
         │    │                   ├── service/
         │    │                   ├── model/
         │    │                   ├── repository/
         │    │                   └── config/
         │    └── resources/
         └── test/
              └── java/
```
> **Aviso**: A estrutura do diretório poderá mudar conforme o desenvolvimento do projeto.

---
