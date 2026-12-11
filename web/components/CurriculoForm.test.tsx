import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CurriculoForm } from "./CurriculoForm";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("CurriculoForm", () => {
  it("rejeita nome preenchido só com espaços sem disparar requisição", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    const user = userEvent.setup();
    render(<CurriculoForm jobs={[]} />);

    await user.type(screen.getByLabelText(/Nome/i), "   ");
    await user.type(screen.getByLabelText(/E-mail/i), "ana@empresa.com");
    const pdf = new File(["%PDF-1.4\n%%EOF"], "cv.pdf", { type: "application/pdf" });
    await user.upload(screen.getByLabelText(/Currículo em PDF/i), pdf);
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: /Enviar currículo/i }));

    expect(await screen.findByText(/Informe seu nome/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("envia currículo válido e exibe confirmação", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 201 }));
    const user = userEvent.setup();
    render(<CurriculoForm jobs={[{ id: "550e8400-e29b-41d4-a716-446655440000", title: "Analista" }]} />);

    await user.type(screen.getByLabelText(/Nome/i), "  Maria Silva  ");
    await user.type(screen.getByLabelText(/E-mail/i), "maria@empresa.com");
    const pdf = new File(["%PDF-1.4\n%%EOF"], "cv.pdf", { type: "application/pdf" });
    await user.upload(screen.getByLabelText(/Currículo em PDF/i), pdf);
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: /Enviar currículo/i }));

    expect(await screen.findByText(/Currículo recebido/i)).toBeInTheDocument();
  });
});
