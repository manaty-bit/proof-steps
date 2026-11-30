// Copy to the app repository as scripts/manaty-qa.mjs.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, realpath, mkdir } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const root=await realpath(process.cwd()), out=resolve(root,'qa-artifacts');
const contract=await import(pathToFileURL(resolve(root,'tests/manaty-smoke.mjs')));
assert.equal(typeof contract.smoke,'function','App-specific smoke test is required');
assert(Array.isArray(contract.languages)&&contract.languages.includes('ja'),'Declare actual supported languages');
if(process.env.MANATY_EXPECTED_LANGUAGES)assert.deepEqual([...contract.languages].sort(),JSON.parse(process.env.MANATY_EXPECTED_LANGUAGES).sort(),'QA languages must match portal listing');
await mkdir(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.otf':'font/otf'};
const server=createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://127.0.0.1'), path=await realpath(resolve(root,'.'+decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname)));
  if(!path.startsWith(root+sep))throw Error('outside app');
  const data=await readFile(path);res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream'});res.end(data);
 }catch{res.writeHead(404);res.end('Not found')}
});
await new Promise((ok,bad)=>{server.once('error',bad);server.listen(0,'127.0.0.1',ok)});
const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({headless:true});
 for(const [width,height] of [[1366,768],[1280,720],[390,844]]){
  for(const lang of contract.languages){
   assert(['ja','en','zh'].includes(lang),'Unsupported language identifier');
   const ctx=await browser.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500,deviceScaleFactor:1});
   const errors=[];
   try{
    await ctx.route('**/*',async route=>{const u=route.request().url();if(u.startsWith(origin+'/')||u.startsWith('data:')||u.startsWith('blob:'))await route.continue();else{errors.push('External request: '+u);await route.abort()}});
    const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
    await page.goto(origin+'/',{waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);
    assert(await page.title(),'Missing page title');
    const shots=new Set();
    const checkpoint=async(name,{oneScreen=width>=1000,controls=[]}={})=>{
     assert(/^[a-z0-9-]+$/.test(name),'Invalid checkpoint name');
     await page.evaluate(()=>document.fonts.ready);
     const size=await page.evaluate(()=>({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,clientWidth:document.documentElement.clientWidth,clientHeight:document.documentElement.clientHeight}));
     assert(size.width<=size.clientWidth+2,'Horizontal overflow: '+name+' '+JSON.stringify(size));
     if(oneScreen)assert(size.height<=size.clientHeight+2,'Vertical overflow: '+name+' '+JSON.stringify(size));
     for(const selector of controls){
      const el=page.locator(selector);assert.equal(await el.count(),1,'Control must be unique: '+selector);
      assert(await el.isVisible(),'Hidden control: '+selector);
      const b=await el.boundingBox();assert(b&&b.width>0&&b.height>0,'Zero-size control: '+selector);
      if(oneScreen)assert(b.x>=-1&&b.y>=-1&&b.x+b.width<=width+1&&b.y+b.height<=height+1,'Clipped control: '+selector);
     }
     await page.screenshot({path:resolve(out,width+'x'+height+'-'+lang+'-'+name+'.png'),fullPage:!oneScreen});shots.add(name);
    };
    await contract.smoke({page,lang,width,height,checkpoint,assert});
    for(const name of ['home','question','wrong','correct'])assert(shots.has(name),'Missing checkpoint '+name);
    assert.deepEqual(errors,[],'Browser errors');
    console.log('PASS',width,height,lang,[...shots].join(','));
   }finally{await ctx.close()}
  }
 }
}finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok))}
