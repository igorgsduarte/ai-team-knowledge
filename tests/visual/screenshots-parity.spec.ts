import { expect, test, type Page } from "@playwright/test";

const visualUserEmail = "alice@teamknowledge.dev";
const visualUserPassword = process.env.DEMO_USER_PASSWORD || "TeamKnowledge@2024";

const routes = [
  {
    path: "/board",
    expectedPath: /\/knowledge$/,
    heading: /knowledge|conhecimento|conocimiento/i,
    nav: /knowledge|conhecimento|conocimiento/i,
  },
  {
    path: "/knowledge",
    expectedPath: /\/knowledge$/,
    heading: /knowledge|conhecimento|conocimiento/i,
    nav: /knowledge|conhecimento|conocimiento/i,
  },
  {
    path: "/skills",
    expectedPath: /\/skills$/,
    heading: /skills/i,
    nav: /skills/i,
  },
  {
    path: "/agents",
    expectedPath: /\/agents$/,
    heading: /agents/i,
    nav: /agents/i,
  },
  {
    path: "/team",
    expectedPath: /\/team$/,
    heading: /gestão|management|gestión|time|team/i,
    nav: /time|team|equipo/i,
  },
  {
    path: "/profile",
    expectedPath: /\/profile$/,
    heading: /perfil|profile|mi perfil/i,
    nav: /perfil|profile/i,
  },
  {
    path: "/workspace/settings",
    expectedPath: /\/workspace\/settings$/,
    heading: /configurações|settings|configuración/i,
    nav: /configurações|settings|configuración/i,
  },
] as const;

const viewports = [
  { name: "desktop", size: { width: 1440, height: 1000 } },
  { name: "mobile", size: { width: 390, height: 844 } },
] as const;

const themes = ["light", "dark"] as const;

async function setThemePreference(page: Page, theme: (typeof themes)[number]) {
  await page.addInitScript((selectedTheme) => {
    window.localStorage.setItem("team-ai-knowledge-theme", selectedTheme);
  }, theme);
}

async function signInDemo(page: Page) {
  await page.goto("/sign-in");
  await page.locator("#email").fill(visualUserEmail);
  await page.locator("#password").fill(visualUserPassword);
  await page.getByRole("button", { name: /entrar|sign in/i }).click();
  await page.waitForURL("**/knowledge");
}

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    return Math.max(doc.scrollWidth, body.scrollWidth) - window.innerWidth;
  });

  expect(overflow).toBeLessThanOrEqual(1);
}

async function expectNoVisibleTextOverlap(page: Page) {
  const overlaps = await page.evaluate(() => {
    type TextBox = {
      height: number;
      nodeId: number;
      path: string;
      text: string;
      width: number;
      x: number;
      y: number;
    };

    const boxes: TextBox[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    let nodeId = 0;

    function clippedRect(rect: DOMRect, element: Element) {
      let left = Math.max(rect.left, 0);
      let right = Math.min(rect.right, window.innerWidth);
      let top = Math.max(rect.top, 0);
      let bottom = Math.min(rect.bottom, window.innerHeight);
      let current: Element | null = element;

      while (current) {
        const style = window.getComputedStyle(current);
        const clipsX = ["auto", "clip", "hidden", "scroll"].includes(style.overflowX);
        const clipsY = ["auto", "clip", "hidden", "scroll"].includes(style.overflowY);

        if (clipsX || clipsY) {
          const bounds = current.getBoundingClientRect();

          if (clipsX) {
            left = Math.max(left, bounds.left);
            right = Math.min(right, bounds.right);
          }

          if (clipsY) {
            top = Math.max(top, bounds.top);
            bottom = Math.min(bottom, bounds.bottom);
          }
        }

        current = current.parentElement;
      }

      return { height: bottom - top, width: right - left, x: left, y: top };
    }

    while (node) {
      nodeId += 1;
      const text = node.textContent?.replace(/\s+/g, " ").trim() ?? "";
      const parent = node.parentElement;

      if (text && parent) {
        const style = window.getComputedStyle(parent);
        const hidden =
          style.display === "none" ||
          style.visibility === "hidden" ||
          Number(style.opacity) === 0 ||
          parent.closest("[aria-hidden='true']");

        if (!hidden) {
          const range = document.createRange();
          range.selectNodeContents(node);

          for (const rect of Array.from(range.getClientRects())) {
            const clipped = clippedRect(rect, parent);
            const visible =
              clipped.width > 2 &&
              clipped.height > 2 &&
              clipped.y + clipped.height > 0 &&
              clipped.x + clipped.width > 0 &&
              clipped.y < window.innerHeight &&
              clipped.x < window.innerWidth;

            if (visible) {
              boxes.push({
                height: clipped.height,
                nodeId,
                path: parent.tagName.toLowerCase(),
                text,
                width: clipped.width,
                x: clipped.x,
                y: clipped.y,
              });
            }
          }

          range.detach();
        }
      }

      node = walker.nextNode();
    }

    const failures: Array<{ first: TextBox; second: TextBox; overlapArea: number }> = [];

    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const first = boxes[i];
        const second = boxes[j];

        if (first.nodeId === second.nodeId) {
          continue;
        }

        const xOverlap = Math.max(
          0,
          Math.min(first.x + first.width, second.x + second.width) - Math.max(first.x, second.x)
        );
        const yOverlap = Math.max(
          0,
          Math.min(first.y + first.height, second.y + second.height) - Math.max(first.y, second.y)
        );
        const overlapArea = xOverlap * yOverlap;

        if (overlapArea > 4) {
          failures.push({ first, second, overlapArea });
        }

        if (failures.length >= 5) {
          return failures;
        }
      }
    }

    return failures;
  });

  expect(overlaps).toEqual([]);
}

test.describe("visual parity for Tailwind shadcn UI", () => {
  for (const theme of themes) {
    for (const viewport of viewports) {
      test(`main routes have ${theme} ${viewport.name} visual parity`, async ({ page }) => {
        test.setTimeout(90_000);
        await page.setViewportSize(viewport.size);
        await setThemePreference(page, theme);
        await signInDemo(page);

        for (const route of routes) {
          await page.goto(route.path);
          await expect(page).toHaveURL(route.expectedPath);
          await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
          await expect(page.getByRole("heading", { level: 1 })).toContainText(route.heading);
          await expect(page.locator("a[aria-current='page']").filter({ hasText: route.nav })).toBeVisible();
          await expect(page.locator("main")).toBeVisible();

          await expectNoHorizontalOverflow(page);
          await expectNoVisibleTextOverlap(page);
        }
      });
    }
  }
});
