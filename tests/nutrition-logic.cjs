const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const html=fs.readFileSync('index.html','utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const els={nav:{},main:{},notice:{}},ctx=vm.createContext({console,window:{},document:{getElementById:id=>els[id]||null,querySelectorAll:()=>[]},navigator:{},location:{protocol:'http:'},localStorage:{getItem:()=>null,setItem:()=>{}},URL,Date,Intl,FormData,crypto:require('crypto').webcrypto});
for(const js of scripts)vm.runInContext(js.replace('init();',''),ctx);
const run=s=>vm.runInContext(s,ctx);
const result=run(`(()=>{
 const d='2026-12-25',today='2026-12-26',meals=[{meal_date:d,energy_kcal:500,low_kcal:400,high_kcal:600},{meal_date:d,energy_kcal:1500,low_kcal:1400,high_kcal:1600}];
 const days=[{nutrition_date:d,log_complete:true}],energy=[{activity_date:d,source:'samsung_health',total_kcal:2300,full_day:true},{activity_date:d,source:'oura',total_kcal:600,full_day:true}];
 const a=nutritionSummary(d,meals,days,energy,today),b=nutritionSummary(d,meals,[{...days[0],manual_total_kcal:2100}],energy,today),c=nutritionSummary(d,meals,[],energy,today),f=nutritionSummary(d,meals,days,energy,d),g=nutritionSummary(d,[...meals,{meal_date:d,energy_kcal:null}],days,energy,today),h=nutritionSummary(d,meals,days,[{...energy[0],full_day:false}],today);
 const parsed=parseNutritionEstimate(JSON.stringify({meal_name:'Rice bowl',energy_kcal:500,low_kcal:400,high_kcal:600,protein_g:30,notes:'Estimated serving'}));
 data={nutritionMeals:[],nutritionDays:[],dailyEnergy:[],logs:{},body:{},strength:[],activities:[],dailySteps:[],sessions:[],recovery:[],wellness:[]};ready=true;user={id:'test'};page='Nutrition';render();
 return {a,b,c,f,g,h,parsed,rendered:document.getElementById('main').innerHTML,nav:document.getElementById('nav').innerHTML};
})()`);
assert.equal(result.a.intake,2000);assert.equal(result.a.burn,2300);assert.equal(result.a.balance,-300);assert.equal(result.a.range[0],1800);assert.equal(result.b.balance,-100);assert.equal(result.c.balance,null);assert.equal(result.f.balance,null);assert.equal(result.g.balance,null);assert.equal(result.h.balance,null);assert.equal(result.parsed.protein_g,30);assert.equal(result.parsed.fat_g,null);assert.match(result.rendered,/Log a meal/);assert.match(result.rendered,/Estimate a meal with ChatGPT/);assert.match(result.rendered,/Nutrition trends/);assert.match(result.rendered,/Nutrition &amp; recovery/);assert.match(result.nav,/Nutrition/);
assert.throws(()=>run("parseNutritionEstimate('{invalid}')"));assert.throws(()=>run("parseNutritionEstimate(JSON.stringify({meal_name:'x',energy_kcal:100,low_kcal:200}))"));assert.throws(()=>run("parseNutritionEstimate(JSON.stringify({meal_name:'x',energy_kcal:-100}))"));
console.log('PASS 19 nutrition logic and render checks');
