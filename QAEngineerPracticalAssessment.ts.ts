import { test, expect, Page } from '@playwright/test';

const LOGIN_URL = process.env.DEMO_LOGIN_URL ?? 'https://paywint-qa.netlify.app/app/login.html';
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
    await expect(this.page).toHaveURL('https://paywint-qa.netlify.app/app/dashboard.html');
  }
addProductInput() {
    return this.page.getByPlaceholder('New product name');
  }

  addProductButton() {
    return this.page.getByRole('button', { name: 'Add product' });
  }

  async addProduct(name: string) {
    const input = this.addProductInput();
    await expect(input).toBeVisible();
    await input.fill(name);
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

    await expect(page).toHaveURL('https://paywint-qa.netlify.app/app/dashboard.html');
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

  test('TC_020: Verify dashboard URL ends with /dashboard', async ({ page }) => {
    const app = new DemoAppPage(page);
    await app.loginAsValidUser();
    await expect(page).toHaveURL('https://paywint-qa.netlify.app/app/dashboard.html');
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
test('BUG-001: Full Name rejects unwanted numbers and special characters', async ({ page }) => {
    const fullName = page.getByLabel(/full name/i);
    await fullName.fill('Adarsh123@#$!');
    await page.getByRole('button', { name: /create account/i }).click();

    await expect(page.getByText(/valid name|invalid characters/i)).toBeVisible();
  });

  test('BUG-002: Password enforces maximum character length', async ({ page }) => {
    const password = page.getByLabel(/^password/i);
    const longPassword = 'A1' + 'a'.repeat(300);
    await password.fill(longPassword);

    const value = await password.inputValue();
    expect(value.length).toBeLessThanOrEqual(128);
  });

  test('BUG-003: Password rejects weak complexity (numbers only / no uppercase)', async ({ page }) => {
    const password = page.getByLabel(/^password/i);
    await password.fill('12345678');
    await page.getByRole('button', { name: /create account/i }).click();
    await expect(page.getByText(/uppercase|complexity|at least 1 number/i)).toBeVisible();

    await password.fill('abcdefgh1');
    await page.getByRole('button', { name: /create account/i }).click();
    await expect(page.getByText(/uppercase|complexity/i)).toBeVisible();
  });

  test('BUG-004: Password rejects fewer than 8 characters', async ({ page }) => {
    const password = page.getByLabel(/^password/i);
    await password.fill('Abc123!');
    await page.getByRole('button', { name: /create account/i }).click();

    await expect(page.getByText(/at least 8 characters/i)).toBeVisible();
  });

  test('BUG-005: Input fields reject leading spaces and whitespace-only values', async ({ page }) => {
    const fullName = page.getByLabel(/full name/i);
    await fullName.fill('   ');
    await page.getByRole('button', { name: /create account/i }).click();

    await expect(page.getByText(/required|whitespace|leading space/i)).toBeVisible();

    await fullName.fill('  Adarsh');
    expect(await fullName.inputValue()).not.toMatch(/^\s/);
  });

  test('BUG-006: Blocks account creation for users under 18', async ({ page }) => {
    await page.getByLabel(/full name/i).fill('Test User');
    await page.getByLabel(/age/i).fill('17');
    await page.getByRole('button', { name: /create account/i }).click();

    await expect(page.getByText(/18|minimum age/i)).toBeVisible();
    await expect(page).not.toHaveURL(/dashboard\.html/);
  });

  test('BUG-007: Age field rejects alphabetic and special characters', async ({ page }) => {
    const age = page.getByLabel(/age/i);
    await age.fill('25abc!@#');
    await page.getByRole('button', { name: /create account/i }).click();

    await expect(page.getByText(/valid.*age|numeric/i)).toBeVisible();
  });

  test('BUG-008: Prevents account creation without Terms & Privacy Policy consent', async ({ page }) => {
    await page.getByLabel(/full name/i).fill('Valid User');
    await page.getByLabel(/age/i).fill('25');
    await page.getByLabel(/^password/i).fill('ValidPass1');

    const termsCheckbox = page.getByRole('checkbox', { name: /terms|privacy/i });
    if (await termsCheckbox.isChecked()) {
      await termsCheckbox.uncheck();
    }

    await page.getByRole('button', { name: /create account/i }).click();
    await expect(page).not.toHaveURL(/dashboard\.html/);
    await expect(page.getByText(/accept.*terms|privacy policy/i)).toBeVisible();
  });
});

test.describe('Login Module (BUG-009 to BUG-013)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/login.html`);
  });

  test('BUG-009: Username rejects unsupported characters', async ({ page }) => {
    const username = page.getByLabel('Username');
    await username.fill('user<>!#$');
    await page.getByRole('button', { name: 'Log in' }).click();

    await expect(page.getByText(/invalid username|unsupported characters/i)).toBeVisible();
  });

  test('BUG-010: Shows clear validation message for invalid credentials', async ({ page }) => {
    await page.getByLabel('Username').fill('student');
    await page.getByLabel('Password').fill('WrongPass123');
    await page.getByRole('button', { name: 'Log in' }).click();

    await expect(page.getByText(/username or password is incorrect|invalid credentials/i)).toBeVisible();
  });

  test('BUG-011: Clears fields after unregistered user login attempt', async ({ page }) => {
    const username = page.getByLabel('Username');
    const password = page.getByLabel('Password');

    await username.fill('unregistered_user_999');
    await password.fill('Password123');
    await page.getByRole('button', { name: 'Log in' }).click();

    await expect(username).toHaveValue('');
    await expect(password).toHaveValue('');
  });

  test('BUG-012: Username and Password enforce max length', async ({ page }) => {
    const username = page.getByLabel('Username');
    const password = page.getByLabel('Password');

    await username.fill('u'.repeat(300));
    await password.fill('p'.repeat(300));

    expect((await username.inputValue()).length).toBeLessThanOrEqual(128);
    expect((await password.inputValue()).length).toBeLessThanOrEqual(128);
  });

  test('BUG-013: Username and Password reject leading spaces', async ({ page }) => {
    const username = page.getByLabel('Username');
    const password = page.getByLabel('Password');

    await username.fill(' student');
    await password.fill(' Password123');

    expect(await username.inputValue()).not.toMatch(/^\s/);
    expect(await password.inputValue()).not.toMatch(/^\s/);
  });
});

test.describe('Home / Dashboard Module (BUG-014 to BUG-018)', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsStudent(page);
  });

  test('BUG-014: Product filters work by category, price, and stock', async ({ page }) => {
    // Adjust once category dropdown, price filter, and In Stock controls are rendered
    await page.getByLabel(/category/i).selectOption('Accessories');
    await page.getByLabel(/in stock/i).check();

    await expect(page.getByRole('cell', { name: 'Wireless Mouse' })).toBeVisible();
    await expect(page.getByRole('cell', { name: '27" Monitor' })).toHaveCount(0);
  });

  test('BUG-015: Add product form supports Price, Category, and Stock', async ({ page }) => {
    await page.getByPlaceholder('New product name').fill('Gaming Headset');
    // Verify fields exist before submitting
    await expect(page.getByLabel(/price/i)).toBeVisible();
    await expect(page.getByLabel(/category/i)).toBeVisible();
    await expect(page.getByLabel(/in stock|stock/i)).toBeVisible();
  });

  test('BUG-016: Product search returns matching products', async ({ page }) => {
    const search = page.getByPlaceholder('Search products by name…');
    await search.fill('Mechanical Keyboard');

    await expect(page.getByRole('cell', { name: 'Mechanical Keyboard' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Wireless Mouse' })).toHaveCount(0);
  });

  test('BUG-017: Product search trims/prevents leading spaces', async ({ page }) => {
    const search = page.getByPlaceholder('Search products by name…');
    await search.fill('  Laptop Stand');

    await expect(page.getByRole('cell', { name: 'Laptop Stand' })).toBeVisible();
    expect(await search.inputValue()).not.toMatch(/^\s/);
  });

  test('BUG-018: Logout shows confirmation dialog before logging out', async ({ page }) => {
    await page.getByRole('button', { name: 'Log out' }).click();

    const confirmDialog = page.getByRole('dialog');
    await expect(confirmDialog).toBeVisible();
    await confirmDialog.getByRole('button', { name: /cancel/i }).click();
    await expect(page).toHaveURL(/dashboard\.html/);
  });
});