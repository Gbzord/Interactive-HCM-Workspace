import type { Candidate } from "../../types/candidate";
import CandidateRow from "./CandidateRow";

interface CandidateTableProps {
  candidates: Candidate[];
  onSelect: (candidate: Candidate) => void;
  selectedCandidateId: number | null;
  loading: boolean;
}

function CandidateTable({
  candidates,
  onSelect,
  selectedCandidateId,
  loading,
}: CandidateTableProps) {
  if (loading) {
    return (
      <div className="table-state" role="status">
        <span className="loading-spinner" />
        Carregando candidatos...
      </div>
    );
  }

  if (candidates.length === 0) {
    return (
      <div className="table-state empty-state">
        <span className="empty-state-icon" aria-hidden="true">◌</span>
        <strong>Nenhum candidato encontrado</strong>
        <span>Tente ajustar a busca ou os filtros selecionados.</span>
      </div>
    );
  }

  return (
    <div className="table-scroll-region">
      <table className="candidate-table">
        <thead>
          <tr>
            <th scope="col">Candidato</th>
            <th scope="col">Cargo</th>
            <th scope="col">Etapa</th>
            <th scope="col">Pontuação</th>
            <th scope="col">Status</th>
            <th scope="col">Atualizado</th>
            <th scope="col"><span className="visually-hidden">Ações</span></th>
          </tr>
        </thead>
        <tbody>
          {candidates.map((candidate) => (
            <CandidateRow
              candidate={candidate}
              key={candidate.id}
              onSelect={onSelect}
              selected={candidate.id === selectedCandidateId}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CandidateTable;