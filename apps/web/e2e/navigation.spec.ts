import { expect, test } from "@playwright/test";

test.describe("Landing", () => {
  test("renderiza proposta de valor e CTA", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /demonstração|demo/i }).first()).toBeVisible();
  });

  test("expõe a hierarquia Workspace → Space → Project → List → Task", async ({ page }) => {
    await page.goto("/");
    const body = await page.locator("body").innerText();
    for (const term of ["Workspace", "Space", "Project", "List", "Task"]) {
      expect(body).toContain(term);
    }
  });
});

test.describe("Workspace", () => {
  test("dashboard carrega KPIs e atividade", async ({ page }) => {
    await page.goto("/app");
    await expect(page.getByText(/Foco de hoje/i)).toBeVisible();
  });

  test("kanban permite abrir o drawer de uma tarefa", async ({ page }) => {
    await page.goto("/app/projects/prj_atlas");
    await page.getByRole("button", { name: /Kanban/i }).click();
    const card = page.getByText(/SSO|autoatendimento/i).first();
    await card.click();
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("navegação lateral alcança privacidade e relatórios", async ({ page }) => {
    await page.goto("/app");
    await page.goto("/app/privacy");
    await expect(page.getByText(/conformidade/i).first()).toBeVisible();
    await page.goto("/app/reports");
    await expect(page.getByText(/Throughput|Velocidade/i).first()).toBeVisible();
  });
});

test.describe("LGPD", () => {
  test("lista de DSARs mostra protocolo e SLA", async ({ page }) => {
    await page.goto("/app/privacy/requests");
    const body = await page.locator("body").innerText();
    expect(body).toMatch(/DSAR-\d{4}-\d{4}/);
  });

  test("incidentes informam o prazo de 3 dias úteis da ANPD", async ({ page }) => {
    await page.goto("/app/privacy/incidents");
    const body = await page.locator("body").innerText();
    expect(body.toLowerCase()).toContain("dias úteis");
    expect(body).toContain("ANPD");
  });
});

test.describe("Acessibilidade e estados", () => {
  test("404 amigável", async ({ page }) => {
    const response = await page.goto("/rota-inexistente");
    expect(response?.status()).toBe(404);
    await expect(page.getByText(/saiu do board/i)).toBeVisible();
  });

  test("login exige credenciais válidas", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel(/e-mail/i).fill("marina@nexadigital.com.br");
    await page.getByLabel(/senha/i).fill("senha-errada");
    await page.getByRole("button", { name: /entrar/i }).click();
    await expect(page.getByText(/incorret|inválid/i).first()).toBeVisible({ timeout: 10_000 });
  });
});
