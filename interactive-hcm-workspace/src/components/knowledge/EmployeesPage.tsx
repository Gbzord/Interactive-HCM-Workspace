import { useCallback, useMemo, useState } from "react";
import { useApiResource } from "../../hooks/useApiResource";
import { getEmployeeSkills, getEmployees } from "../../services/knowledgeService";
import type { Employee, EmployeeSkill } from "../../types/knowledge";
import MainLayout from "../layout/MainLayout";
import ScreenState from "./ScreenState";
import StatusBadge from "./StatusBadge";

interface EmployeePageData {
  employees: Employee[];
  skills: EmployeeSkill[];
}

const noEmployees: Employee[] = [];
const noSkills: EmployeeSkill[] = [];

function EmployeesPage() {
  const [search, setSearch] = useState("");
  const load = useCallback(async (): Promise<EmployeePageData> => {
    const [employees, skills] = await Promise.all([getEmployees(), getEmployeeSkills()]);
    return { employees, skills };
  }, []);
  const { data, loading, error, retry } = useApiResource(load);
  const employees = data?.employees ?? noEmployees;
  const skills = data?.skills ?? noSkills;
  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("pt-BR");
    if (!query) {
      return employees;
    }
    return employees.filter((employee) =>
      [employee.name, employee.email, employee.role, employee.department]
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(query),
    );
  }, [employees, search]);

  return (
    <MainLayout
      pageTitle="Colaboradores"
      search={search}
      onSearchChange={setSearch}
    >
      <section className="screen-container" aria-labelledby="employees-title">
        <header className="screen-heading">
          <div>
            <span className="eyebrow">PESSOAS · SYSTEM OF RECORD</span>
            <h1 id="employees-title">Colaboradores</h1>
            <p>Estrutura organizacional, situação e competências cadastradas.</p>
          </div>
          <a className="secondary-button screen-action" href="#knowledge">
            Explorar conhecimento <span aria-hidden="true">→</span>
          </a>
        </header>

        <ScreenState loading={loading} error={error} retry={retry} />
        {!loading && !error && (
          <>
            <div className="screen-metrics">
              <article className="screen-metric">
                <span>Colaboradores</span>
                <strong>{employees.length}</strong>
                <small>Registros da organização</small>
              </article>
              <article className="screen-metric">
                <span>Departamentos</span>
                <strong>{new Set(employees.map((employee) => employee.department)).size}</strong>
                <small>Áreas representadas</small>
              </article>
              <article className="screen-metric">
                <span>Competências</span>
                <strong>{skills.length}</strong>
                <small>Vínculos colaborador–skill</small>
              </article>
            </div>

            <section className="panel data-panel">
              <div className="data-panel-heading">
                <div>
                  <h2>Diretório de pessoas</h2>
                  <p>{filteredEmployees.length} registros encontrados</p>
                </div>
              </div>
              <div className="table-scroll">
                <table className="knowledge-table">
                  <thead>
                    <tr>
                      <th>Colaborador</th>
                      <th>Cargo</th>
                      <th>Departamento</th>
                      <th>Competências</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEmployees.map((employee) => {
                      const employeeSkills = skills.filter(
                        (skill) => skill.employeeId === employee.id,
                      );
                      return (
                        <tr key={employee.id}>
                          <td>
                            <strong>{employee.name}</strong>
                            <small>{employee.email}</small>
                          </td>
                          <td>{employee.role}</td>
                          <td>{employee.department}</td>
                          <td>
                            <div className="skill-chip-list">
                              {employeeSkills.length > 0 ? employeeSkills.map((skill) => (
                                <span className="skill-chip" key={skill.skillId}>
                                  {skill.skill}
                                </span>
                              )) : <span className="muted-copy">Sem competências</span>}
                            </div>
                          </td>
                          <td><StatusBadge status={employee.status} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {filteredEmployees.length === 0 && (
                  <p className="empty-state">Nenhum colaborador corresponde à busca.</p>
                )}
              </div>
            </section>
          </>
        )}
      </section>
    </MainLayout>
  );
}

export default EmployeesPage;
