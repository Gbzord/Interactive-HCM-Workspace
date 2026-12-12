import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Dashboard from "../src/components/dashboard/Dashboard";

describe("Dashboard integration", () => {
  it("loads candidates and updates the table from an assistant request", async () => {
    const user = userEvent.setup();

    render(<Dashboard />);

    await screen.findByText("Ana Martins");
    const table = screen.getByRole("table");

    expect(within(table).getByText("Ana Martins")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Quais candidatos estão pendentes?",
      }),
    );

    await screen.findByText("6 registros · Candidatos pendentes");

    expect(within(table).getByText("Rafael Costa")).toBeInTheDocument();
    expect(within(table).queryByText("Ana Martins")).not.toBeInTheDocument();
    expect(
      screen.getByText("6 registros · Candidatos pendentes"),
    ).toBeInTheDocument();
  });
});
