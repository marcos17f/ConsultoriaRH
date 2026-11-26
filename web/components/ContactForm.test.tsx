import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "./ContactForm";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams() }));

const services = [{ id: "1", slug: "rh", title: "Consultoria de RH" }];

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function fillValid(consent = true) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/^Nome/), "Maria");
  await user.type(screen.getByLabelText(/^E-mail/), "maria@x.com");
  await user.type(screen.getByLabelText(/^Mensagem/), "Quero conversar sobre RH");
  if (consent) await user.click(screen.getByRole("checkbox"));
  await user.click(screen.getByRole("button", { name: "Enviar mensagem" }));
}

describe("ContactForm", () => {
  it("mostra erros por campo e não envia sem consentimento", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<ContactForm services={services} />);
    await fillValid(false);
    expect(await screen.findByText("É necessário aceitar a política de privacidade")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("envia o lead e mostra a confirmação com WhatsApp", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<ContactForm services={services} whatsappHref="https://wa.me/5511999990000" />);
    await fillValid();
    expect(await screen.findByText("Mensagem enviada!")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute("href", "https://wa.me/5511999990000");
    const body = JSON.parse((fetchMock.mock.calls[0]![1] as RequestInit).body as string) as Record<string, unknown>;
    expect(body).toMatchObject({ name: "Maria", consent: true });
  });

  it("mostra mensagem amigável quando a API limita as tentativas", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 429 })));
    render(<ContactForm services={services} />);
    await fillValid();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Muitas tentativas"));
  });
});
