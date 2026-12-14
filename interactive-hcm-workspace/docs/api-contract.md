# Contrato da API

Base local: `http://localhost:8000`. Todas as respostas são JSON e os dados de
coleção usam o envelope `{ "data": [...] }`. Os identificadores públicos de
candidato permanecem numéricos para compatibilidade com a Fase 1; UUIDs
persistidos continuam sendo as chaves de origem do System of Record.

## Endpoints

| Método | Endpoint | Resposta |
| --- | --- | --- |
| GET | `/api/candidates` | `200`, `{ "data": Candidate[] }` |
| GET | `/api/candidates/{id}` | `200`, `{ "data": Candidate }`; `404` se ausente |
| POST | `/api/candidates` | `201`, `{ "data": Candidate }` |
| PATCH | `/api/candidates/{id}` | `200`, `{ "data": Candidate }`; `404` se ausente |
| GET | `/api/employees` | `200`, `{ "data": Employee[] }` |
| GET | `/api/projects` | `200`, `{ "data": Project[] }` |
| GET | `/api/knowledge/project-performance-alerts` | `200`, lista de projetos `delayed` com colaboradores alocados |
| GET | `/api/knowledge/employee-skills` | `200`, competências e proficiências por colaborador |
| GET | `/api/knowledge/graph` | `200`, `{ "data": { "nodes": GraphNode[], "edges": GraphEdge[] } }` |

### Candidate

O DTO preserva os campos consumidos pela tabela React:

```json
{
  "id": 1,
  "name": "Ana Martins",
  "position": "Engenheira de Software",
  "department": "Tecnologia",
  "email": "ana.martins@example.test",
  "location": "São Paulo, SP",
  "experience": "6 anos",
  "score": 96,
  "stage": "Entrevista final",
  "status": "approved",
  "processId": "001",
  "updatedAt": "2026-12-08T15:40:00+00:00"
}
```

`status` aceita `approved`, `pending` ou `rejected`; `score` é numérico de 0 a
100. `POST` requer os campos do DTO exceto `id` e `updatedAt`. O corpo deve
incluir `processId` correspondente ao código de um processo existente. `PATCH`
aceita um ou mais campos mutáveis do DTO; `id` e `updatedAt` são somente
leitura, e propriedades desconhecidas são rejeitadas.

### Employee e Project

```json
{
  "data": [
    {
      "id": "30000000-0000-4000-8000-000000000001",
      "name": "Alex Silva",
      "email": "alex.silva@example.test",
      "role": "Engineering Manager",
      "department": "Tecnologia",
      "status": "active"
    }
  ]
}
```

Projetos contêm `id`, `name`, `description`, `status`, `startDate` e `endDate`.
O endpoint de alertas identifica a situação sintética `delayed`; ele não
calcula previsões nem substitui um sistema de gestão de projetos.

### Grafo de conhecimento

`GraphNode` contém `id`, `entity_type` e `label`, além de atributos da entidade.
`GraphEdge` contém `source`, `target` e `relation`, além de atributos do vínculo.
O endpoint é uma projeção somente de leitura do System of Record e inclui
departamentos, colaboradores, projetos, alocações, competências, avaliações e
processos seletivos.

## Erros

Os erros usam o mesmo formato e não incluem stack traces:

```json
{
  "error": {
    "code": "validation_failed",
    "message": "Os dados enviados são inválidos.",
    "details": { "email": "This value is not a valid email address." }
  }
}
```

- `400`: JSON malformado ou corpo que não é objeto.
- `404`: candidato inexistente.
- `409`: e-mail duplicado.
- `422`: validação de payload ou referência de processo inválida.
- `5xx`: erro inesperado; detalhes internos não são enviados.

## CORS

O backend permite somente `http://localhost:5173` e
`http://127.0.0.1:5173` na configuração de protótipo. Antes de publicar,
substitua essas origens pelas origens autorizadas do ambiente.