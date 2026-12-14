# Interactive HCM Workspace

Workspace demonstrativo de gestão de talentos que reúne recrutamento, estrutura
organizacional, projetos e relações de conhecimento em uma aplicação React. A
Fase 2 adiciona uma API Symfony com PostgreSQL, consultas de conhecimento,
ontologia HCM e visualizações de grafo. Todos os registros de demonstração são
sintéticos.

> **Uso seguro:** não utilize dados pessoais, informações de colaboradores ou
> dados corporativos reais neste protótipo.

## Visão geral

### Telas do workspace

- **Visão geral e candidatos:** indicadores de recrutamento, pipeline, busca,
  filtros por status, ordenação por pontuação, detalhes do candidato e
  assistente demonstrativo.
- **Colaboradores:** diretório com cargo, departamento, situação e competências
  associadas.
- **Projetos:** portfólio com status, datas e alertas de atraso com os
  colaboradores relacionados.
- **Conhecimento:** resumo das competências e proficiências, distribuição de
  skills e alertas de projeto.
- **Grafo HCM:** exploração interativa de candidatos, avaliações, processos,
  colaboradores, departamentos, projetos, alocações e competências. Permite
  filtrar tipos de entidade, ajustar o zoom, selecionar nós e navegar pelas
  relações.

### Camadas técnicas

```text
React + TypeScript
  ├── telas e serviços HTTP
  └── sem VITE_API_BASE_URL → dados sintéticos locais
       com VITE_API_BASE_URL → Symfony REST API
                                  └── Doctrine ORM → PostgreSQL
                                       └── System of Record

PostgreSQL → scripts Python / NetworkX → exportações JSON e PNG
Ontologia Turtle → RDFLib → validação estrutural básica
```

O grafo e a ontologia são projeções de leitura: não alteram os registros de
origem. A tela interativa consome o endpoint JSON do grafo; os scripts Python
também geram arquivos JSON e PNG para inspeção e compartilhamento.

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Interface | React 19, TypeScript 6, Vite 8 e CSS |
| API | PHP 8.3+, Symfony 7.4, Doctrine ORM e migrations |
| Persistência | PostgreSQL 16+ |
| Conhecimento | Python 3.10+, NetworkX, RDFLib, Matplotlib e Psycopg |

## Requisitos

- Node.js compatível com Vite 8 e npm.
- PHP 8.3+, Composer e extensões PHP `pdo_pgsql`, `mbstring`, `openssl`, `zip`,
  `ctype` e `iconv`.
- PostgreSQL 16+ para API, migrations, consultas e grafo conectado.
- Python 3.10+ para exportar e validar o grafo com NetworkX.

## Início rápido: interface com dados de demonstração

Na raiz do projeto:

```powershell
npm install
npm run dev
```

Abra a URL apresentada pelo Vite, normalmente `http://localhost:5173`. Sem
`VITE_API_BASE_URL`, as telas usam dados sintéticos locais; essa opção permite
explorar a interface sem iniciar o backend.

## Executar com PostgreSQL e API

### 1. Criar banco e usuário

Inicie o serviço PostgreSQL e crie um usuário e o banco de desenvolvimento pelo
pgAdmin ou pelo `psql`:

```sql
CREATE ROLE app WITH LOGIN PASSWORD 'app';
CREATE DATABASE hcm OWNER app;
```

Se o usuário ou o banco já existirem, não execute novamente os comandos
correspondentes. `app`/`app` são credenciais de exemplo para uso local; troque-as
conforme sua configuração.

### 2. Configurar o backend

Crie `backend/.env.local` e informe a URL do banco:

```dotenv
DATABASE_URL="postgresql://app:app@127.0.0.1:5432/hcm?serverVersion=16&charset=utf8"
```

No PowerShell, na pasta `backend`:

```powershell
composer install
php bin/console doctrine:migrations:migrate
```

As migrations criam o schema. Em seguida, carregue os dados demonstrativos uma
única vez em um banco recém-migrado:

```powershell
psql -h 127.0.0.1 -U app -d hcm -f ..\database\seed.sql
```

Se `psql` não estiver disponível no terminal, execute `database/seed.sql` no
Query Tool do pgAdmin, conectado ao banco `hcm`.

### 3. Iniciar a API

Ainda na pasta `backend`, inicie o servidor local:

```powershell
php -S 127.0.0.1:8000 -t public public\index.php
```

Mantenha esse terminal aberto. A API estará disponível em
`http://127.0.0.1:8000`.

### 4. Conectar e iniciar o React

Na raiz do projeto, crie `.env.local`:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Inicie ou reinicie o Vite para carregar a variável:

```powershell
npm run dev
```

Com a URL configurada, erros da API são apresentados à interface; os serviços
não substituem respostas com dados mock silenciosamente.

## API disponível

Base local: `http://127.0.0.1:8000`. Coleções usam o envelope
`{ "data": [...] }`; o contrato de campos e erros está em
[`docs/api-contract.md`](./docs/api-contract.md).

| Método | Endpoint | Uso |
| --- | --- | --- |
| `GET` | `/api/candidates` | Listar candidatos |
| `GET` | `/api/candidates/{id}` | Consultar candidato |
| `POST` | `/api/candidates` | Criar candidato |
| `PATCH` | `/api/candidates/{id}` | Atualizar candidato |
| `GET` | `/api/employees` | Listar colaboradores |
| `GET` | `/api/projects` | Listar projetos |
| `GET` | `/api/knowledge/project-performance-alerts` | Consultar projetos com status `delayed` e colaboradores alocados |
| `GET` | `/api/knowledge/employee-skills` | Consultar competências e proficiências por colaborador |
| `GET` | `/api/knowledge/graph` | Obter nós e relações para o grafo HCM |

Os identificadores internos persistidos são UUIDs. O DTO de candidato mantém
o ID numérico esperado pela interface da Fase 1. Os alertas refletem o status
cadastrado no projeto; não calculam previsões de risco.

## Ontologia e grafo

Os scripts são executados a partir da raiz do projeto. Crie um ambiente Python
local e instale as dependências:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r graph\requirements.txt
```

Com o PostgreSQL ativo, defina a mesma conexão e gere/valide as projeções:

```powershell
$env:DATABASE_URL = "postgresql://app:app@127.0.0.1:5432/hcm"
.\.venv\Scripts\python.exe -m graph.build_graph
.\.venv\Scripts\python.exe -m graph.validate_graph
```

Os arquivos `graph/output/hcm_graph.json` e `graph/output/hcm_graph.png` são
gerados localmente. A validação verifica classes e propriedades da ontologia,
consistência dos tipos dos nós e correspondência das relações com os registros
do banco. Os arquivos de ontologia, dicionário e governança estão em
[`ontology/`](./ontology/).

## Testes e validações

Execute os testes do frontend e as verificações de qualidade na raiz:

```powershell
npm test
npm run lint
npm run build
```

No backend, a partir de `backend`:

```powershell
php bin/console lint:container
php bin/console doctrine:schema:validate
php vendor\bin\phpunit
```

`doctrine:schema:validate` verifica a conexão e o sincronismo com um banco
disponível. Para validar apenas os mapeamentos Doctrine sem sincronizar com o
banco, use `php bin/console doctrine:schema:validate --skip-sync`.

Para executar os testes do grafo, na raiz:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s graph\tests -t . -v
```

## Estrutura do repositório

```text
backend/      API Symfony, entidades Doctrine, migrations e testes
database/     schema SQL de referência e seed sintético
docs/         contrato da API, arquitetura e modelo de dados
graph/        construção, validação, testes e exportação NetworkX
ontology/     ontologia Turtle, dicionário e System of Record
src/          interface React, serviços, mocks, tipos e estilos
tests/        testes de integração e navegação do frontend
```

## Documentação relacionada

- [Arquitetura](./docs/architecture.md)
- [Contrato da API](./docs/api-contract.md)
- [Especificação da Fase 2](./docs/fase-2-especification.md)
- [Modelo relacional](./docs/data-model.md)
- [Dicionário de dados](./ontology/dictionary.md)
- [System of Record](./ontology/system-of-record.md)
- [Ontologia HCM](./ontology/hcm.ttl)

## Escopo e limitações

- Os dados fornecidos são sintéticos e destinados a desenvolvimento e demonstração.
- A aplicação não inclui autenticação, autorização nem integração com sistemas
  corporativos.
- O alerta de projeto utiliza o status `delayed`; não é um mecanismo preditivo.
- O grafo e a ontologia não executam inferência OWL e não atualizam os registros
de origem.
