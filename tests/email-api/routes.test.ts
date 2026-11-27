import assert from "node:assert/strict";
import {test} from "node:test";
import {apiFailure,isSecureApiTransport,readApiJson,methodNotAllowed} from "@/core/email-api/http";
import {ApiError,MAX_JSON_BYTES} from "@/core/email-api/contracts";
test("HTTPS transport requires direct HTTPS or explicitly trusted forwarded protocol",()=>{
 assert.equal(isSecureApiTransport(new Request("https://example.test"),false),true);
 const request=new Request("http://example.test",{headers:{"x-forwarded-proto":"https"}});
 assert.equal(isSecureApiTransport(request,false),false);assert.equal(isSecureApiTransport(request,true),true);
 assert.equal(isSecureApiTransport(new Request("http://example.test",{headers:{"x-forwarded-proto":"https,http"}}),true),false);
});
test("safe error envelopes, no-store, no raw error, retry-after",async()=>{
 const a=apiFailure(new Error("internal secret /private/path"),"request-test");assert.equal(a.status,503);assert.equal(a.headers.get("cache-control"),"private, no-store");assert.equal(a.headers.get("x-content-type-options"),"nosniff");assert.doesNotMatch(await a.text(),/secret|private\/path/);
 const b=apiFailure(new ApiError(429,"rate_limited","Request rate limit reached.",60));assert.equal(b.headers.get("retry-after"),"60");
 assert.equal(methodNotAllowed().status,405);
});
test("bounded streaming JSON and strict content-type",async()=>{
 const req=(body:string,headers:Record<string,string>={"content-type":"application/json"})=>new Request("https://example.test",{method:"POST",body,headers});
 assert.deepEqual(await readApiJson(req('{"x":1}')),{x:1});
 await assert.rejects(readApiJson(req("{")), {status:400});
 await assert.rejects(readApiJson(req("{}",{"content-type":"text/plain"})),{status:415});
 await assert.rejects(readApiJson(req("x".repeat(MAX_JSON_BYTES+1))),{status:413});
 await assert.rejects(readApiJson(req("{}",{"content-type":"application/json","content-length":String(MAX_JSON_BYTES+1)})),{status:413});
});

test("all actual unsupported route methods return safe 405 responses",async()=>{
 const routes = [
  await import("@/app/api/v1/domains/route"),
  await import("@/app/api/v1/mailboxes/route"),
  await import("@/app/api/v1/mailboxes/[mailboxUuid]/messages/route"),
  await import("@/app/api/v1/mailboxes/[mailboxUuid]/messages/[messageUuid]/route"),
  await import("@/app/api/v1/usage/route"),
 ];
 for(const [i,route] of routes.entries()){
  const methods=["HEAD","OPTIONS","PUT","PATCH","DELETE",...(i===1?[]:["POST"])];
  for(const method of methods){
   const fn=(route as unknown as Record<string,()=>Response>)[method];
   assert.equal(typeof fn,"function",method);
   const response=await fn!();
   assert.equal(response.status,405);
   assert.equal(response.headers.get("cache-control"),"private, no-store");
   assert.equal((await response.json()).error.code,"method_not_allowed");
  }
 }
});
test("actual route denies no database and dev demo/bypass in separate processes",async()=>{
 const {spawnSync}=await import("node:child_process");
 for(const mode of ["off","demo","bypass"]){
  const environment:NodeJS.ProcessEnv={...process.env,AUTH_ENABLED:"true",AUTH_SECRET:"synthetic-fixture-only-0000000000000",NODE_ENV:"development",DEV_AUTH_MODE:mode};
  // No live endpoint: dummy URL is deliberately nonconnectable; guard must reject before DB use.
  delete environment.DATABASE_URL;
  if(mode!=="off")environment.DATABASE_URL="postgresql://fixture:fixture@127.0.0.1:1/fixture";
  const result=spawnSync(process.execPath,["--conditions=react-server","--import","tsx","--input-type=module","-e",
   'const m=await import("./src/app/api/v1/domains/route.ts");const {GET}=m.GET?m:m.default;const r=await GET(new Request("https://api.example.test/api/v1/domains"));if(r.status!==503|| (await r.json()).error.code!=="unavailable")process.exit(2);'
  ],{env:environment,encoding:"utf8",timeout:15000});
  assert.equal(result.error,undefined);
  assert.equal(result.status,0,"isolated runtime guard: "+mode);
 }
});
