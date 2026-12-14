import { useCallback, useMemo, useState } from "react";
import { useApiResource } from "../../hooks/useApiResource";
import {
  getProjectPerformanceAlerts,
  getProjects,
} from "../../services/knowledgeService";
import type { Project, ProjectPerformanceAlert } from "../../types/knowledge";
import MainLayout from "../layout/MainLayout";
import ScreenState from "./ScreenState";
import StatusBadge from "./StatusBadge";

interface ProjectPageData {
  projects: Project[];
  alerts: ProjectPerformanceAlert[];
}

const noProjects: Project[] = [];
const noAlerts: ProjectPerformanceAlert[] = [];

function ProjectsPage() {
  const [search, setSearch] = useState("");
  const load = useCallback(async (): Promise<ProjectPageData> => {
    const [projects, alerts] = await Promise.all([
      getProjects(),
      getProjectPerformanceAlerts(),
    ]);
    return { projects, alerts };
  }, []);
  const { data, loading, error, retry } = useApiResource(load);
  const projects = data?.projects ?? noProjects;
  const alerts = data?.alerts ?? noAlerts;
  const filteredProjects = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("pt-BR");
    if (!query) {
      return projects;
    }
    return projects.filter((project) =>
      [project.name, project.description ?? "", project.status]
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(query),
    );
  }, [projects, search]);
  const alertByProject = new Map(alerts.map((alert) => [alert.projectId, alert]));

  return (
    <MainLayout pageTitle="Projetos" search={search} onSearchChange={setSearch}>
      <section className="screen-container" aria-labelledby="projects-title">
        <header className="screen-heading">
          <div>
            <span className="eyebrow">PORTFÓLIO · ALOCAÇÃO DE TALENTOS</span>
            <h1 id="projects-title">Projetos</h1>
            <p>Projetos, prazos e equipes relacionados aos registros de pessoas.</p>
          </div>
          <a className="secondary-button screen-action" href="#graph">
            Abrir grafo <span aria-hidden="true">→</span>
          </a>
        </header>

        <ScreenState loading={loading} error={error} retry={retry} />
        {!loading && !error && (
          <>
            <div className="screen-metrics">
              <article className="screen-metric">
                <span>Projetos</span>
                <strong>{projects.length}</strong>
                <small>No portfólio demonstrativo</small>
              </article>
              <article className="screen-metric">
                <span>Em andamento</span>
                <strong>{projects.filter((project) => project.status === "active" || project.status === "in_progress").length}</strong>
                <small>Ativos ou em execução</small>
              </article>
              <article className="screen-metric screen-metric-warning">
                <span>Alertas de atraso</span>
                <strong>{alerts.length}</strong>
                <small>Com equipe relacionada</small>
              </article>
            </div>

            {alerts.length > 0 && (
              <section className="alert-strip" aria-label="Alertas de desempenho dos projetos">
                <div className="alert-strip-icon" aria-hidden="true">!</div>
                <div className="alert-strip-copy">
                  <strong>{alerts.length} projeto(s) com status atrasado</strong>
                  <span>Indicador sintético baseado no status do projeto; não é uma previsão.</span>
                </div>
                <div className="alert-project-list">
                  {alerts.map((alert) => (
                    <span className="alert-project-chip" key={alert.projectId}>
                      {alert.projectName}
                    </span>
                  ))}
                </div>
              </section>
            )}

            <div className="project-card-grid">
              {filteredProjects.map((project) => {
                const alert = alertByProject.get(project.id);
                return (
                  <article className="panel project-card" key={project.id}>
                    <div className="project-card-topline">
                      <span className="project-mark" aria-hidden="true">▦</span>
                      <StatusBadge status={project.status} />
                    </div>
                    <h2>{project.name}</h2>
                    <p className="project-description">{project.description || "Sem descrição cadastrada."}</p>
                    <dl className="project-dates">
                      <div><dt>Início</dt><dd>{project.startDate}</dd></div>
                      <div><dt>Fim previsto</dt><dd>{project.endDate ?? "Não informado"}</dd></div>
                    </dl>
                    <div className="project-team">
                      <strong>Equipe no alerta</strong>
                      {alert?.employees.length ? (
                        <div className="skill-chip-list">
                          {alert.employees.map((employee) => (
                            <span className="skill-chip" key={employee.id}>{employee.name}</span>
                          ))}
                        </div>
                      ) : (
                        <span className="muted-copy">Nenhum alerta vinculado</span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
            {filteredProjects.length === 0 && (
              <p className="empty-state panel">Nenhum projeto corresponde à busca.</p>
            )}
          </>
        )}
      </section>
    </MainLayout>
  );
}

export default ProjectsPage;
