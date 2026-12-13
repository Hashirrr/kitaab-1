import { test, expect } from '@playwright/test';

test.describe('Login Flow', () => {
  test('prompts for OTP verification when 2FA is required upon login', async ({ page }) => {
    // Navigate to auth page
    await page.goto('/auth');

    // Scope to Login form inside FlipCard front
    const loginForm = page.locator('form').first();

    const emailInput = loginForm.locator('input[name="email"]');
    const passwordInput = loginForm.locator('input[name="password"]');

    await emailInput.fill('ahash15@yopmail.com');
    await passwordInput.fill('e3*!RQ$V');

    // Click Login
    const loginButton = loginForm.locator('button[type="submit"]:has-text("Login")');
    await expect(loginButton).toBeEnabled();
    await loginButton.click();

    // With 2FA enabled on this account, it transitions to OTP screen
    await expect(page.getByText('Enter Verification Code')).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('ahash15@yopmail.com')).toBeVisible();
  });

  test('logs in automatically when clicking Login as Guest and prompts for 2FA OTP', async ({ page }) => {
    await page.goto('/auth');

    const loginForm = page.locator('form').first();
    const guestButton = loginForm.locator('button:has-text("Login as Guest")');

    await expect(guestButton).toBeVisible();
    await guestButton.click();

    // Verify fields are populated and transition to OTP occurs
    await expect(page.getByText('Enter Verification Code')).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('ahash15@yopmail.com')).toBeVisible();
  });

  test('direct login when 2FA is not required redirects to dashboard', async ({ page }) => {
    // Intercept login to return access_token directly (non-2FA flow)
    await page.route('**/auth/login', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ access_token: 'mock_valid_token' }),
      });
    });

    await page.goto('/auth');

    const loginForm = page.locator('form').first();
    await loginForm.locator('input[name="email"]').fill('regular@example.com');
    await loginForm.locator('input[name="password"]').fill('ValidPassword123!');

    const loginButton = loginForm.locator('button[type="submit"]:has-text("Login")');
    await loginButton.click();

    await expect(page).toHaveURL(/.*dashboard.*/, { timeout: 15000 });
  });

  test('validates incorrect email format and keeps login button disabled', async ({ page }) => {
    await page.goto('/auth');

    const loginForm = page.locator('form').first();
    const emailInput = loginForm.locator('input[name="email"]');
    const passwordInput = loginForm.locator('input[name="password"]');

    // Fill valid password but invalid email
    await passwordInput.fill('e3*!RQ$V');
    await emailInput.click();
    await emailInput.fill('invalidemail');
    await passwordInput.click(); // trigger blur on email

    // Helper text should display "Invalid email"
    const helperText = loginForm.locator('div[class*="helper__text"]').first();
    await expect(helperText).toHaveText('Invalid email');

    // Verify submit button remains disabled
    const loginButton = loginForm.locator('button[type="submit"]:has-text("Login")');
    await expect(loginButton).toBeDisabled();
  });
});
