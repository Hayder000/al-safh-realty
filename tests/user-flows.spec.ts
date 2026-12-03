import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

test.describe('Al-Safh Realty core user flows', () => {
  test('root redirects to Arabic RTL home and language switcher preserves route and query', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/ar\/?$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await page.goto('/ar/listings/?purpose=sale&neighborhood=abdoun');
    await expect(page.getByTestId('results-count')).toContainText('3');

    await page.getByRole('link', { name: 'التبديل إلى اللغة الإنجليزية' }).click();
    await expect(page).toHaveURL(/\/en\/listings\/?\?purpose=sale&neighborhood=abdoun/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  });

  test('home quick search navigates with URL filters and survives reload', async ({ page }) => {
    await page.goto('/en/');

    await page.getByRole('button', { name: 'For Rent' }).click();
    await page.locator('#hero-type').selectOption('apartment');
    await page.locator('#hero-neighborhood').selectOption('sweifieh');
    await page.getByRole('button', { name: 'View listings' }).click();

    await expect(page).toHaveURL(
      /\/en\/listings\/?\?purpose=rent&type=apartment&neighborhood=sweifieh/,
    );
    await expect(page.getByTestId('results-count')).toContainText('1 property found');

    await page.reload();
    await expect(page.getByTestId('results-count')).toContainText('1 property found');
    await expect(page.getByTestId('listing-card-lst-06')).toBeVisible();
  });

  test('listings empty state and reset work on desktop and mobile drawer', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/en/listings/');

    if (isMobile) {
      await page.getByTestId('mobile-filter-trigger').click();
      await page.getByRole('dialog').getByLabel('Min price').fill('99999999');
      await page.getByTestId('mobile-filter-apply').click();
    } else {
      await page.getByLabel('Min price').fill('99999999');
    }

    await expect(page.getByTestId('empty-results-state')).toBeVisible();
    await page
      .getByTestId('empty-results-state')
      .getByRole('button', { name: 'Reset all' })
      .click();
    await expect(page.getByTestId('results-count')).toContainText('30 properties found');
  });

  test('map stays unmirrored in Arabic RTL and syncs with cards', async ({ page, isMobile }) => {
    await page.goto('/ar/listings/?neighborhood=abdoun');

    if (isMobile) {
      await page.getByTestId('mobile-view-map').click();
    }

    const mapCanvas = page.getByTestId('listings-map-canvas');
    await expect(mapCanvas).toHaveAttribute('dir', 'ltr');

    const legend = page.getByTestId('map-legend');
    await expect(legend).toBeVisible();
    await expect(legend).toContainText('للبيع');
    await expect(legend).toContainText('للإيجار');

    const marker = page.getByTestId('map-marker-lst-01');
    const secondMarker = page.getByTestId('map-marker-lst-02');
    await expect(marker).toBeVisible();
    await expect(secondMarker).toBeVisible();
    await expect(marker).toHaveAttribute('data-purpose', 'sale');
    await expect(secondMarker).toHaveAttribute('data-purpose', 'rent');

    const saleBg = await marker.evaluate((el) => getComputedStyle(el).backgroundColor);
    const rentBg = await secondMarker.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(saleBg).not.toEqual(rentBg);

    if (!isMobile) {
      // Wait for initial fitBounds ease to settle before sampling marker positions relative to canvas.
      await page.waitForTimeout(1050);
      const canvasBefore = await mapCanvas.boundingBox();
      const firstBefore = await marker.boundingBox();
      const secondBefore = await secondMarker.boundingBox();
      expect(canvasBefore).not.toBeNull();
      expect(firstBefore).not.toBeNull();
      expect(secondBefore).not.toBeNull();

      const relBefore1 = {
        x: (firstBefore?.x ?? 0) - (canvasBefore?.x ?? 0),
        y: (firstBefore?.y ?? 0) - (canvasBefore?.y ?? 0),
      };
      const relBefore2 = {
        x: (secondBefore?.x ?? 0) - (canvasBefore?.x ?? 0),
        y: (secondBefore?.y ?? 0) - (canvasBefore?.y ?? 0),
      };
      expect(relBefore1.x + relBefore1.y).toBeGreaterThan(20);
      expect(relBefore2.x + relBefore2.y).toBeGreaterThan(20);

      await page.getByTestId('listing-card-lst-01').hover();
      await page.waitForTimeout(450);

      const canvasAfter = await mapCanvas.boundingBox();
      const firstAfter = await marker.boundingBox();
      const secondAfter = await secondMarker.boundingBox();
      expect(canvasAfter).not.toBeNull();
      expect(firstAfter).not.toBeNull();
      expect(secondAfter).not.toBeNull();

      const relAfter1 = {
        x: (firstAfter?.x ?? 0) - (canvasAfter?.x ?? 0),
        y: (firstAfter?.y ?? 0) - (canvasAfter?.y ?? 0),
      };
      const relAfter2 = {
        x: (secondAfter?.x ?? 0) - (canvasAfter?.x ?? 0),
        y: (secondAfter?.y ?? 0) - (canvasAfter?.y ?? 0),
      };

      // Marker geographic positions inside the map canvas must never reset to (0,0) on card hover.
      expect(Math.abs(relAfter2.x - relBefore2.x)).toBeLessThan(8);
      expect(Math.abs(relAfter2.y - relBefore2.y)).toBeLessThan(8);
      expect(Math.abs(relAfter1.x - relBefore1.x)).toBeLessThan(8);
      expect(Math.abs(relAfter1.y - relBefore1.y)).toBeLessThan(8);
    }

    await marker.click();

    const preview = page.getByTestId('map-preview-card');
    await expect(preview).toBeVisible();
    await expect(preview).toContainText('عبدون');
  });

  test('saved listings persist across reload and populate shortlist page', async ({ page }) => {
    await page.goto('/en/listings/abdoun-stone-terrace-apartment/');

    await page.getByTestId('detail-save-button').click();
    await expect(page.getByTestId('detail-save-button')).toHaveAttribute('aria-pressed', 'true');

    await page.reload();
    await expect(page.getByTestId('detail-save-button')).toHaveAttribute('aria-pressed', 'true');

    await page.goto('/en/saved/');
    await expect(page.getByTestId('saved-count-summary')).toContainText('1 saved property');
    await expect(page.getByTestId('listing-card-lst-01')).toBeVisible();

    await page.getByRole('button', { name: 'Clear shortlist' }).click();
    await expect(page.getByTestId('saved-empty-state')).toBeVisible();
  });

  test('mortgage calculator updates JOD output and contact page pre-fills WhatsApp link', async ({
    page,
  }) => {
    await page.goto('/en/listings/abdoun-stone-terrace-apartment/');

    await expect(page.locator('#calc-price')).toHaveCount(0);
    await expect(page.getByTestId('calculator-locked-price')).toContainText('345,000');

    const monthlyBefore = await page.getByTestId('calculator-monthly-output').innerText();
    await page.getByRole('button', { name: '30%' }).click();
    const monthlyAfter = await page.getByTestId('calculator-monthly-output').innerText();
    expect(monthlyAfter).not.toEqual(monthlyBefore);

    const whatsappHref = await page.getByTestId('detail-whatsapp-cta').getAttribute('href');
    expect(whatsappHref).toContain('https://wa.me/962700000000?text=');
    expect(decodeURIComponent(whatsappHref ?? '')).toContain(
      'Limestone Terrace Apartment in Abdoun',
    );

    await page.goto('/en/contact/?listing=abdoun-stone-terrace-apartment');
    await expect(page.getByTestId('contact-prefilled-banner')).toBeVisible();
    const preview = await page.getByTestId('whatsapp-message-preview').innerText();
    expect(preview).toContain('Limestone Terrace Apartment in Abdoun');

    await page.locator('#contact-name').fill('Tariq Al-Majali');
    await page.locator('#contact-phone').fill('+962700000000');
    await page.getByRole('button', { name: 'Submit demo request' }).click();
    await expect(page.getByTestId('contact-form-success')).toBeVisible();
  });

  test('rented listings omit loan and mortgage estimator UI', async ({ page }) => {
    await page.goto('/en/listings/abdoun-furnished-diplomatic-duplex/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.getByTestId('mortgage-calculator')).toHaveCount(0);

    await page.goto('/ar/listings/abdoun-furnished-diplomatic-duplex/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.getByTestId('mortgage-calculator')).toHaveCount(0);
  });

  test('mobile side menu glides open and closes smoothly', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Mobile navigation drawer is only rendered on mobile viewports');
    await page.goto('/en/');

    await page.getByRole('button', { name: 'Open menu' }).click();
    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await expect(drawer).toHaveAttribute('data-state', 'open');

    const animDurationSec = await drawer.evaluate((el) =>
      Number.parseFloat(getComputedStyle(el).animationDuration),
    );
    expect(animDurationSec).toBeGreaterThanOrEqual(0.6);

    await page.getByRole('button', { name: 'Close menu' }).click();
    await expect(drawer).toBeHidden({ timeout: 2500 });
  });

  test('all secondary routes apply consistent entrance animations', async ({ page }) => {
    for (const route of [
      '/en/listings/',
      '/en/saved/',
      '/en/contact/',
      '/en/listings/abdoun-stone-terrace-apartment/',
    ]) {
      await page.goto(route);
      await expect(page.locator('main h1')).toBeVisible();
      await expect(
        page.locator('main .animate-hero-glide, main .animate-editorial').first(),
      ).toBeVisible();
    }
  });

  test('landing credibility metrics appear above search form and advisory section precedes featured listings', async ({
    page,
  }) => {
    for (const locale of ['ar', 'en']) {
      await page.goto(`/${locale}/`);

      const metricsBar = page.getByTestId('landing-metrics-bar');
      const heroForm = page.locator('main section form').first();
      const advisorySection = page.getByTestId('advisory-metrics-section');
      const featuredHeading = page.locator('#featured-heading');

      await expect(metricsBar).toBeVisible();
      await expect(advisorySection).toBeVisible();
      await expect(featuredHeading).toBeVisible();

      const metricsBox = await metricsBar.boundingBox();
      const formBox = await heroForm.boundingBox();
      const advisoryBox = await advisorySection.boundingBox();
      const featuredBox = await featuredHeading.boundingBox();

      expect(metricsBox).not.toBeNull();
      expect(formBox).not.toBeNull();
      expect(advisoryBox).not.toBeNull();
      expect(featuredBox).not.toBeNull();

      expect(metricsBox!.y).toBeLessThan(formBox!.y);
      expect(advisoryBox!.y).toBeLessThan(featuredBox!.y);
    }
  });

  test('all 30 listings and 10 neighborhoods use distinct local images without reuse', async () => {
    const listingsPath = path.resolve(process.cwd(), 'src/data/listings.json');
    const neighborhoodsPath = path.resolve(process.cwd(), 'src/data/neighborhoods.ts');
    const listings = JSON.parse(fs.readFileSync(listingsPath, 'utf8')) as Array<{
      id: string;
      images: Array<{ src: string }>;
    }>;
    const neighborhoodsRaw = fs.readFileSync(neighborhoodsPath, 'utf8');
    const neighborhoodImgs = [...neighborhoodsRaw.matchAll(/image:\s*'([^']+)'/g)]
      .map((m) => m[1])
      .filter((src): src is string => Boolean(src));

    expect(listings).toHaveLength(30);
    expect(neighborhoodImgs).toHaveLength(10);

    const listingImgSrcs: string[] = [];
    for (const listing of listings) {
      expect(listing.images.length).toBeGreaterThanOrEqual(3);
      for (const img of listing.images) {
        listingImgSrcs.push(img.src);
      }
    }

    const allSrcs = [...listingImgSrcs, ...neighborhoodImgs];
    expect(new Set(allSrcs).size).toBe(allSrcs.length);

    for (const src of allSrcs) {
      const diskPath = path.resolve(process.cwd(), 'public', src.replace(/^\//, ''));
      expect(fs.existsSync(diskPath), `Missing image asset: ${diskPath}`).toBe(true);
    }
  });
});
