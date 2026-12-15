import {models,recipes,stacks,read,start,terms,limits,calculate,buyerDraft,report,roadmap} from './architect-engine.mjs'

const $=id=>document.getElementById(id)
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const money=v=>new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:2}).format(v)
const url=new URL(location.href)
const recipe=url.searchParams.get('case')
const source=url.searchParams.get('src')==='radar'?'radar':'direct'
const onPreview=location.hostname.endsWith('.workers.dev')
if(!onPreview)$('research').href='https://www.agenticpassiveincome.com/radar.html'
const key='agentic-income.architect.v1.'
let p=start(Object.hasOwn(recipes,recipe)?recipe:'intake'),step=0,id=null,dirty=false,stamp=null
function track(event){
 if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return
 // Optional first-party counter. No input, identifier, or financial values.
 if(onPreview)fetch('/events',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,body:JSON.stringify({event,source})}).catch(()=>{})
}
function update(message='Unsaved changes · This tab only'){
 dirty=true
 $('state').textContent=message
 results()
}
function field(key,title,area=false){
 const spec=limits[key], val=esc(p[key])
 const options=spec?'type="number" min="'+spec[0]+'" max="'+spec[1]+'" step="'+(['hours','extra','sales'].includes(key)?0.25:1)+'"':'maxlength="'+(key==='name'?80:600)+'"'
 return '<label>'+title+(area?'<textarea name="'+key+'" rows="2" '+options+'>'+val+'</textarea>':'<input name="'+key+'" '+options+' value="'+val+'">')+'</label>'
}
const picks=(group,items,selected)=>'<div class="choice">'+Object.entries(items).map(([v,item])=>'<button type="button" data-'+group+'="'+v+'" aria-pressed="'+(v===selected)+'">'+esc(item.name||item[0])+'</button>').join('')+'</div>'
function render(scroll=false){
 for(const b of document.querySelectorAll('[data-step]'))b.setAttribute('aria-pressed',String(+b.dataset.step===step))
 $('back').hidden=step===0
 $('next').textContent=['Set the fee →','Plan delivery →','Review client draft ↗'][step]
 const form=$('inputs')
 form.innerHTML=step===0?
 '<h2>Define the job</h2><p class="help">Choose a starting point or write your own. Use a buyer’s words where possible.</p>'+
 picks('recipe',recipes,p.recipe)+field('name','Project')+field('buyer','Who approves the work?')+field('problem','What is breaking today?',true)+field('outcome','What will you deliver?',true)+field('skill','Skills you can bring')+field('notes','Evidence and open questions · private',true)
 :step===1?
 '<h2>Price the work</h2><p class="help">Changing the model resets the scope terms, hours, direct cost and fee to illustrative values.</p>'+picks('model',models,p.model)+
 '<p class="note">'+esc(p.action)+'</p><div class="grid">'+
 field('fee','Fee per '+models[p.model].units+' (€)')+field('target','Target margin (%)')+field('hours','Delivery hours')+field('extra','Extra hours if delayed')+field('rate','Your cost per hour (€)')+field('sales','Sales hours per sale')+field('cost','Tools per sale (€)')+field('acquisition','Other acquisition (€)')+
 '</div><details open><summary>Monthly capacity</summary><div class="grid">'+
 field('capacity','Hours available')+field('volume','Expected sales')+field('goal','Surplus goal (€)')+field('overhead','Fixed costs (€)')+'</div><p class="help">The surplus goal is in addition to the hourly cost of your time. Stack costs are added separately. Use whole euros and quarter hours.</p></details>'
 :
 '<h2>Design the handoff</h2><p class="help">Stack budgets are illustrative monthly allowances. Select the least complex option you can maintain.</p>'+
 picks('stack',stacks,p.stack)+'<p class="note">+'+money(stacks[p.stack][1])+' / month. '+stacks[p.stack][2]+'</p>'+
 field('action','Scope included',true)+field('test','Buyer acceptance test',true)+field('exclude','Out of scope',true)+field('revision','Revision policy',true)+field('check','Review task for an assistant · private',true)+
 '<details open><summary>Delivery checklist</summary><p class="help">You approve pricing, contact, access and release. No action is sent from here.</p>'+roadmap(p).map((item,i)=>'<label><input type="checkbox" data-index="'+i+'" '+(p.completed.includes(i)?'checked':'')+'><span id="task'+i+'">'+esc(item)+'</span></label>').join('')+'</details>'+
 '<details><summary>Compare one delivery with the quote</summary><p class="help">Record all hours including sales and all variable expenses excluding your own time. Enter payments received before tax.</p><div class="grid">'+
 [['time','Total hours'],['cash','Expenses (€)'],['paid','Cash received (€)']].map(([k,t])=>'<label>'+t+'<input type="number" name="'+k+'" min="0" step="'+(k==='time'?0.25:1)+'" value="'+(p.actual?.[k]??'')+'"></label>').join('')+'</div><label><input type="checkbox" name="accepted" '+(p.actual?.accepted?'checked':'')+'>Buyer accepted delivery</label><p class="note" id="actual"></p><button type="button" id="clear">Clear record</button></details>'
 if($('clear'))$('clear').onclick=()=>{p.actual=null;render();update()}
 results()
 if(scroll){document.querySelector('.steps').scrollIntoView({block:'start'});document.querySelector('[data-step="'+step+'"]').focus({preventScroll:true})}
}
function chart(p){
 const costs=p.cost+p.acquisition+(p.hours+p.sales)*p.rate
 const limit=Math.max(p.extra*1.35,p.hours*0.65,1)
 const y=h=>125-(p.fee-costs-h*p.rate)/Math.max(Math.abs(p.fee-costs),Math.abs(p.fee-costs-limit*p.rate),1)*95
 const x=22+356*p.extra/limit
 const line='M22 '+y(0)+' L378 '+y(limit)
 return '<div class="chart"><svg viewBox="0 0 400 196" role="img" aria-label="Contribution declines by '+p.rate+' euros per extra hour. The horizontal line marks zero.">'+
 '<defs><linearGradient id="wash" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#e4c995" stop-opacity=".36"/><stop offset="1" stop-color="#e4c995" stop-opacity="0"/></linearGradient></defs>'+
 '<g transform="scale(1 .82)"><path d="M22 30H378M22 77H378M22 173H378M22 220H378" stroke="#45554e" fill="none"/><path d="M22 125H378" stroke="#a7b3a9" stroke-dasharray="4 4"/><text x="1" y="130" fill="#d0d8d1" font-size="14">0</text>'+
 '<path d="'+line+'V220H22Z" fill="url(#wash)"/><path d="'+line+'" stroke="#e5c694" stroke-width="3"/><path d="M'+x+' 22V220" stroke="#bdd0c5"/>'+
 '<circle cx="22" cy="'+y(0)+'" r="5" fill="#e5c694"/><circle cx="'+x+'" cy="'+y(p.extra)+'" r="7" stroke="#18221e" stroke-width="3" fill="#b3ebd5"/></g></svg>'+
 '<div class="row"><span>As scoped</span><span class="green">Delay +'+p.extra+' h</span><span>+'+limit.toFixed(1)+' h</span></div></div>'
}
function results(){
 try{
 const project=read(p),{base,stress,fixed,remaining,reason}=calculate(project)
 $('summary').textContent=money(base.net)+' planned · '+money(stress.net)+' delayed ↓'
 const row=(title,f)=>'<tr><td>'+title+'</td><td>'+f(base)+'</td><td>'+f(stress)+'</td></tr>'
 $('results').innerHTML='<div class="row"><span class="meta">Contribution per '+models[p.model].units+'</span><span class="small">Estimate</span></div>'+
 '<div class="value">'+money(base.net)+'</div><p class="small">'+money(stress.net)+' after '+p.extra+' extra hours · '+money(p.rate)+' per hour</p>'+chart(project)+
 '<table><thead><tr><th>At '+money(p.fee)+'</th><th>Planned</th><th>Delayed</th></tr></thead><tbody>'+
 row('Unit cost',s=>money(s.direct))+row('Margin',s=>s.margin.toFixed(1)+'%')+row('Fee at '+p.target+'%',s=>money(s.floor))+row('Sales possible¹',s=>s.count)+row('Revenue / mo',s=>money(s.revenue))+row('Surplus / mo',s=>money(s.total))+row('Sales for goal',s=>s.needed??'Unreachable')+
 '</tbody></table><p class="'+(stress.floor<=p.fee&&stress.total>=p.goal?'green':'warn')+'">'+reason+'</p>'+
 '<p class="small">'+(remaining< -p.hours?'Reducing delivery time alone cannot reach your target.':remaining<0?'Cut '+(-remaining)+' h from the base scope to hit '+p.target+'%.':'You have '+remaining+' h for revisions at '+p.target+'% margin.')+' ¹ Sales are capped by demand and hours. Monthly surplus deducts '+money(fixed)+' fixed costs after labour.</p>'
 if(step===1&&stress.floor>p.fee&&stress.floor<=limits.fee[1]){
 const btn=document.createElement('button');btn.className='apply';btn.id='reprice'
 btn.textContent='Use '+money(stress.floor)+' to cover the delay'
 btn.onclick=()=>{p.fee=stress.floor;$('inputs').elements.fee.value=p.fee;update('Fee changed in this draft · Save to keep the change.');$('inputs').elements.fee.focus()}
 $('results').append(btn)
 }
 if($('actual'))$('actual').textContent=p.actual?(p.actual.accepted?'Accepted':'Awaiting acceptance')+' · '+money(p.actual.paid-p.actual.cash-p.rate*p.actual.time)+' cash less expenses and labour, versus '+money(base.net)+' planned.':'No actuals recorded.'
 $('error').textContent=''
 return true
 }catch(e){$('summary').textContent='Check your inputs ↓';$('error').textContent=e.message;$('results').textContent='Calculation paused. '+e.message;if($('actual'))$('actual').textContent=e.message;return false}
}
function change(fn){
 if(dirty&&!confirm('Discard unsaved changes in this tab?'))return
 fn()
}
function loadProject(project,projectId=null,version=null){
 p=project;id=projectId;stamp=version;step=0;dirty=false
 $('state').textContent=id?'Opened from this browser.':'New draft · Save a copy before leaving.'
 $('dialog').close()
 render()
}
function guard(fn){try{fn()}catch(e){$('error').textContent=e.message;if($('dialog').open)$('msg').textContent=e.message}}
function go(n){if(!results())return;step=n;render(true);track(['scope','pricing','delivery'][step])}
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>go(+b.dataset.step))
$('back').onclick=()=>go(step-1)
$('next').onclick=()=>step===2?review():go(step+1)
$('fresh').onclick=()=>change(()=>loadProject(start('custom')))
$('inputs').onsubmit=e=>e.preventDefault()
$('inputs').oninput=e=>{
 const t=e.target,k=t.name
 if(t.dataset.index!==undefined){
 const i=+t.dataset.index
 p.completed=t.checked?[...p.completed,i]:p.completed.filter(v=>v!==i)
 }else if(['time','cash','paid','accepted'].includes(k)){
 const f=$('inputs').elements
 p.actual={time:f.time.valueAsNumber,cash:f.cash.valueAsNumber,paid:f.paid.valueAsNumber,accepted:f.accepted.checked}
 }else if(Object.hasOwn(p,k)){
 p[k]=t.type==='number'?t.valueAsNumber:t.value
 if($('task1'))roadmap(p).forEach((item,i)=>$('task'+i).textContent=item)
 }
 update()
}
$('inputs').onclick=e=>{
 const {recipe,model,stack}=e.target.dataset
 if(recipe&&recipe!==p.recipe){change(()=>loadProject(start(recipe)));return}
 if(model&&model!==p.model){
 if(!results())return
 if(!confirm('Replace terms and fee with this example? The previous checklist and delivery record will be cleared.'))return
 Object.assign(p,terms(model),{completed:[],actual:null})
 }else if(stack){if(!results())return;p.stack=stack}
 else return
 render();update()
}
function download(name,content,type='text/plain'){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function modal(title,body){
 $('heading').textContent=title
 $('body').innerHTML='<p id="msg" role="alert"></p>'+body
 $('dialog').showModal()
}
$('close').onclick=()=>$('dialog').close()
function review(){guard(()=>{
 const draft=buyerDraft(p)
 modal('Client draft','<p>Check scope and price before sharing. Only the text below is included.</p><pre>'+esc(draft)+'</pre><button id="client" class="dark">Download client draft ↓</button>')
 $('client').onclick=()=>{download('client-scope.txt',draft);track('client_export')}
})}
$('view').onclick=review
$('report').onclick=()=>guard(()=>{download('private-plan.txt',report(p));track('plan_export')})
function save(copy=false){
 const project=read(p)
 if(!project.name)throw Error('Name this project before saving.')
 const target=copy||!id?key+crypto.randomUUID():id
 if(!copy&&id&&localStorage.getItem(id)!==stamp)throw Error('Project changed in another tab. Open My projects to save a separate copy.')
 const json=JSON.stringify(project)
 localStorage.setItem(target,json);id=target;stamp=json;dirty=false
 $('state').textContent='Saved on this device · '+p.name
 $('error').textContent='';$('dialog').close();track('saved')
}
$('save').onclick=()=>guard(()=>save())
$('open').onclick=()=>guard(()=>{
 modal('My projects','<p>Saved in this browser without encryption. Anyone with access to this profile can open them. Export a backup before clearing site data.</p><div id="list"></div><p><button id="copy">Save as a copy</button> <button id="backup">Backup JSON ↓</button></p><label>Restore a backup<input type="file" id="restore" accept=".json"></label>')
 $('copy').onclick=()=>guard(()=>save(true))
 $('backup').onclick=()=>guard(()=>download('project.json',JSON.stringify({version:1,project:read(p)},null,2),'application/json'))
 $('restore').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{if(file.size>65000)throw Error('Use a project backup under 65 KB.')
 const data=JSON.parse(await file.text());if(data.version!==1)throw Error('Unsupported backup.')
 const project=read(data.project);change(()=>{loadProject(project);update('Restored to this tab · Save to keep a local copy.')})
 }catch(err){$('msg').textContent=err.message}}
 for(const k of Object.keys(localStorage).filter(k=>k.startsWith(key))){
 const raw=localStorage.getItem(k)
 let project
 try{project=read(JSON.parse(raw))}catch{project=null}
 const row=document.createElement('div');row.className='row'
 row.innerHTML='<button>'+esc(project?.name||'Unreadable project')+'</button><button>Remove</button>'
 row.firstChild.disabled=!project
 row.firstChild.onclick=()=>change(()=>loadProject(project,k,raw))
 row.lastChild.onclick=()=>guard(()=>{
 if(confirm('Remove this saved copy from this browser?')){
 if(localStorage.getItem(k)!==raw)throw Error('Project changed. Reopen this list first.')
 localStorage.removeItem(k);row.remove();if(k===id){id=null;stamp=null;update()}}})
 $('list').append(row)
 }
 if(!$('list').children.length)$('list').textContent='No saved projects yet.'
})
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}})
render();track('opened')
