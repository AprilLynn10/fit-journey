const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 const html=fs.readFileSync('index.html','utf8').replace(/<script src="https:\/\/cdn.jsdelivr.net[^"]*"><\/script>/,'').replace('init();</script>','</script>');
 await p.route('https://fit-journey.test/**',r=>r.request().url().endsWith('/index.html')?r.fulfill({contentType:'text/html',body:html}):r.fulfill({status:404,body:''}));
 await p.goto('https://fit-journey.test/index.html');
 await p.evaluate(()=>{data={nutritionMeals:[],nutritionDays:[],dailyEnergy:[],logs:{'2027-02-01':{miles:2,minutes:20}},body:{},strength:[{date:'2027-01-01',exercise:'Bicep curls',sets:1,reps:12,weight:10,createdAt:'2026-12-29T19:46:00Z'},{date:'2027-01-01',exercise:'Tricep extensions',sets:1,reps:10,weight:15,createdAt:'2026-12-29T19:49:00Z'}],activities:[],dailySteps:[],sessions:[],recovery:[],wellness:[],preferences:{routines:[],favorites:[],custom_exercises:[],equipment:{}}};showPhotos=async()=>{};ready=true;user={id:'test'};page='Today';render()});
 assert.equal(await p.title(),'Fit Journey');assert.equal(await p.locator('.brand h1').innerText(),'Fit Journey');
 assert.equal(await p.locator('nav button').count(),5);assert.equal(await p.locator('nav button svg').count(),5);
 assert.equal(await p.locator('#date').inputValue(),await p.evaluate(()=>todayKey()));assert.equal(await p.locator('#main > section > details').count(),3);
 assert.equal(await p.locator('#main > section > details[open]').count(),0);
 assert.equal(await p.locator('.home-tile').count(),5);
 assert.match(await p.locator('[data-home-target=steps]').innerText(),/Not synced today/);
 assert.match(await p.locator('[data-home-target=nutrition]').innerText(),/Not synced/);
 await p.evaluate(()=>{const d=todayKey();data.dailySteps=[{activity_date:d,steps:2777},{activity_date:'2026-12-01',steps:9999}];data.nutritionMeals=[{meal_date:d,energy_kcal:410},{meal_date:d,energy_kcal:null},{meal_date:'2026-12-01',energy_kcal:9999}];data.dailyEnergy=[{activity_date:d,source:'samsung_health',total_kcal:1500,full_day:false}];data.recovery=[{recovery_date:d,source:'oura',sleep_minutes:465}];data.strength.push({date:d,exercise:'Hammer curls',sets:2,reps:10,weight:15});const start=d+'T18:00:00Z';data.activities=[{id:'cardio1',source:'samsung_health',activity_type:'stair_stepper',cardio_machine:'stair_stepper',activity_date:d,start_time:start,end_time:d+'T18:05:00Z',duration_seconds:300,calories:30,manual_overrides:{}}];render()});
 assert.match(await p.locator('[data-home-target=steps]').innerText(),/2,777/);
 assert.match(await p.locator('[data-home-target=workouts]').innerText(),/1 cardio/);
 assert.match(await p.locator('[data-home-target=nutrition]').innerText(),/410/);
 assert.match(await p.locator('[data-home-target=nutrition]').innerText(),/1,500/);
 assert.match(await p.locator('[data-home-target=nutrition]').innerText(),/1 of 2 meals estimated/);
 assert.match(await p.locator('[data-home-target=strength]').innerText(),/2 sets/);
 assert.match(await p.locator('[data-home-target=sleep]').innerText(),/7h 45m/);
 await p.locator('#date').fill('2028-01-01');assert.match(await p.locator('[data-home-target=steps]').innerText(),/2,777/);
 await p.locator('[data-home-target=steps]').click();assert.equal(await p.locator('#main > section > details[open]').count(),1);
 await p.locator('[data-home-target=nutrition]').click();assert.equal(await p.locator('.page-heading h2').innerText(),'Nutrition');
 await p.locator('nav').getByRole('button',{name:'Today',exact:true}).click();await p.locator('[data-home-target=strength]').click();assert.equal(await p.locator('#date').inputValue(),await p.evaluate(()=>todayKey()));assert.match(await p.locator('#main > section').first().innerText(),/Hammer curls/);
 await p.locator('nav').getByRole('button',{name:'Today',exact:true}).click();await p.locator('[data-home-target=workouts]').click();assert.equal(await p.locator('.page-heading h2').innerText(),'Activities');
 await p.locator('nav').getByRole('button',{name:'Today',exact:true}).click();await p.locator('[data-home-target=sleep]').click();assert.equal(await p.locator('.page-heading h2').innerText(),'Recovery');
 await p.locator('nav').getByRole('button',{name:'Today',exact:true}).click();
 await p.getByRole('button',{name:'More',exact:true}).click();
 assert.equal(await p.locator('#more-menu').isVisible(),true);
 await p.keyboard.press('Escape');assert.equal(await p.locator('#more-menu').isVisible(),false);
 const pages=[['Activities','Log cardio workout'],['Strength','Workout session'],['Nutrition','Log a meal'],['Body','Body measurements'],['Trends','Monthly mileage'],['Recovery','Daily wellness journal'],['Calendar','Monthly workout calendar'],['Backup','Keep your data safe']];
 for(const [name,heading] of pages){
   if(['Body','Trends','Recovery','Calendar','Backup'].includes(name)){await p.getByRole('button',{name:'More',exact:true}).click();await p.locator('#more-menu').getByRole('button',{name,exact:true}).click()}
   else await p.locator('nav').getByRole('button',{name,exact:true}).click();
   assert.equal(await p.locator('.page-heading h2').innerText(),name);
   assert.match(await p.locator('#main').textContent(),new RegExp(heading));
   assert.equal(await p.locator('#main > section').evaluateAll(e=>e.every(s=>s.querySelector(':scope > details > summary .section-icon'))),true);
   assert.equal(await p.locator('#main > section > details[open]').count(),0,name+' should start collapsed');
   if(name==='Strength'){
      await p.locator('summary').filter({hasText:'Strength history'}).click();
      await p.getByRole('button',{name:/2027-01-01/}).click();
      assert.equal(await p.locator('#date').inputValue(),'2027-01-01');
      assert.equal(await p.locator('details').filter({has:p.locator('summary').filter({hasText:'Strength history'})}).first().evaluate(e=>e.open),true);
      assert.match(await p.locator('#main > section').first().innerText(),/Bicep curls/);
      assert.match(await p.locator('#main > section').first().innerText(),/Tricep extensions/);
   }
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true,name+' horizontal overflow');
 }
 await p.getByRole('button',{name:'More',exact:true}).click();await p.locator('#more-menu').getByRole('button',{name:'Calendar',exact:true}).click();
 await p.locator('summary').filter({hasText:'Monthly workout calendar'}).click();await p.locator('#view-year').fill('2027');await p.locator('#view-year').press('Tab');await p.locator('#month').selectOption('1');assert.match(await p.locator('#main').textContent(),/Easy streak run/);
 await p.locator('#view-year').fill('2028');await p.locator('#view-year').press('Tab');assert.match(await p.locator('#main').textContent(),/No scheduled training plan/);assert.doesNotMatch(await p.locator('#main').textContent(),/Easy streak run/);
 await p.getByRole('button',{name:'More',exact:true}).click();await p.locator('#more-menu').getByRole('button',{name:'Trends',exact:true}).click();await p.locator('summary').filter({hasText:'Monthly mileage'}).click();assert.equal(await p.locator('#view-year').inputValue(),'2028');assert.match(await p.locator('#main').textContent(),/2028-01/);
 assert.deepEqual(errors,[]);console.log('PASS mobile branding, icon nav, More menu, all nine tabs, collapsibles, responsive width, 2027 plan preservation, 2028 calendar and trends');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
