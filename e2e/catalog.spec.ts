import { expect, test } from '@playwright/test';
import { quizQuestions } from '../src/lib/data/quiz';

test.describe('Katalog, kalender, dan pengetahuan', () => {
  test('deep link zodiak dan shio memilih profil yang diminta', async ({ page }) => {
    await page.goto('/zodiac?sign=leo');
    await expect(page.getByRole('heading', { level: 2, name: 'Leo' })).toBeVisible();

    await page.goto('/shio?animal=rat');
    await expect(page.getByRole('heading', { level: 2, name: /Tikus/ })).toBeVisible();
    await page.getByLabel('Tanggal lahir (Masehi)').fill('1990-01-01');
    await expect(page.getByRole('heading', { level: 3, name: 'Empat pilar BaZi' })).toBeVisible();
    await expect(page.getByText('Jam lahir tidak diisi, sehingga pilar jam tidak dapat dihitung.')).toBeVisible();
  });

  test('roda zodiak merespons klik segmen', async ({ page }) => {
    await page.goto('/zodiac');
    const group = page.getByRole('group', { name: 'Roda interaktif' });
    await expect(group).toBeVisible();
    await group.getByRole('button', { name: /Virgo/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Virgo' })).toBeVisible();
  });

  test('kalender menampilkan tiga tab dan konversi Jawa ke Masehi', async ({ page }) => {
    await page.goto('/calendar');
    const tabs = page.getByRole('tablist', { name: 'Tampilan kalender' });
    await expect(tabs.getByRole('tab', { name: 'Masehi' })).toHaveAttribute('aria-selected', 'true');
    await tabs.getByRole('tab', { name: 'Imlek' }).click();
    await expect(page.getByText('Tampilan kalender Tiongkok')).toBeVisible();

    await page.getByLabel('Tahun AJ').fill('1950');
    await page.getByRole('button', { name: 'Konversi tanggal' }).click();
    await expect(page.getByText(/Hasil: .* \(\d{4}-\d{2}-\d{2}\)/)).toBeVisible();
  });

  test('pencarian artikel dan kuis pengetahuan berfungsi', async ({ page }) => {
    await page.goto('/knowledge');
    await page.getByRole('searchbox', { name: 'Cari artikel' }).fill('Imlek');
    await expect(page.getByText(/Menampilkan \d+ dari 26 artikel/)).toBeVisible();
    await page.getByRole('button', { name: 'Reset filter' }).click();
    await expect(page.getByText('Menampilkan 26 dari 26 artikel')).toBeVisible();

    const quiz = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Kuis pengetahuan budaya' }) });
    await expect(quiz.getByText(/Soal 1 dari/)).toBeVisible();
    await quiz.getByRole('button', { name: quizQuestions[0].options[0], exact: true }).click();
    await expect(quiz.getByText('Jawaban benar.')).toBeVisible();
    await quiz.getByRole('button', { name: /Soal berikutnya/ }).click();
    await expect(quiz.getByText(/Soal 2 dari/)).toBeVisible();
  });

  test('artikeldetail menampilkan referensi dan metadata', async ({ page }) => {
    await page.goto('/knowledge/sejarah-weton');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Weton');
    await expect(page.getByRole('heading', { level: 2, name: 'Referensi' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Metadata' })).toBeVisible();
  });
});
