# Dicionário de dados HCM

Todos os registros são sintéticos. UUIDs são identificadores oficiais da fonte;
a API de candidatos também expõe um `id` numérico para preservar o formato da
Fase 1.

| Entidade | Significado | Campos-chave | Fonte oficial simulada |
| --- | --- | --- | --- |
| Person | Conceito ontológico de pessoa; não é tabela persistida | Conceito | Nenhuma |
| Candidate | Perfil de recrutamento | UUID, nome, e-mail, cargo, departamento, localidade, experiência | Recruiting Module |
| RecruitmentProcess | Processo seletivo | UUID, código, título, status e datas | Recruiting Module |
| CandidateEvaluation | Etapa e resultado de candidato em processo | UUID, candidato, processo, etapa, pontuação, status e data | Performance Module |
| Employee | Colaborador atual ou anterior | UUID, departamento, nome, e-mail, cargo, admissão, status | HCM |
| Department | Unidade organizacional | UUID, nome, centro de custo | HCM |
| Project | Iniciativa de trabalho | UUID, nome, status e datas | Project Management |
| Allocation | Alocação de colaborador em projeto | UUID, colaborador, projeto, papel, percentual e datas | Project Management |
| Skill | Competência do vocabulário | UUID, nome e categoria | HCM |
| EmployeeSkill | Proficiência associada a colaborador e competência | UUID do colaborador e da competência, nível, data | HCM |
| PerformanceReview | Avaliação periódica de desempenho | UUID, colaborador, avaliador, período, pontuação e data | Performance Module |

## Consistência e política de alteração

- UUIDs são imutáveis e únicos por tipo de entidade.
- E-mails são únicos para candidatos e colaboradores; nome de departamento e
  competência são únicos neste protótipo.
- Pontuações de avaliação e desempenho variam de 0 a 100, inclusive.
- O status do candidato é `approved`, `pending` ou `rejected`.
- Percentuais de alocação variam de 1 a 100, inclusive.
- Candidate e Employee são registros de domínio distintos. A aprovação de um
  candidato não cria automaticamente um colaborador; uma contratação futura
  deve ser uma transição explícita, validada por Recruiting Module e HCM.
- O banco é a autoridade de persistência deste protótipo. Ontologia e grafo são
  visões derivadas, não destinos de escrita nem fontes oficiais.
- Alterações de esquema passam por migrations Doctrine. `database/schema.sql`
  é somente uma referência.