import { expect, test } from '@playwright/test';

test.describe('Profil, admin, dan AI lokal', () => {
  test('profil utama dibuat, disimpan lokal, dan kartu bagikan terisi', async ({ page }) => {
    await page.goto('/profile');
    await page.locator('form').first().getByLabel('Tanggal lahir').fill('1990-01-01');
    await page.locator('form').first().getByLabel('Nama (opsional)').fill('Uji Astra');
    await page.getByRole('button', { name: 'Buat profil' }).click();

    await expect(page.getByText('Senin Wage').first()).toBeVisible();
    await expect(page.getByText('Ringkasan tiga sistem — Uji Astra')).toBeVisible();
    const stored = await page.evaluate(() => localStorage.getItem('astra-profile-v1'));
    expect(stored).toContain('1990-01-01');
    await expect(page.getByText('Kartu refleksi budaya')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Unduh kartu PNG' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Unduh laporan PDF' })).toBeVisible();
  });

  test('admin menjalankan validasi dan mengekspor cadangan JSON', async ({ page }) => {
    await page.goto('/admin');
    await page.getByRole('tab', { name: 'Validasi' }).click();
    await page.getByRole('button', { name: 'Jalankan validasi' }).click();
    await expect(page.getByText(/Validasi selesai/)).toBeVisible();

    await page.getByRole('tab', { name: 'Impor' }).click();
    await expect(page.getByRole('heading', { name: 'Impor data' })).toBeVisible();
    await expect(page.getByPlaceholder('Tempel data di sini…')).toBeVisible();

    await page.getByRole('tab', { name: 'Cadangan' }).click();
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Unduh JSON' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.json$/);
  });

  test('Astra AI memakai fallback lokal tanpa API key', async ({ page }) => {
    await page.goto('/ai');
    await expect(page.getByText('Local fallback').first()).toBeVisible();
    await page.getByPlaceholder('Tanyakan sesuatu tentang ensiklopedia…').fill('Apa perbedaan weton dan zodiak barat?');
    await page.getByRole('button', { name: 'Kirim' }).click();
    await expect(page.getByRole('paragraph').filter({ hasText: 'Apa perbedaan weton dan zodiak barat?' })).toBeVisible();
    await expect(page.getByText('Local fallback').last()).toBeVisible();
    await expect(page.getByPlaceholder('Tanyakan sesuatu tentang ensiklopedia…')).toHaveValue('');
  });
});
