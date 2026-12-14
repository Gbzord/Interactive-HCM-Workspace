import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../src/app/App";

afterEach(() => {
  vi.unstubAllEnvs();
  window.location.hash = "";
});

describe("Phase 2 screens", () => {
  it("navigates through workforce, project, knowledge and interactive graph views", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "");
    window.location.hash = "#overview";
    render(<App />);

    fireEvent.click(screen.getByRole("link", { name: "Colaboradores" }));
    expect(await screen.findByRole("heading", { name: "Diretório de pessoas" })).toBeTruthy();

    fireEvent.click(screen.getByRole("link", { name: "Projetos" }));
    expect(await screen.findByRole("heading", { name: "Project Alpha" })).toBeTruthy();

    fireEvent.click(screen.getByRole("link", { name: "Conhecimento" }));
    expect(await screen.findByRole("heading", { name: "Competências por colaborador" })).toBeTruthy();

    fireEvent.click(screen.getByRole("link", { name: "Grafo" }));
    const employeeNode = await screen.findByRole("button", { name: "Employee: Alex Silva" });
    fireEvent.click(employeeNode);

    expect(screen.getAllByText("belongsTo").length).toBeGreaterThan(0);
  });
});
