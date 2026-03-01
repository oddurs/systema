import { test, expect } from '@playwright/test'

test.describe('Data Display — Visual Regression', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/data-display.html')
    await page.waitForFunction(() =>
      customElements.whenDefined('sys-badge').then(() => true),
    )
    await page.waitForTimeout(500)
  })

  // ── Badge ───────────────────────────────────────────────
  test.describe('sys-badge', () => {
    test('variants', async ({ page }) => {
      const section = page.locator('[data-component="badge"] [data-state="variants"]')
      await expect(section).toHaveScreenshot('badge-variants.png')
    })

    test('features (pill, dot, removable, max)', async ({ page }) => {
      const section = page.locator('[data-component="badge"] [data-state="features"]')
      await expect(section).toHaveScreenshot('badge-features.png')
    })

    test('sizes', async ({ page }) => {
      const section = page.locator('[data-component="badge"] [data-state="sizes"]')
      await expect(section).toHaveScreenshot('badge-sizes.png')
    })
  })

  // ── Tag ─────────────────────────────────────────────────
  test.describe('sys-tag', () => {
    test('variants', async ({ page }) => {
      const section = page.locator('[data-component="tag"] [data-state="variants"]')
      await expect(section).toHaveScreenshot('tag-variants.png')
    })

    test('states', async ({ page }) => {
      const section = page.locator('[data-component="tag"] [data-state="states"]')
      await expect(section).toHaveScreenshot('tag-states.png')
    })

    test('group', async ({ page }) => {
      const section = page.locator('[data-component="tag"] [data-state="group"]')
      await expect(section).toHaveScreenshot('tag-group.png')
    })
  })

  // ── Avatar ──────────────────────────────────────────────
  test.describe('sys-avatar', () => {
    test('sizes', async ({ page }) => {
      const section = page.locator('[data-component="avatar"] [data-state="sizes"]')
      await expect(section).toHaveScreenshot('avatar-sizes.png')
    })

    test('shapes', async ({ page }) => {
      const section = page.locator('[data-component="avatar"] [data-state="shapes"]')
      await expect(section).toHaveScreenshot('avatar-shapes.png')
    })

    test('status indicators', async ({ page }) => {
      const section = page.locator('[data-component="avatar"] [data-state="status"]')
      await expect(section).toHaveScreenshot('avatar-status.png')
    })

    test('group', async ({ page }) => {
      const section = page.locator('[data-component="avatar"] [data-state="group"]')
      await expect(section).toHaveScreenshot('avatar-group.png')
    })
  })

  // ── Card ────────────────────────────────────────────────
  test.describe('sys-card', () => {
    test('variants', async ({ page }) => {
      const section = page.locator('[data-component="card"] [data-state="variants"]')
      await expect(section).toHaveScreenshot('card-variants.png')
    })

    test('hover state', async ({ page }) => {
      const card = page.locator('sys-card[variant="elevated"]')
      await card.hover()
      await expect(card).toHaveScreenshot('card-hovered.png')
    })
  })

  // ── Progress ────────────────────────────────────────────
  test.describe('sys-progress', () => {
    test('values', async ({ page }) => {
      const section = page.locator('[data-component="progress"] [data-state="values"]')
      await expect(section).toHaveScreenshot('progress-values.png')
    })

    test('indeterminate', async ({ page }) => {
      const section = page.locator('[data-component="progress"] [data-state="indeterminate"]')
      await expect(section).toHaveScreenshot('progress-indeterminate.png')
    })

    test('variants', async ({ page }) => {
      const section = page.locator('[data-component="progress"] [data-state="variants"]')
      await expect(section).toHaveScreenshot('progress-variants.png')
    })
  })

  // ── Skeleton ────────────────────────────────────────────
  test.describe('sys-skeleton', () => {
    test('shapes', async ({ page }) => {
      const section = page.locator('[data-component="skeleton"] [data-state="shapes"]')
      await expect(section).toHaveScreenshot('skeleton-shapes.png')
    })

    test('animations', async ({ page }) => {
      const section = page.locator('[data-component="skeleton"] [data-state="animations"]')
      await expect(section).toHaveScreenshot('skeleton-animations.png')
    })
  })

  // ── Separator ───────────────────────────────────────────
  test.describe('sys-separator', () => {
    test('horizontal', async ({ page }) => {
      const section = page.locator('[data-component="separator"] [data-state="horizontal"]')
      await expect(section).toHaveScreenshot('separator-horizontal.png')
    })

    test('vertical', async ({ page }) => {
      const section = page.locator('[data-component="separator"] [data-state="vertical"]')
      await expect(section).toHaveScreenshot('separator-vertical.png')
    })

    test('with label', async ({ page }) => {
      const section = page.locator('[data-component="separator"] [data-state="labeled"]')
      await expect(section).toHaveScreenshot('separator-labeled.png')
    })
  })

  // ── Toggle Group ────────────────────────────────────────
  test.describe('sys-toggle-group', () => {
    test('single select', async ({ page }) => {
      const section = page.locator('[data-component="toggle-group"] [data-state="single"]')
      await expect(section).toHaveScreenshot('toggle-group-single.png')
    })

    test('states', async ({ page }) => {
      const section = page.locator('[data-component="toggle-group"] [data-state="states"]')
      await expect(section).toHaveScreenshot('toggle-group-states.png')
    })

    test('focus state', async ({ page }) => {
      const item = page.locator('sys-toggle-item').first()
      await item.focus()
      await expect(item).toHaveScreenshot('toggle-item-focused.png')
    })
  })

  // ── Alert ───────────────────────────────────────────────
  test.describe('sys-alert', () => {
    test('variants', async ({ page }) => {
      const section = page.locator('[data-component="alert"] [data-state="variants"]')
      await expect(section).toHaveScreenshot('alert-variants.png')
    })
  })

  // ── RTL ─────────────────────────────────────────────────
  test('RTL data display', async ({ page }) => {
    const section = page.locator('[data-state="rtl"]')
    await expect(section).toHaveScreenshot('data-display-rtl.png')
  })
})
