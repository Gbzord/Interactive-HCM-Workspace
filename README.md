# Interactive HCM Workspace

Aplicação visa demonstrar a gestão de talentos combinada ao recrutamento,
estrutura organizacional, projetos e relações de conhecimento. A Fase 1 entrega
a experiência React de candidatos e assistente determinístico; a Fase 2 adiciona
API Symfony, PostgreSQL, consultas de conhecimento, ontologia HCM e grafo
interativo.

---

### Fase 1 — experiência de recrutamento

 Dashboard responsivo com indicadores e pipeline de candidatos.
- Tabela com busca, filtros combináveis por status e ordenação por pontuação.
- Painel de detalhes do candidato, com fechamento pelo teclado.
- Assistente demonstrativo para ranking, filtros por status e limpeza de filtros.
- Estados de carregamento, erro, nova tentativa e resultado vazio.

O assistente usa regras determinísticas; não há modelo de IA ou chamadas
externas.

### Fase 2 — dados organizacionais e conhecimento

- API REST Symfony 7.4 com Doctrine ORM, migrations e PostgreSQL.
- Telas React para colaboradores, projetos e consultas de conhecimento.
- Alertas demonstrativos de projetos com status `delayed` e competências por
  colaborador.
- Grafo HCM interativo com filtros por tipo, zoom, seleção de entidades e
  navegação pelas relações.
- Ontologia Turtle, dicionário de dados e documentação do System of Record.
- Scripts Python/NetworkX para validar relações e exportar o grafo em JSON e
  PNG.

As telas usam dados sintéticos locais quando `VITE_API_BASE_URL` não está
configurada. Com a variável configurada, consomem a API e apresentam erros sem
substituir silenciosamente respostas por mocks.

## Arquitetura

```text
 ├── sem VITE_API_BASE_URL → mocks sintéticos
  └── com VITE_API_BASE_URL → Symfony REST API → Doctrine ORM → PostgreSQL
                                                        ├── consultas HCM
                                                        └── grafo JSON
  PostgreSQL → Python / NetworkX → exportações JSON e PNG
  Ontologia Turtle → RDFLib → Validação Estrutural
```

O PostgreSQL é a origem dos dados. A ontologia e o grafo são projeções de
leitura; não alteram os registros de origem. O alerta `delayed` reflete o status
cadastrado e não representa uma previsão de risco.

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Interface | React 19, TypeScript 6, Vite 8 e CSS |
| API | PHP 8.3+, Symfony 7.4, Doctrine ORM e Migrations |
| Banco de dados | PostgreSQL 16+ |
| Grafo e ontologia | Python 3.10+, NetworkX, Psycopg, RDFLib e Matplotlib |


## Requisitos

- Node.js compatível com Vite 8 e npm.
- - PHP 8.3+, Composer e extensões `pdo_pgsql`, `ctype`, `iconv`, `mbstring`,
  `openssl` e `zip`.
- PostgreSQL 16+ para API, migrations, consultas e grafo conectado.
- Python 3.10+ para gerar e validar as exportações do grafo.

## Executar somente a interface

Na raiz do projeto:

```powershell
npm install
npm run dev
```

`VITE_API_BASE_URL`, as telas funcionam com dados sintéticos locais, sem
necessidade de iniciar a API ou o PostgreSQL.

No PowerShell do Windows, se a política de execução bloquear `npm.ps1`, use
`npm.cmd` (por exemplo, `npm.cmd run dev`).

## Executar com PostgreSQL

### 1. Criar banco e usuário local
Inicie o serviço PostgreSQL e, pelo pgAdmin ou `psql`, crie um usuário e o banco
de desenvolvimento:

```sql
CREATE ROLE app WITH LOGIN PASSWORD 'app';
CREATE DATABASE hcm OWNER app;
```
Use essas credenciais apenas em desenvolvimento local. Se o usuário ou o banco
já existirem, não execute novamente os comandos correspondentes.


### 2. Configurar e migrar o backend

Crie `backend/.env.local` com a conexão:

```dotenv
DATABASE_URL="postgresql://app:app@127.0.0.1:5432/hcm?serverVersion=16&charset=utf8"
```

No PowerShell, na pasta `backend`:

```powershell
composer install
php bin/console doctrine:migrations:migrate
```

As migrations criam as tabelas. Carregue o seed sintético **uma única vez**, após
uma migration bem-sucedida:

```powershell
psql -h 127.0.0.1 -p 5432 -U app -d hcm -W -f ..\database\seed.sql
```

O `-W` solicita a senha no terminal. Se `psql` não estiver disponível, execute
`database/seed.sql` pelo Query Tool do pgAdmin, conectado ao banco `hcm`, ou use
Psycopg. Na raiz do projeto, o exemplo abaixo lê a URL local sem imprimi-la e
executa o arquivo em uma transação:

```powershell

$line = Get-Content .\backend\.env.local |
  Where-Object { $_ -match '^\s*DATABASE_URL=' } |
  Select-Object -First 1
if (-not $line) { throw "DATABASE_URL não encontrada em backend/.env.local" }
$env:DATABASE_URL = ($line -replace '^\s*DATABASE_URL\s*=\s*', '').Trim().Trim('"').Trim("'")

@'
import os
from pathlib import Path
import psycopg

seed = Path("database/seed.sql").read_text(encoding="utf-8")
with psycopg.connect(os.environ["DATABASE_URL"]) as connection:
    connection.execute(seed)
print("Seed aplicado.")
'@ | python -
```
O Psycopg não carrega automaticamente o `.env.local` do Symfony; o trecho
acima disponibiliza a URL somente na sessão atual do PowerShell. Execute o seed
uma única vez após as migrations.

### 3. Iniciar a API
Ainda na pasta `backend`:

```powershell
php -S 127.0.0.1:8000 -t public public\index.php
```

Mantenha o terminal aberto. A API ficará disponível em
`http://127.0.0.1:8000`.


### 4. Conectar o frontend à API

Na raiz do projeto, crie `.env.local`:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000
```

### Como aplicar uma instância ( Supabase )

Use a URL de conexão fornecida pelo Supabase em `backend/.env.local` como
`DATABASE_URL`, incluindo `sslmode=require`.
O banco `postgres` do Supabase já existe; não execute `CREATE DATABASE` nele.
Aplique as migrations e carregue o seed sintético apenas após confirmar que o
banco escolhido está preparado para esses dados.


## API

Base local: `http://127.0.0.1:8000`. Respostas de coleção usam o envelope
`{ "data": [...] }`. Os formatos detalhados de payloads e erros estão no
[contrato da API](./docs/api-contract.md).

| Método | Endpoint | Descrição | \
| `GET` | `/api/candidates` | Lista candidatos | \
| `GET` | `/api/candidates/{id}` | Consulta um candidato | \
| `POST` | `/api/candidates` | Cria um candidato | \
| `PATCH` | `/api/candidates/{id}` | Atualiza um candidato | \
| `GET` | `/api/employees` | Lista colaboradores | \
| `GET` | `/api/projects` | Lista projetos | \
| `GET` | `/api/knowledge/project-performance-alerts` | Lista projetos `delayed` e colaboradores alocados | \
| `GET` | `/api/knowledge/employee-skills` | Lista competências e proficiências | \
| `GET` | `/api/knowledge/graph` | Retorna nós e relações do grafo HCM | 

Os registros persistidos usam UUIDs. Para compatibilidade com a Fase 1, o DTO de
candidato mantém um identificador numérico na API.

## Ontologia e grafo

Na raiz do projeto, crie um ambiente Python e instale as dependências:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r graph\requirements.txt
```

Com o PostgreSQL ativo e `DATABASE_URL` definido na sessão do PowerShell:

```powershell
$env:DATABASE_URL = "postgresql://app:app@127.0.0.1:5432/hcm"
.\.venv\Scripts\python.exe -m graph.build_graph
.\.venv\Scripts\python.exe -m graph.validate_graph
```

Os scripts geram `graph/output/hcm_graph.json` e
`graph/output/hcm_graph.png`. A validação verifica classes e propriedades da
ontologia, tipos de nós e consistência das relações com os registros do banco.
Os dados do grafo e da ontologia são somente para leitura.

## Testes e validações

Na raiz do projeto, execute os testes, o lint e o build do frontend:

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

`doctrine:schema:validate` requer um banco acessível. Para validar apenas os
mapeamentos Doctrine sem sincronizar com o banco, use:

```powershell
php bin/console doctrine:schema:validate --skip-sync
```

Para executar os testes dos scripts Python, na raiz:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s graph\tests -t . -v
```



## Estrutura

```text
backend/      API Symfony, entidades Doctrine, migrations e testes
database/     schema SQL de referência e seed sintético
docs/         contrato da API, arquitetura e modelo de dados
graph/        construção, validação, testes e exportação NetworkX
ontology/     ontologia Turtle, dicionário e System of Record
src/          interface React, serviços, mocks, tipos e estilos
tests/        testes de integração e navegação do frontend
```


## Documentação

- [Arquitetura](./docs/architecture.md)
- [Contrato da API](./docs/api-contract.md)
- [Especificação da Fase 2](./docs/fase-2-especification.md)
- [Modelo relacional](./docs/data-model.md)
- [Dicionário de dados](./ontology/dictionary.md)
- [System of Record](./ontology/system-of-record.md)
- [Ontologia HCM](./ontology/hcm.ttl)


## Limitações
- Todos os dados fornecidos são sintéticos e destinados a desenvolvimento e
  demonstração.
- Não há autenticação, autorização nem integração com sistemas corporativos.
- O assistente não utiliza LLM; 
- Alertas de projeto refletem o status `delayed`; não são previsões.
- Não há reasoner OWL nem inferência preditiva.

----------------------------------------------------------------------------------------------------------------------------

