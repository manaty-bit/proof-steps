// MANATY LAB — lesson tools. Only this tab holds drawings and timer state.
(()=>{
'use strict'
const host=document.createElement('div')
host.id='lessonHost'
document.body.append(host)
const root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>
#prefs{width:min(410px,94%)}#prefs button.entry{display:block;text-align:left;width:100%;margin:10px 0}#prefs small{display:block;font-weight:400;letter-spacing:0}#prefs label{font-weight:bold}
#paper{position:fixed;inset:0;z-index:100;background:#eef0ec;overscroll-behavior:none;--ink:#14685e}
#sheet{position:absolute;inset:0;margin:auto;touch-action:none;cursor:crosshair}
#dock{position:absolute;bottom:max(8px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:max-content;max-width:98%;background:white;padding:7px;border:1px solid #c4d1ce;border-radius:17px;box-shadow:0 4px 25px #10282533;display:flex;align-items:center;justify-content:center;gap:5px;flex-wrap:wrap;color:#193039}
#dock.up{bottom:auto;top:7px}
#dock button,#dock select{font-size:14px;line-height:22px;padding:8px;border-radius:10px;min-width:38px}
#dock button[aria-pressed=true]{background:#d9f2e8;border-color:#14685e}
#dock #inks{display:flex;gap:4px;padding:4px;border-radius:12px}
#inks button{border:2px solid transparent;border-radius:50%;min-width:30px;width:30px;height:30px;padding:0}
#inks button[aria-pressed=true]{outline:2px solid var(--rim);outline-offset:0;border-color:var(--ground)}
#paper [hidden]{display:none}#pageNo{font-size:13px;font-weight:bold}
.tapring{position:fixed;pointer-events:none;z-index:500;border:5px solid #ff702a;box-shadow:0 0 0 3px white,inset 0 0 0 2px white;border-radius:50%;width:52px;height:52px;transform:translate(-50%,-50%);animation:ring .83s forwards}
@keyframes ring{0%{scale:.72}60%{opacity:1}100%{opacity:0;scale:1.25}}
#notice{position:fixed;z-index:600;top:12%;left:50%;transform:translateX(-50%);background:#162e36;color:white;padding:10px 18px;border-radius:14px;pointer-events:none}
@media(max-width:650px){#dock button,#dock select{font-size:13px;padding:6px;min-width:31px}#dock{gap:3px;padding:5px}.compact h1{font-size:21px}#app .between{gap:6px}#gear,#project{font-size:14px;padding:8px}}
</style><div id="paper" role="region" aria-label="ホワイトボード" hidden><canvas id="sheet"></canvas>
<div id="dock">
<button class="primary" id="leaveTool" data-command="0">授業へ戻る</button>
<select aria-label="背景" id="ground"><option>白</option><option>クリーム</option><option>濃紺</option><option>緑</option><option>黒</option><option disabled>スクショ</option></select>
<div id="inks"></div>
<select id="thick" aria-label="ペンの太さ"><option value="2">細</option><option value="4" selected>中</option><option value="8">太</option></select>
<button id="eraser" data-command="1">消しゴム</button>
<button id="undoBtn" data-command="2">↶ 戻す</button><button id="redoBtn" data-command="3">↷ 進む</button>
<button data-command="4">全消し</button>
<button id="prevPage" aria-label="前のページ" data-command="5">‹</button><span id="pageNo"></span><button id="nextPage" aria-label="次のページ" data-command="6">›</button>
<button data-command="7">＋白紙</button><button data-command="8">PNG保存</button>
<button aria-label="ツールを上下に移動" data-command="9">↕</button>
<button id="fold" data-command="10">縮小</button>
</div><div id="boardTools">
<button id="timeTool" class="primary" data-command="11">◷ タイマー</button>
<button data-command="12">画像追加</button>
<button id="teachTool" data-command="13">タップ OFF</button>
<button id="laserTool" data-command="14">指し棒</button>
<button data-command="15" aria-label="ツールを縮小">−</button>
</div></div><div hidden id="notice" role="status"></div><style>
#paper{background:#d7dfdf}
#boardTools{position:fixed;top:12px;left:12px;display:flex;gap:5px;padding:6px;border:1px solid #d4dfdd;border-radius:16px;background:white;box-shadow:0 4px 18px #17243b15;max-width:calc(100% - 24px);flex-wrap:wrap}
#boardTools button,#dock button,#dock select{font-weight:600;font-size:14px;line-height:22px;padding:8px 10px;border-radius:10px}
#boardTools button[aria-pressed=true]{background:#d9f2e8;border-color:#14685e}
#dock{z-index:3;max-width:calc(100% - 14px)}
#dock.up~#boardTools{top:auto;bottom:10px}
#dock #inks button{padding:0;width:30px;height:30px;min-width:30px}
#dock #fold{font-size:13px}
#boardTools[hidden],#exerciseWatch[hidden],#exerciseWatch [hidden],#dock [hidden]{display:none}
#exerciseWatch{position:fixed;z-index:110;color:white;background:#142f38;border:1px solid #83999b;box-shadow:0 8px 28px #0b22332a;border-radius:19px;overflow:hidden;container-type:inline-size;user-select:none;touch-action:none;font-variant-numeric:tabular-nums}
#exerciseWatch button{border:0;border-radius:8px;background:#29464f;color:white;line-height:1.25;font-size:14px;padding:7px 9px}
#exerciseWatch button:hover{background:#385c66}
#exerciseWatch .watchbar{display:flex;justify-content:space-between;align-items:center;gap:4px;padding:6px 8px 0}
#exerciseWatch #watchMove{cursor:move;touch-action:none;flex:1;white-space:nowrap;padding:7px 2px;background:transparent;text-align:left;color:#bbd6da;font-size:13px}
#watchTime{font:700 29cqw/1.1 Arial,sans-serif;letter-spacing:-.04em;text-align:center;cursor:move;touch-action:none;font-variant-numeric:tabular-nums;margin:1cqw 0 2cqw}
#watchTime.long{font-size:20cqw}
#exerciseWatch .operations{display:flex;justify-content:center;gap:5px;padding:4px 24px 10px 7px}
#exerciseWatch #watchPlay{background:#86ead4;color:#113937;min-width:65px}
#exerciseWatch #handle{position:absolute;right:0;bottom:0;width:29px;height:32px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 44%,#b1d3d7 45% 50%,transparent 51% 60%,#b1d3d7 61% 66%,transparent 67%)}
#exerciseWatch #handleLeft{position:absolute;bottom:0;left:0;width:27px;height:30px;cursor:nesw-resize;touch-action:none;background:linear-gradient(45deg,transparent 44%,#b1d3d7 45% 50%,transparent 51% 60%,#b1d3d7 61% 66%,transparent 67%)}
#exerciseWatch .operations{padding-left:24px}
#exerciseWatch.done{background:#8d3120;color:white}
#exerciseWatch .meter{height:4px;background:#34515c;margin:0 10px 4px;border-radius:5px;overflow:hidden}
#watchFill{background:#86ead4;height:100%}
#watchSettings,#shotMenu{width:min(430px,95%);max-height:94dvh;overflow:auto}
#watchSettings input[type=range]{display:block;width:100%;padding:0;accent-color:#14685e}
#watchSettings input[type=number]{width:82px;font-size:21px;padding:7px}
#watchSettings .modes{display:flex;gap:5px;margin:16px 0}
.modes button{flex:1;padding:9px 4px;font-size:14px}
#watchSettings .presets button{padding:6px 10px}
#shotMenu button.pick{display:block;width:100%;margin-top:12px}
#spot{position:fixed;width:22px;height:22px;border:3px solid white;outline:2px solid #bf3b06;background:#fc6531;border-radius:50%;pointer-events:none;box-shadow:0 0 22px 5px #ff812aae;transform:translate(-50%,-50%);z-index:400}
#watchSettings small,#shotMenu small{display:block;margin:12px 0;letter-spacing:0;font-weight:400}
#quick{display:inline-block;text-decoration:none;padding:12px 18px;border-radius:13px;margin-top:18px;font-weight:700;background:#14685e;color:white}
@container(max-width:242px){#exerciseWatch button,#exerciseWatch #watchMove{font-size:12px;padding:6px 5px}#exerciseWatch #watchPlay{min-width:52px}}
@media(max-width:760px){#boardTools{gap:3px;top:6px;left:6px;max-width:calc(100% - 12px)}#boardTools button,#dock button,#dock select{padding:6px;font-size:12px;min-width:28px}#dock #inks{gap:5px}#dock #inks button{width:26px;min-width:26px;height:26px}#dock{max-height:48dvh;overflow:auto}}
</style>
<div id="exerciseWatch" hidden role="group" aria-label="演習タイマー">
<div class="watchbar"><button id="watchMove" aria-label="タイマーを移動"></button><button data-command="16" aria-label="タイマー設定">設定</button><button data-command="17" aria-label="タイマーを隠す">×</button></div>
<div id="watchTime"></div><div class="meter" id="watchMeter"><div id="watchFill"></div></div>
<div class="operations"><button id="watchPlay" data-command="18">開始</button><button data-command="19">リセット</button></div>
<button id="handleLeft" title="左にドラッグして拡大" aria-label="左側からサイズ変更"></button><button id="handle" title="ドラッグで拡大・縮小" aria-label="サイズ変更"></button></div>
<dialog id="watchSettings"><div class="row between"><h2>演習タイマー</h2><button data-command="20">閉じる</button></div>
<div class="modes"><button id="countDown" data-command="21">↓ カウントダウン</button><button id="countUp" data-command="22">↑ カウントアップ</button></div>
<div id="duration"><div class="row"><input id="mins" type="number" min="0" max="999" aria-label="分"> 分 <input id="secs" type="number" min="0" max="59" aria-label="秒"> 秒</div>
<div class="row presets" style="margin-top:12px"><button data-command="23">1分</button><button data-command="24">3分</button><button data-command="25">5分</button><button data-command="26">10分</button><button data-command="27">15分</button></div>
<label><input type="checkbox" id="chime"> 終了時に音を鳴らす</label></div>
<label>表示サイズ　<output id="sizeText"></output><input type="range" id="sizing" min="186" step="1" data-command="28"></label>
<small>数字をドラッグして移動。下の左右の斜線でサイズを変えられます。時間や方式を変えると計測をリセットします。</small>
<p id="watchError" role="alert" style="color:#9a301e"></p><div class="row"><button class="primary" data-command="29">計測を開始</button><button data-command="30">設定を反映</button></div></dialog>
<dialog id="shotMenu"><div class="row between"><h2>スクショに書き込む</h2><button data-command="31">閉じる</button></div>
<button class="pick primary" id="take" data-command="32">タブ・ウィンドウを選ぶ</button>
<small id="shotHint">選択した画面を１枚取り込み、共有を終了します。映したくない情報がないか確認してください。</small>
<button class="pick" data-command="33">画像ファイルを開く</button><input hidden id="picInput" type="file" accept="image/png,image/jpeg,image/webp">
<small>スクショ画像を Ctrl＋V / ⌘＋V で貼り付けることもできます。画像はこの端末内で処理します。</small><p role="alert" id="shotError"></p></dialog>
<div id="spot" hidden></div>
<style>
:host{all:initial;font:16px/1.55 system-ui,sans-serif;color:#192f36;--ink:#14685e}
*{box-sizing:border-box}button,select,input{font:inherit;color:inherit;background:#fff;border:1px solid #b9c8ca;border-radius:10px;padding:9px 12px;max-width:100%}
button,select{cursor:pointer;font-weight:650}button:disabled{opacity:.45}
button.primary{background:#14685e;color:white;border-color:transparent}
.row{display:flex;align-items:center;flex-wrap:wrap;gap:8px}.between{justify-content:space-between}
dialog{background:white;color:#19353a;padding:20px;border:none;border-radius:18px}dialog::backdrop{background:#142c4399}
h2,p{margin:4px 0}label{display:block;margin:12px 0}
[hidden]{display:none!important}#paper{z-index:10010}#exerciseWatch{z-index:10011}.tapring,#spot,#notice{z-index:10012}
#exerciseWatch{font-family:system-ui,sans-serif}#dock,#boardTools{color:#19353a}
:host([dark]) dialog,:host([dark]) #boardTools,:host([dark]) #dock{background:#1d2b3b;color:#fff}
:host([dark]) :is(#dock,#boardTools,dialog) :is(select,button,input):not(.primary,[aria-pressed=true]){background:#304155;color:#fff}
:host([dark]) [aria-pressed=true]{color:#123b37}
</style>`
const $=id=>root.getElementById(id)
const [paper,sheet,dock,leaveTool,ground,inks,thick,eraser,undoBtn,redoBtn,prevPage,pageNo,nextPage,fold,boardTools,timeTool,teachTool,laserTool,notice,exerciseWatch,watchMove,watchTime,watchMeter,watchFill,watchPlay,handleLeft,handle,watchSettings,countDown,countUp,duration,mins,secs,chime,sizeText,sizing,watchError,shotMenu,take,shotHint,picInput,shotError,spot]=["paper", "sheet", "dock", "leaveTool", "ground", "inks", "thick", "eraser", "undoBtn", "redoBtn", "prevPage", "pageNo", "nextPage", "fold", "boardTools", "timeTool", "teachTool", "laserTool", "notice", "exerciseWatch", "watchMove", "watchTime", "watchMeter", "watchFill", "watchPlay", "handleLeft", "handle", "watchSettings", "countDown", "countUp", "duration", "mins", "secs", "chime", "sizeText", "sizing", "watchError", "shotMenu", "take", "shotHint", "picInput", "shotError", "spot"].map($)
const app=document.currentScript.dataset.app
const prefs=document.createElement('dialog'),launcher=document.createElement('button'),closeButton=document.createElement('button')
prefs.id='prefs'
prefs.setAttribute('aria-labelledby','toolsTitle')
launcher.id='toolsLauncher'
launcher.type=closeButton.type='button'
launcher.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4"/></svg>'
closeButton.textContent='閉じる'
const css=document.createElement('style')
css.textContent=`
:host{position:relative;z-index:2147483600;display:block;height:0}
#toolsLauncher{position:fixed;right:0;top:42%;width:36px;height:44px;display:grid;place-items:center;padding:0;background:#145d57;color:white;border-radius:12px 0 0 12px;touch-action:none;box-shadow:0 2px 6px #0003}
#prefs .settings-options{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}
#prefs button{min-height:44px;flex:auto}#toolsTitle{font-weight:bold}
@media print{:host{display:none!important}}`
root.append(css,launcher,prefs)
// Keep the drawing surface clear on apps with a built-in settings panel.
const panelSelector='#quadSettingsPanel,#fcSettingsPanel,#logSettingsPanel,#tcToolbar,#appSettings .app-settings-menu'
const entry=document.createElement('button')
entry.type='button'
entry.style.cssText='min-height:44px;width:100%;display:block;margin-top:6px;background:#145d57;color:#fff;border:1px solid #83b9ae;border-radius:10px;font:600 14px system-ui'
entry.onclick=event=>{
 event.stopPropagation()
 entry.closest('details')?.removeAttribute('open')
 appearance();prefs.showModal()
}
function placeEntry(){
 const panel=document.querySelector(panelSelector)
 if(panel&&!entry.isConnected)panel.append(entry)
 launcher.hidden=!!page||!!panel
}
let dragY=null,moved=false
launcher.onpointerdown=e=>{dragY=e.clientY;moved=false;launcher.setPointerCapture(e.pointerId)}
launcher.onpointermove=e=>{
 if(dragY===null||Math.abs(e.clientY-dragY)<5&&!moved)return
 moved=true;launcher.style.top=Math.max(0,Math.min(innerHeight-44,e.clientY-22))+'px'
}
launcher.onlostpointercapture=()=>{dragY=null}
launcher.onclick=e=>{if(!moved||!e.detail){appearance();prefs.showModal()}}
addEventListener('resize',()=>{if(launcher.style.top)launcher.style.top=Math.min(parseFloat(launcher.style.top),Math.max(0,innerHeight-44))+'px'})
closeButton.onclick=()=>prefs.close()
const teacher={checked:false}
const names=[document.title],k=0,keys=[app]
function isDark(){
 for(const el of [document.body,document.documentElement]){
  if(el.matches('.dark,.night,[data-tone="dark"],[data-theme="dark"],[data-appearance="dark"],[data-quad-tone="dark"],[data-tc-appearance="dark"]'))return true
 }
 for(const el of [document.body,document.documentElement]){
  const rgb=getComputedStyle(el).backgroundColor.match(/[0-9.]+/g)?.map(Number)
  if(rgb?.length>=3&&rgb[3]!==0)return rgb[0]*.21+rgb[1]*.72+rgb[2]*.07<135
 }
 return false
}
let ctx
function audioStart(){if(window.AudioContext){ctx??=new AudioContext();ctx.resume()}}
root.querySelector('[data-command="0"]').onclick=function(){exitPaper()}
root.querySelector('[data-command="1"]').onclick=function(){pointerMode(false);erase=!erase;palette()}
root.querySelector('[data-command="2"]').onclick=function(){undoInk(false)}
root.querySelector('[data-command="3"]').onclick=function(){undoInk(true)}
root.querySelector('[data-command="4"]').onclick=function(){clearInk()}
root.querySelector('[data-command="5"]').onclick=function(){goPage(-1)}
root.querySelector('[data-command="6"]').onclick=function(){goPage(1)}
root.querySelector('[data-command="7"]').onclick=function(){newPage()}
root.querySelector('[data-command="8"]').onclick=function(){saveInk()}
root.querySelector('[data-command="9"]').onclick=function(){dock.classList.toggle('up')}
root.querySelector('[data-command="10"]').onclick=function(){collapseTools()}
root.querySelector('[data-command="11"]').onclick=function(){openWatch()}
root.querySelector('[data-command="12"]').onclick=function(){shotOptions()}
root.querySelector('[data-command="13"]').onclick=function(){teacher.checked=!teacher.checked;teacher.onchange()}
root.querySelector('[data-command="14"]').onclick=function(){pointerMode(!laser)}
root.querySelector('[data-command="15"]').onclick=function(){collapseTools()}
root.querySelector('[data-command="16"]').onclick=function(){configure()}
root.querySelector('[data-command="17"]').onclick=function(){hideWatch()}
root.querySelector('[data-command="18"]').onclick=function(){toggleWatch()}
root.querySelector('[data-command="19"]').onclick=function(){resetWatch()}
root.querySelector('[data-command="20"]').onclick=function(){watchSettings.close()}
root.querySelector('[data-command="21"]').onclick=function(){selectMode(true)}
root.querySelector('[data-command="22"]').onclick=function(){selectMode(false)}
root.querySelector('[data-command="23"]').onclick=function(){preset(1)}
root.querySelector('[data-command="24"]').onclick=function(){preset(3)}
root.querySelector('[data-command="25"]').onclick=function(){preset(5)}
root.querySelector('[data-command="26"]').onclick=function(){preset(10)}
root.querySelector('[data-command="27"]').onclick=function(){preset(15)}
root.querySelector('[data-command="28"]').oninput=function(){resizeWatch(+this.value)}
root.querySelector('[data-command="29"]').onclick=function(){applyWatch(true)}
root.querySelector('[data-command="30"]').onclick=function(){applyWatch(false)}
root.querySelector('[data-command="31"]').onclick=function(){shotMenu.close()}
root.querySelector('[data-command="32"]').onclick=function(){takeShot()}
root.querySelector('[data-command="33"]').onclick=function(){picInput.click()}
const themes=[
 ['#ffffff','#17243b','#c42132','#144ac2','#006546','#973c00','#7731ac'],
 ['#fff3d6','#302a24','#b11d30','#163ea5','#00583d','#843500','#6d2a97'],
 ['#102342','#ffffff','#ff979a','#81d6ff','#70f2b0','#ffe36c','#e6acff'],
 ['#103e34','#ffffff','#ffaaa3','#9ae2ff','#8effad','#ffee7f','#f0bfff'],
 ['#08090c','#ffffff','#ff8585','#78caff','#6defa9','#ffde55','#da9aff']]
const labels=['基本色','赤','青','緑','橙・黄','紫'],books=keys.map(()=>({pages:[],at:0}))
let page,bgIndex=0,pen=0,erase=false,active=null,stroke,priorOverflow,toastTimer,folded=false,busy=false
const ctx2=sheet.getContext('2d'),layer=document.createElement('canvas'),lc=layer.getContext('2d')
function info(msg){notice.textContent=T(msg);notice.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>notice.hidden=true,2700)}
teacher.onchange=()=>teacherUI()
document.addEventListener('pointerdown',e=>{
 if(e.composedPath()[0]===sheet||!teacher.checked||root.querySelector('dialog[open]'))return
 let r=document.createElement('div');r.className='tapring';r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';r.style.transformOrigin='0 0';root.append(r);setTimeout(()=>r.remove(),900)
},true)
function suspend(){prefs.close();}
function showMemo(){suspend();let b=books[k];if(!b.pages[b.at]||b.pages[b.at].img){const last=b.pages.map(p=>!p.img).lastIndexOf(true);if(last<0)return newPage();b.at=last}mount(b.pages[b.at])}
// Screenshot ink follows the captured appearance, independent of later board changes.
function inkTheme(){return page.img?themes[page.darkShot?2:0]:themes[page.bg]}
function newPage(img=null,darkShot=isDark()){
 let b=books[k];let p={img,darkShot:!!img&&darkShot,bg:img?5:bgIndex,w:img?img.width:innerWidth,h:img?img.height:innerHeight,lines:[],redo:[]}
 b.at=b.pages.push(p)-1;mount(p)
}
function exitPaper(){leave()}
function mount(p){
 finish();pointerMode(false);root.querySelectorAll('.tapring').forEach(r=>r.remove());
 if(paper.hidden){priorOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';paper.hidden=false;blockLesson(true)}
 page=p;erase=false;pen=p.darkShot?4:p.img?1:0;ground.selectedIndex=p.bg;ground.disabled=!!p.img;resizePaper();palette();buttons()
}
function leave(){finish();pointerMode(false);boardTools.hidden=false;paper.hidden=true;blockLesson(false);document.documentElement.style.overflow=priorOverflow||'';page=null;dock.classList.remove('up');if(folded)collapseTools()}
function goPage(delta){let b=books[k];if(b.pages[b.at+delta])mount(b.pages[b.at+=delta])}
function collapseTools(){folded=!folded;boardTools.hidden=folded;for(let e of dock.children)e.hidden=folded&&e!==fold&&e!==dock.firstElementChild;fold.textContent=T(folded?'展開':'縮小')}
function buttons(){let b=books[k];prevPage.disabled=!b.at;nextPage.disabled=b.at===b.pages.length-1;pageNo.textContent=(b.at+1)+' / '+b.pages.length;undoBtn.disabled=!page.lines.length;redoBtn.disabled=!page.redo.length}
ground.onchange=()=>{page.bg=bgIndex=ground.selectedIndex;palette();repaint()}
function palette(){
 let c=inkTheme();inks.style.background=c[0];inks.style.setProperty('--rim',c[1]);inks.style.setProperty('--ground',c[0])
 inks.innerHTML=c.slice(1).map((x,i)=>`<button aria-label="${labels[i]}" style="background:${x}" aria-pressed="${i===pen&&!erase}" data-pen="${i}"></button>`).join('')
 for(const b of inks.children)b.onclick=()=>{pointerMode(false);pen=+b.dataset.pen;erase=false;palette()}
 eraser.setAttribute('aria-pressed',erase)
}
function resizePaper(){
 if(!page)return
 let s=Math.min(innerWidth/page.w,innerHeight/page.h),d=Math.min(2,2400/Math.max(page.w,page.h))
 sheet.width=layer.width=Math.round(page.w*d);sheet.height=layer.height=Math.round(page.h*d)
 sheet.style.width=page.w*s+'px';sheet.style.height=page.h*s+'px';lc.setTransform(d,0,0,d,0,0);repaint()
}
addEventListener('resize',resizePaper)
function mark(l,start=0){
 if(l.clear){lc.clearRect(0,0,page.w,page.h);return}
 let pts=l.pts;lc.globalCompositeOperation=l.erase?'destination-out':'source-over'
 lc.lineWidth=l.size;lc.strokeStyle=inkTheme()[l.color+1];lc.lineCap=lc.lineJoin='round';lc.beginPath();lc.moveTo(...pts[start])
 if(pts.length===1)lc.lineTo(pts[0][0]+.01,pts[0][1]);for(let j=start+1;j<pts.length;j++)lc.lineTo(...pts[j]);lc.stroke()
}
function composite(){if(page.img)ctx2.drawImage(page.img,0,0,sheet.width,sheet.height);else{ctx2.fillStyle=themes[page.bg][0];ctx2.fillRect(0,0,sheet.width,sheet.height)}ctx2.drawImage(layer,0,0)}
function repaint(){lc.clearRect(0,0,page.w,page.h);page.lines.forEach(l=>mark(l));composite()}
function point(e){let r=sheet.getBoundingClientRect();return [(e.clientX-r.left)*page.w/r.width,(e.clientY-r.top)*page.h/r.height]}
sheet.onpointerdown=e=>{
 if(laser){pointSpot(e);return}
 if(active!==null||e.button!==0)return
 active=e.pointerId;sheet.setPointerCapture(active);stroke={erase,color:pen,size:(erase?Math.max(26,+thick.value*5):+thick.value)*page.w/sheet.getBoundingClientRect().width,pts:[point(e)]};page.lines.push(stroke);page.redo=[];mark(stroke);composite();buttons()
}
sheet.onpointermove=e=>{if(laser){pointSpot(e);return}if(active!==e.pointerId)return;let i=stroke.pts.length-1;stroke.pts.push(point(e));mark(stroke,i);composite()}
function finish(e){if(!e||e.pointerId===active)active=null}
sheet.onpointerup=sheet.onpointercancel=sheet.onlostpointercapture=finish
function undoInk(again){let a=again?page.redo:page.lines,b=again?page.lines:page.redo;if(a.length)b.push(a.pop());repaint();buttons()}
function clearInk(){page.lines.push({clear:true});page.redo=[];repaint();buttons()}
function saveInk(){let n=books[k].at+1;sheet.toBlob(blob=>{if(!blob)return info('保存できませんでした');let a=document.createElement('a');a.download=(names[k]||'ホワイトボード')+'-メモ'+n+'.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)})}
addEventListener('keydown',e=>{if(!page||root.querySelector('dialog[open]'))return;e.stopImmediatePropagation();if(e.key==='Escape'){if(laser)pointerMode(false);else exitPaper()}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undoInk(e.shiftKey)}},true)
// Freeze only this app’s visible content. Never request desktop access for this action.
async function captureLesson(){
 if(busy)return
 busy=true
 prefs.close()
 const w=innerWidth,h=innerHeight,x=scrollX,y=scrollY
 try{
  const darkShot=isDark()
  const clone=document.documentElement.cloneNode(true)
  const originals=document.querySelectorAll('*')
  clone.querySelectorAll('*').forEach((copy,i)=>{
   // document.querySelectorAll also includes the root html node.
   const el=originals[i+1]
   if(el.matches('link[rel="stylesheet"]')){
    try{
     const style=document.createElement('style')
     style.textContent=Array.from(el.sheet.cssRules,r=>r.cssText).join('\n')
     style.media=el.media
     copy.replaceWith(style)
    }catch{}
   }
   if(!el.getClientRects().length)return
   const cs=getComputedStyle(el)
   for(const prop of ['color','background-color','border-color','opacity','-webkit-text-fill-color','font-size','font-family','line-height'])copy.style?.setProperty(prop,cs.getPropertyValue(prop),'important')
   if(el.matches('input:not([type=password],[type=file])'))copy.setAttribute('value',el.value)
   if(el.matches('select'))Array.from(copy.options).forEach((o,j)=>o.toggleAttribute('selected',el.options[j].selected))
   if(el.matches('canvas,img')){
    try{
     const bitmap=el.tagName==='CANVAS'?el:document.createElement('canvas')
     if(bitmap!==el){
      bitmap.width=el.naturalWidth;bitmap.height=el.naturalHeight
      bitmap.getContext('2d').drawImage(el,0,0)
     }
     const image=document.createElement('img')
     image.src=bitmap.toDataURL()
     image.style.cssText=copy.style.cssText
     image.style.width=cs.width;image.style.height=cs.height
     image.className=el.className;image.id=el.id
     copy.replaceWith(image)
    }catch{copy.remove()}
   }
  })
  clone.querySelectorAll('script,link,meta,title,dialog,#lessonHost,noscript,iframe,object,embed,input[type=password],input[type=file]').forEach(n=>n.remove())
  const body=clone.querySelector('body')
  const freeze=document.createElement('style')
  freeze.textContent='*{animation:none!important;transition:none!important;caret-color:transparent!important}html{overflow:hidden!important;width:'+w+'px;height:'+h+'px}body{position:relative!important;top:-'+y+'px;left:-'+x+'px}#appSettings .app-settings-menu{display:none!important}'
  clone.querySelector('head').append(freeze)
  for(const style of clone.querySelectorAll('style')){
   style.textContent=style.textContent.replaceAll(':root','html').replace(/url\(["']?\.\/[^)]*\)/g,'none')
  }
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><rect width="100%" height="100%" fill="'+(darkShot?'#172334':'#faf9f5')+'"/><foreignObject width="100%" height="100%">'+new XMLSerializer().serializeToString(clone)+'</foreignObject></svg>'
  const img=new Image()
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
  await img.decode()
  const snap=document.createElement('canvas');snap.width=w;snap.height=h
  const g=snap.getContext('2d');g.drawImage(img,0,0);g.getImageData(0,0,1,1)
  newPage(snap,darkShot)
 }catch{
  showMemo();shotOptions()
 }finally{busy=false}
}
const watchBox=$('exerciseWatch'),displayTime=$('watchTime')
let down=true,draftDown=true,total=300000,elapsed=0,stamp=null,finished=false,alarm=false
let ww=innerWidth<600?206:294,wx=innerWidth-ww-20,wy=innerWidth<390?105:80
function maxW(){return Math.max(186,Math.min(innerWidth-10,(innerHeight-116)*3))}
function positionWatch(){
 ww=Math.min(maxW(),Math.max(186,ww));watchBox.style.width=ww+'px'
 wx=Math.max(4,Math.min(wx,innerWidth-ww-4));wy=Math.max(4,Math.min(wy,innerHeight-watchBox.offsetHeight-4))
 watchBox.style.left=wx+'px';watchBox.style.top=wy+'px'
 sizing.max=maxW();sizing.value=ww;sizeText.textContent=Math.round(ww)+' px'
}
function resizeWatch(w){ww=w;positionWatch()}
function watchDrag(el,size){
 el.onpointerdown=e=>{
 if(e.button!==0)return
 const x=e.clientX,y=e.clientY,a=wx,b=wy,c=ww
 el.setPointerCapture(e.pointerId)
 el.onpointermove=f=>{if(f.pointerId!==e.pointerId)return
 let dx=f.clientX-x,dy=f.clientY-y
 if(size){let change=Math.abs(dx)>Math.abs(dy)?(size==='left'?-dx:dx):dy*1.7;ww=Math.max(186,Math.min(maxW(),c+change));wx=size==='left'?a+c-ww:a;wy=b}
 else{wx=a+dx;wy=b+dy}
 positionWatch()}
 el.onlostpointercapture=()=>el.onpointermove=null
 }
}
watchDrag(watchMove,false);watchDrag(displayTime,false);watchDrag(handle,true);watchDrag(handleLeft,'left')
function beep(){
 if(!alarm||!ctx)return
 for(let i=0;i<2;i++){let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+.28*i;o.connect(g).connect(ctx.destination);o.frequency.value=740+i*190;g.gain.setValueAtTime(.13,t);g.gain.exponentialRampToValueAtTime(.001,t+.26);o.start(t);o.stop(t+.27)}
}
function updateWatch(){
 let ms=elapsed+(stamp===null?0:Math.max(0,Date.now()-stamp))
 if(down&&ms>=total&&!finished){ms=elapsed=total;stamp=null;finished=true;watchBox.hidden=false;beep();positionWatch()}
 let n=down?Math.ceil((total-ms)/1000):Math.floor(ms/1000)
 let str=[Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':')
 if(n>=6000)str=[Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(v=>String(v).padStart(2,'0')).join(':')
 if(displayTime.textContent!==str){displayTime.textContent=str;displayTime.classList.toggle('long',str.length>5)}
 watchBox.classList.toggle('done',finished)
 watchMove.textContent=T(finished?'終了':(down?'⠿ 残り時間':'⠿ 経過時間'))
 watchPlay.textContent=T(finished?'もう一度':stamp!==null?'一時停止':elapsed?'再開':'開始')
 watchMeter.hidden=!down;watchFill.style.width=Math.max(0,100-ms/total*100)+'%'
 timeTool.textContent=watchBox.hidden&&stamp!==null?'◷ '+str:'◷ '+T('タイマー')
}
function toggleWatch(){
 if(stamp===null){if(finished)resetWatch();if(alarm)audioStart();stamp=Date.now()}
 else{elapsed+=Math.max(0,Date.now()-stamp);stamp=null}
 updateWatch()
}
function resetWatch(){elapsed=0;stamp=null;finished=false;updateWatch()}
function hideWatch(){watchBox.hidden=true;updateWatch();if(stamp!==null)info('計測中です。「タイマー」で再表示できます')}
function openWatch(){prefs.close();watchBox.hidden=false;updateWatch();positionWatch()}
function selectMode(d){draftDown=d;duration.hidden=!d;countDown.className=d?'primary':'';countUp.className=d?'':'primary';watchError.textContent=''}
function preset(n){mins.value=n;secs.value=0}
function configure(){openWatch();selectMode(down);mins.value=Math.floor(total/60000);secs.value=total/1000%60;chime.checked=alarm;watchSettings.showModal()}
function applyWatch(start){
 let m=mins.valueAsNumber,s=secs.valueAsNumber,t=(m*60+s)*1000
 if(draftDown&&(!Number.isInteger(m)||!Number.isInteger(s)||m<0||m>999||s<0||s>59||t<=0)){watchError.textContent=T('1秒〜999分59秒の範囲で入力してください。');return}
 let changed=down!==draftDown||(draftDown&&t!==total)
 down=draftDown;if(down)total=t;alarm=chime.checked;if(alarm)audioStart()
 if(changed)resetWatch()
 if(start&&stamp===null)toggleWatch()
 watchSettings.close();openWatch()
}
setInterval(()=>{if(stamp!==null)updateWatch()},150)
addEventListener('resize',positionWatch)
function shotOptions(){shotError.textContent='';if(!navigator.mediaDevices?.getDisplayMedia){take.style.display='none';shotHint.textContent='この環境では画像ファイルか貼り付けで取り込めます。'}shotMenu.showModal()}
async function takeShot(){
 let stream,video=document.createElement('video'),key=k,timer
 try{
 stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false})
 video.muted=true;video.playsInline=true;video.srcObject=stream
 await Promise.race([(async()=>{await video.play();if(video.requestVideoFrameCallback)await new Promise(r=>video.requestVideoFrameCallback(r))})(),new Promise((_,reject)=>timer=setTimeout(reject,5000))])
 if(page&&k===key&&shotMenu.open)putImage(video,video.videoWidth,video.videoHeight)
 }catch{shotError.textContent='画面を取得できませんでした。画像を開くか、貼り付けてください。'}
 finally{clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop());video.srcObject=null}
}
function putImage(img,w,h){
 if(!w||!h)throw Error()
 let d=Math.min(1,2400/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*d);c.height=Math.round(h*d)
 let g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);shotMenu.close();newPage(c)
}
async function importPic(f){
 if(!f||!page)return
 if(!/^image\/(jpeg|png|webp)$/.test(f.type)){info('PNG、JPEG、WebP の画像を選んでください');return}
 let im=new Image(),key=k;im.src=URL.createObjectURL(f)
 try{await im.decode();if(page&&key===k)putImage(im,im.naturalWidth,im.naturalHeight)}
 catch{shotError.textContent='画像を開けませんでした';info(shotError.textContent)}
 finally{URL.revokeObjectURL(im.src)}
}
picInput.onchange=()=>{importPic(picInput.files[0]);picInput.value=''}
addEventListener('paste',e=>{if(page&&!watchSettings.open&&e.clipboardData.files.length){e.preventDefault();importPic(e.clipboardData.files[0])}})
function pointerMode(on){
 laser=on;laserTool.setAttribute('aria-pressed',on);spot.hidden=true
 sheet.style.cursor=on?'default':'crosshair'
 if(on&&!teacher.checked){teacher.checked=true;teacher.onchange()}
}
function teacherUI(){teachTool.setAttribute('aria-pressed',teacher.checked);teachTool.textContent=T('タップ')+' '+(teacher.checked?'ON':'OFF');if(!teacher.checked)pointerMode(false)}
function pointSpot(e){spot.hidden=false;spot.style.left=e.clientX+'px';spot.style.top=e.clientY+'px'}
sheet.onpointerleave=()=>spot.hidden=true
sheet.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')spot.hidden=true})
let laser=false
const blocked=[]
function blockLesson(on){
 launcher.hidden=on||entry.isConnected
 if(on){
  for(const el of document.body.children)if(el!==host&&!el.inert&&!el.matches('script,style,link')){
   el.inert=true;blocked.push(el)
  }
  leaveTool.focus({preventScroll:true})
 }else{
  for(const el of blocked.splice(0))el.inert=false
  ;(entry.closest('details')?.querySelector('summary')||launcher).focus({preventScroll:true})
 }
}
const menu=document.createElement('div')
menu.className='settings-group'
menu.id='lessonTools'
menu.innerHTML='<span id="toolsTitle">授業ツール</span><div class="settings-options"><button type="button">白板</button><button type="button">スクショ</button><button type="button">タイマー</button></div><div class="settings-options"><button type="button">タップ位置</button></div>'
prefs.append(menu,closeButton)
prefs.addEventListener('toggle',()=>{watchBox.style.visibility=prefs.open?'hidden':''})
const [memo,snap,clockButton,taps]=menu.querySelectorAll('button')
memo.onclick=showMemo;snap.onclick=captureLesson;clockButton.onclick=openWatch
taps.onclick=()=>{teacher.checked=!teacher.checked;teacher.onchange()}
teacher.onchange=()=>{teacherUI();taps.setAttribute('aria-pressed',teacher.checked);taps.textContent=T('タップ位置')+(teacher.checked?' ON':' OFF')}
const words={
'閉じる':['Close','关闭'],
'授業ツール':['Teaching tools','授课工具'],'白板':['Board','白板'],'スクショ':['Snapshot','截图'],'タイマー':['Timer','计时器'],'タップ位置':['Show taps','显示点击'],'授業へ戻る':['Return','返回课堂'],'背景':['Background','背景'],'白':['White','白色'],'クリーム':['Cream','奶油色'],'濃紺':['Navy','藏青色'],'緑':['Green','绿色'],'黒':['Black','黑色'],'細':['Thin','细'],'中':['Medium','中'],'太':['Thick','粗'],'消しゴム':['Eraser','橡皮擦'],'↶ 戻す':['↶ Undo','↶ 撤销'],'↷ 進む':['↷ Redo','↷ 重做'],'全消し':['Clear','清空'],'＋白紙':['＋ Page','＋ 新页'],'PNG保存':['Save PNG','保存 PNG'],'縮小':['Fold','收起'],'展開':['Expand','展开'],'画像追加':['Add image','添加图片'],'指し棒':['Pointer','指示笔'],'タイマー設定':['Timer settings','计时设置'],'設定':['Settings','设置'],'開始':['Start','开始'],'リセット':['Reset','重置'],'演習タイマー':['Practice timer','练习计时器'],'閉じる':['Close','关闭'],'↓ カウントダウン':['↓ Countdown','↓ 倒计时'],'↑ カウントアップ':['↑ Stopwatch','↑ 正计时'],'分':['min','分'],'秒':['sec','秒'],'終了時に音を鳴らす':['End sound','结束提示音'],'表示サイズ':['Size','显示大小'],'計測を開始':['Start timer','开始计时'],'設定を反映':['Apply','应用'],'数字をドラッグして移動。下の左右の斜線でサイズを変えられます。時間や方式を変えると計測をリセットします。':['Drag the digits to move. Resize with either lower corner. Changing mode or duration resets the timer.','拖动数字可移动，拖动下角可缩放。更改模式或时长将重置计时器。'],'スクショに書き込む':['Annotate snapshot','批注截图'],'タブ・ウィンドウを選ぶ':['Select tab or window','选择标签页或窗口'],'画像ファイルを開く':['Open image','打开图片'],'選択した画面を１枚取り込み、共有を終了します。映したくない情報がないか確認してください。':['Check for private information. Sharing ends after one frame.','请检查隐私信息。获取一帧后自动停止共享。'],'スクショ画像を Ctrl＋V / ⌘＋V で貼り付けることもできます。画像はこの端末内で処理します。':['Paste with Ctrl+V / ⌘+V. Images stay on this device.','可用 Ctrl+V / ⌘+V 粘贴。图片仅在本机处理。'],'終了':['Done','结束'],'もう一度':['Restart','重来'],'一時停止':['Pause','暂停'],'再開':['Resume','继续'],'⠿ 残り時間':['⠿ Left','⠿ 剩余时间'],'⠿ 経過時間':['⠿ Elapsed','⠿ 已用时间'],'タップ':['Taps','点击'],'1秒〜999分59秒の範囲で入力してください。':['Enter 1 second to 999 min 59 sec.','请输入1秒至999分59秒。'],'計測中です。「タイマー」で再表示できます':['Still running. Open Timer to show it.','计时继续，点击计时器重新显示。']
}
function T(t){const lang=document.documentElement.lang;return words[t]?.[lang==='en'?0:lang.startsWith('zh')?1:2]??t}
const nodes=[]
for(const area of [root]){
 const walk=document.createTreeWalker(area,NodeFilter.SHOW_TEXT)
 while(walk.nextNode()){const n=walk.currentNode;if(n.parentNode.nodeName!=='STYLE'&&n.data.trim())nodes.push([n,n.data])}
}
function translate(){
 entry.textContent=launcher.title=T('授業ツール')
 launcher.setAttribute('aria-label',launcher.title)
 for(const [n,t] of nodes){const key=t.trim();n.data=t.replace(key,/^\d+分$/.test(key)?parseInt(key)+' '+T('分'):T(key))}
 teacher.onchange();updateWatch()
}
function appearance(){
 const dark=isDark()
 host.toggleAttribute('dark',dark)
 if(!page&&!books[0].pages.length)bgIndex=dark?2:0
}
new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
const observer=new MutationObserver(appearance)
for(const el of [document.documentElement,document.body])observer.observe(el,{attributes:true,attributeFilter:['class','data-theme','data-tone','data-appearance','data-quad-tone','data-tc-appearance']})
translate();appearance();placeEntry()
if(['quad-lab','function-combo','twin-cipher','log-lab','construct-lab'].includes(app)){
 new MutationObserver(()=>{if(!entry.isConnected)placeEntry()}).observe(document.body,{childList:true,subtree:true})
}
})()

// MANATY LAB • inline mathematics. Keep UI counters and existing renderers intact.
;(() => {
  'use strict'
  const scopes = {
    "proof-steps": ".math,.route-explain,.keys button,.hint,.proof-line,.answer-zone button,.proof,.given"
}
  const app = document.currentScript?.dataset.app || (scopes['balance-rescue'] ? 'balance-rescue' : '')
  const scope = scopes[app]
  if (!scope || !document.body) return
  const style = document.createElement('style')
  style.textContent = [
    // Latin Modern Math subset for inline formulas. Same portal face, with the GUST license in index.html.
    // Include mathematical italic glyphs, degrees, operators and fractions for standalone use.
    '@font-face{font-family:MLInlineCM;src:url("data:font/woff2;base64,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") format("woff2");font-display:swap}',
    'body math.ml-inline,body .ml-math-key{font-family:"ML Latin Modern Math","Latin Modern Math",MLInlineCM,math!important;font-weight:400!important;font-style:normal!important;letter-spacing:normal!important;font-variant-numeric:normal}',
    'body math.ml-inline{font-size:1.1em;white-space:nowrap;pointer-events:none;math-style:compact}',
    'body math.ml-inline mo{margin:0;padding:0}'
  ].join('\n')
  if (app === 'proof-steps') style.textContent += '\n.math{font-family:ProofMath,MLInlineCM,math;letter-spacing:normal}'
  if (app === 'number-line-dash') style.textContent += '\n#equation{font-family:MLInlineCM,math;font-weight:400}'
  document.head.append(style)
  const skip = 'math,svg,canvas,mjx-container,.katex,.MathJax,.loglab-tex,math-field,script,style,input,textarea,select,[contenteditable],.optionNo,.option-no,.question-number,.choice-index,.questionNumber,.num,.badge,.streak,.time,.meter,.tag,.eyebrow,.track,.keyhint,.frac,.math-frac,.rl-math-render,.ml-tools,#questionNumber,.math-tex,.math-expression,.math-operator,.answer>.key,.math-prose .math,#answers .math,.solution-lines .math,.solution-compare .math,.solution-result .math,.math-inline.variable,.axis,.smallcaps,.stage-num,.counter,.progress,.index,.opt-number,.index-no'
  const parts = /(?<![A-Za-z0-9_])(?:[+−-][ \t]*)?(?:\d+(?:\.\d+)?(?:\/\d+)?[a-dx-zπθ]?|[a-dx-zπθ])(?:[ \t]*[=≠<>≦≧≤≥+×÷−±-][ \t]*[+−-]?(?:\d+(?:\.\d+)?(?:\/\d+)?[a-dx-zπθ]?|[a-dx-zπθ]))*°?(?![A-Za-z0-9_])/g
  function element(tag, value) {
    const el = document.createElementNS('http://www.w3.org/1998/Math/MathML',tag)
    if (value !== undefined) el.textContent = value
    return el
  }
  function formula(value) {
    const math = element('math')
    math.setAttribute('class','ml-inline')
    math.setAttribute('aria-label',value)
    let operand = false
    for (const token of value.match(/\d+(?:\.\d+)?(?:\/\d+)?|[^\s]/gu)) {
      if (token.includes('/')) {
        const frac = element('mfrac')
        frac.append(...token.split('/').map(v => element('mn',v)))
        math.append(frac)
      } else if (/\d/.test(token)) math.append(element('mn',token))
      else if (/[a-zπθ]/.test(token)) math.append(element('mi',token))
      else {
        const op = element('mo',token === '-' ? '−' : token)
        const space = !operand || token === '°' ? 0 : /[=≠<>≦≧≤≥]/.test(token) ? 5 : 4
        for (const side of ['lspace','rspace']) op.setAttribute(side,space/18+'em')
        math.append(op)
        operand = false
        continue
      }
      operand = true
    }
    return math
  }
  function typeset(node) {
    const host = node.parentElement
    if (!host || !host.closest(scope) || host.closest(skip)) return
    const text = node.data
    if (!text.trim() || text.length > 1200 || /\\[a-z]+|\$\$/.test(text)) return
    // Keep the text and event targets of single-key controls exactly as authored.
    if (host.matches('button') && host.childNodes.length === 1) {
      const single = /^\s*(?:[+−-]?\d+(?:\.\d+)?|[+−±×÷=<>≦≧√π.−/]|sin|cos|tan|log|lim)\s*$/.test(text)
      host.classList.toggle('ml-math-key',single)
      if (single) return
    }
    const result = document.createDocumentFragment()
    let last = 0
    for (const match of text.matchAll(parts)) {
      const value = match[0].trim()
      const start = match.index + match[0].indexOf(value)
      const end = start + value.length
      const before = text.slice(0,start), after = text.slice(end)
      if (/(?:問題|第|QUESTION|Q|STAGE|STEP|LEVEL|ヒント|题目)\s*\d+\s*(?:\/|of)\s*$/i.test(before) ||
          /(?:第|STEP|STAGE|LEVEL|COMBO|問題|問題番号|QUESTION|Question|Q|残り|あと|ベスト|ヒント|No\.?)\s*$/i.test(before) ||
          /^\s*(?:問|回|秒|手戻す|手目|手で|連続|もん|題|题|次式|桁|けた|段階|分野|種類|ステップ|セット|streak|questions?\b|分間|手目|個目|つ目|コンボ|年|点獲得|%|％|sec\b|times\b|combo\b)/i.test(after)) continue
      if (/^[a-d]$/.test(value) && /[A-Za-z]{2}/.test(text)) continue
      if (/^\d+$/.test(value) && /^\s*[.)、]/.test(after) && !before.trim() && after.trim().length>1) continue
      result.append(text.slice(last,start),formula(value))
      last = end
    }
    if (last) {
      result.append(text.slice(last))
      node.replaceWith(result)
    }
  }
  function scan(root) {
    if (!root.isConnected) return
    if (root.nodeType === Node.TEXT_NODE) return typeset(root)
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(skip)) return
    if (!root.closest(scope) && !root.querySelector(scope)) return
    const walker = document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
    const nodes = []
    while (walker.nextNode()) nodes.push(walker.currentNode)
    nodes.forEach(typeset)
  }
  scan(document.body)
  const observer = new MutationObserver(records => {
    const roots = new Set()
    for (const record of records) {
      if (record.type === 'characterData') roots.add(record.target)
      else for (const n of record.addedNodes) roots.add(n)
    }
    roots.forEach(scan)
  })
  observer.observe(document.body,{subtree:true,childList:true,characterData:true})
})()
