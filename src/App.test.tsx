import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { App } from './App';

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-text-size');
  document.documentElement.removeAttribute('data-underline-links');
  document.documentElement.removeAttribute('data-text-spacing');
  document.documentElement.removeAttribute('data-reduce-motion');
  window.localStorage.clear();
});

beforeEach(() => {
  window.localStorage.clear();
});

test('первый Tab попадает на ссылку пропуска', async () => {
  render(<App />);
  await userEvent.tab();
  const link = screen.getByRole('link', {
    name: 'Перейти к основному содержимому',
  });
  expect(document.activeElement).toBe(link);
  expect(link.getAttribute('href')).toBe(`#${screen.getByRole('main').id}`);
});

test('на странице один заголовок первого уровня', () => {
  render(<App />);
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
});

test('настройки доступности открываются с клавиатуры и закрываются по Escape', async () => {
  const user = userEvent.setup();
  render(<App />);

  const trigger = screen.getByRole('button', {
    name: 'Версия сайта для слабовидящих',
  });

  await user.click(trigger);
  expect(trigger.getAttribute('aria-expanded')).toBe('true');
  expect(
    screen.getByRole('region', { name: 'Настройки доступности' }),
  ).not.toBeNull();

  await user.keyboard('{Escape}');
  expect(trigger.getAttribute('aria-expanded')).toBe('false');
  expect(document.activeElement).toBe(trigger);
});

test('пользователь может включить контрастную тему и крупный текст', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(
    screen.getByRole('button', { name: 'Версия сайта для слабовидящих' }),
  );

  await user.selectOptions(screen.getByLabelText('Цветовая схема'), 'contrast');
  await user.selectOptions(screen.getByLabelText('Размер текста'), '2');

  await waitFor(() => {
    expect(document.documentElement.getAttribute('data-theme')).toBe('contrast');
    expect(document.documentElement.getAttribute('data-text-size')).toBe('2');
  });
});

test('настройки отображения сохраняются в localStorage', async () => {
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  await user.click(
    screen.getByRole('button', { name: 'Версия сайта для слабовидящих' }),
  );
  await user.click(screen.getByLabelText('Всегда подчёркивать ссылки'));

  await waitFor(() => {
    expect(window.localStorage.getItem('losevo-accessibility-settings')).toContain(
      '"underlineLinks":true',
    );
  });

  unmount();
  render(<App />);
  await user.click(
    screen.getByRole('button', { name: 'Версия сайта для слабовидящих' }),
  );
  expect(
    (screen.getByLabelText('Всегда подчёркивать ссылки') as HTMLInputElement)
      .checked,
  ).toBe(true);
});

test('форма бронирования содержит связанные подписи и обязательные поля', () => {
  render(<App />);

  expect((screen.getByLabelText('Ваше имя') as HTMLInputElement).required).toBe(
    true,
  );
  expect(
    (screen.getByLabelText('Дата посещения') as HTMLInputElement).required,
  ).toBe(true);
  expect((screen.getByLabelText('Время') as HTMLInputElement).required).toBe(
    true,
  );
  expect(screen.getByLabelText('Количество гостей')).not.toBeNull();
});


test('мобильное меню открывается, содержит навигацию и закрывается по Escape', async () => {
  const user = userEvent.setup();
  render(<App />);

  const trigger = screen.getByRole('button', { name: 'Открыть меню' });
  await user.click(trigger);

  expect(trigger.getAttribute('aria-expanded')).toBe('true');
  expect(screen.getByRole('button', { name: 'Закрыть меню' })).not.toBeNull();
  expect(screen.getByRole('navigation', { name: 'Основная навигация' })).not.toBeNull();

  await user.keyboard('{Escape}');
  expect(screen.getByRole('button', { name: 'Открыть меню' }).getAttribute('aria-expanded')).toBe('false');
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Открыть меню' }));
});

test('выбор пункта мобильной навигации закрывает меню', async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getByRole('button', { name: 'Открыть меню' }));
  await user.click(screen.getByRole('navigation', { name: 'Основная навигация' }).querySelector('a[href="#menu"]') as HTMLAnchorElement);

  expect(screen.getByRole('button', { name: 'Открыть меню' }).getAttribute('aria-expanded')).toBe('false');
});
