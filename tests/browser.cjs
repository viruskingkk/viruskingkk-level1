// Run with Playwright installed. Set CHROMIUM_PATH to use an existing Chromium.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
const saveKey = 'creature-adventure-v1';
(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_PATH ? {executablePath: process.env.CHROMIUM_PATH} : {}),
    args: ['--no-sandbox']
  });
  try {
    let page = await browser.newPage({viewport: {width: 1280, height: 900}});
    const errors = [];
    page.on('pageerror', error => errors.push(String(error)));
    await page.addInitScript(() => { Math.random = () => .01; });
    const click = action => page.locator('[data-action="' + action + '"]').first().click();
    const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), saveKey);
    const answer = async (wrong = false) => {
      const index = await page.locator('.quiz-panel').getAttribute('data-question-id');
      const correct = await page.evaluate(id => GAME_DATA.questions.find(q => q.id === id).answer, index);
      await page.locator('[data-action="answer"][data-index="' + (wrong ? (correct + 1) % 4 : correct) + '"]').click();
    };
    await page.goto(url);
    await page.locator('[data-action="starter"][data-id="1"]').click();
    assert.equal((await saved()).owned.length, 1);
    await click('parent');
    await page.locator('[data-action="subject"][data-value="數學"]').click();
    await click('practice');
    await answer(true);
    assert.equal((await saved()).stats.correct, 0);
    await answer();
    assert.equal((await saved()).stats.total, 1);
    await page.keyboard.press('Escape');
    await page.keyboard.down('s');
    await page.locator('[data-action="capture"]').waitFor({timeout: 9000});
    await page.keyboard.up('s');
    await click('capture');
    await answer();
    await page.locator('[data-action="close"]').last().click();
    const captured=(await saved()).owned;
    assert.ok(captured.length>=1);
    assert.equal(new Set(captured.map(u=>u.id)).size,captured.length);
    assert.equal((await saved()).bag.balls, 14);
    // Place the saved player near the gym to exercise the full gym flow.
    const fixture = await saved();
    fixture.owned[0].level=50;fixture.owned[0].hp=170;
    fixture.position = {x: 59.5, y: 21.5};
    page = await browser.newPage({viewport: {width: 1280, height: 900}});
    page.on('pageerror', error => errors.push(String(error)));
    await page.addInitScript(({key, state}) => {
      Math.random = () => .01;
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(state));
    }, {key: saveKey, state: fixture});
    await page.goto(url);
    await click('interact');
    await click('gym');
    await page.locator('.battle-sprite.ready').first().waitFor();
    for (let turn = 0; turn < 12; turn++) {
      if (!(await page.locator('[data-action="attack"]').count())) break;
      await click('attack');
      await answer();
      await page.waitForTimeout(800);
    }
    assert.deepEqual((await saved()).badges, [0]);
    assert.equal((await saved()).unlocked, 1);
    await click('close');
    await click('maps');
    await page.locator('[data-action="travel"][data-index="1"]').click();
    assert.equal((await saved()).map, 1);
    await page.reload();
    assert.equal((await saved()).map, 1);
    await click('dex');
    assert.equal(await page.locator('#dialog-body .tile-card').count(), 500);
    assert.deepEqual(errors, []);
    const mobile = await browser.newPage({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true});
    await mobile.goto(url);
    await mobile.locator('[data-action="starter"][data-id="2"]').click();
    assert.ok(await mobile.locator('.touch-pad').isVisible());
    assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await mobile.close();
    console.log('Browser flows passed: practice, capture, gym, travel, save, dex, mobile.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
