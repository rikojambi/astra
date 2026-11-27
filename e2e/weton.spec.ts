import { expect, test } from '@playwright/test';

test.describe('Weton & kecocokan', () => {
  test('kalkulator mengubah tanggal menjadi weton, neptu, dan wuku', async ({ page }) => {
    await page.goto('/weton');
    await page.getByLabel('Tanggal lahir').fill('1990-01-01');
    await page.getByRole('button', { name: 'Hitung' }).click();

    await expect(page.getByText('Senin Wage').first()).toBeVisible();
    await expect(page.getByText('Dukut').first()).toBeVisible();
    await expect(page.getByText(/Contoh awal: 1990-01-01/)).toHaveCount(0);

    await page.getByRole('button', { name: 'Simpan ke profil' }).click();
    await expect(page.getByRole('status')).toContainText('Profil dasar tersimpan');
  });

  test('tanggal setelah batas kurup diberi penanda spekulatif', async ({ page }) => {
    await page.goto('/weton');
    await page.getByLabel('Tanggal lahir').fill('2053-01-01');
    await page.getByRole('button', { name: 'Hitung' }).click();
    await expect(page.getByRole('status')).toContainText('Hasil spekulatif');
  });

  test('ensiklopedia menyaring 35 weton dan membuka detail', async ({ page }) => {
    await page.goto('/weton/encyclopedia');
    await expect(page.getByText(/Menampilkan 35 dari 35 weton/)).toBeVisible();
    await page.getByPlaceholder('Mis. sabar, rezeki, Kamis Kliwon…').fill('Kamis Kliwon');
    await expect(page.getByText(/Menampilkan \d+ dari 35 weton/)).toBeVisible();
    await page.getByRole('link', { name: /Baca selengkapnya/ }).first().click();
    await expect(page).toHaveURL(/\/weton\//);
    await expect(page.getByRole('button', { name: 'Simpan favorit' })).toBeVisible();
    await page.getByRole('button', { name: 'Simpan favorit' }).click();
    await expect(page.getByRole('button', { name: 'Hapus favorit' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('kecocokan dua tanggal menampilkan metode dan disclaimer', async ({ page }) => {
    await page.goto('/compatibility');
    const dates = page.locator('input[type="date"]');
    await dates.nth(0).fill('1990-01-01');
    await dates.nth(1).fill('1990-06-15');
    await page.getByRole('button', { name: 'Hitung kecocokan' }).click();

    await expect(page.getByText(/Hasil utama ·/).first()).toBeVisible();
    await expect(page.getByText('Indeks kualitatif')).toBeVisible();
    await expect(page.getByText(/tidak menentukan keberhasilan hubungan nyata/i).first()).toBeVisible();
  });
});
