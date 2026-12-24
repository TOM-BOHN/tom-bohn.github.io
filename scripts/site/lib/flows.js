'use strict'

const assert = require('node:assert/strict')

/** What a visitor does, step by step. Each gets a fresh page in the dark theme and throws when a step fails. */
module.exports = {
  async 'the theme menu switches and remembers the theme'(page, origin) {
    const theme = () => page.evaluate(() => document.documentElement.dataset.theme)
    await page.goto(`${origin}/`)
    await page.locator('[data-theme-toggle]:visible').click()
    await page.getByRole('group', { name: 'Choose theme' }).getByRole('button', { name: 'Light' }).click()
    assert.equal(await theme(), 'light')
    await page.reload()
    assert.equal(await theme(), 'light', 'the theme was not kept after a reload')
  },

  async 'the project filter narrows the list and clears'(page, origin) {
    const cards = page.locator('main a[href^="/projects/"]:visible')
    /** The number of cards once it satisfies `wanted`: the list updates just after the box. */
    const settled = async (wanted, step) => {
      for (let tries = 0; tries < 50; tries++) {
        const count = await cards.count()
        if (wanted(count)) return count
        await page.waitForTimeout(100)
      }
      throw new Error(`${step}: ${await cards.count()} project links showing`)
    }
    await page.goto(`${origin}/projects/`)
    const all = await settled((count) => count > 1, 'before filtering')
    const box = page.getByRole('searchbox', { name: 'Filter projects' })
    await box.fill('attrition')
    await settled((count) => count > 0 && count < all, `after filtering ${all}`)
    await box.fill('')
    await settled((count) => count === all, `after clearing, expected ${all}`)
  },

  async 'a V2ME edit is still there after a reload'(page, origin) {
    const title = 'Checked by site:check'
    await page.goto(`${origin}/v2me/`)
    await page.getByRole('button', { name: /^Edit/ }).first().click()
    await page.getByRole('textbox').first().fill(title)
    await page.getByRole('button', { name: 'Apply' }).click()
    await page.getByRole('button', { name: title }).first().waitFor({ timeout: 5000 })
    await page.reload()
    await page.getByRole('button', { name: title }).first().waitFor({ timeout: 5000 })
  },
}
