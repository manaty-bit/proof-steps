export const languages=['ja'];
export async function smoke({page,width,checkpoint,assert}){
 // The one-problem trial is a separate page and must not count as scored work.
 const stored=()=>page.evaluate(()=>JSON.stringify({...localStorage}));
 const recordBefore=await stored();
 await page.locator('a.trial').click();
 await page.locator('#fig').waitFor();
 await checkpoint('first-start',{controls:['#undo','#hint','button[data-edge="AC"]']});
 const touch=async selector=>{
   const el=page.locator(selector);
   if(width<500)await el.tap();else await el.click();
 };
 for(const edge of ['DC','BC','AD','AB'])await touch('#fig [data-edge="'+edge+'"]');
 assert.equal(await page.locator('body').getAttribute('data-step'),'1');
 assert.ok(!(await page.locator('#mem').innerText()).includes('AC'));
 await touch('#fig [data-edge="AC"]');
 await touch('[data-index="2"]');
 assert.equal(await page.locator('body').getAttribute('data-step'),'2');
 await touch('[data-index="1"]');
 await touch('[data-index="2"]');
 for(const pt of ['A','D','C'])await touch('[data-point="'+pt+'"]');
 await touch('[data-index="0"]');
 await checkpoint('first-complete',{controls:['[data-repeat]','.return']});
 assert.equal(await page.locator('body').getAttribute('data-step'),'6');
 assert.match(await page.locator('#task').textContent(),/△ABC≡△ADC/);
 assert.match(await page.locator('#task').textContent(),/∠BAC=∠DAC/);
 assert.equal(await stored(),recordBefore);
 await page.locator('.return').click();
 await page.locator('#beginStep').waitFor();
 const click=async v=>page.locator('[data-key='+JSON.stringify(v)+']').click();
 const state=()=>page.evaluate(()=>screen);
 const fit=async()=>{if(width>=1000)assert(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+2),'Vertical overflow')};
 await checkpoint("step",{controls:["#beginStep"]});await page.locator('[data-route="free"]').click();
 await checkpoint('home',{controls:['#begin']});
 await page.locator('[data-mode="1"]').click();
 await page.locator('#begin').click();
 await checkpoint('question',{controls:['#hint','#checkRow']});
 const wrong=await page.evaluate(()=>choices(slots[cursor]).find(x=>x!==slots[cursor].v));
 await click(wrong);
 assert.equal(await page.evaluate(()=>errors),0);
 assert.equal(await page.evaluate(()=>score.judged),0,'No grading while typing');
 const n=await page.evaluate(()=>rowEnd-rowStart);
 for(let i=1;i<n;i++)await click(await page.evaluate(()=>slots[cursor].v));
 await page.locator('#checkRow').click();
 assert.equal(await page.evaluate(()=>errors),1);
 assert.equal(await page.locator('#accuracy').innerText(),'0%');
 assert(await page.locator('#checkRow').isDisabled(),'Repeated wrong row must not count twice');
 await checkpoint('wrong',{controls:['#checkRow','#clearRow']});
 await page.locator('#clearRow').click();
 assert.equal(await page.evaluate(()=>draft.length),0);
 for(let i=0;i<n;i++)await click(await page.evaluate(()=>slots[cursor].v));
 await page.locator('#checkRow').click();
 assert.equal(await page.locator('#accuracy').innerText(),'0%','Retry cannot improve first attempt rate');
 assert.equal(await page.locator('#comboCount').innerText(),'0');
 await checkpoint('correct',{controls:['#hint','#checkRow']});
 await page.locator('#hint').click();
 assert.equal(await page.evaluate(()=>score.judged),2,'Hint is assisted unit');
 await page.locator('#showOne').click();
 assert.equal(await page.locator('#comboCount').innerText(),'0');
 for(let l=0;l<3;l++){
  for(let m=0;m<3;m++){
   await page.locator('#homeBtn').click();
   await page.locator('[data-level="'+l+'"]').click();
   await page.locator('[data-mode="'+m+'"]').click();
   await fit();
   await page.locator('#begin').click();
   for(let q=0;q<[6,10,8][l];q++){
    assert.equal(await page.evaluate(()=>question.level||0),l);
    if(m===2){await page.locator('#reveal').click();assert(await page.locator('#selfDone').isDisabled());for(const c of await page.locator('.self').all())await c.check();await page.locator('#selfDone').click()}
    else while(await state()==='play'){
     if(m===1&&await page.evaluate(()=>draft.length===rowEnd-rowStart))await page.locator('#checkRow').click();
     else await click(await page.evaluate(()=>slots[cursor].v));
     await fit();
    }
    assert.equal(await state(),'complete');
    await page.locator('#next').click();
   }
   assert.equal(await state(),'summary');
  }
 }
 assert.equal(await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem(KEY))).length),72);
}
