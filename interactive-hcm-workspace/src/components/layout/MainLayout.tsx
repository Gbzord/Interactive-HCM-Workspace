import type { ReactNode } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";

interface MainLayoutProps {
  children: ReactNode;
  search: string;
  onSearchChange: (value: string) => void;
}

function MainLayout({ children, search, onSearchChange }: MainLayoutProps) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <Header search={search} onSearchChange={onSearchChange} />
        <main className="workspace-content">{children}</main>
        <footer className="app-footer">
          <span>Interactive HCM Workspace</span>
          <span>Fase 1 · Protótipo local</span>
        </footer>
      </div>
    </div>
  );
}

export default MainLayout;