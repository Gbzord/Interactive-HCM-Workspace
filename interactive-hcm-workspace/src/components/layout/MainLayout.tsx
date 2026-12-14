import type { ReactNode } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";

interface MainLayoutProps {
  children: ReactNode;
  search?: string;
  onSearchChange?: (value: string) => void;
  pageTitle?: string;
  searchPlaceholder?: string;
}

function MainLayout({
  children,
  search,
  onSearchChange,
  pageTitle = "Visão geral",
  searchPlaceholder,
}: MainLayoutProps) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <Header
          pageTitle={pageTitle}
          search={search}
          onSearchChange={onSearchChange}
          searchPlaceholder={searchPlaceholder}
        />
        <main className="workspace-content">{children}</main>
        <footer className="app-footer">
          <span>Interactive HCM Workspace</span>
          <span>Fase 2 · Dados demonstrativos</span>
        </footer>
      </div>
    </div>
  );
}

export default MainLayout;