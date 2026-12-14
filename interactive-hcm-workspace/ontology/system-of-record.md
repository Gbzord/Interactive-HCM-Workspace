# System of Record

O protótipo usa dados sintéticos e simula as fronteiras de propriedade abaixo.
A camada de conhecimento apenas lê e contextualiza esses registros.

| Domínio | Fonte oficial simulada | Identificador |
| --- | --- | --- |
| Recrutamento | Recruiting Module | UUID de Candidate |
| Processo seletivo | Recruiting Module | UUID do processo |
| Colaborador | HCM | UUID de Employee |
| Departamento | HCM | UUID de Department |
| Projeto | Project Management | UUID de Project |
| Avaliação de candidato / desempenho | Performance Module | UUID da avaliação |
| Competência e proficiência | HCM | UUID de Skill + UUID de Employee |

## Governança

- **Responsável pelo dado:** responsável de domínio do sistema indicado; este
  protótipo não atribui proprietários reais.
- **Origem:** dados sintéticos determinísticos em `database/seed.sql`.
- **Data de atualização:** cada avaliação de candidato e desempenho possui
  `evaluated_at` ou `reviewed_at`; perfis registram `created_at` e `updated_at`.
- **Consistência:** chaves estrangeiras, identificadores únicos e restrições de
  domínio são aplicadas pela migration.
- **Política de alteração:** alterações são gravadas nos registros do domínio
  proprietário. Ontologia e grafo são reconstruídos a partir do banco e nunca
  editados como estado oficial.