import json
import tempfile
import unittest
from pathlib import Path

import networkx as nx

from graph.build_graph import (
    build_graph,
    employees_in_department,
    entities_for_project,
    export_graph,
    projects_for_employee,
    skills_for_employee,
)
from graph.validate_graph import (
    assert_relation_edges,
    assert_typed_endpoints,
    validate_graph,
    validate_ontology,
)


class FakeCursor:
    def __init__(self, rows_by_query):
        self.rows_by_query = rows_by_query
        self.rows = []

    def __enter__(self):
        return self

    def __exit__(self, *_):
        return None

    def execute(self, query):
        self.rows = self.rows_by_query[query]

    def fetchall(self):
        return self.rows


class FakeConnection:
    def __init__(self):
        self.rows_by_query = {
            "SELECT id, name FROM department": [{"id": "d1", "name": "Technology"}],
            "SELECT id, department_id, full_name, role, status FROM employee": [
                {"id": "e1", "department_id": "d1", "full_name": "Ana", "role": "Engineer", "status": "active"}
            ],
            "SELECT id, name, status FROM project": [{"id": "p1", "name": "Alpha", "status": "delayed"}],
            "SELECT id, employee_id, project_id, role_in_project, allocation_percentage FROM allocation": [
                {"id": "a1", "employee_id": "e1", "project_id": "p1", "role_in_project": "Lead", "allocation_percentage": 50}
            ],
            "SELECT id, name FROM skill": [{"id": "s1", "name": "Python"}],
            "SELECT employee_id, skill_id, proficiency_level FROM employee_skill": [
                {"employee_id": "e1", "skill_id": "s1", "proficiency_level": "advanced"}
            ],
            "SELECT id, employee_id, review_period, overall_score FROM performance_review": [
                {"id": "r1", "employee_id": "e1", "review_period": "2026-Q3", "overall_score": 90}
            ],
            "SELECT id, full_name, email FROM candidate": [
                {"id": "c1", "full_name": "Jo", "email": "jo@example.test"}
            ],
            "SELECT id, code, title FROM recruitment_process": [
                {"id": "rp1", "code": "001", "title": "Hiring"}
            ],
            "SELECT id, candidate_id, recruitment_process_id, stage, score, status FROM candidate_evaluation": [
                {"id": "ce1", "candidate_id": "c1", "recruitment_process_id": "rp1", "stage": "Screening", "score": 80, "status": "pending"}
            ],
            "SELECT id AS source_id, department_id AS target_id FROM employee": [
                {"source_id": "e1", "target_id": "d1"}
            ],
            "SELECT employee_id AS source_id, id AS target_id FROM allocation": [
                {"source_id": "e1", "target_id": "a1"}
            ],
            "SELECT id AS source_id, project_id AS target_id FROM allocation": [
                {"source_id": "a1", "target_id": "p1"}
            ],
            "SELECT employee_id AS source_id, project_id AS target_id FROM allocation": [
                {"source_id": "e1", "target_id": "p1"}
            ],
            "SELECT employee_id AS source_id, skill_id AS target_id FROM employee_skill": [
                {"source_id": "e1", "target_id": "s1"}
            ],
            "SELECT employee_id AS source_id, id AS target_id FROM performance_review": [
                {"source_id": "e1", "target_id": "r1"}
            ],
            "SELECT candidate_id AS source_id, recruitment_process_id AS target_id FROM candidate_evaluation": [
                {"source_id": "c1", "target_id": "rp1"}
            ],
            "SELECT candidate_id AS source_id, id AS target_id FROM candidate_evaluation": [
                {"source_id": "c1", "target_id": "ce1"}
            ],
            "SELECT id AS source_id, candidate_id AS target_id FROM candidate_evaluation": [
                {"source_id": "ce1", "target_id": "c1"}
            ],
            "SELECT id AS source_id, recruitment_process_id AS target_id FROM candidate_evaluation": [
                {"source_id": "ce1", "target_id": "rp1"}
            ],
        }

    def cursor(self):
        return FakeCursor(self.rows_by_query)


class GraphQueriesTest(unittest.TestCase):
    def setUp(self):
        self.graph = nx.MultiDiGraph()
        self.graph.add_node("employee:e1", entity_type="Employee", label="Ana")
        self.graph.add_node("department:d1", entity_type="Department", label="Technology")
        self.graph.add_node("project:p1", entity_type="Project", label="Alpha")
        self.graph.add_node("allocation:a1", entity_type="Allocation", label="Lead")
        self.graph.add_node("skill:s1", entity_type="Skill", label="Python")
        self.graph.add_edge("employee:e1", "department:d1", relation="belongsTo")
        self.graph.add_edge("employee:e1", "project:p1", relation="allocatedTo")
        self.graph.add_edge("employee:e1", "project:p1", relation="allocatedTo")
        self.graph.add_edge("employee:e1", "allocation:a1", relation="hasAllocation")
        self.graph.add_edge("allocation:a1", "project:p1", relation="allocationForProject")
        self.graph.add_edge("employee:e1", "skill:s1", relation="hasSkill")

    def test_lists_projects_and_skills_for_employee(self):
        self.assertEqual(["Alpha"], projects_for_employee(self.graph, "e1"))
        self.assertEqual(["Python"], skills_for_employee(self.graph, "e1"))

    def test_lists_employees_and_neighbor_entities_for_department_and_project(self):
        self.assertEqual(["Ana"], employees_in_department(self.graph, "d1"))
        self.assertEqual(
            [("Allocation", "Lead"), ("Employee", "Ana")],
            entities_for_project(self.graph, "p1"),
        )

    def test_exports_graph_and_validates_ontology(self):
        validate_ontology()
        with tempfile.TemporaryDirectory() as temporary_directory:
            output = Path(temporary_directory)
            export_graph(self.graph, output)

            payload = json.loads((output / "hcm_graph.json").read_text(encoding="utf-8"))
            self.assertEqual(self.graph.number_of_nodes(), len(payload["nodes"]))
            self.assertEqual(self.graph.number_of_edges(), len(payload["edges"]))
            self.assertTrue((output / "hcm_graph.png").is_file())

    def test_detects_relationship_endpoint_mismatch(self):
        expected = [{"source_id": "e1", "target_id": "d1"}]
        assert_relation_edges(self.graph, "belongsTo", "Employee", "Department", expected)

        with self.assertRaisesRegex(ValueError, "do not match"):
            assert_relation_edges(
                self.graph,
                "belongsTo",
                "Employee",
                "Project",
                [{"source_id": "e1", "target_id": "p1"}],
            )

    def test_detects_missing_source_entities(self):
        self.graph.add_edge("employee:e1", "department:missing", relation="belongsTo")

        with self.assertRaisesRegex(ValueError, "missing an entity type from the source tables"):
            assert_typed_endpoints(self.graph)

    def test_detects_node_type_mismatch(self):
        self.graph.add_node("skill:s1", entity_type="Employee", label="Wrong type")

        with self.assertRaisesRegex(ValueError, "inconsistent with its identifier"):
            assert_typed_endpoints(self.graph)

    def test_builds_and_checks_relationships_against_source_rows(self):
        self.assertEqual((9, 10), validate_graph(FakeConnection()))
        graph = build_graph(FakeConnection())
        self.assertEqual(["Alpha"], projects_for_employee(graph, "e1"))
        self.assertEqual(["Python"], skills_for_employee(graph, "e1"))


if __name__ == "__main__":
    unittest.main()
