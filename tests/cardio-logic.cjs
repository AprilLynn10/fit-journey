const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const html=fs.readFileSync('index.html','utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const elements={nav:{},main:{},notice:{}};
const ctx=vm.createContext({console,window:{},document:{getElementById:id=>elements[id]||null,querySelectorAll:()=>[]},navigator:{},location:{protocol:'http:'},localStorage:{getItem:()=>null,setItem:()=>{}},URL,Date,Intl,FormData,crypto:require('crypto').webcrypto});
for(const js of scripts)vm.runInContext(js.replace('init();',''),ctx);
const result=vm.runInContext(`(()=>{ 
const date=todayKey(),session=(id,type,machine,source='samsung_health',mins=20,offset=0)=>({id,source,activity_type:type,cardio_machine:machine,activity_date:date,start_time:new Date(Date.parse(date+'T12:00:00Z')+offset*60000).toISOString(),end_time:new Date(Date.parse(date+'T12:00:00Z')+(offset+mins)*60000).toISOString(),duration_seconds:mins*60,distance_meters:1609.344,manual_overrides:{}});
const auto=session('a','running','treadmill'),manual={...session('m','running','treadmill','manual',21,1),distance_meters:3218.688,calories:null,manual_overrides:{incline:3}},corrected={...auto,manual_overrides:{calories:99}};
data={logs:{},body:{},strength:[],activities:[manual,corrected,session('s','stair_stepper','stair_stepper','manual',15,45),session('b','cycling','stationary_cycling','samsung_health',10,70)],dailySteps:[],recovery:[],wellness:[],sessions:[],preferences:{}};
const rows=effectiveActivities(),r=runTotals(date),total=cardioPoints(cardioRows(),'duration_seconds')[0].y;
data.logs[date]={miles:4,minutes:30};const combined=combinedRuns().find(x=>x.date===date);data.logs={};
const walk={...manual,activity_type:'walking'};let walking=mergedActivities([corrected,walk]);
const ambiguous=mergedActivities([manual,corrected,session('a2','running','treadmill','samsung_health',20,2)]);const duplicate=mergedActivities([auto,{...auto,id:'duplicate'}]);
ready=true;user={id:'test'};page='Activities';render();const collapse=typeof collapseStrength==='function'&&render.toString().includes('collapseStrength()');const machines=Object.keys(cardioChoices);const central=centralTime('2026-12-26','07:30').toISOString();
go('Trends');const trend=document.getElementById('main').innerHTML.includes('Cardio progress');go('Recovery');performanceMetric='cardio:stair_stepper';const recovery=recoveryPerformance().get(date);go('Activities');
return {rows:rows.length,r,total,combined,walk:walking.length,walkType:walking[0].activity_type,cal:rows.find(x=>x.id==='m').calories,ambiguous:ambiguous.find(x=>x.id==='m').possible_duplicate,dedup:duplicate.length,collapse,machines,central,trend,recovery};
 })()`,ctx);
assert.equal(result.rows,3);assert.equal(result.r.miles,2);assert.equal(result.cal,99);assert.equal(result.total,46);assert.equal(result.combined.miles,4);assert.equal(result.walk,1);assert.equal(result.walkType,'walking');assert.equal(result.ambiguous,true);assert.equal(result.dedup,1);assert.equal(result.collapse,true);assert.equal(result.machines.length,6);assert.equal(result.central,'2026-12-26T13:30:00.000Z');assert.equal(result.trend,true);assert.equal(result.recovery,15);
console.log('PASS: 14 assertions covering deduplication, precedence, distances, history, render wiring, machine choices, timezone, trends and recovery.');
