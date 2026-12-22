import { test, expect } from '@playwright/test'
import { caseStudies, rolePages } from '../src/data/pages.js'
import { projects } from '../src/data/portfolio.js'

/* The readable pages: right content, no missing images, no sideways scroll. */

const paths = ['/?view=quick', ...Object.keys(rolePages), ...Object.keys(caseStudies)]

for (const width of [390, 1280]) {
  for (const path of paths) {
    test(`${path} at ${width}px`, async ({ page }) => {
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.setViewportSize({ width, height: 800 })
      await page.goto(path)
      await expect(page.locator('h1')).toBeVisible()
      const broken = await page.locator('img').evaluateAll(async (imgs) => {
        const bad = []
        for (const img of imgs) {
          img.loading = 'eager'
          await img.decode().catch(() => bad.push(img.src))
        }
        return bad
      })
      expect(broken).toEqual([])
      const overflow = await page.locator('[data-flat-site]').evaluate((el) => el.scrollWidth - el.clientWidth)
      expect(overflow).toBe(0)
      expect(errors).toEqual([])
    })
  }
}

test('the résumé button offers all three, and one on a role page', async ({ page }) => {
  await page.goto('/?view=quick')
  await page.locator('header').getByRole('button', { name: 'Download résumé' }).click()
  await expect(page.locator('header a[download]')).toHaveCount(3)
  // A trial click fails if anything, such as the photo, covers the menu.
  for (const a of await page.locator('header a[download]').all()) await a.click({ trial: true, timeout: 4000 })
  await page.keyboard.press('Escape')
  await expect(page.locator('header a[download]')).toHaveCount(0)
  await page.goto('/supply-chain')
  await expect(page.locator('header a[download]')).toHaveAttribute('href', /SupplyChain\.pdf$/)
})

test('every résumé and case-study link resolves', async ({ page, request }) => {
  await page.goto('/?view=quick')
  const local = await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')))
  for (const href of new Set(local)) expect((await request.get(href)).status(), href).toBe(200)
  for (const p of projects.filter((x) => x.caseStudy)) expect(caseStudies[p.caseStudy]?.projectId).toBe(p.id)
})

test('six projects first, the rest behind a button, and links to every role page', async ({ page }) => {
  await page.goto('/?view=quick')
  await expect(page.locator('#work article h3').first()).toHaveText('Dark Store Blitz')
  await expect(page.locator('#work article')).toHaveCount(6)
  for (const path of Object.keys(rolePages)) await expect(page.locator(`header a[href="${path}"]`)).toBeVisible()
  await page.getByRole('button', { name: /^Show all/ }).click()
  await expect(page.locator('#work').getByText('PRAHARI', { exact: true })).toBeVisible()
})
