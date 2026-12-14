import { useEffect, useState } from "react";
import Dashboard from "../components/dashboard/Dashboard";
import EmployeesPage from "../components/knowledge/EmployeesPage";
import KnowledgeGraphPage from "../components/knowledge/KnowledgeGraphPage";
import KnowledgePage from "../components/knowledge/KnowledgePage";
import ProjectsPage from "../components/knowledge/ProjectsPage";

function getCurrentPage(): string {
  return window.location.hash.slice(1) || "overview";
}

function App() {
  const [page, setPage] = useState(getCurrentPage);

  useEffect(() => {
    const updatePage = () => setPage(getCurrentPage());
    window.addEventListener("hashchange", updatePage);
    return () => window.removeEventListener("hashchange", updatePage);
  }, []);

  switch (page) {
    case "employees":
      return <EmployeesPage />;
    case "projects":
      return <ProjectsPage />;
    case "knowledge":
      return <KnowledgePage />;
    case "graph":
      return <KnowledgeGraphPage />;
    default:
      return <Dashboard />;
  }
}

export default App;