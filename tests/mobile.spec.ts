import { expect, test } from '@playwright/test';

const routes = [
  '/ar/',
  '/en/',
  '/ar/listings/',
  '/en/listings/',
  '/ar/listings/abdoun-stone-terrace-apartment/',
  '/en/listings/abdoun-stone-terrace-apartment/',
  '/ar/saved/',
  '/en/saved/',
  '/ar/contact/',
  '/en/contact/',
];

for (const route of routes) {
  test.describe(`mobile checks ${route}`, () => {
    test('has no horizontal overflow', async ({ page }) => {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test('form fields are at least 16px (prevents iOS zoom)', async ({ page }) => {
      await page.goto(route);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('input, select, textarea, [role="combobox"]')]
          .filter((el) => {
            const rect = el.getBoundingClientRect();
            return (
              rect.width > 0 && rect.height > 0 && parseFloat(getComputedStyle(el).fontSize) < 16
            );
          })
          .map((el) => el.outerHTML.slice(0, 80)),
      );
      expect(small).toEqual([]);
    });

    test('tap targets are at least 44px', async ({ page }) => {
      await page.goto(route);
      const tiny = await page.evaluate(() =>
        [...document.querySelectorAll('a, button, [role="button"]')]
          .filter(
            (el) =>
              !el.closest('.maplibregl-control-container') && !el.classList.contains('sr-only'),
          )
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44))
          .map(
            ({ el, r }) =>
              `${Math.round(r.width)}x${Math.round(r.height)} ${el.outerHTML.slice(0, 80)}`,
          ),
      );
      expect(tiny).toEqual([]);
    });

    test('viewport meta allows zoom and covers safe areas', async ({ page }) => {
      await page.goto(route);
      const content = await page.locator('meta[name="viewport"]').getAttribute('content');
      expect(content).toContain('viewport-fit=cover');
      expect(content).not.toMatch(/user-scalable=no|maximum-scale/);
    });
  });
}

const screenshotWidths = [320, 360, 390, 430];
const screenshotRoutes = [
  { path: '/ar/', name: 'home-ar' },
  { path: '/en/', name: 'home-en' },
  { path: '/ar/listings/', name: 'listings-ar' },
  { path: '/en/listings/', name: 'listings-en' },
  { path: '/ar/listings/abdoun-stone-terrace-apartment/', name: 'detail-ar' },
  { path: '/en/listings/abdoun-stone-terrace-apartment/', name: 'detail-en' },
];

test.describe('responsive width screenshot matrix', () => {
  for (const width of screenshotWidths) {
    for (const item of screenshotRoutes) {
      test(`capture ${item.name} at ${width}px`, async ({ page }, info) => {
        test.skip(info.project.name !== 'Desktop Chrome', 'Width matrix runs once on Chromium');
        await page.setViewportSize({ width, height: 844 });
        await page.goto(item.path);
        await page.waitForTimeout(350);

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);

        await page.screenshot({
          path: `test-results/matrix-${width}-${item.name}.png`,
          fullPage: true,
        });
      });
    }
  }
});
