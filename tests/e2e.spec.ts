import { test, expect } from '@playwright/test';

test.describe('커피 주문 플로우', () => {
  test('메뉴 페이지가 정상적으로 표시된다', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByText('커피', { exact: true })).toBeVisible();
    await expect(page.getByText('아메리카노')).toBeVisible();
    await expect(page.getByText('장바구니 보기', { exact: true })).toBeVisible();
  });

  test('상품 상세 페이지가 정상적으로 표시된다', async ({ page }) => {
    await page.goto('/');

    await page.getByText('아메리카노').first().click();

    await expect(page.getByText('아메리카노')).toBeVisible();
    await expect(page.getByText(/\d+개.*원 담기/)).toBeVisible();
  });

  test('필수 옵션을 선택하지 않으면 담기가 되지 않는다', async ({ page }) => {
    await page.goto('/');
    await page.getByText('아메리카노').first().click();
    const currentUrl = page.url();

    await page.getByText('담기').click();

    expect(page.url()).toBe(currentUrl);
  });

  test('필수 옵션을 선택하면 장바구니에 상품이 담긴다', async ({ page }) => {
    await page.goto('/');
    await page.getByText('아메리카노').first().click();
    await page.getByText('HOT').click();

    await page.getByText('담기').click();

    expect(page.url()).toContain('/cart');
    await expect(page.getByText('아메리카노')).toBeVisible();
    await expect(page.getByText('HOT')).toBeVisible();
    await expect(page.getByText(/\d+개.*원 결제하기/)).toBeVisible();
  });

  test('같은 상품을 두 번 담으면 수량이 2개로 늘어난다', async ({ page }) => {
    await page.goto('/');
    await page.getByText('아메리카노').first().click();
    await page.getByText('HOT').click();
    await page.getByText('담기').click();

    await page.goto('/');
    await page.getByText('아메리카노').first().click();
    await page.getByText('HOT').click();
    await page.getByText('담기').click();

    await expect(page.getByText('2')).toBeVisible();
  });

  test('장바구니에서 결제하면 주문이 완료된다', async ({ page }) => {
    await page.goto('/');
    await page.getByText('아메리카노').first().click();
    await page.getByText('HOT').click();
    await page.getByText('담기').click();

    await page.getByText(/\d+개.*원 결제하기/).click();

    await expect(page.getByText('주문이 완료됐어요')).toBeVisible();
  });
});
