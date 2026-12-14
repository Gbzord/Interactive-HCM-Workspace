# Arquitetura da Fase 2

```text
React + TypeScript
  ├── Visão geral e candidatos
  ├── Colaboradores, projetos e conhecimento
  ├── Grafo interativo ← GET /api/knowledge/graph
  └── serviços de dados
      ├── VITE_API_BASE_URL configurada → HTTP → Symfony REST API
      └── sem URL configurada → dados mock sintéticos

Symfony Controller → Service → Doctrine ORM → PostgreSQL
                                       ├── System of Record sintético
                                       ├── consultas de conhecimento
                                       └── projeção JSON do grafo

PostgreSQL → graph/build_graph.py → NetworkX → JSON + PNG
ontology/hcm.ttl → rdflib (validação sintática e semântica básica)
```

## Limites de responsabilidade

- Controllers fazem a tradução HTTP, validam o corpo e selecionam o status.
- Services aplicam validações de domínio e usam os repositórios/EntityManager.
- Entidades Doctrine representam os registros relacionais e seus vínculos.
- DTOs de API são produzidos explicitamente pelo serviço; entidades Doctrine
  não são serializadas diretamente.
- PostgreSQL é a persistência de referência. A ontologia e o grafo são
  projeções somente de leitura.
- Sem `VITE_API_BASE_URL`, o frontend mantém o serviço demonstrativo atual. Com
  a variável configurada, falhas HTTP são exibidas como erro e não são
  mascaradas por dados mock.
- A tela do grafo interativo consome a projeção JSON da API; os scripts Python
  continuam disponíveis para exportação e validação independentes.

## Identificadores

Os UUIDs internos são os identificadores oficiais da origem. Para manter a
interface da Fase 1 sem reescrever seus componentes, Candidate expõe também
`api_id` numérico e o DTO mantém `id: number`. Employee e Project expõem UUIDs.
Essa adaptação está isolada na fronteira HTTP.