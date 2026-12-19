// Prices exclude tax. Money is in integer cents inside the engine. Hours use quarter-hour units.
export const models = {
  audit: {name:"Workflow audit", units:"audit", hours:6, fee:700, extra:2, cost:10, action:"Walk through one failure with the person who fixes it. Return a process map, measured baseline and a build decision.", test:"The owner can trace one real case and signs off on the bottleneck and baseline.", exclude:"Implementation, account changes and production access.", proof:"Ask for three anonymised examples and the owner's time per exception."},
  pilot: {name:"Fixed-fee pilot", units:"pilot", hours:16, fee:1800, extra:6, cost:60, action:"Build one supervised workflow with the cases you approve and hand over a replayable test set, rollback steps and an edge-case log.", test:"Replay ten agreed cases. All expected outputs match and every ambiguous case stops for review.", exclude:"Production cutover, historical imports, new connectors and ongoing support.", proof:"Request ten permitted test cases, one system owner and a definition of a costly error."},
  care: {name:"Monthly monitoring", units:"client-month", hours:4, fee:550, extra:3, cost:35, action:"Review flagged cases with your team each week and deliver a monthly report of failures found with one proposed fix.", test:"Each weekly review has a dated log. The owner accepts the monthly report and open issues.", exclude:"24-hour cover, new builds, emergency repairs and changes without approval.", proof:"Ask for one month of incident counts and review time before quoting a recurring fee."}
}
export const stacks = {
  manual:["Client spreadsheet",0,"Work from a redacted export. Compare expected and actual results in a second tab. The owner releases each row."],
  managed:["Hosted automation",35,"Run a supervised check in a client-owned workspace. Hold incomplete records for approval. Keep the final connector off until sign-off."],
  self:["Self-hosted workflow",75,"Use an isolated test runner, a replay list and an exportable workflow. Assign backups, updates and restore drills to a named owner."]
}
export const recipes = {
  intake:["Client onboarding","Operations leads at small agencies","A signed proposal still needs retyping into three systems.","Turn one approved intake form into a reviewed project record.","Extract required fields, flag missing values and compare the draft against the signed form."],
  quote:["Quote preparation","Owners of installation firms","Incomplete enquiries take several emails before anyone can price the work.","Prepare a priced draft from an approved catalogue.","Match catalogue IDs, list missing dimensions and hold every price for a person."],
  reports:["Client reporting","Account directors at specialist agencies","Each monthly report is rebuilt manually from exports.","Assemble a client report with a source for every figure.","Reconcile totals against the export and flag changes for the account lead."],
  custom:["Custom service","","","","Check the output against the source. Stop on exceptions and hand the draft to its owner."]
}
export function start(recipe="intake",model="pilot"){
  if (!Object.hasOwn(recipes,recipe)||!Object.hasOwn(models,model)) throw Error("Choose a workflow and a delivery model.")
  const [name,buyer,problem,outcome,check]=recipes[recipe]
  return {recipe,name,buyer,problem,outcome,check,skill:"Process mapping and integration testing",stack:"manual",
    capacity:80,overhead:180,goal:4000,rate:60,target:30,sales:2,acquisition:40,volume:3,
    ...terms(model),revision:"One review round on the agreed cases. Additional work needs a separate estimate.",notes:"",completed:[],actual:null}
}
export function terms(model) {
  const {hours,fee,extra,cost,action,test,exclude}=models[model]
  return {model,hours,fee,extra,cost,action,test,exclude}
}
export const limits={
 fee:[1,100000],hours:[0.25,500],extra:[0,500],rate:[1,500],cost:[0,10000],sales:[0,100],acquisition:[0,10000],
 overhead:[0,50000],capacity:[1,744],goal:[0,100000],target:[0,95],volume:[1,1000]
}
export function read(input){
 if(!input || !Object.hasOwn(recipes,input.recipe)||!Object.hasOwn(models,input.model)||!Object.hasOwn(stacks,input.stack))throw Error("Unknown project type.")
 const p=start(input.recipe,input.model)
 for(const key of Object.keys(p)){
   if(key==="revision"&&input[key]===undefined)continue
   if(typeof p[key]==="string"){
     if(typeof input[key]!=="string"||input[key].length>(key==="name"?80:600)||/[\x00-\x08\x0b-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(input[key]))throw Error("Check the text in "+key+".")
     p[key]=input[key].trim()
   }
 }
 for(const [key,[lo,hi]] of Object.entries(limits)){
   const v=input[key]
   if(typeof v!=="number"||!Number.isFinite(v)||v<lo||v>hi||!Number.isInteger(v*(["sales","hours","extra"].includes(key)?4:1)))throw Error("Check "+key+" ("+lo+" to "+hi+"). Use whole numbers or quarter hours.")
   p[key]=v
 }
 p.completed=Array.isArray(input.completed)?[...new Set(input.completed.filter(i=>Number.isInteger(i)&&i>=0&&i<5))]:[]
 if(input.actual!=null){
   const {time,cash,accepted,paid}=input.actual
   if(!Number.isInteger(time*4)||typeof time!=="number"||time<=0||time>1000||!Number.isInteger(cash)||cash<0||cash>100000||!Number.isInteger(paid)||paid<0||paid>100000||typeof accepted!=="boolean")throw Error("Check the delivery record.")
   p.actual={time,cash,paid,accepted}
 }
 return p
}
export function calculate(input){
 const p=read(input)
 const fixed=p.overhead+stacks[p.stack][1], price=p.fee*100
 const scenario=(extra)=>{
   const hours=p.hours+extra+p.sales, direct=(p.cost+p.acquisition+hours*p.rate)*100
   const net=price-direct, available=Math.floor(p.capacity/hours), count=Math.min(available,p.volume)
   return {hours,direct:direct/100,net:net/100,margin:net/price*100,available,count,
     total:count*net/100-fixed,revenue:count*p.fee,needed:net>0?Math.ceil((p.goal+fixed)*100/net):null,
     floor:Math.ceil(direct/(100-p.target))}
 }
 const base=scenario(0),stress=scenario(p.extra)
 const remaining=Math.floor(((100-p.target)*p.fee-(p.cost+p.acquisition)*100)*4/(100*p.rate))/4-p.sales-p.hours
 const reason=stress.available===0?"Reduce the scope. One delayed job exceeds your monthly hours.":stress.net<=0?"Hold the quote. A delay wipes out the contribution.":stress.floor>p.fee?"Reprice or cap revisions. The delayed case falls below your target.":stress.total<p.goal?"The unit margin holds. The monthly plan misses your goal.":"Both cases meet the targets. Validate the fee with a buyer."
 return {base,stress,fixed,remaining,reason}
}
export function roadmap(p){
 return [models[p.model].proof,"Demonstrate the smallest useful result using "+p.skill+".",p.check,p.test,"Capture written acceptance, time spent, external costs and cash received. Review the gap before quoting again."]
}
export function buyerDraft(input){
 const p=read(input)
 for(const k of ["name","buyer","problem","outcome","action","test","exclude","revision"])if(!p[k])throw Error("Complete the brief before export.")
 return ["Scope for review  /  "+p.name,p.buyer,p.problem,p.outcome,p.action,"Changes\n"+p.revision,"Acceptance\n"+p.test,"Outside scope\n"+p.exclude,"Proposed fee\nEUR "+p.fee+" per "+models[p.model].units+" before tax. Changes require separate written agreement.","Next step\n"+models[p.model].proof].join("\n\n")
}
export function report(input){
 const p=read(input), {base,stress,fixed,reason}=calculate(p)
 return [buyerDraft(p),"PRIVATE WORKING NOTES",p.notes,reason,
  "Positioning\nFor "+p.buyer+" · "+p.outcome,
  "Acquisition test\nFind one person who owns this issue. Ask what the last incident cost. "+models[p.model].proof+" Show a redacted sample. Offer the reviewed scope for EUR "+p.fee+". Track a written yes, a specific objection or no response.",
  "Stop rule\nAfter five qualified conversations without a buyer willing to share a test case, revisit the problem before building.",
  "Delivery roles\nOwner approves price, test cases and release. Assistant drafts against the approved source. Buyer confirms the acceptance test.",
  "Monthly assumptions\n"+p.volume+" expected sales, "+p.capacity+" available hours, EUR "+p.goal+" surplus goal. Target margin "+p.target+"%.",
  "Labour valued at EUR "+p.rate+"/h including "+p.sales+"h sales. Acquisition EUR "+p.acquisition+". Direct tools EUR "+p.cost+". Fixed EUR "+fixed+"/month.",
  ...[base,stress].map(s=>s.hours+"h | EUR "+s.net+" contribution | "+s.margin.toFixed(1)+"% | EUR "+s.floor+" target fee | "+s.count+" units | EUR "+s.total+" monthly surplus"),
  "Delivery\n"+stacks[p.stack][0]+" · "+stacks[p.stack][2], ...roadmap(p).map((s,i)=>(p.completed.includes(i)?"[x] ":"[ ] ")+s),
  p.actual?"Owner record "+JSON.stringify(p.actual):"No actuals recorded."].join("\n\n")
}
