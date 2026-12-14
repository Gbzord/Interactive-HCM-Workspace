import { useCallback, useMemo, useState } from "react";
import CandidateDetails from "../candidates/CandidateDetails";
import CandidateFilters from "../candidates/CandidateFilters";
import CandidateTable from "../candidates/CandidateTable";
import ChatWorkspace from "../chat/ChatWorkspace";
import MainLayout from "../layout/MainLayout";
import MetricCard from "./MetricCard";
import { useCandidates } from "../../hooks/useCandidates";
import type { Candidate } from "../../types/candidate";
import type { AgentResponse } from "../../types/chat";
import {
  filterAndSortCandidates,
  interpretCandidateRequest,
  type CandidateSortOrder,
  type CandidateStatusFilter,
} from "../../utils/candidateHelpers";

function Dashboard() {
  const { data, loading, error, retry } = useCandidates();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<CandidateStatusFilter>("all");
  const [sortOrder, setSortOrder] = useState<CandidateSortOrder>("default");
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(
    null,
  );
  const [chatCandidates, setChatCandidates] = useState<Candidate[] | null>(null);
  const [chatResultTitle, setChatResultTitle] = useState<string | null>(null);

  const candidateSource = chatCandidates ?? data;
  const visibleCandidates = useMemo(
    () =>
      filterAndSortCandidates(
        candidateSource,
        search,
        status,
        sortOrder,
      ),
    [candidateSource, search, sortOrder, status],
  );

  const approvedCount = data.filter(
    (candidate) => candidate.status === "approved",
  ).length;
  const pendingCount = data.filter(
    (candidate) => candidate.status === "pending",
  ).length;
  const activeProcessCount = new Set(data.map((candidate) => candidate.processId))
    .size;
  const stages = [
    "Triagem",
    "Entrevista inicial",
    "Entrevista técnica",
    "Entrevista final",
  ];
  const formattedDate = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  })
    .format(new Date())
    .toLocaleUpperCase("pt-BR");

  const handleClearFilters = useCallback(() => {
    setSearch("");
    setStatus("all");
    setSortOrder("default");
    setChatCandidates(null);
    setChatResultTitle(null);
  }, []);

  const handleCloseDetails = useCallback(() => {
    setSelectedCandidate(null);
  }, []);

  const handleAssistantRequest = useCallback(
    (message: string): AgentResponse => {
      const intent = interpretCandidateRequest(message);

      if (intent.type === "top") {
        const processCandidates = intent.processId
          ? data.filter((candidate) => candidate.processId === intent.processId)
          : data;
        const rankedCandidates = filterAndSortCandidates(
          processCandidates,
          "",
          "all",
          "score-desc",
        ).slice(0, intent.limit);
        const title = intent.processId
          ? `Top ${intent.limit} · Processo ${intent.processId}`
          : `Top ${intent.limit} candidatos`;

        setSearch("");
        setStatus("all");
        setSortOrder("default");
        setChatCandidates(rankedCandidates);
        setChatResultTitle(title);

        return {
          type: "candidate_table",
          title,
          candidates: rankedCandidates,
          content:
            rankedCandidates.length > 0
              ? `Encontrei ${rankedCandidates.length} candidatos com as maiores pontuações. A tabela foi atualizada com o ranking.`
              : "Não encontrei candidatos para esse processo seletivo.",
        };
      }

      if (intent.type === "status") {
        const matchingCandidates = data.filter(
          (candidate) => candidate.status === intent.status,
        );
        const statusLabels = {
          approved: "aprovados",
          pending: "pendentes",
          rejected: "reprovados",
        };
        const title = `Candidatos ${statusLabels[intent.status]}`;

        setSearch("");
        setStatus("all");
        setSortOrder("default");
        setChatCandidates(matchingCandidates);
        setChatResultTitle(title);

        return {
          type: "candidate_table",
          title,
          candidates: matchingCandidates,
          content: `Encontrei ${matchingCandidates.length} candidatos ${statusLabels[intent.status]}. A tabela foi atualizada.`,
        };
      }

      if (intent.type === "all") {
        handleClearFilters();

        return {
          type: "candidate_table",
          title: "Todos os candidatos",
          candidates: data,
          content: `Exibindo todos os ${data.length} candidatos. Os filtros foram limpos.`,
        };
      }

      return {
        type: "text",
        content:
          "Ainda não reconheço esse comando. Tente pedir o top 5 do processo 001 ou filtrar candidatos aprovados, pendentes ou reprovados.",
      };
    },
    [data, handleClearFilters],
  );

  return (
    <MainLayout
      pageTitle="Visão geral"
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Buscar candidato, cargo..."
    >
      <div className="dashboard-layout" id="overview">
        <div className="dashboard-primary">
          <section className="welcome-section">
            <div>
              <span className="eyebrow">{formattedDate}</span>
              <h1>Visão geral</h1>
              <p>Acompanhe seus talentos e processos seletivos em um só lugar.</p>
            </div>
            <button
              className="primary-button"
              type="button"
              onClick={() => document.getElementById("chat-prompt")?.focus()}
            >
              <span aria-hidden="true">✦</span>
              PeopleSphere AI
            </button>
          </section>

          {error && (
            <div className="error-banner" role="alert">
              <span>
                <strong>Não foi possível carregar os candidatos.</strong>
                <small>{error}</small>
              </span>
              <button className="secondary-button" type="button" onClick={retry}>
                Tentar novamente
              </button>
            </div>
          )}

          <section className="metrics-grid" aria-label="Indicadores de recrutamento">
            <MetricCard
              label="Total de candidatos"
              value={loading ? "—" : data.length}
              supportingText="Na base de demonstração"
              icon="◎"
              tone="violet"
            />
            <MetricCard
              label="Aprovados"
              value={loading ? "—" : approvedCount}
              supportingText="Prontos para avançar"
              icon="✓"
              tone="green"
            />
            <MetricCard
              label="Em avaliação"
              value={loading ? "—" : pendingCount}
              supportingText="Aguardando decisão"
              icon="◷"
              tone="amber"
            />
            <MetricCard
              label="Processos ativos"
              value={loading ? "—" : activeProcessCount}
              supportingText="Com candidatos inscritos"
              icon="↗"
              tone="blue"
            />
          </section>

          <section className="overview-panels" id="analytics">
            <article className="panel pipeline-panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">FUNIL DE TALENTOS</span>
                  <h2>Pipeline de recrutamento</h2>
                </div>
                <span className="panel-period">Todos os processos <span aria-hidden="true">⌄</span></span>
              </div>
              <div className="pipeline-stages">
                {stages.map((stage, index) => {
                  const count = data.filter(
                    (candidate) => candidate.stage === stage,
                  ).length;
                  const maxCount = Math.max(data.length, 1);
                  const width = Math.max((count / maxCount) * 100, 8);

                  return (
                    <div className="pipeline-stage" key={stage}>
                      <div className="stage-topline">
                        <span className="stage-number">0{index + 1}</span>
                        <span className="stage-name">{stage}</span>
                        <strong>{count}</strong>
                      </div>
                      <div className="pipeline-track">
                        <span style={{ width: `${width}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="pipeline-footer">
                <span><span className="pipeline-legend-dot" /> Candidatos por etapa</span>
                <span>{data.length} no total</span>
              </div>
            </article>

            <article className="panel insight-panel">
              <div className="insight-orb" aria-hidden="true">✦</div>
              <span className="eyebrow">INSIGHT DO WORKSPACE</span>
              <h2>Decisões melhores começam com contexto.</h2>
              <p>
                Explore pontuações, etapas e status usando o assistente. Os
                resultados aparecem diretamente na tabela.
              </p>
              <a href="#chat-workspace" className="text-link">
                Explorar com o assistente <span aria-hidden="true">→</span>
              </a>
            </article>
          </section>

          <section className="panel candidate-panel" id="candidates">
            <div className="candidate-panel-heading">
              <div>
                <span className="eyebrow">TALENTOS</span>
                <h2>Candidatos</h2>
                <p>
                  {visibleCandidates.length}{" "}
                  {visibleCandidates.length === 1 ? "registro" : "registros"}
                  {chatResultTitle ? ` · ${chatResultTitle}` : " na base"}
                </p>
              </div>
              <CandidateFilters
                status={status}
                sortOrder={sortOrder}
                onStatusChange={setStatus}
                onSortChange={setSortOrder}
                onClear={handleClearFilters}
                hasActiveFilters={
                  search.length > 0 ||
                  status !== "all" ||
                  sortOrder !== "default" ||
                  chatCandidates !== null
                }
              />
            </div>
            <CandidateTable
              candidates={visibleCandidates}
              loading={loading}
              onSelect={setSelectedCandidate}
              selectedCandidateId={selectedCandidate?.id ?? null}
            />
            <div className="candidate-panel-footer">
              <span>Exibindo dados sintéticos para demonstração</span>
              <a href="#chat-workspace">Consultar com assistente <span aria-hidden="true">→</span></a>
            </div>
          </section>
        </div>

        <aside className="dashboard-aside">
          <ChatWorkspace
            disabled={loading || Boolean(error)}
            onSendMessage={handleAssistantRequest}
          />
          <div className="privacy-note">
            <span aria-hidden="true">♧</span>
            <p>
              <strong>Privacidade em primeiro lugar</strong>
              Esta demonstração usa somente dados fictícios.
            </p>
          </div>
        </aside>
      </div>

      {selectedCandidate && (
        <CandidateDetails
          candidate={selectedCandidate}
          onClose={handleCloseDetails}
        />
      )}
    </MainLayout>
  );
}

export default Dashboard;