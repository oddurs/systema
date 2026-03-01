import { test, expect } from '@playwright/test'

test.describe('Overlays — Visual Regression', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/overlays.html')
    await page.waitForFunction(() =>
      customElements.whenDefined('sys-button').then(() => true),
    )
    await page.waitForTimeout(500)
  })

  // ── Dialog ──────────────────────────────────────────────
  test.describe('sys-dialog', () => {
    test('trigger buttons', async ({ page }) => {
      const section = page.locator('[data-component="dialog"] [data-state="triggers"]')
      await expect(section).toHaveScreenshot('dialog-triggers.png')
    })

    test('open dialog', async ({ page }) => {
      // Open the dialog programmatically
      await page.evaluate(() => {
        const dialog = document.querySelector<any>('#demo-dialog')
        if (dialog) dialog.open = true
      })
      await page.waitForTimeout(300) // Allow dialog animation
      const dialog = page.locator('#demo-dialog')
      await expect(dialog).toHaveScreenshot('dialog-open.png')
    })
  })

  // ── Popover ─────────────────────────────────────────────
  test.describe('sys-popover', () => {
    test('trigger buttons', async ({ page }) => {
      const section = page.locator('[data-component="popover"] [data-state="triggers"]')
      await expect(section).toHaveScreenshot('popover-triggers.png')
    })
  })

  // ── Tooltip ─────────────────────────────────────────────
  test.describe('sys-tooltip', () => {
    test('placements', async ({ page }) => {
      const section = page.locator('[data-component="tooltip"] [data-state="placements"]')
      await expect(section).toHaveScreenshot('tooltip-placements.png')
    })

    test('tooltip visible on hover', async ({ page }) => {
      const trigger = page.locator('sys-tooltip[placement="top"] sys-button')
      await trigger.hover()
      await page.waitForTimeout(500) // Wait for tooltip to appear
      // Capture the full tooltip area
      const tooltipWrapper = page.locator('sys-tooltip[placement="top"]')
      await expect(tooltipWrapper).toHaveScreenshot('tooltip-visible-top.png')
    })
  })

  // ── Toast ───────────────────────────────────────────────
  test.describe('sys-toast', () => {
    test('variants', async ({ page }) => {
      const section = page.locator('[data-component="toast"] [data-state="variants"]')
      await expect(section).toHaveScreenshot('toast-variants.png')
    })
  })

  // ── RTL ─────────────────────────────────────────────────
  test('RTL overlays', async ({ page }) => {
    const section = page.locator('[data-state="rtl"]')
    await expect(section).toHaveScreenshot('overlays-rtl.png')
  })
})
