import os
from collections import Counter
from pathlib import Path

from rdflib import Graph, Namespace, OWL, RDF, RDFS

if __package__:
    from .build_graph import ROOT, build_graph
else:
    from build_graph import ROOT, build_graph

HCM = Namespace("https://example.org/hcm#")
ONTOLOGY_PATH = ROOT / "ontology" / "hcm.ttl"


def validate_ontology(path: Path = ONTOLOGY_PATH) -> None:
    ontology = Graph()
    ontology.parse(path, format="turtle")
    classes = {
        str(subject)
        for subject in ontology.subjects(RDF.type, OWL.Class)
    }
    expected_classes = {
        "Person",
        "Candidate",
        "Employee",
        "Department",
        "RecruitmentProcess",
        "CandidateEvaluation",
        "Project",
        "Allocation",
        "Skill",
        "PerformanceReview",
    }
    missing = expected_classes - {item.rsplit("#", 1)[-1] for item in classes}
    if missing:
        raise ValueError(f"Ontology is missing classes: {', '.join(sorted(missing))}")

    for prop in ontology.subjects(RDF.type, OWL.ObjectProperty):
        if ontology.value(prop, RDFS.domain) is None or ontology.value(prop, RDFS.range) is None:
            raise ValueError(f"Object property {prop} must declare both rdfs:domain and rdfs:range.")


def assert_relation_edges(
    graph,
    relation: str,
    source_type: str,
    target_type: str,
    rows: list[dict],
) -> None:
    expected = Counter(
        (
            f"{source_type.lower()}:{row['source_id']}",
            f"{target_type.lower()}:{row['target_id']}",
        )
        for row in rows
    )
    actual = Counter(
        (source, target)
        for source, target, attributes in graph.edges(data=True)
        if attributes.get("relation") == relation
    )
    if actual != expected:
        raise ValueError(f"{relation} graph edges do not match their source records.")


def assert_typed_endpoints(graph) -> None:
    for node, attributes in graph.nodes(data=True):
        entity_type = attributes.get("entity_type")
        if not isinstance(entity_type, str) or not entity_type:
            raise ValueError(f"Node {node} is missing an entity type from the source tables.")
        if not isinstance(node, str) or not node.startswith(f"{entity_type.lower()}:"):
            raise ValueError(f"Node {node} has an entity type inconsistent with its identifier.")


def validate_graph(connection) -> tuple[int, int]:
    graph = build_graph(connection)
    expected_relations = {
        "belongsTo": ("Employee", "Department", "SELECT id AS source_id, department_id AS target_id FROM employee"),
        "hasAllocation": ("Employee", "Allocation", "SELECT employee_id AS source_id, id AS target_id FROM allocation"),
        "allocationForProject": ("Allocation", "Project", "SELECT id AS source_id, project_id AS target_id FROM allocation"),
        "allocatedTo": ("Employee", "Project", "SELECT employee_id AS source_id, project_id AS target_id FROM allocation"),
        "hasSkill": ("Employee", "Skill", "SELECT employee_id AS source_id, skill_id AS target_id FROM employee_skill"),
        "hasReview": ("Employee", "PerformanceReview", "SELECT employee_id AS source_id, id AS target_id FROM performance_review"),
        "participatesIn": (
            "Candidate",
            "RecruitmentProcess",
            "SELECT candidate_id AS source_id, recruitment_process_id AS target_id FROM candidate_evaluation",
        ),
        "evaluatedIn": ("Candidate", "CandidateEvaluation", "SELECT candidate_id AS source_id, id AS target_id FROM candidate_evaluation"),
        "evaluatesCandidate": ("CandidateEvaluation", "Candidate", "SELECT id AS source_id, candidate_id AS target_id FROM candidate_evaluation"),
        "evaluatesProcess": (
            "CandidateEvaluation",
            "RecruitmentProcess",
            "SELECT id AS source_id, recruitment_process_id AS target_id FROM candidate_evaluation",
        ),
    }
    with connection.cursor() as cursor:
        for relation, (source_type, target_type, query) in expected_relations.items():
            cursor.execute(query)
            assert_relation_edges(graph, relation, source_type, target_type, list(cursor.fetchall()))

    assert_typed_endpoints(graph)

    return graph.number_of_nodes(), graph.number_of_edges()


def main() -> None:
    validate_ontology()
    database_url = os.environ.get("DATABASE_URL")
    if not database_url:
        raise RuntimeError("Set DATABASE_URL to a PostgreSQL connection URI before validating the graph.")

    import psycopg
    from psycopg.rows import dict_row

    with psycopg.connect(database_url, row_factory=dict_row) as connection:
        nodes, edges = validate_graph(connection)
    print(f"Ontology and graph are valid ({nodes} nodes, {edges} edges).")


if __name__ == "__main__":
    main()