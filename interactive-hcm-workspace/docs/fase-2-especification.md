# Especificação técnica — Fase 2

## Escopo

Camada de conhecimento empresarial demonstrável, independente e abastecida
somente por registros sintéticos:

- API REST Symfony 7.4 / PHP 8.3+ e persistência PostgreSQL 16+.
- System of Record para recrutamento, organização, projetos, competências e
  avaliações.
- Ontologia Turtle alinhada ao modelo relacional.
- Grafo derivado, consultas NetworkX e exportação JSON/PNG.
- Telas React para colaboradores, projetos e conhecimento, além de grafo
  interativo alimentado por endpoint da API.
- Integração gradual da interface React com fallback mock explícito.

## Estrutura

- `backend/`: aplicação Symfony, entidades Doctrine, serviços, controller e
  migration.
- `database/`: referência SQL e registros sintéticos.
- `docs/`: contrato, arquitetura e modelo.
- `ontology/`: vocabulário, dicionário e governança.
- `graph/`: dependências e geração/validação do grafo.

## Critérios de aceite

1. As migrations criam as tabelas e relações em banco PostgreSQL limpo.
2. `GET /api/candidates` preserva os campos usados pelo React.
3. POST/PATCH validam payloads, ID inexistente é 404 e e-mail duplicado é 409.
4. Os endpoints de colaboradores, projetos e consultas transversais respondem.
5. O endpoint do grafo fornece nós e relações para a visualização interativa.
6. Turtle é analisável e propriedades de objeto têm domínio e alcance.
7. As arestas de pertença, alocação, competência, avaliação e review batem
   com os registros persistidos.
8. React consome a API quando configurada e preserva o modo mock sem URL.
9. Lint, testes e build do frontend passam; validações de backend e Python
   passam quando PostgreSQL e dependências estão instalados.

## Limitações

Não há autenticação, autorização, sincronização com sistemas reais,
reconciliação de identidades, reasoner OWL ou inferência preditiva. O alerta de
projeto é baseado no status sintético `delayed`. Dados não representam uma
implementação oficial nem informações corporativas reais.