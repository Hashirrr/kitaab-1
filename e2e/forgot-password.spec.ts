import { test, expect } from '@playwright/test';

test.describe('Forgot Password & Reset Password Flow', () => {
  test('forgot password flow sends reset link successfully and displays inbox confirmation', async ({ page }) => {
    // Intercept POST /auth/forgot-password
    await page.route('**/auth/forgot-password', async (route) => {
      await route.fulfill({
        status: 204,
      });
    });

    await page.goto('/auth');

    // Click "Forgot password?" from the login card
    const forgotPasswordLink = page.locator('button:has-text("Forgot password?")');
    await expect(forgotPasswordLink).toBeVisible();
    await forgotPasswordLink.click();

    // Verify Forgot Password card is rendered
    await expect(page.getByRole('heading', { name: 'Forgot Password' })).toBeVisible();

    // Fill form inside front card
    const frontCard = page.locator('div[class*="front"]').first();
    const fullNameInput = frontCard.locator('input[name="full_name"]');
    const emailInput = frontCard.locator('input[name="email"]');
    const sendButton = frontCard.locator('button:has-text("Send Reset Link")');

    await fullNameInput.fill('Muhammad Hashir Malik');
    await emailInput.fill('puyareillaye5587@yopmail.com');

    await expect(sendButton).toBeEnabled();
    await sendButton.click();

    // Verify confirmation message
    await expect(page.getByRole('heading', { name: 'Check Your Inbox' })).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('puyareillaye5587@yopmail.com')).toBeVisible();

    // Click "Back to Login"
    const backToLoginBtn = page.locator('button:has-text("Back to Login")');
    await backToLoginBtn.click();

    // Verify we are back on the login form
    await expect(page.locator('button[type="submit"]:has-text("Login")')).toBeVisible();
  });

  test('validates email format and disables send button when domain TLD is missing', async ({ page }) => {
    await page.goto('/auth');

    const forgotPasswordLink = page.locator('button:has-text("Forgot password?")');
    await forgotPasswordLink.click();

    const frontCard = page.locator('div[class*="front"]').first();
    const fullNameInput = frontCard.locator('input[name="full_name"]');
    const emailInput = frontCard.locator('input[name="email"]');
    const sendButton = frontCard.locator('button:has-text("Send Reset Link")');

    await fullNameInput.fill('Muhammad Hashir');
    // Incomplete email without TLD
    await emailInput.fill('ahash15@yopmail');
    await emailInput.blur();

    // Button should be disabled and invalid email helper message visible
    await expect(sendButton).toBeDisabled();
    await expect(frontCard.getByText('Invalid email')).toBeVisible();

    // Now complete the email with TLD
    await emailInput.fill('ahash15@yopmail.com');
    await emailInput.blur();

    await expect(sendButton).toBeEnabled();
    await expect(frontCard.getByText('Invalid email')).not.toBeVisible();
  });

  test('reset password flow opens directly when ?token= is in URL and successfully resets password', async ({ page }) => {
    // Intercept POST /auth/reset-password
    await page.route('**/auth/reset-password', async (route) => {
      await route.fulfill({
        status: 204,
      });
    });

    // Navigate to auth with a reset token in the query params
    await page.goto('/auth?token=mock_sample_reset_token_123');

    // Verify Reset Password card is visible
    await expect(page.getByRole('heading', { name: 'Reset Password' })).toBeVisible({ timeout: 5000 });

    // Fill recovery key and passwords
    const recoveryKeyInput = page.locator('input[name="recovery_key"]');
    const newPasswordInput = page.locator('input[name="new_password"]');
    const resetSubmitBtn = page.locator('button:has-text("Reset Password")');

    await recoveryKeyInput.fill('44sz-2lcf-suot-m3ms-umbd-mkg6-igd3-wpp2-lgax-x2mm-coo4-4cdw-yl4q');
    // Verify auto uppercase formatting
    await expect(recoveryKeyInput).toHaveValue('44SZ-2LCF-SUOT-M3MS-UMBD-MKG6-IGD3-WPP2-LGAX-X2MM-COO4-4CDW-YL4Q');

    await newPasswordInput.fill('SecureNewPassword123!');

    await expect(resetSubmitBtn).toBeEnabled();
    await resetSubmitBtn.click();

    // On success, URL should clear ?token and redirect to login
    await expect(page.locator('button[type="submit"]:has-text("Login")')).toBeVisible({ timeout: 5000 });
    expect(page.url()).not.toContain('token=');
  });

  test('reset password flow shows error snackbar on invalid or expired token', async ({ page }) => {
    // Intercept POST /auth/reset-password with 400 error
    await page.route('**/auth/reset-password', async (route) => {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({ statusCode: 400, message: 'Invalid or expired token' }),
      });
    });

    await page.goto('/auth?token=expired_token_123');

    const recoveryKeyInput = page.locator('input[name="recovery_key"]');
    const newPasswordInput = page.locator('input[name="new_password"]');
    const resetSubmitBtn = page.locator('button:has-text("Reset Password")');

    await recoveryKeyInput.fill('44SZ-2LCF-SUOT-M3MS-UMBD-MKG6-IGD3-WPP2-LGAX-X2MM-COO4-4CDW-YL4Q');
    await newPasswordInput.fill('SecureNewPassword123!');

    await resetSubmitBtn.click();

    // Verify error notification
    await expect(page.getByText('Invalid or expired token')).toBeVisible({ timeout: 5000 });
  });
});
