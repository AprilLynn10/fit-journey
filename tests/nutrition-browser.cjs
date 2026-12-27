const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true});const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const html=fs.readFileSync('index.html','utf8').replace(/<script src="https:\/\/cdn.jsdelivr.net[^"]*"><\/script>/,'').replace('init();</script>','</script>');
 await page.addInitScript(()=>{window.saved=[];window.supabase={createClient:()=>({from:table=>{let row;const q={upsert:r=>{row=r;return q},update:r=>{row=r;return q},eq:()=>q,select:()=>q,single:async()=>{window.saved.push({table,row});return {data:{id:row.id||'id'},error:null}}};return q}})}});
 await page.route('https://fit-journey.test/**',r=>r.request().url().endsWith('/index.html')?r.fulfill({contentType:'text/html',body:html}):r.fulfill({status:404,body:''}));
 await page.goto('https://fit-journey.test/index.html');
 await page.evaluate(()=>{data={nutritionMeals:[],nutritionDays:[],dailyEnergy:[],logs:{},body:{},strength:[],activities:[],dailySteps:[],sessions:[],recovery:[],wellness:[]};ready=true;user={id:'11111111-1111-4111-8111-111111111111'};loadNutrition=async()=>{};page='Nutrition';render()});
 assert.equal(await page.locator('#main > section').count(),5);
 const states=await page.locator('#main > section').evaluateAll(s=>s.every(x=>x.querySelector('details > summary')));assert.equal(states,true);
 await page.getByText('Estimate a meal with ChatGPT',{exact:true}).click();
 await page.locator('#nutrition-json').fill(JSON.stringify({meal_name:'Rice bowl',energy_kcal:500,low_kcal:400,high_kcal:650,protein_g:30,notes:'Estimated serving'}));
 await page.getByRole('button',{name:'Use estimate'}).click();
 assert.equal(await page.locator('[name=meal_name]').inputValue(),'Rice bowl');assert.equal(await page.locator('[name=energy_kcal]').inputValue(),'500');assert.equal(await page.locator('[name=estimate_source]').inputValue(),'chatgpt');
 await page.locator('[name=energy_kcal]').fill('525');await page.getByRole('button',{name:'Save meal',exact:true}).click();
 await page.waitForFunction(()=>window.saved.length===1);const result=await page.evaluate(()=>window.saved[0]);assert.equal(result.table,'nutrition_meals');assert.equal(result.row.energy_kcal,525);assert.equal(result.row.protein_g,30);assert.equal(result.row.estimate_source,'chatgpt');
 await page.locator('[name=complete]').check();await page.locator('[name=burn]').fill('2200');await page.getByRole('button',{name:'Save daily settings'}).click();await page.waitForFunction(()=>window.saved.length===2);const day=await page.evaluate(()=>window.saved[1]);assert.equal(day.table,'nutrition_days');assert.equal(day.row.manual_total_kcal,2200);assert.equal(day.row.log_complete,true);
 assert.deepEqual(errors,[]);console.log('PASS mobile collapsibles, AI paste, editable meal and daily settings save (mock account)');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
