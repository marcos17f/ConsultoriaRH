import { expect, test } from "@playwright/test";

// Pré-requisito: stack no ar (docker compose up) e `npx playwright install chromium`.
test("visitante envia o formulário de contato", async ({ page }) => {
  await page.goto("/contato?utm_source=linkedin");
  await page.getByLabel("Nome *").fill("Visitante E2E");
  await page.getByLabel("E-mail *").fill(`e2e-${Date.now()}@example.com`);
  await page.getByLabel("Mensagem *").fill("Mensagem de teste do fluxo ponta a ponta.");
  await page.getByRole("checkbox").check();

  const [req] = await Promise.all([
    page.waitForRequest("**/api/public/leads"),
    page.getByRole("button", { name: "Enviar mensagem" }).click(),
  ]);
  expect(req.postDataJSON()).toMatchObject({ utmSource: "linkedin", consent: true });
  await expect(page.getByText("Mensagem enviada!")).toBeVisible();
});

test("não envia sem consentimento", async ({ page }) => {
  await page.goto("/contato");
  await page.getByLabel("Nome *").fill("Sem consent");
  await page.getByLabel("E-mail *").fill("x@example.com");
  await page.getByLabel("Mensagem *").fill("Mensagem sem consentimento.");
  await page.getByRole("button", { name: "Enviar mensagem" }).click();
  await expect(page.getByText("É necessário aceitar a política de privacidade")).toBeVisible();
});
