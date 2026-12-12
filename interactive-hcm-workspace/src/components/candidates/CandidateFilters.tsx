import type {
  CandidateSortOrder,
  CandidateStatusFilter,
} from "../../utils/candidateHelpers";

interface CandidateFiltersProps {
  status: CandidateStatusFilter;
  sortOrder: CandidateSortOrder;
  onStatusChange: (status: CandidateStatusFilter) => void;
  onSortChange: (order: CandidateSortOrder) => void;
  onClear: () => void;
  hasActiveFilters: boolean;
}

function CandidateFilters({
  status,
  sortOrder,
  onStatusChange,
  onSortChange,
  onClear,
  hasActiveFilters,
}: CandidateFiltersProps) {
  return (
    <div className="candidate-filters">
      <label className="filter-control">
        <span>Status</span>
        <select
          value={status}
          onChange={(event) =>
            onStatusChange(event.target.value as CandidateStatusFilter)
          }
        >
          <option value="all">Todos os status</option>
          <option value="approved">Aprovados</option>
          <option value="pending">Pendentes</option>
          <option value="rejected">Reprovados</option>
        </select>
      </label>

      <label className="filter-control">
        <span>Ordenar por</span>
        <select
          value={sortOrder}
          onChange={(event) =>
            onSortChange(event.target.value as CandidateSortOrder)
          }
        >
          <option value="default">Mais recentes</option>
          <option value="score-desc">Maior pontuação</option>
          <option value="score-asc">Menor pontuação</option>
        </select>
      </label>

      {hasActiveFilters && (
        <button className="clear-filters-button" type="button" onClick={onClear}>
          Limpar filtros
        </button>
      )}
    </div>
  );
}

export default CandidateFilters;