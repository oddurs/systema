import { test, expect } from '@playwright/test'

test.describe('Form Controls — Visual Regression', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/form-controls.html')
    // Wait for all custom elements to be defined and rendered
    await page.waitForFunction(() =>
      customElements.whenDefined('sys-button').then(() => true),
    )
    await page.waitForTimeout(500) // Allow styles to settle
  })

  // ── Button ──────────────────────────────────────────────
  test.describe('sys-button', () => {
    test('variants', async ({ page }) => {
      const section = page.locator('[data-component="button"] [data-state="variants"]')
      await expect(section).toHaveScreenshot('button-variants.png')
    })

    test('sizes', async ({ page }) => {
      const section = page.locator('[data-component="button"] [data-state="sizes"]')
      await expect(section).toHaveScreenshot('button-sizes.png')
    })

    test('states', async ({ page }) => {
      const section = page.locator('[data-component="button"] [data-state="states"]')
      await expect(section).toHaveScreenshot('button-states.png')
    })

    test('focus state', async ({ page }) => {
      const button = page.locator('sys-button[variant="primary"]').first()
      await button.focus()
      await expect(button).toHaveScreenshot('button-focused.png')
    })

    test('hover state', async ({ page }) => {
      const button = page.locator('sys-button[variant="primary"]').first()
      await button.hover()
      await expect(button).toHaveScreenshot('button-hovered.png')
    })
  })

  // ── Input ───────────────────────────────────────────────
  test.describe('sys-input', () => {
    test('default', async ({ page }) => {
      const section = page.locator('[data-component="input"] [data-state="default"]')
      await expect(section).toHaveScreenshot('input-default.png')
    })

    test('sizes', async ({ page }) => {
      const section = page.locator('[data-component="input"] [data-state="sizes"]')
      await expect(section).toHaveScreenshot('input-sizes.png')
    })

    test('states', async ({ page }) => {
      const section = page.locator('[data-component="input"] [data-state="states"]')
      await expect(section).toHaveScreenshot('input-states.png')
    })

    test('focus state', async ({ page }) => {
      const input = page.locator('sys-input').first()
      await input.focus()
      await expect(input).toHaveScreenshot('input-focused.png')
    })
  })

  // ── Select ──────────────────────────────────────────────
  test.describe('sys-select', () => {
    test('default', async ({ page }) => {
      const section = page.locator('[data-component="select"] [data-state="default"]')
      await expect(section).toHaveScreenshot('select-default.png')
    })

    test('states', async ({ page }) => {
      const section = page.locator('[data-component="select"] [data-state="states"]')
      await expect(section).toHaveScreenshot('select-states.png')
    })
  })

  // ── Checkbox ────────────────────────────────────────────
  test.describe('sys-checkbox', () => {
    test('states', async ({ page }) => {
      const section = page.locator('[data-component="checkbox"] [data-state="states"]')
      await expect(section).toHaveScreenshot('checkbox-states.png')
    })

    test('sizes', async ({ page }) => {
      const section = page.locator('[data-component="checkbox"] [data-state="sizes"]')
      await expect(section).toHaveScreenshot('checkbox-sizes.png')
    })

    test('focus state', async ({ page }) => {
      const checkbox = page.locator('sys-checkbox').first()
      await checkbox.focus()
      await expect(checkbox).toHaveScreenshot('checkbox-focused.png')
    })
  })

  // ── Switch ──────────────────────────────────────────────
  test.describe('sys-switch', () => {
    test('states', async ({ page }) => {
      const section = page.locator('[data-component="switch"] [data-state="states"]')
      await expect(section).toHaveScreenshot('switch-states.png')
    })

    test('sizes', async ({ page }) => {
      const section = page.locator('[data-component="switch"] [data-state="sizes"]')
      await expect(section).toHaveScreenshot('switch-sizes.png')
    })

    test('focus state', async ({ page }) => {
      const toggle = page.locator('sys-switch').first()
      await toggle.focus()
      await expect(toggle).toHaveScreenshot('switch-focused.png')
    })
  })

  // ── Slider ──────────────────────────────────────────────
  test.describe('sys-slider', () => {
    test('default', async ({ page }) => {
      const section = page.locator('[data-component="slider"] [data-state="default"]')
      await expect(section).toHaveScreenshot('slider-default.png')
    })

    test('states', async ({ page }) => {
      const section = page.locator('[data-component="slider"] [data-state="states"]')
      await expect(section).toHaveScreenshot('slider-states.png')
    })
  })

  // ── Textarea ────────────────────────────────────────────
  test.describe('sys-textarea', () => {
    test('default', async ({ page }) => {
      const section = page.locator('[data-component="textarea"] [data-state="default"]')
      await expect(section).toHaveScreenshot('textarea-default.png')
    })

    test('states', async ({ page }) => {
      const section = page.locator('[data-component="textarea"] [data-state="states"]')
      await expect(section).toHaveScreenshot('textarea-states.png')
    })

    test('focus state', async ({ page }) => {
      const textarea = page.locator('sys-textarea').first()
      await textarea.focus()
      await expect(textarea).toHaveScreenshot('textarea-focused.png')
    })
  })

  // ── Radio Group ─────────────────────────────────────────
  test.describe('sys-radio-group', () => {
    test('default', async ({ page }) => {
      const section = page.locator('[data-component="radio-group"] [data-state="default"]')
      await expect(section).toHaveScreenshot('radio-group-default.png')
    })

    test('states', async ({ page }) => {
      const section = page.locator('[data-component="radio-group"] [data-state="states"]')
      await expect(section).toHaveScreenshot('radio-group-states.png')
    })
  })

  // ── Combobox ────────────────────────────────────────────
  test.describe('sys-combobox', () => {
    test('default', async ({ page }) => {
      const section = page.locator('[data-component="combobox"] [data-state="default"]')
      await expect(section).toHaveScreenshot('combobox-default.png')
    })

    test('states', async ({ page }) => {
      const section = page.locator('[data-component="combobox"] [data-state="states"]')
      await expect(section).toHaveScreenshot('combobox-states.png')
    })
  })

  // ── Field ───────────────────────────────────────────────
  test.describe('sys-field', () => {
    test('default', async ({ page }) => {
      const section = page.locator('[data-component="field"] [data-state="default"]')
      await expect(section).toHaveScreenshot('field-default.png')
    })

    test('error state', async ({ page }) => {
      const section = page.locator('[data-component="field"] [data-state="error"]')
      await expect(section).toHaveScreenshot('field-error.png')
    })
  })

  // ── RTL ─────────────────────────────────────────────────
  test('RTL form controls', async ({ page }) => {
    const section = page.locator('[data-state="rtl"]')
    await expect(section).toHaveScreenshot('form-controls-rtl.png')
  })
})
