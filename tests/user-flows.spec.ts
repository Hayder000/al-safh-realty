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

    const marker = page.getByTestId('map-marker-lst-01');
    await expect(marker).toBeVisible();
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
});
