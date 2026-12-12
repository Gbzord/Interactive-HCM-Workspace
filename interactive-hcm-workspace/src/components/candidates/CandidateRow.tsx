import type { Candidate } from "../../types/candidate";
import { getStatusLabel } from "../../utils/candidateHelpers";

interface CandidateRowProps {
  candidate: Candidate;
  onSelect: (candidate: Candidate) => void;
  selected: boolean;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toLocaleUpperCase("pt-BR");
}

function formatUpdatedAt(value: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
  }).format(new Date(value));
}

function CandidateRow({ candidate, onSelect, selected }: CandidateRowProps) {
  return (
    <tr className={selected ? "candidate-row selected" : "candidate-row"}>
      <td>
        <div className="candidate-identity">
          <span className="candidate-avatar" aria-hidden="true">
            {getInitials(candidate.name)}
          </span>
          <span className="candidate-name-block">
            <strong>{candidate.name}</strong>
            <small>{candidate.email}</small>
          </span>
        </div>
      </td>
      <td>
        <span className="candidate-position">{candidate.position}</span>
        <small className="candidate-department">{candidate.department}</small>
      </td>
      <td><span className="stage-label">{candidate.stage}</span></td>
      <td>
        <span className="score-value">{candidate.score}</span>
        <span className="score-unit">/100</span>
      </td>
      <td>
        <span className={`status-badge ${candidate.status}`}>
          <span className="status-indicator" />
          {getStatusLabel(candidate.status)}
        </span>
      </td>
      <td className="updated-cell">{formatUpdatedAt(candidate.updatedAt)}</td>
      <td>
        <button
          className="row-action"
          type="button"
          onClick={() => onSelect(candidate)}
          aria-label={`Ver detalhes de ${candidate.name}`}
          aria-pressed={selected}
        >
          →
        </button>
      </td>
    </tr>
  );
}

export default CandidateRow;