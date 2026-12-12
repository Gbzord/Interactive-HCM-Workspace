const navigationItems = [
  { label: "Visão geral", href: "#overview", icon: "⌂", active: true },
  { label: "Recrutamento", href: "#candidates", icon: "◈", active: false },
  { label: "Candidatos", href: "#candidates", icon: "◎", active: false },
  { label: "Analytics", href: "#analytics", icon: "▥", active: false },
];

function Sidebar() {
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
        {navigationItems.map((item) => (
          <a
            className={`navigation-link${item.active ? " active" : ""}`}
            href={item.href}
            key={item.label}
            aria-current={item.active ? "page" : undefined}
          >
            <span className="navigation-icon" aria-hidden="true">{item.icon}</span>
            {item.label}
          </a>
        ))}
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