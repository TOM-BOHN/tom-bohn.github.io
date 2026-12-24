'use strict'

const assert = require('node:assert/strict')

/**
 * What a visitor does, step by step. Each gets a fresh page in the dark theme and
 * `visit(url)`, which opens a page and waits until it responds; it throws when a step fails.
 */
module.exports = {
  async 'a party downloads its code when it starts, and clears up after'(page, visit) {
    const styled = () => page.evaluate(() => [...document.styleSheets].some((sheet) => [...sheet.cssRules].some((rule) => rule.selectorText === '.dj-stand')))
    const stand = page.getByRole('complementary', { name: 'DJ stand' })
    await visit('/')
    assert.equal(await styled(), false, 'the page downloaded the party before it was asked for')
    await page.getByRole('button', { name: 'Start the party' }).click()
    await stand.waitFor({ timeout: 5000 })
    assert.equal(await styled(), true, 'the DJ stand came without its styles')
    await page.locator('.photo-dress-panel').waitFor({ timeout: 5000 })
    await stand.getByRole('button', { name: 'Party’s over' }).click()
    await stand.waitFor({ state: 'detached', timeout: 5000 })
    assert.equal(await page.locator('.photo-dress-panel').count(), 0, 'the dress-up outlived the party')
  },

  async 'a saved Xanga theme brings its sidebar'(page, visit) {
    await visit('/')
    await page.evaluate(() => localStorage.setItem('theme', 'xanga'))
    await page.reload()
    await page.getByRole('complementary', { name: 'Sidebar' }).getByText('Hit Counter').waitFor({ timeout: 5000 })
  },

  async 'the theme menu switches and remembers the theme'(page, visit) {
    const theme = () => page.evaluate(() => document.documentElement.dataset.theme)
    await visit('/')
    await page.locator('[data-theme-toggle]:visible').click()
    await page.getByRole('group', { name: 'Choose theme' }).getByRole('button', { name: 'Light' }).click()
    assert.equal(await theme(), 'light')
    await page.reload()
    assert.equal(await theme(), 'light', 'the theme was not kept after a reload')
  },

  async 'the project filter narrows the list and clears'(page, visit) {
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
    await visit('/projects/')
    const all = await settled((count) => count > 1, 'before filtering')
    const box = page.getByRole('searchbox', { name: 'Filter projects' })
    await box.fill('attrition')
    await settled((count) => count > 0 && count < all, `after filtering ${all}`)
    await box.fill('')
    await settled((count) => count === all, `after clearing, expected ${all}`)
  },

  async 'Release Notes shows older releases, and a link to one opens it'(page, visit) {
    const cards = page.locator('main li[id^="release-"]')
    await visit('/releases/')
    const first = await cards.count()
    await page.getByRole('button', { name: /^Show \d+ older release/ }).click()
    assert.ok((await cards.count()) > first, 'no older releases appeared')
    const oldest = await cards.last().getAttribute('id')
    await cards.last().getByRole('button', { name: /^Pull requests/ }).click()
    // The titles come from their own file, after the numbers.
    await page.locator(`#${oldest} a[href*="/pull/"] + span:not(:empty)`).first().waitFor({ timeout: 5000 })
    await visit(`/releases/#${oldest}`)
    await page.reload()
    await page.locator(`#${oldest}`).waitFor({ timeout: 5000 })
  },

  async 'a V2ME edit is still there after a reload'(page, visit) {
    const title = 'Checked by site:check'
    await visit('/v2me/')
    await page.getByRole('button', { name: /^Edit/ }).first().click()
    await page.getByRole('textbox').first().fill(title)
    await page.getByRole('button', { name: 'Apply' }).click()
    await page.getByRole('button', { name: title }).first().waitFor({ timeout: 5000 })
    await page.reload()
    await page.getByRole('button', { name: title }).first().waitFor({ timeout: 5000 })
  },
}
