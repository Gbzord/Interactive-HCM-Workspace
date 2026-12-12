import { useEffect } from "react";
import type { Candidate } from "../../types/candidate";
import { getStatusLabel } from "../../utils/candidateHelpers";

interface CandidateDetailsProps {
  candidate: Candidate;
  onClose: () => void;
}

function CandidateDetails({ candidate, onClose }: CandidateDetailsProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="detail-overlay">
      <button
        className="detail-backdrop"
        type="button"
        onClick={onClose}
        aria-label="Fechar detalhes do candidato"
      />
      <section
        className="detail-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="candidate-detail-title"
      >
        <div className="detail-panel-header">
          <span className="eyebrow">PERFIL DO CANDIDATO</span>
          <button
            className="icon-button close-detail-button"
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes"
          >
            ×
          </button>
        </div>
        <div className="detail-profile">
          <span className="detail-avatar" aria-hidden="true">
            {candidate.name
              .split(" ")
              .filter(Boolean)
              .slice(0, 2)
              .map((part) => part[0])
              .join("")
              .toLocaleUpperCase("pt-BR")}
          </span>
          <h2 id="candidate-detail-title">{candidate.name}</h2>
          <p>{candidate.position}</p>
          <span className={`status-badge ${candidate.status}`}>
            <span className="status-indicator" />
            {getStatusLabel(candidate.status)}
          </span>
        </div>
        <div className="detail-score">
          <div>
            <span className="eyebrow">PONTUAÇÃO</span>
            <strong>{candidate.score}<small>/100</small></strong>
          </div>
          <div className="score-track">
            <span style={{ width: `${candidate.score}%` }} />
          </div>
        </div>
        <dl className="detail-list">
          <div><dt>Etapa atual</dt><dd>{candidate.stage}</dd></div>
          <div><dt>Departamento</dt><dd>{candidate.department}</dd></div>
          <div><dt>Experiência</dt><dd>{candidate.experience}</dd></div>
          <div><dt>Localização</dt><dd>{candidate.location}</dd></div>
          <div><dt>E-mail</dt><dd>{candidate.email}</dd></div>
          <div><dt>Processo seletivo</dt><dd>#{candidate.processId}</dd></div>
        </dl>
        <button className="primary-button detail-close-cta" type="button" onClick={onClose}>
          Concluído
        </button>
      </section>
    </div>
  );
}

export default CandidateDetails;