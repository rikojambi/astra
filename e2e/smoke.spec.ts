import { expect, test, type Page } from '@playwright/test';

const MAIN_ROUTES = [
  '/',
  '/weton',
  '/weton/encyclopedia',
  '/weton/selasa-kliwon',
  '/compatibility',
  '/zodiac',
  '/shio',
  '/birth-chart',
  '/calendar',
  '/knowledge',
  '/knowledge/sejarah-weton',
  '/profile',
  '/ai',
  '/admin',
  '/about',
];

async function waitForApp(page: Page) {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'ASTRA NUSANTARA' })).toBeVisible();
}

test.describe('Smoke & shell', () => {
  test.beforeEach(async ({ page }) => {
    await waitForApp(page);
  });

  test('semua rute utama merender halaman nyata', async ({ page }) => {
    for (const route of MAIN_ROUTES) {
      await page.goto(route);
      await expect(page.locator('h1').first(), route).toBeVisible();
      await expect(page.getByText('Halaman tidak ditemukan'), route).toHaveCount(0);
      await expect(page.getByText('MENYIAPKAN DATA LOKAL…'), route).toHaveCount(0);
    }
  });

  test('tidak ada error JavaScript aplikasi saat berpindah rute', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));

    for (const route of ['/weton', '/zodiac', '/shio', '/calendar', '/knowledge', '/profile', '/ai', '/admin']) {
      await page.goto(route);
      await expect(page.locator('h1').first()).toBeVisible();
    }
    // HMR WebSocket tidak tersedia pada beberapa lingkungan CI; bukan error aplikasi.
    const appErrors = errors.filter((error) => !/WebSocket|\[vite\]|DevTools/i.test(error));
    expect(appErrors).toEqual([]);
  });

  test('pencarian global membuka profil weton dan zodiak', async ({ page }) => {
    await page.getByRole('button', { name: /Cari weton, zodiak, shio, artikel/ }).click();
    const dialogInput = page.getByPlaceholder('Cari weton, zodiak, shio, artikel…');
    await dialogInput.fill('kliwon');
    await page.getByRole('button', { name: /weton Weton Selasa Kliwon:/ }).click();
    await expect(page).toHaveURL(/\/weton\/selasa-kliwon$/);
    await expect(page.locator('h1').first()).toContainText('Selasa Kliwon');

    await page.getByRole('button', { name: /Cari weton, zodiak, shio, artikel/ }).click();
    await dialogInput.fill('Skorpio');
    await page.getByRole('button', { name: /zodiac Skorpio/ }).click();
    await expect(page).toHaveURL(/\/zodiac\?sign=scorpio$/);
    await expect(page.getByRole('heading', { level: 2, name: 'Skorpio' })).toBeVisible();
    await expect(page.getByText('Halaman tidak ditemukan')).toHaveCount(0);
  });

  test('pengalih tema mengubah atribut tema dokumen', async ({ page }) => {
    const before = await page.locator('html').getAttribute('data-theme');
    const toggle = page.getByRole('button', { name: 'Ganti tema' });
    await toggle.click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', before ?? '');
  });

  test('navigasi bawah terlihat pada ponsel', async ({ page }) => {
    test.skip(test.info().project.name !== 'mobile', 'Khusus proyek mobile');
    const nav = page.locator('nav.fixed.bottom-0');
    await expect(nav).toBeVisible();
    await nav.getByRole('link', { name: 'Kalender' }).click();
    await expect(page).toHaveURL(/\/calendar$/);
    await expect(page.locator('h1').first()).toContainText('Kalender');
  });

  test('mode sentuhan besar tersedia pada layar lebar', async ({ page }) => {
    test.skip(test.info().project.name === 'mobile', 'Tombol hanya ada di sidebar desktop');
    await page.getByRole('button', { name: /Mode sentuhan besar/ }).click();
    await expect(page.locator('html')).toHaveClass(/large-touch/);
  });

  test('memuat ulang halaman dalam keadaan offline setelah service worker aktif', async ({ page, context }) => {
    await page.waitForFunction(() => Boolean(navigator.serviceWorker?.controller));
    // Satu navigasi online memastikan aset bundle lewat service worker sebelum jaringan diputus.
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: 'ASTRA NUSANTARA' })).toBeVisible();
    await page.waitForFunction(async () => {
      const cache = await caches.open('astra-nusantara-v2');
      const urls = (await cache.keys()).map((request) => request.url);
      return urls.some((url) => /\/assets\/.*\.js$/.test(url)) && urls.some((url) => /\/assets\/.*\.css$/.test(url));
    });

    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: 'ASTRA NUSANTARA' })).toBeVisible();
    await expect(page.locator('main').getByText('Offline-first').first()).toBeVisible();
    await context.setOffline(false);
  });
});
