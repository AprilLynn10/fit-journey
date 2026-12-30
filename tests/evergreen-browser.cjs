const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 const html=fs.readFileSync('index.html','utf8').replace(/<script src="https:\/\/cdn.jsdelivr.net[^"]*"><\/script>/,'').replace('init();</script>','</script>');
 await p.route('https://fit-journey.test/**',r=>r.request().url().endsWith('/index.html')?r.fulfill({contentType:'text/html',body:html}):r.fulfill({status:404,body:''}));
 await p.goto('https://fit-journey.test/index.html');
 await p.evaluate(()=>{data={nutritionMeals:[],nutritionDays:[],dailyEnergy:[],logs:{'2027-02-01':{miles:2,minutes:20}},body:{},strength:[],activities:[],dailySteps:[],sessions:[],recovery:[],wellness:[],preferences:{routines:[],favorites:[],custom_exercises:[],equipment:{}}};showPhotos=async()=>{};ready=true;user={id:'test'};page='Today';render()});
 assert.equal(await p.title(),'Fit Journey');assert.equal(await p.locator('.brand h1').innerText(),'Fit Journey');
 assert.equal(await p.locator('nav button').count(),5);assert.equal(await p.locator('nav button svg').count(),5);
 assert.equal(await p.locator('#date').inputValue(),await p.evaluate(()=>todayKey()));assert.equal(await p.locator('#main > section > details').count(),3);
 assert.equal(await p.locator('#main > section > details').last().evaluate(e=>e.open),false);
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
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true,name+' horizontal overflow');
 }
 await p.getByRole('button',{name:'More',exact:true}).click();await p.locator('#more-menu').getByRole('button',{name:'Calendar',exact:true}).click();
 await p.locator('#view-year').fill('2027');await p.locator('#view-year').press('Tab');await p.locator('#month').selectOption('1');assert.match(await p.locator('#main').textContent(),/Easy streak run/);
 await p.locator('#view-year').fill('2028');await p.locator('#view-year').press('Tab');assert.match(await p.locator('#main').textContent(),/No scheduled training plan/);assert.doesNotMatch(await p.locator('#main').textContent(),/Easy streak run/);
 await p.getByRole('button',{name:'More',exact:true}).click();await p.locator('#more-menu').getByRole('button',{name:'Trends',exact:true}).click();assert.equal(await p.locator('#view-year').inputValue(),'2028');assert.match(await p.locator('#main').textContent(),/2028-01/);
 assert.deepEqual(errors,[]);console.log('PASS mobile branding, icon nav, More menu, all nine tabs, collapsibles, responsive width, 2027 plan preservation, 2028 calendar and trends');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
