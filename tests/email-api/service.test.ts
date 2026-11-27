import assert from "node:assert/strict";
import {test} from "node:test";
import {parseMailboxInput,parseIdempotencyKey,parsePagination,ApiError} from "@/core/email-api/contracts";
import {utcDay,nextDay,preAuthBucket,digest} from "@/core/email-api/usage";
import {getReadOnlyMessageForApi} from "@/core/messages/service";
import {generateApiKey} from "@/core/email-api/access";
import {createApiMailbox,listApiDomains,readApiMessage} from "@/core/email-api/service";
test("normalized mailbox input rejects reserved names, path traversal and foreign owner fields",()=>{
 const domainUuid=generateApiKey().id;
 assert.deepEqual(parseMailboxInput({domainUuid,localPart:"Example.01"}),{domainUuid,localPart:"example.01"});
 for(const raw of [{domainUuid,localPart:"admin"},{domainUuid,localPart:"../x"},{domainUuid,localPart:"x",assignedUserIds:["2"]},{localPart:"x"},{domainUuid:"wrong",localPart:"x"}])assert.throws(()=>parseMailboxInput(raw),ApiError);
 for(const value of [null,"","x y","x".repeat(129)])assert.throws(()=>parseIdempotencyKey(value),ApiError);
});
test("pagination, UTC day rollover and bounded pre-auth bucket",()=>{
 assert.deepEqual(parsePagination(new URL("https://example.test/?page=2&pageSize=100")),{page:2,pageSize:100});
 for(const query of ["page=-1","page=1.5","pageSize=101","page=1&page=2","token=secret"])assert.throws(()=>parsePagination(new URL("https://example.test/?"+query)),ApiError);
 const day=utcDay(new Date("2026-11-27T23:59:59.999Z"));assert.equal(day.toISOString(),"2026-11-27T00:00:00.000Z");assert.equal(nextDay(day).toISOString(),"2026-11-28T00:00:00.000Z");
 const slots=new Set(Array.from({length:5000},(_,i)=>preAuthBucket("192.0.2."+i)));assert.ok(slots.size<=1024);assert.equal(preAuthBucket(null),"pre:unknown");assert.equal(digest("abc").length,64);
});
test("API service cannot be called with a different scope or administrator projection",async()=>{
 const id={userId:BigInt(1),grantId:BigInt(2),keyId:generateApiKey().id,scope:"usage:read" as const};
 await assert.rejects(listApiDomains({} as never,id),{status:403});
 await assert.rejects(readApiMessage({} as never,id,"x","y"),{status:403});
 await assert.rejects(createApiMailbox({} as never,id,{domainUuid:"x",localPart:"x"},"x",{} as never),{status:403});
 assert.equal(await getReadOnlyMessageForApi({} as never,{userId:BigInt(1),isAdministrator:true,apiAllowedDomainUuids:[]},generateApiKey().id,generateApiKey().id),null);
});

test("API pagination and mailbox validation retain strict boundary for large and repeated inputs",()=>{
 for(const query of ["page=1000000","pageSize=001","pageSize=1&pageSize=2","page=0","pageSize=0"])assert.throws(()=>parsePagination(new URL("https://example.test/?"+query)),ApiError);
 const domainUuid=generateApiKey().id;
 for(const localPart of ["a".repeat(65),"a..b","a/b","postmaster","abuse"])assert.throws(()=>parseMailboxInput({domainUuid,localPart}),ApiError);
});
