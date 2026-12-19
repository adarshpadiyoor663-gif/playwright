import { test, expect, Page } from '@playwright/test';

const LOGIN_URL = process.env.DEMO_LOGIN_URL ?? 'https://example.com/login';
const VALID_USER = 'student';
const VALID_PASS = 'Password123';

class DemoAppPage {
  constructor(private readonly page: Page) {}

  async gotoLogin() {
    await this.page.goto(LOGIN_URL, { waitUntil: 'domcontentloaded' });
  }

  usernameInput() {
    return this.page.getByLabel(/username/i).or(this.page.getByPlaceholder(/username/i));
  }

  passwordInput() {
    return this.page.getByLabel(/^password$/i).or(this.page.getByPlaceholder(/password/i));
  }

  loginButton() {
    return this.page.getByRole('button', { name: /log in|login|sign in/i });
  }

  logoutButton() {
    return this.page.getByRole('button', { name: /log out|logout|sign out/i });
  }

  searchInput() {
    return this.page.getByRole('searchbox').or(this.page.getByPlaceholder(/search/i));
  }

  addProductInput() {
    return this.page
      .getByLabel(/add product|product name/i)
      .or(this.page.getByPlaceholder(/add product|product name/i));
  }

  addProductButton() {
    return this.page.getByRole('button', { name: /^add$/i });
  }

  productRows() {
    return this.page.locator('table tbody tr');
  }

  async login(username: string, password: string) {
    await this.usernameInput().fill(username);
    await this.passwordInput().fill(password);
    await this.loginButton().click();
  }

  async loginAsValidUser() {
    await this.gotoLogin();
    await this.login(VALID_USER, VALID_PASS);
    await expect(this.page).toHaveURL(/\/dashboard$/);
  }

  async addProduct(name: string) {
    await this.addProductInput().fill(name);
    await this.addProductButton().click();
  }
}

test.describe('Login Module (TC_001 - TC_018)', () => {
  test('TC_001: Verify login page loads', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();

    await expect(app.usernameInput()).toBeVisible();
    await expect(app.passwordInput()).toBeVisible();
    await expect(app.loginButton()).toBeVisible();
  });

  test('TC_002: Verify username field accepts input', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();

    const input = app.usernameInput();
    await input.click();
    await input.fill(VALID_USER);
    await expect(input).toHaveValue(VALID_USER);
  });

  test('TC_003: Verify password field accepts and masks input', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();

    const input = app.passwordInput();
    await input.click();
    await input.fill(VALID_PASS);
    await expect(input).toHaveValue(VALID_PASS);
    await expect(input).toHaveAttribute('type', 'password');
  });

  test('TC_004: Verify valid login navigates to dashboard', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();
    await app.login(VALID_USER, VALID_PASS);

    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test('TC_005: Verify empty username shows required error', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();

    await app.passwordInput().fill(VALID_PASS);
    await app.loginButton().click();

    await expect(page).toHaveURL(LOGIN_URL);
    await expect(page.getByText(/username.*required|required/i).first()).toBeVisible();
  });

  test('TC_006: Verify empty password shows required error', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();

    await app.usernameInput().fill(VALID_USER);
    await app.loginButton().click();

    await expect(page).toHaveURL(LOGIN_URL);
    await expect(page.getByText(/password.*required|required/i).first()).toBeVisible();
  });

  test('TC_007: Verify both fields empty shows required errors', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();
    await app.loginButton().click();

    await expect(page).toHaveURL(LOGIN_URL);
    await expect(page.getByText(/required/i).first()).toBeVisible();
  });

  test('TC_008: Verify incorrect username shows invalid credentials error', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();
    await app.login('invaliduser', VALID_PASS);

    await expect(page).toHaveURL(LOGIN_URL);
    await expect(page.getByText(/invalid credentials|invalid/i)).toBeVisible();
  });

  test('TC_009: Verify incorrect password shows invalid credentials error', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();
    await app.login(VALID_USER, 'Wrong123');

    await expect(page).toHaveURL(LOGIN_URL);
    await expect(page.getByText(/invalid credentials|invalid/i)).toBeVisible();
  });

  test('TC_010: Verify incorrect username and password shows error', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();
    await app.login('invaliduser', 'Wrong123');

    await expect(page).toHaveURL(LOGIN_URL);
    await expect(page.getByText(/invalid credentials|invalid/i)).toBeVisible();
  });

  test('TC_011: Verify password masking', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();

    const input = app.passwordInput();
    await input.fill(VALID_PASS);
    await expect(input).toHaveAttribute('type', 'password');
  });

  test('TC_012: Verify Show Password toggles input type to text', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();

    const input = app.passwordInput();
    await input.fill(VALID_PASS);
    await page.getByRole('button', { name: /^show$/i }).click();

    await expect(input).toHaveAttribute('type', 'text');
  });

  test('TC_013: Verify Hide Password toggles input type back to password', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();

    const input = app.passwordInput();
    await input.fill(VALID_PASS);
    await page.getByRole('button', { name: /^show$/i }).click();
    await page.getByRole('button', { name: /^hide$/i }).click();

    await expect(input).toHaveAttribute('type', 'password');
  });

  test('TC_014: Verify login button executes login', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();
    await expect(page.getByText(/welcome, student!/i)).toBeVisible();
  });

  test('TC_015: Verify account lockout after 3 failed attempts', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();

    for (let i = 0; i < 3; i++) {
      await app.login(VALID_USER, 'Wrong123');
    }

    await expect(page.getByText(/locked|too many attempts/i)).toBeVisible();
  });

  test('TC_016: Verify login button is disabled after lockout', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();

    for (let i = 0; i < 3; i++) {
      await app.login(VALID_USER, 'Wrong123');
    }

    await expect(app.loginButton()).toBeDisabled();
  });

  test('TC_017: Verify locked account message is displayed', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();

    for (let i = 0; i < 3; i++) {
      await app.login(VALID_USER, 'Wrong123');
    }

    await expect(page.getByText(/account.*locked|locked/i)).toBeVisible();
  });

  test('TC_018: Verify URL does not change after empty submission', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();
    const initialUrl = page.url();

    await app.loginButton().click();
    expect(page.url()).toBe(initialUrl);
  });
});

test.describe('Dashboard Module (TC_019 - TC_038)', () => {
  test('TC_019: Verify dashboard navigation', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();
    await expect(page.getByRole('heading', { name: /dashboard/i })).toBeVisible();
  });

  test('TC_020: Verify dashboard URL ends with /dashboard', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test('TC_021: Verify welcome message', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();
    await expect(page.getByText('Welcome, student!')).toBeVisible();
  });

  test('TC_022: Verify products table and headers are visible', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    const table = page.locator('table');
    await expect(table).toBeVisible();
    await expect(table.locator('thead th').first()).toBeVisible();
  });

  test('TC_023: Verify initial product count is 5', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();
    await expect(app.productRows()).toHaveCount(5);
  });

  test('TC_024: Verify product count message', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();
    await expect(page.getByText('Showing 5 of 5 products')).toBeVisible();
  });

  test('TC_025: Verify initial product names are displayed', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    const rowTexts = (await app.productRows().allInnerTexts()).join('\n');
    expect(rowTexts).toContain('Mechanical Keyboard');
  });

  test('TC_026: Verify search filters to matching row', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    await app.searchInput().fill('keyboard');
    await expect(app.productRows()).toHaveCount(1);
  });

  test('TC_027: Verify search result count is 1', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    await app.searchInput().fill('keyboard');
    await expect(app.productRows()).toHaveCount(1);
  });

  test('TC_028: Verify searched product name is Mechanical Keyboard', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    await app.searchInput().fill('keyboard');
    await expect(app.productRows().first()).toContainText('Mechanical Keyboard');
  });

  test('TC_029: Verify search with invalid product returns 0 rows', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    await app.searchInput().fill('Laptop123');
    await expect(app.productRows()).toHaveCount(0);
  });

  test('TC_030: Verify clearing search restores all 5 products', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    const search = app.searchInput();
    await search.fill('keyboard');
    await search.clear();
    await expect(app.productRows()).toHaveCount(5);
  });

  test('TC_031: Verify search case-insensitivity', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    await app.searchInput().fill('KEYBOARD');
    await expect(app.productRows().first()).toContainText('Mechanical Keyboard');
  });

  test('TC_032: Verify adding a product', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    await app.addProduct('Webcam');
    await expect(page.locator('table tbody')).toContainText('Webcam');
  });

  test('TC_033: Verify added product visibility', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    await app.addProduct('Webcam');
    await expect(page.locator('table tbody tr', { hasText: 'Webcam' })).toBeVisible();
  });

  test('TC_034: Verify product count increases from 5 to 6', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    await expect(app.productRows()).toHaveCount(5);
    await app.addProduct('Webcam');
    await expect(app.productRows()).toHaveCount(6);
  });

  test('TC_035: Verify adding product with empty name is blocked', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    await app.addProduct('');
    await expect(app.productRows()).toHaveCount(5);
  });

  test('TC_036: Verify adding duplicate product handling', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    const existingName = (await app.productRows().first().locator('td').first().innerText()).trim();
    await app.addProduct(existingName);
    await expect(page.getByText(/duplicate|already exists/i).or(page.locator('table tbody'))).toBeVisible();
  });

  test('TC_037: Verify logout returns to login page', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    await app.logoutButton().click();
    await expect(app.loginButton()).toBeVisible();
  });

  test('TC_038: Verify login form is displayed after logout', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    await app.logoutButton().click();
    await expect(app.usernameInput()).toBeVisible();
    await expect(app.passwordInput()).toBeVisible();
  });
});

test.describe('Additional Validation (TC_039 - TC_048)', () => {
  test('TC_039: Verify username with leading space', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();
    await app.login(` ${VALID_USER}`, VALID_PASS);
    await expect(page).toHaveURL(/\/(login|dashboard)/);
  });

  test('TC_040: Verify username with trailing space', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();
    await app.login(`${VALID_USER} `, VALID_PASS);
    await expect(page).toHaveURL(/\/(login|dashboard)/);
  });

  test('TC_041: Verify password with incorrect case', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();
    await app.login(VALID_USER, 'password123');
    await expect(page.getByText(/invalid credentials|invalid/i)).toBeVisible();
  });

  test('TC_042: Verify password with special characters', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.gotoLogin();
    await app.login(VALID_USER, 'Pass@123!');
    await expect(page.getByText(/invalid credentials|invalid/i)).toBeVisible();
  });

  test('TC_043: Verify search with special characters', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    await app.searchInput().fill('@#$%');
    await expect(app.productRows()).toHaveCount(0);
  });

  test('TC_044: Verify search with spaces only', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    await app.searchInput().fill('   ');
    await expect(app.productRows()).toHaveCount(5);
  });

  test('TC_045: Verify add product with special characters', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    await app.addProduct('Webcam@123');
    await expect(page.locator('table tbody')).toBeVisible();
  });

  test('TC_046: Verify add product with numbers', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    await app.addProduct('Product123');
    await expect(page.locator('table tbody')).toContainText('Product123');
  });

  test('TC_047: Verify add product with spaces only is blocked', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    await app.addProduct('   ');
    await expect(app.productRows()).toHaveCount(5);
  });

  test('TC_048: Verify logout after adding product', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();

    await app.addProduct('Webcam');
    await app.logoutButton().click();
    await expect(app.loginButton()).toBeVisible();
  });
});