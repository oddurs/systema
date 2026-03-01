import { test, expect } from '@playwright/test'

test.describe('Navigation — Visual Regression', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/navigation.html')
    await page.waitForFunction(() =>
      customElements.whenDefined('sys-tabs').then(() => true),
    )
    await page.waitForTimeout(500)
  })

  // ── Tabs ────────────────────────────────────────────────
  test.describe('sys-tabs', () => {
    test('default', async ({ page }) => {
      const section = page.locator('[data-component="tabs"] [data-state="default"]')
      await expect(section).toHaveScreenshot('tabs-default.png')
    })

    test('tab focus', async ({ page }) => {
      const tab = page.locator('sys-tab').first()
      await tab.focus()
      await expect(tab).toHaveScreenshot('tab-focused.png')
    })

    test('tab hover', async ({ page }) => {
      const tab = page.locator('sys-tab').nth(1)
      await tab.hover()
      await expect(tab).toHaveScreenshot('tab-hovered.png')
    })
  })

  // ── Menu ────────────────────────────────────────────────
  test.describe('sys-menu', () => {
    test('default', async ({ page }) => {
      const section = page.locator('[data-component="menu"] [data-state="default"]')
      await expect(section).toHaveScreenshot('menu-default.png')
    })
  })

  // ── Accordion ───────────────────────────────────────────
  test.describe('sys-accordion', () => {
    test('default with first item open', async ({ page }) => {
      const section = page.locator('[data-component="accordion"] [data-state="default"]')
      await expect(section).toHaveScreenshot('accordion-default.png')
    })

    test('focus state', async ({ page }) => {
      const item = page.locator('sys-accordion-item').first()
      await item.focus()
      await expect(item).toHaveScreenshot('accordion-item-focused.png')
    })
  })

  // ── Breadcrumb ──────────────────────────────────────────
  test.describe('sys-breadcrumb', () => {
    test('default', async ({ page }) => {
      const section = page.locator('[data-component="breadcrumb"] [data-state="default"]')
      await expect(section).toHaveScreenshot('breadcrumb-default.png')
    })
  })

  // ── Pagination ──────────────────────────────────────────
  test.describe('sys-pagination', () => {
    test('default (middle page)', async ({ page }) => {
      const section = page.locator('[data-component="pagination"] [data-state="default"]')
      await expect(section).toHaveScreenshot('pagination-default.png')
    })

    test('first page', async ({ page }) => {
      const section = page.locator('[data-component="pagination"] [data-state="first-page"]')
      await expect(section).toHaveScreenshot('pagination-first-page.png')
    })

    test('last page', async ({ page }) => {
      const section = page.locator('[data-component="pagination"] [data-state="last-page"]')
      await expect(section).toHaveScreenshot('pagination-last-page.png')
    })

    test('focus state', async ({ page }) => {
      const pagination = page.locator('sys-pagination').first()
      await pagination.focus()
      await expect(pagination).toHaveScreenshot('pagination-focused.png')
    })
  })

  // ── RTL ─────────────────────────────────────────────────
  test('RTL navigation', async ({ page }) => {
    const section = page.locator('[data-state="rtl"]')
    await expect(section).toHaveScreenshot('navigation-rtl.png')
  })
})
