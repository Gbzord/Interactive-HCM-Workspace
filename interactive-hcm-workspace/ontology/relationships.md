# Vocabulário de relações HCM

| Relação | Domínio | Alcance | Origem relacional |
| --- | --- | --- | --- |
| `participatesIn` | Candidate | RecruitmentProcess | CandidateEvaluation |
| `evaluatedIn` | Candidate | CandidateEvaluation | CandidateEvaluation |
| `evaluatesCandidate` | CandidateEvaluation | Candidate | CandidateEvaluation |
| `evaluatesProcess` | CandidateEvaluation | RecruitmentProcess | CandidateEvaluation |
| `belongsTo` | Employee | Department | Employee.department_id |
| `allocatedTo` | Employee | Project | Allocation |
| `hasAllocation` | Employee | Allocation | Allocation |
| `allocationForProject` | Allocation | Project | Allocation |
| `hasSkill` | Employee | Skill | EmployeeSkill |
| `hasReview` | Employee | PerformanceReview | PerformanceReview |

`Person` é uma superclasse conceitual compartilhada por Candidate e Employee.
Não há reconciliação de identidade entre esses registros nem inferência de
vínculo empregatício a partir do status de recrutamento.