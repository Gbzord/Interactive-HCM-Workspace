const navigationItems = [
  { label: "Visão geral", href: "#overview", icon: "⌂", page: "overview" },
  { label: "Candidatos", href: "#candidates", icon: "◎", page: "candidates" },
  { label: "Analytics", href: "#analytics", icon: "▥", page: "analytics" },
  { label: "Colaboradores", href: "#employees", icon: "♙", page: "employees" },
  { label: "Projetos", href: "#projects", icon: "▦", page: "projects" },
  { label: "Conhecimento", href: "#knowledge", icon: "✦", page: "knowledge" },
  { label: "Grafo", href: "#graph", icon: "◉", page: "graph" },
];

function Sidebar() {
  const currentPage = window.location.hash.slice(1) || "overview";

  return (
    <aside className="sidebar">
      <a className="brand" href="#overview" aria-label="Interactive HCM, início">
        <span className="brand-mark" aria-hidden="true">H</span>
        <span className="brand-copy">
          <strong>HCM</strong>
          <span>Inteligência De Pessoas</span>
        </span>
      </a>

      <div className="workspace-switcher">
        <span className="workspace-avatar">G</span>
        <span className="workspace-copy">
          <strong>Gerente de Capital Humano</strong>
          
        </span>
        <span className="switcher-chevron" aria-hidden="true">▾</span>
      </div>

      <nav className="primary-navigation" aria-label="Navegação principal">
        <span className="navigation-label">WORKSPACE</span>
        {navigationItems.map((item) => {
          const isActive = currentPage === item.page;
          return (
            <a
              className={`navigation-link${isActive ? " active" : ""}`}
              href={item.href}
              key={item.label}
              aria-current={isActive ? "page" : undefined}
            >
              <span className="navigation-icon" aria-hidden="true">{item.icon}</span>
              {item.label}
            </a>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <a className="navigation-link" href="#settings">
          <span className="navigation-icon" aria-hidden="true">⚙</span>
          Configurações
        </a>
        <div className="sidebar-help">
          <span className="help-dot" aria-hidden="true" />
          <span>
            <strong>Ambiente de demonstração</strong>
            <small>Dados sintéticos</small>
          </span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;