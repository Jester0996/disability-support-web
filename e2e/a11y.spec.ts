import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

for (const colorScheme of ['light', 'dark'] as const) {
  test(`axe: ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations).toEqual([]);
  });
}

test('axe: пользовательская контрастная тема', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Версия сайта для слабовидящих' })
    .click();
  await page.getByLabel('Цветовая схема').selectOption('contrast');

  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violations).toEqual([]);
});

test('нет горизонтальной прокрутки при ширине 320px и увеличенном тексте', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page
    .getByRole('button', { name: 'Версия сайта для слабовидящих' })
    .click();
  await page.getByLabel('Размер текста').selectOption('3');

  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(320);
});


test('мобильное меню доступно с клавиатуры и закрывается после выбора раздела', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const menuButton = page.getByRole('button', { name: 'Открыть меню' });
  await menuButton.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Закрыть меню' })).toHaveAttribute('aria-expanded', 'true');

  await page.getByRole('navigation', { name: 'Основная навигация' }).getByRole('link', { name: 'Меню' }).click();
  await expect(page.getByRole('button', { name: 'Открыть меню' })).toHaveAttribute('aria-expanded', 'false');
  await expect(page).toHaveURL(/#menu$/);
  await expect(page.locator('#menu')).toBeFocused();
});
