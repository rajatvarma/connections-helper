import { expect, test } from "@playwright/test";

test("loads game data from the Netlify function", async ({ page }) => {
  const responsePromise = page.waitForResponse((response) =>
    response.url().includes("/.netlify/functions/index"),
  );

  await page.goto("/");

  const response = await responsePromise;
  expect(response.ok()).toBeTruthy();

  const words = (await response.json()) as Array<{
    content?: string;
    image_url?: string;
    position: number;
  }>;
  expect(words).toHaveLength(16);
  expect(
    words.every(
      (word) =>
        (typeof word.content === "string" ||
          typeof word.image_url === "string") &&
        Number.isFinite(word.position),
    ),
  ).toBeTruthy();
  expect(
    words.every(
      (word, index) =>
        index === 0 || words[index - 1].position <= word.position,
    ),
  ).toBeTruthy();
  await expect(page.locator(".word")).toHaveCount(words.length);
});

test("colors, sorts, and reloads the selected date", async ({ page }) => {
  const responsePromise = page.waitForResponse((response) =>
    response.url().includes("/.netlify/functions/index"),
  );

  await page.goto("/");
  const response = await responsePromise;
  expect(response.ok()).toBeTruthy();

  const wordCards = page.locator(".word");
  await expect(wordCards).toHaveCount(16);
  const firstGroup = await wordCards.evaluateAll((elements) =>
    elements.slice(0, 4).map((element) => {
      const image = element.querySelector("img");
      return element.textContent?.trim() || image?.getAttribute("src");
    }),
  );

  for (let index = 0; index < 4; index += 1) {
    await wordCards.nth(index).click();
  }

  const selectedColor = await page
    .locator(".color-button-selected")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  for (let index = 0; index < 4; index += 1) {
    await expect(wordCards.nth(index)).toHaveCSS(
      "background-color",
      selectedColor,
    );
  }

  await wordCards.nth(4).click();
  await expect(wordCards.nth(4)).not.toHaveCSS(
    "background-color",
    selectedColor,
  );

  await page.getByRole("button", { name: "Sort by color" }).click();
  await expect(page.locator(".word")).toHaveCount(16);
  const sortedGroup = await page.locator(".word").evaluateAll((elements) =>
    elements.slice(0, 4).map((element) => {
      const image = element.querySelector("img");
      return element.textContent?.trim() || image?.getAttribute("src");
    }),
  );
  expect(sortedGroup).toEqual(firstGroup);

  const selectedDate = "2024-01-01";
  await page.locator("#history-date").fill(selectedDate);
  const datedResponsePromise = page.waitForResponse((datedResponse) =>
    datedResponse.url().includes(`date=${selectedDate}`),
  );
  await page.getByRole("button", { name: "Get" }).click();
  const datedResponse = await datedResponsePromise;
  expect(datedResponse.ok()).toBeTruthy();
  await expect(page.locator(".word")).toHaveCount(16);
});
