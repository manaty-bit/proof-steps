import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  for (const [width,height] of [[320,568],[390,844],[844,390],[1366,768]]) {
    const page = await browser.newPage({viewport:{width,height},hasTouch:width<1000});
    const errors = [], requests = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => { if (request.url().startsWith('http')) requests.push(request.url()); });
    await page.goto(new URL('../index.html',import.meta.url).href);
    await page.locator('[data-route="free"]').click();
    await page.locator('[data-mode="1"]').click();
    await page.locator('#begin').click();
    const state = () => page.evaluate(() => practice.snapshot());
    const fill = () => page.evaluate(() => {
      while (screen === 'play') {
        while (draft.length < rowEnd-rowStart) choose(slots[cursor].v);
        rowCheck();
      }
    });
    await page.evaluate(() => {choose(slots[cursor].v); editRow(true);});
    assert.equal((await state()).problems,0);
    await fill();
    assert.equal((await state()).combo,1);
    await page.locator('#retry').click();
    await fill();
    assert.equal((await state()).selfCorrect,1,'same deck entry cannot score twice');
    await page.locator('#next').click();
    await page.locator('#hint').click();
    assert.equal((await state()).combo,1);
    await fill();
    assert.equal((await state()).hintCorrect,1);
    await page.locator('#next').click();
    await page.evaluate(() => {
      choose(choices(slots[cursor]).find(value => value!==slots[cursor].v));
      while (draft.length < rowEnd-rowStart) choose(slots[cursor].v);
      rowCheck(); rowCheck(); editRow(true);
    });
    assert.equal((await state()).wrongAttempts,1);
    assert.equal((await state()).combo,0);
    await fill();
    assert.equal((await state()).retryCorrect,1);
    await page.locator('#next').click();
    await page.locator('#showOne').click();
    await fill();
    assert.equal((await state()).answersViewed,1);
    assert.equal((await state()).rate,3/4);
    assert.equal((await state()).selfRate,1/4);
    await page.locator('#homeBtn').click();
    await page.locator('[data-route="step"]').click();
    await page.locator('#beginStep').click();
    assert(await page.evaluate(() => !practice && deck.length===3));
    // Confirm the same legacy gate on each side of the exact 80% boundary.
    for (const [correct,total,passed] of [[4,5,true],[79,100,false],[0,0,false]]) {
      assert.equal(await page.evaluate(({correct,total}) => {
        index=deck.length-1; screen='complete';
        score.firstCorrect=correct; score.judged=total;
        next(); return stepPassed;
      },{correct,total}),passed);
    }
    assert(await page.evaluate(() => document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
    assert.deepEqual(errors,[]);
    assert.deepEqual(requests,[]);
    console.log('PASS',width,height);
    await page.close();
  }
} finally {
  await browser.close();
}
