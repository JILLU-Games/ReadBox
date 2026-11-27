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
