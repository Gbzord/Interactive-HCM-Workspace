import { useCallback, useMemo, useState } from "react";
import { useApiResource } from "../../hooks/useApiResource";
import {
  getEmployeeSkills,
  getProjectPerformanceAlerts,
} from "../../services/knowledgeService";
import type { EmployeeSkill, ProjectPerformanceAlert } from "../../types/knowledge";
import MainLayout from "../layout/MainLayout";
import ScreenState from "./ScreenState";

interface KnowledgePageData {
  alerts: ProjectPerformanceAlert[];
  skills: EmployeeSkill[];
}

const noAlerts: ProjectPerformanceAlert[] = [];
const noSkills: EmployeeSkill[] = [];

const proficiencyLabels: Record<string, string> = {
  beginner: "Iniciante",
  intermediate: "Intermediário",
  advanced: "Avançado",
  expert: "Especialista",
};

function KnowledgePage() {
  const [search, setSearch] = useState("");
  const load = useCallback(async (): Promise<KnowledgePageData> => {
    const [alerts, skills] = await Promise.all([
      getProjectPerformanceAlerts(),
      getEmployeeSkills(),
    ]);
    return { alerts, skills };
  }, []);
  const { data, loading, error, retry } = useApiResource(load);
  const alerts = data?.alerts ?? noAlerts;
  const skills = data?.skills ?? noSkills;
  const visibleSkills = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("pt-BR");
    return query
      ? skills.filter((item) =>
          `${item.employeeName} ${item.skill} ${item.proficiency}`
            .toLocaleLowerCase("pt-BR")
            .includes(query),
        )
      : skills;
  }, [search, skills]);
  const skillCounts = Array.from(
    skills.reduce((counts, item) => counts.set(item.skill, (counts.get(item.skill) ?? 0) + 1), new Map<string, number>()),
  ).sort((left, right) => right[1] - left[1]);
  const maxSkillCount = Math.max(1, ...skillCounts.map(([, count]) => count));

  return (
    <MainLayout pageTitle="Conhecimento" search={search} onSearchChange={setSearch}>
      <section className="screen-container" aria-labelledby="knowledge-title">
        <header className="screen-heading">
          <div>
            <span className="eyebrow">CAMADA DE CONHECIMENTO</span>
            <h1 id="knowledge-title">Insights de pessoas e projetos</h1>
            <p>Competências por colaborador e alertas de desempenho definidos pelo System of Record.</p>
          </div>
          <a className="secondary-button screen-action" href="#graph">
            Visualizar relações <span aria-hidden="true">→</span>
          </a>
        </header>

        <ScreenState loading={loading} error={error} retry={retry} />
        {!loading && !error && (
          <>
            <div className="screen-metrics">
              <article className="screen-metric">
                <span>Competências registradas</span>
                <strong>{skills.length}</strong>
                <small>Vínculos com colaboradores</small>
              </article>
              <article className="screen-metric">
                <span>Skills distintas</span>
                <strong>{skillCounts.length}</strong>
                <small>Na base demonstrativa</small>
              </article>
              <article className="screen-metric screen-metric-warning">
                <span>Projetos sinalizados</span>
                <strong>{alerts.length}</strong>
                <small>Status “delayed”</small>
              </article>
            </div>

            <div className="knowledge-grid">
              <section className="panel knowledge-panel">
                <div className="data-panel-heading">
                  <div>
                    <span className="eyebrow">CAPACIDADES DA EQUIPE</span>
                    <h2>Competências mais presentes</h2>
                  </div>
                </div>
                {skillCounts.length > 0 ? (
                  <div className="skill-bars">
                    {skillCounts.map(([skill, count]) => (
                      <div className="skill-bar-row" key={skill}>
                        <span>{skill}</span>
                        <div className="skill-bar-track">
                          <span style={{ width: `${(count / maxSkillCount) * 100}%` }} />
                        </div>
                        <strong>{count}</strong>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="empty-state">Nenhuma competência cadastrada.</p>
                )}
              </section>

              <section className="panel knowledge-alert-panel">
                <div className="data-panel-heading">
                  <div>
                    <span className="eyebrow">MONITORAMENTO</span>
                    <h2>Alertas de projetos</h2>
                  </div>
                  <span className="alert-count">{alerts.length}</span>
                </div>
                {alerts.length > 0 ? (
                  <ul className="knowledge-alert-list">
                    {alerts.map((alert) => (
                      <li key={alert.projectId}>
                        <span className="alert-dot" aria-hidden="true" />
                        <div>
                          <strong>{alert.projectName}</strong>
                          <small>
                            Atrasado · {alert.employees.length} colaborador(es) alocado(s)
                          </small>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="empty-state">Nenhum projeto atrasado.</p>
                )}
                <p className="knowledge-disclaimer">
                  Alertas refletem somente o status cadastrado; não são previsões.
                </p>
              </section>
            </div>

            <section className="panel data-panel">
              <div className="data-panel-heading">
                <div>
                  <span className="eyebrow">DICIONÁRIO DE CAPACIDADES</span>
                  <h2>Competências por colaborador</h2>
                  <p>{visibleSkills.length} vínculos encontrados</p>
                </div>
              </div>
              <div className="table-scroll">
                <table className="knowledge-table">
                  <thead>
                    <tr><th>Colaborador</th><th>Competência</th><th>Proficiência</th></tr>
                  </thead>
                  <tbody>
                    {visibleSkills.map((item) => (
                      <tr key={`${item.employeeId}-${item.skillId}`}>
                        <td><strong>{item.employeeName}</strong></td>
                        <td>{item.skill}</td>
                        <td>
                          <span className="proficiency-badge">
                            {proficiencyLabels[item.proficiency] ?? item.proficiency}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {visibleSkills.length === 0 && (
                  <p className="empty-state">Nenhuma competência corresponde à busca.</p>
                )}
              </div>
            </section>
          </>
        )}
      </section>
    </MainLayout>
  );
}

export default KnowledgePage;
