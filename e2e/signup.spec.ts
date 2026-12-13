import { test, expect } from '@playwright/test';

test.describe('Signup Flow Automation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth');
    // Flip to Signup side
    const flipButton = page.locator('a[role="button"]:has-text("Signup")');
    await flipButton.click();
    // Verify signup card is active
    await expect(page.locator('form').nth(1)).toBeVisible();
  });

  test('verified === true: shows "Email already exists" and blocks Next', async ({ page }) => {
    // Intercept GET to /auth/email-verify
    await page.route('**/auth/email-verify*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ verified: true }),
      });
    });

    const signupForm = page.locator('form').nth(1);
    const fullNameInput = signupForm.locator('input[name="full_name"]');
    const emailInput = signupForm.locator('input[name="email"]');

    await fullNameInput.fill('Existing User');
    await emailInput.fill('alreadytaken@yopmail.com');
    // Blur email to trigger verifyCurrentEmail
    await fullNameInput.click();

    // Verify error message
    const helperText = signupForm.locator('div[class*="helper__text"]').filter({ hasText: 'Email already exists' });
    await expect(helperText).toBeVisible({ timeout: 5000 });

    // Verify Next button remains disabled
    const nextButton = signupForm.locator('button:has-text("Next")');
    await expect(nextButton).toBeDisabled();
  });

  test('verified === false: existing unverified user auto-navigates to OTP and shows "Sending verification....."', async ({ page }) => {
    // Intercept GET to /auth/email-verify
    await page.route('**/auth/email-verify*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ verified: false }),
      });
    });

    // Intercept resend-link with a slight delay so we can observe the SendingOtpScreen
    await page.route('**/auth/resend-link*', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 800));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Code sent' }),
      });
    });

    const signupForm = page.locator('form').nth(1);
    const fullNameInput = signupForm.locator('input[name="full_name"]');
    const emailInput = signupForm.locator('input[name="email"]');

    await fullNameInput.fill('Unverified User');
    await emailInput.fill('unverified@yopmail.com');
    // Blur email to trigger verifyCurrentEmail
    await fullNameInput.click();

    // Expect transition directly to sending OTP screen with custom message
    await expect(page.getByText('Account already exists. Sending verification.....')).toBeVisible({ timeout: 5000 });

    // After sending OTP completes, it transitions to OTP verification screen
    await expect(page.getByText('Enter Verification Code')).toBeVisible({ timeout: 5000 });
  });

  test('verified === null: new user auto-advances to Step 2 (Password) then Step 3 and Account Created', async ({ page }) => {
    // Intercept GET to /auth/email-verify
    await page.route('**/auth/email-verify*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ verified: null }),
      });
    });

    // Intercept POST /auth/signup
    await page.route('**/auth/signup', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Success' }),
      });
    });

    // Intercept resend-link for OTP with a slight delay so SendingOtpScreen is visible
    await page.route('**/auth/resend-link*', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 800));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Code sent' }),
      });
    });

    const signupForm = page.locator('form').nth(1);
    const fullNameInput = signupForm.locator('input[name="full_name"]');
    const emailInput = signupForm.locator('input[name="email"]');

    // Step 1: Fill name and new email
    await fullNameInput.fill('New User');
    await emailInput.fill('newuser@yopmail.com');
    // Blur email to trigger email verification
    await fullNameInput.click();

    // Auto advances to Step 2 (Password)
    const passwordInput = signupForm.locator('input[name="password"]');
    await expect(passwordInput).toBeVisible({ timeout: 5000 });

    // Step 2: Fill passwords
    const confirmPasswordInput = signupForm.locator('input[name="confirm_password"]');
    await passwordInput.fill('SecurePassword123!');
    await confirmPasswordInput.fill('SecurePassword123!');

    const nextStep2Button = signupForm.locator('button:has-text("Next")');
    await expect(nextStep2Button).toBeEnabled();
    await nextStep2Button.click();

    // Step 3: Gender & DOB
    const dobTrigger = signupForm.locator('input[placeholder="Select date of birth"]');
    await expect(dobTrigger).toBeVisible({ timeout: 5000 });

    // Select Gender using Dropdown trigger button
    const genderButton = signupForm.locator('#gender');
    await genderButton.click();
    await page.locator('div[role="option"]:has-text("Male")').first().click();

    // Fill DOB
    await dobTrigger.click();
    // Pick first available day in the calendar picker
    const calendarDay = page.locator('button[class*="day__btn"]:not([class*="disabled"])').first();
    await calendarDay.click();

    // Submit Signup
    const signupSubmitBtn = signupForm.locator('button[type="submit"]:has-text("Sign Up")');
    await expect(signupSubmitBtn).toBeEnabled();
    await signupSubmitBtn.click();

    // Expect Account Created (Recovery Key) screen
    await expect(page.getByText('Account Created')).toBeVisible({ timeout: 5000 });

    // Check that Next button is disabled initially
    const nextFromAccountCreated = page.locator('button:has-text("Next")');
    await expect(nextFromAccountCreated).toBeDisabled();

    // Download recovery key
    const downloadPromise = page.waitForEvent('download');
    await page.locator('button[title="Download recovery key file"]').click();
    await downloadPromise;

    // Next button should now be enabled
    await expect(nextFromAccountCreated).toBeEnabled();
    await nextFromAccountCreated.click();

    // Expect Sending OTP screen
    await expect(page.getByText('Sending verification.....')).toBeVisible({ timeout: 5000 });

    // Expect OTP verification screen
    await expect(page.getByText('Enter Verification Code')).toBeVisible({ timeout: 5000 });
  });
});
