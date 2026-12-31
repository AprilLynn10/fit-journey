import assert from 'node:assert/strict';
import {makeHandler} from '../supabase/functions/analyze-meal/index.js';
const estimate={meal_name:'Rice and chicken',notes:'Portion estimated',energy_kcal:500,low_kcal:400,high_kcal:650,protein_g:32,carbs_g:60,fat_g:15,fiber_g:4};
const origin='https://aprillynn10.github.io';
const env={SUPABASE_URL:'https://db.test',SUPABASE_ANON_KEY:'public',SUPABASE_SERVICE_ROLE_KEY:'server',OPENAI_API_KEY:'test'};
let reservation='ok',identity=200,aiStatus=200,answer=estimate,calls=[],expectedKey='test',providerError=null;
const fetcher=async (url,options)=>{
 calls.push(url);
 if(url.endsWith('/auth/v1/user'))return Response.json({id:'owner'},{status:identity});
 if(url.endsWith('/reserve_nutrition_ai')){assert.equal(options.headers.apikey,'server');return Response.json(reservation)}
 assert.equal(options.headers.Authorization,'Bearer '+expectedKey);const body=JSON.parse(options.body);assert.equal(body.model,'gpt-6-luna');assert.equal(body.reasoning.effort,'none');assert.match(body.instructions,/specific food identification/);assert.equal(body.store,false);assert.equal(body.max_output_tokens,1600);if(body.input[0].content.length===2)assert.equal(body.input[0].content[1].detail,'low');else assert.match(body.input[0].content[0].text,/Chicken sandwich/);
 if(providerError)return Response.json({error:providerError},{status:aiStatus});
 return Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify(answer)}]}]},{status:aiStatus});
};
const request=(body={image:'data:image/jpeg;base64,/9j/abcd',details:'One serving'},auth=true,from=origin)=>new Request('https://edge.test',{method:'POST',headers:{origin:from,...(auth?{authorization:'Bearer token'}:{})},body:JSON.stringify(body)});
const handler=makeHandler(k=>env[k],fetcher);
assert.equal((await handler(request(undefined,false))).status,401);assert.equal(calls.length,0);
assert.equal((await handler(request(undefined,true,'https://other.test'))).status,403);
identity=401;assert.equal((await handler(request())).status,401);identity=200;
delete env.OPENAI_API_KEY;assert.equal((await handler(request())).status,503);env.OpenAI_AI_Key='  alternate-test  ';expectedKey='alternate-test';assert.equal((await handler(request())).status,200);
env.OPENAI_API_KEY='test';expectedKey='test';assert.equal((await handler(request())).status,200);delete env.OpenAI_AI_Key;
assert.equal((await handler(request({image:'not an image',details:''}))).status,400);
for(const [limit,code] of [['forbidden',403],['daily',429],['monthly',429]]){reservation=limit;const before=calls.filter(x=>x.includes('openai')).length;assert.equal((await handler(request())).status,code);assert.equal(calls.filter(x=>x.includes('openai')).length,before)}
reservation='ok';const textOnly=await handler(request({details:'Chicken sandwich and salad'}));assert.equal(textOnly.status,200);assert.deepEqual((await textOnly.json()).estimate,estimate);const beforeBlank=calls.filter(x=>x.includes('openai')).length;assert.equal((await handler(request({details:'   '}))).status,400);assert.equal(calls.filter(x=>x.includes('openai')).length,beforeBlank);let result=await handler(request());assert.equal(result.status,200);assert.deepEqual((await result.json()).estimate,estimate);
answer={...estimate,low_kcal:800};assert.equal((await handler(request())).status,422);
answer={...estimate,energy_kcal:null};assert.equal((await handler(request())).status,422);
answer=estimate;aiStatus=429;assert.equal((await handler(request())).status,502);
for(const [status,payload,expected] of [[401,{code:'invalid_api_key',message:'do not expose secret'},'rejected the API key'],[429,{code:'insufficient_quota'},'billing or usage limit'],[404,{code:'model_not_found'},'model is unavailable'],[400,{code:'invalid_request_error'},'rejected the analysis request'],[403,{code:'forbidden'},'denied this request']]){aiStatus=status;providerError=payload;const r=await handler(request());assert.equal(r.status,502);const body=await r.json();assert.ok(body.error.includes(expected));assert.ok(!body.error.includes('do not expose secret'))}
console.log('PASS backend authentication, origin, missing key, invalid image, limits, valid response, invalid estimates and provider failure');
