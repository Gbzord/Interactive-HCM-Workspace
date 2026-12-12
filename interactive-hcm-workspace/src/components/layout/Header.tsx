interface HeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
}

function Header({ search, onSearchChange }: HeaderProps) {
  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span>Workspace</span>
        <span aria-hidden="true">/</span>
        <strong>Visão geral</strong>
      </div>

      <label className="global-search">
        <span className="search-icon" aria-hidden="true">⌕</span>
        <span className="visually-hidden">Buscar candidatos</span>
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Buscar candidato, cargo..."
        />
        <kbd>⌘ K</kbd>
      </label>

      <div className="topbar-actions">
        <button className="icon-button notification-button" type="button" aria-label="Notificações">
          ♧
          <span className="notification-dot" />
        </button>
        <span className="topbar-divider" />
        <button className="profile-button" type="button" aria-label="Perfil de Gabriel Christino">
          <span className="profile-avatar">GC</span>
          <span className="profile-copy">
            <strong>Gabriel Christino</strong>
            
          </span>
          <span className="switcher-chevron" aria-hidden="true">▾</span>
        </button>
      </div>
    </header>
  );
}

export default Header;