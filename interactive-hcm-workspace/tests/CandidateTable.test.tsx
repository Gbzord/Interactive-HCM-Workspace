import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { candidates } from "../src/mocks/candidates";
import CandidateTable from "../src/components/candidates/CandidateTable";

describe("CandidateTable", () => {
  it("announces the loading state", () => {
    render(
      <CandidateTable
        candidates={[]}
        loading
        onSelect={vi.fn()}
        selectedCandidateId={null}
      />,
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "Carregando candidatos...",
    );
  });

  it("selects a candidate from its row action", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const candidate = candidates[0];

    render(
      <CandidateTable
        candidates={[candidate]}
        loading={false}
        onSelect={onSelect}
        selectedCandidateId={null}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: `Ver detalhes de ${candidate.name}`,
      }),
    );

    expect(onSelect).toHaveBeenCalledWith(candidate);
  });
});
