import { useCallback, useMemo, useState, type KeyboardEvent } from "react";
import { useApiResource } from "../../hooks/useApiResource";
import { getKnowledgeGraph } from "../../services/knowledgeService";
import type { GraphNode } from "../../types/knowledge";
import MainLayout from "../layout/MainLayout";
import ScreenState from "./ScreenState";

const graphWidth = 1120;
const graphHeight = 620;
const graphColors: Record<string, string> = {
  Candidate: "#a98be8",
  CandidateEvaluation: "#d0bff1",
  RecruitmentProcess: "#8065c5",
  Employee: "#63a6ca",
  Department: "#71b28d",
  Project: "#d4a246",
  Allocation: "#e8c77d",
  Skill: "#8bb79c",
  PerformanceReview: "#82a4d6",
};

function KnowledgeGraphPage() {
  const load = useCallback(() => getKnowledgeGraph(), []);
  const { data, loading, error, retry } = useApiResource(load);
  const [enabledTypes, setEnabledTypes] = useState<string[] | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const graph = data ?? { nodes: [], edges: [] };
  const nodeTypes = useMemo(
    () => Array.from(new Set(graph.nodes.map((node) => node.entity_type))).sort(),
    [graph.nodes],
  );
  const activeTypes = enabledTypes ?? nodeTypes;
  const visibleNodes = useMemo(
    () => graph.nodes.filter((node) => activeTypes.includes(node.entity_type)),
    [activeTypes, graph.nodes],
  );
  const visibleNodeIds = useMemo(
    () => new Set(visibleNodes.map((node) => node.id)),
    [visibleNodes],
  );
  const visibleEdges = useMemo(
    () => graph.edges.filter((edge) => visibleNodeIds.has(edge.source) && visibleNodeIds.has(edge.target)),
    [graph.edges, visibleNodeIds],
  );
  const positions = useMemo(() => {
    const result = new Map<string, { x: number; y: number }>();
    const groups = new Map<string, GraphNode[]>();
    for (const type of nodeTypes) {
      groups.set(type, visibleNodes.filter((node) => node.entity_type === type));
    }
    const visibleGroups = nodeTypes.filter((type) => (groups.get(type)?.length ?? 0) > 0);
    visibleGroups.forEach((type, typeIndex) => {
      const group = groups.get(type) ?? [];
      const x = visibleGroups.length === 1
        ? graphWidth / 2
        : 64 + (typeIndex * (graphWidth - 128)) / (visibleGroups.length - 1);
      group.forEach((node, nodeIndex) => {
        const y = group.length === 1
          ? graphHeight / 2
          : 48 + (nodeIndex * (graphHeight - 96)) / (group.length - 1);
        result.set(node.id, { x, y });
      });
    });
    return result;
  }, [nodeTypes, visibleNodes]);
  const nodeById = useMemo(
    () => new Map(graph.nodes.map((node) => [node.id, node])),
    [graph.nodes],
  );
  const selectedNode = selectedNodeId ? nodeById.get(selectedNodeId) ?? null : null;
  const connectedEdges = useMemo(
    () => selectedNode
      ? visibleEdges.filter((edge) => edge.source === selectedNode.id || edge.target === selectedNode.id)
      : [],
    [selectedNode, visibleEdges],
  );
  const connectedNodeIds = useMemo(() => {
    const ids = new Set<string>();
    for (const edge of connectedEdges) {
      ids.add(edge.source);
      ids.add(edge.target);
    }
    return ids;
  }, [connectedEdges]);

  const toggleType = (type: string) => {
    const currentTypes = enabledTypes ?? nodeTypes;
    const nextTypes = currentTypes.includes(type)
      ? currentTypes.filter((item) => item !== type)
      : [...currentTypes, type];
    setEnabledTypes(nextTypes.length === nodeTypes.length ? null : nextTypes);
    if (selectedNode && !nextTypes.includes(selectedNode.entity_type)) {
      setSelectedNodeId(null);
    }
  };

  const selectNodeWithKeyboard = (
    event: KeyboardEvent<SVGGElement>,
    nodeId: string,
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setSelectedNodeId(nodeId);
    }
  };

  return (
    <MainLayout pageTitle="Grafo HCM">
      <section className="screen-container" aria-labelledby="graph-title">
        <header className="screen-heading">
          <div>
            <span className="eyebrow">EXPLORA AS RELAÇÕES</span>
            <h1 id="graph-title">Grafo de conhecimento HCM</h1>
            <p>Selecione um nó para destacar conexões; filtre entidades e ajuste o zoom.</p>
          </div>
          <div className="graph-summary">
            <span><strong>{graph.nodes.length}</strong> nós</span>
            <span><strong>{graph.edges.length}</strong> relações</span>
          </div>
        </header>

        <ScreenState loading={loading} error={error} retry={retry} />
        {!loading && !error && (
          <>
            <div className="graph-toolbar">
              <div className="graph-type-filters" aria-label="Filtrar tipos de entidade">
                {nodeTypes.map((type) => (
                  <button
                    className={`graph-filter${activeTypes.includes(type) ? " selected" : ""}`}
                    key={type}
                    type="button"
                    aria-pressed={activeTypes.includes(type)}
                    onClick={() => toggleType(type)}
                  >
                    <span style={{ backgroundColor: graphColors[type] ?? "#9a96a3" }} />
                    {type}
                  </button>
                ))}
                {nodeTypes.length > 0 && (
                  <button className="graph-reset-button" type="button" onClick={() => setEnabledTypes(null)}>
                    Mostrar todos
                  </button>
                )}
              </div>
              <label className="graph-zoom-control">
                Zoom
                <input
                  type="range"
                  min="0.75"
                  max="1.5"
                  step="0.05"
                  value={zoom}
                  onChange={(event) => setZoom(Number(event.target.value))}
                  aria-label="Ajustar zoom do grafo"
                />
                <span>{Math.round(zoom * 100)}%</span>
              </label>
            </div>

            <div className="graph-workspace">
              <div className="panel graph-canvas-panel">
                {visibleNodes.length > 0 ? (
                  <div className="graph-canvas-scroll">
                    <svg
                      className="knowledge-graph-svg"
                      viewBox={`0 0 ${graphWidth} ${graphHeight}`}
                      role="group"
                      aria-label={`Grafo interativo com ${visibleNodes.length} entidades e ${visibleEdges.length} relações visíveis`}
                    >
                      <defs>
                        <marker id="graph-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                          <path d="M0,0 L8,4 L0,8 z" fill="#b9b5c2" />
                        </marker>
                      </defs>
                      <g transform={`translate(${graphWidth * (1 - zoom) / 2} ${graphHeight * (1 - zoom) / 2}) scale(${zoom})`}>
                        {visibleEdges.map((edge, index) => {
                          const source = positions.get(edge.source);
                          const target = positions.get(edge.target);
                          if (!source || !target) {
                            return null;
                          }
                          const highlighted = selectedNode
                            ? edge.source === selectedNode.id || edge.target === selectedNode.id
                            : false;
                          return (
                            <g key={`${edge.source}-${edge.target}-${edge.relation}-${index}`}>
                              <line
                                x1={source.x}
                                y1={source.y}
                                x2={target.x}
                                y2={target.y}
                                className={`graph-edge${highlighted ? " highlighted" : ""}`}
                                markerEnd="url(#graph-arrow)"
                              />
                              {highlighted && (
                                <text
                                  x={(source.x + target.x) / 2}
                                  y={(source.y + target.y) / 2 - 5}
                                  className="graph-edge-label"
                                >
                                  {edge.relation}
                                </text>
                              )}
                            </g>
                          );
                        })}
                        {visibleNodes.map((node) => {
                          const point = positions.get(node.id);
                          if (!point) {
                            return null;
                          }
                          const isSelected = selectedNodeId === node.id;
                          const isConnected = !selectedNode || connectedNodeIds.has(node.id);
                          return (
                            <g
                              className={`graph-node${isSelected ? " is-selected" : ""}${isConnected ? "" : " is-muted"}`}
                              key={node.id}
                              role="button"
                              tabIndex={0}
                              aria-label={`${node.entity_type}: ${node.label}`}
                              aria-pressed={isSelected}
                              onClick={() => setSelectedNodeId(node.id)}
                              onKeyDown={(event) => selectNodeWithKeyboard(event, node.id)}
                            >
                              <circle
                                cx={point.x}
                                cy={point.y}
                                r={isSelected ? 12 : 9}
                                fill={graphColors[node.entity_type] ?? "#9a96a3"}
                              />
                              <text x={point.x} y={point.y + 24} textAnchor="middle">
                                {node.label.length > 16 ? `${node.label.slice(0, 15)}…` : node.label}
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    </svg>
                  </div>
                ) : (
                  <p className="empty-state">Ative um tipo de entidade para visualizar o grafo.</p>
                )}
              </div>

              <aside className="panel graph-details" aria-live="polite">
                {selectedNode ? (
                  <>
                    <span className="eyebrow">ENTIDADE SELECIONADA</span>
                    <span
                      className="graph-detail-type"
                      style={{ backgroundColor: graphColors[selectedNode.entity_type] ?? "#9a96a3" }}
                    >
                      {selectedNode.entity_type}
                    </span>
                    <h2>{selectedNode.label}</h2>
                    <p className="graph-node-id">{selectedNode.id}</p>
                    <dl className="graph-attribute-list">
                      {Object.entries(selectedNode)
                        .filter(([key]) => !["id", "entity_type", "label"].includes(key))
                        .map(([key, value]) => (
                          <div key={key}>
                            <dt>{key}</dt>
                            <dd>{String(value)}</dd>
                          </div>
                        ))}
                    </dl>
                    <strong className="graph-connection-count">
                      {connectedEdges.length} relações conectadas
                    </strong>
                    <ul className="graph-connection-list">
                      {connectedEdges.map((edge, index) => {
                        const otherId = edge.source === selectedNode.id ? edge.target : edge.source;
                        const otherNode = nodeById.get(otherId);
                        return (
                          <li key={`${edge.relation}-${otherId}-${index}`}>
                            <span>{edge.relation}</span>
                            <button type="button" onClick={() => setSelectedNodeId(otherId)}>
                              {otherNode?.label ?? otherId}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                ) : (
                  <div className="graph-empty-detail">
                    <span className="graph-detail-orb" aria-hidden="true">◉</span>
                    <h2>Explore as conexões</h2>
                    <p>Selecione um nó do grafo para ver suas relações e navegar pelas entidades conectadas.</p>
                  </div>
                )}
              </aside>
            </div>
            <p className="graph-footnote">
              O grafo é uma projeção de leitura dos dados do System of Record; não altera os registros de origem.
            </p>
          </>
        )}
      </section>
    </MainLayout>
  );
}

export default KnowledgeGraphPage;
