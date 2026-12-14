import json
import os
from collections.abc import Mapping
from pathlib import Path

import networkx as nx

ROOT = Path(__file__).resolve().parents[1]
OUTPUT_DIR = Path(__file__).resolve().parent / "output"
NODE_COLORS = {
    "Candidate": "#d9b8ff",
    "Employee": "#a7d8f0",
    "Project": "#ffd98e",
    "Department": "#b9e5c4",
}


def _key(entity_type: str, source_id: object) -> str:
    return f"{entity_type.lower()}:{source_id}"


def _rows(connection, query: str) -> list[dict]:
    with connection.cursor() as cursor:
        cursor.execute(query)
        return list(cursor.fetchall())


def _node_color(attributes: Mapping[str, object]) -> str:
    entity_type = attributes.get("entity_type")
    if not isinstance(entity_type, str):
        return "#dddddd"
    return NODE_COLORS.get(entity_type, "#dddddd")


def build_graph(connection) -> nx.MultiDiGraph:
    graph = nx.MultiDiGraph()

    departments = _rows(connection, "SELECT id, name FROM department")
    employees = _rows(connection, "SELECT id, department_id, full_name, role, status FROM employee")
    projects = _rows(connection, "SELECT id, name, status FROM project")
    allocations = _rows(
        connection,
        "SELECT id, employee_id, project_id, role_in_project, allocation_percentage FROM allocation",
    )
    skills = _rows(connection, "SELECT id, name FROM skill")
    employee_skills = _rows(
        connection,
        "SELECT employee_id, skill_id, proficiency_level FROM employee_skill",
    )
    reviews = _rows(
        connection,
        "SELECT id, employee_id, review_period, overall_score FROM performance_review",
    )
    candidates = _rows(connection, "SELECT id, full_name, email FROM candidate")
    processes = _rows(connection, "SELECT id, code, title FROM recruitment_process")
    evaluations = _rows(
        connection,
        "SELECT id, candidate_id, recruitment_process_id, stage, score, status FROM candidate_evaluation",
    )

    for row in departments:
        graph.add_node(_key("Department", row["id"]), entity_type="Department", label=row["name"])
    for row in employees:
        employee_id = _key("Employee", row["id"])
        department_id = _key("Department", row["department_id"])
        graph.add_node(employee_id, entity_type="Employee", label=row["full_name"], role=row["role"], status=row["status"])
        graph.add_edge(employee_id, department_id, relation="belongsTo")
    for row in projects:
        graph.add_node(_key("Project", row["id"]), entity_type="Project", label=row["name"], status=row["status"])
    for row in allocations:
        employee_id = _key("Employee", row["employee_id"])
        project_id = _key("Project", row["project_id"])
        allocation_id = _key("Allocation", row["id"])
        graph.add_node(
            allocation_id,
            entity_type="Allocation",
            label=row["role_in_project"] or "Project allocation",
            percentage=row["allocation_percentage"],
        )
        graph.add_edge(employee_id, allocation_id, relation="hasAllocation")
        graph.add_edge(allocation_id, project_id, relation="allocationForProject")
        graph.add_edge(employee_id, project_id, relation="allocatedTo")
    for row in skills:
        graph.add_node(_key("Skill", row["id"]), entity_type="Skill", label=row["name"])
    for row in employee_skills:
        graph.add_edge(
            _key("Employee", row["employee_id"]),
            _key("Skill", row["skill_id"]),
            relation="hasSkill",
            proficiency=row["proficiency_level"],
        )
    for row in reviews:
        employee_id = _key("Employee", row["employee_id"])
        review_id = _key("PerformanceReview", row["id"])
        graph.add_node(
            review_id,
            entity_type="PerformanceReview",
            label=row["review_period"],
            score=float(row["overall_score"]),
        )
        graph.add_edge(employee_id, review_id, relation="hasReview")
    for row in candidates:
        graph.add_node(
            _key("Candidate", row["id"]),
            entity_type="Candidate",
            label=row["full_name"],
            email=row["email"],
        )
    for row in processes:
        graph.add_node(
            _key("RecruitmentProcess", row["id"]),
            entity_type="RecruitmentProcess",
            label=row["title"],
            code=row["code"],
        )
    for row in evaluations:
        candidate_id = _key("Candidate", row["candidate_id"])
        process_id = _key("RecruitmentProcess", row["recruitment_process_id"])
        evaluation_id = _key("CandidateEvaluation", row["id"])
        graph.add_node(
            evaluation_id,
            entity_type="CandidateEvaluation",
            label=row["stage"],
            score=float(row["score"]),
            status=row["status"],
        )
        graph.add_edge(candidate_id, evaluation_id, relation="evaluatedIn")
        graph.add_edge(evaluation_id, candidate_id, relation="evaluatesCandidate")
        graph.add_edge(evaluation_id, process_id, relation="evaluatesProcess")
        graph.add_edge(candidate_id, process_id, relation="participatesIn")

    return graph


def projects_for_employee(graph: nx.MultiDiGraph, employee_id: str) -> list[str]:
    node = _key("Employee", employee_id)
    return sorted(
        graph.nodes[target]["label"]
        for target in graph.successors(node)
        if graph.nodes[target].get("entity_type") == "Project"
        and any(data.get("relation") == "allocatedTo" for data in graph[node][target].values())
    )


def skills_for_employee(graph: nx.MultiDiGraph, employee_id: str) -> list[str]:
    node = _key("Employee", employee_id)
    return sorted(
        graph.nodes[target]["label"]
        for target in graph.successors(node)
        if graph.nodes[target].get("entity_type") == "Skill"
    )


def employees_in_department(graph: nx.MultiDiGraph, department_id: str) -> list[str]:
    node = _key("Department", department_id)
    return sorted(
        graph.nodes[source]["label"]
        for source in graph.predecessors(node)
        if graph.nodes[source].get("entity_type") == "Employee"
    )


def entities_for_project(graph: nx.MultiDiGraph, project_id: str) -> list[tuple[str, str]]:
    node = _key("Project", project_id)
    connected = set(graph.predecessors(node)) | set(graph.successors(node))
    return sorted(
        (graph.nodes[item]["entity_type"], graph.nodes[item]["label"])
        for item in connected
        if "entity_type" in graph.nodes[item]
    )


def export_graph(graph: nx.MultiDiGraph, output_dir: Path = OUTPUT_DIR) -> None:
    output_dir.mkdir(parents=True, exist_ok=True)
    payload = {
        "nodes": [{"id": node, **attributes} for node, attributes in graph.nodes(data=True)],
        "edges": [
            {"source": source, "target": target, **attributes}
            for source, target, attributes in graph.edges(data=True)
        ],
    }
    (output_dir / "hcm_graph.json").write_text(
        json.dumps(payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    import matplotlib.pyplot as plt

    positions = nx.spring_layout(graph, seed=42)
    colors = [_node_color(attributes) for _, attributes in graph.nodes(data=True)]
    plt.figure(figsize=(14, 10))
    nx.draw_networkx(
        graph,
        positions,
        labels={node: attributes.get("label", node) for node, attributes in graph.nodes(data=True)},
        node_color=colors,
        node_size=900,
        font_size=7,
        arrows=True,
    )
    plt.axis("off")
    plt.tight_layout()
    plt.savefig(output_dir / "hcm_graph.png", dpi=160)
    plt.close()


def main() -> None:
    database_url = os.environ.get("DATABASE_URL")
    if not database_url:
        raise RuntimeError("Set DATABASE_URL to a PostgreSQL connection URI before building the graph.")

    import psycopg
    from psycopg.rows import dict_row

    with psycopg.connect(database_url, row_factory=dict_row) as connection:
        graph = build_graph(connection)
    export_graph(graph)
    print(f"Exported {graph.number_of_nodes()} nodes and {graph.number_of_edges()} edges to {OUTPUT_DIR}")


if __name__ == "__main__":
    main()