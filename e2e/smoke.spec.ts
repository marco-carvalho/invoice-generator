import { expect, test } from "@playwright/test";

test("loads without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("", { waitUntil: "networkidle" });

  expect(errors).toEqual([]);
});

test("prints only the invoice", async ({ page }) => {
  await page.goto("");
  await page.emulateMedia({ media: "print" });

  await expect(page.getByRole("article", { name: "Invoice preview" })).toBeVisible();
  await expect(page.getByRole("form", { name: "Invoice details" })).toBeHidden();
  await expect(page.getByRole("button", { name: "Print or save as PDF" })).toBeHidden();
});

test("saves the invoice as a one-page PDF", async ({ page }) => {
  await page.goto("");
  await page.getByLabel("Invoice number").fill("2026-001");

  const pdf = await page.pdf({ preferCSSPageSize: true });
  const pages = pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? [];

  expect(pages).toHaveLength(1);
});
