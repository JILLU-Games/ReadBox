import assert from "node:assert/strict";
import {test} from "node:test";
import {generateApiKey,parseBearer,verifyDigest,authenticateApiKey} from "@/core/email-api/access";
import {ApiError,grantInput,keyInput,requestInput} from "@/core/email-api/contracts";
import {getUserControlSettings,getUserExtendedPolicy,DEFAULT_USER_CONTROL_SETTINGS} from "@/core/accounts/user-control-policy";
import {sanitizeAuditDetails} from "@/core/audit/record";
const status=(expected:number)=>(error:unknown)=>error instanceof ApiError&&error.status===expected;
test("key format, entropy length, hash-only comparison and invalid bearer",()=>{
 const a=generateApiKey(),b=generateApiKey();assert.notEqual(a.token,b.token);assert.equal(a.digest.length,64);assert.equal(parseBearer("Bearer "+a.token).id,a.id);assert.equal(verifyDigest(a.token,a.digest),true);assert.equal(verifyDigest(b.token,a.digest),false);assert.equal(verifyDigest(a.token,"invalid"),false);
 for(const raw of [null,"",a.token,"Basic "+a.token,"Bearer "+a.token+", "+b.token,"Bearer "+a.token+" "])assert.throws(()=>parseBearer(raw),status(401));
 assert.equal(sanitizeAuditDetails({api_key:a.token,apikey:a.token,key_id:a.id}).api_key,"[REDACTED]");
 assert.equal(sanitizeAuditDetails({api_key:a.token,apikey:a.token,key_id:a.id}).key_id,a.id);
});
test("grant/request/key validation denies duplicates, unsafe limits and extra fields",()=>{
 const uuid=generateApiKey().id;
 const grant={dailyCreateLimit:10,maxApprovedDomains:1,requestsPerMinute:30,domainUuids:[uuid]};
 assert.equal(grantInput.safeParse(grant).success,true);
 for(const bad of [{...grant,domainUuids:[uuid,uuid]},{...grant,dailyCreateLimit:10001},{...grant,requestsPerMinute:0},{...grant,admin:true},{...grant,maxApprovedDomains:0}])assert.equal(grantInput.safeParse(bad).success,false);
 assert.equal(requestInput.safeParse({...grant,dailyCreateLimit:0}).success,false);
 assert.equal(keyInput.safeParse({scopes:["messages:read","messages:read"],expiresInDays:1}).success,false);
 assert.equal(keyInput.safeParse({scopes:["admin"],expiresInDays:1}).success,false);
});
test("strict policy failures propagate instead of demo/default fallback",async()=>{
 const failure=async()=>{throw new Error("database failure")};
 const db={userControlSettings:{findFirst:failure},userAccessPolicy:{findUnique:failure}} as never;
 await assert.rejects(getUserControlSettings(db,{strict:true}),/database failure/);
 await assert.rejects(getUserExtendedPolicy(db,BigInt(1),DEFAULT_USER_CONTROL_SETTINGS,{strict:true}),/database failure/);
 await assert.rejects(getUserControlSettings(undefined,{strict:true}));
 const legacy=await getUserControlSettings(db);assert.equal(legacy.defaultMaxMailboxes,DEFAULT_USER_CONTROL_SETTINGS.defaultMaxMailboxes);
});
test("key lookup rejects wrong digest and absent key without user permission fallback",async()=>{
 const a=generateApiKey(),b=generateApiKey();
 const db={apiKey:{findUnique:async()=>({id:a.id,digest:b.digest})}} as never;
 await assert.rejects(authenticateApiKey(db,"Bearer "+a.token,"usage:read"),status(401));
 await assert.rejects(authenticateApiKey({apiKey:{findUnique:async()=>null}} as never,"Bearer "+a.token,"usage:read"),status(401));
});

test("strict malformed database policy does not silently grant access",async()=>{
 const db={userControlSettings:{findFirst:async()=>({allowedDomainUuids:{bad:true}})},userAccessPolicy:{findUnique:async()=>({allowedDomainUuids:[123]})}} as never;
 await assert.rejects(getUserControlSettings(db,{strict:true}),/Invalid API domain policy/);
 await assert.rejects(getUserExtendedPolicy(db,BigInt(1),DEFAULT_USER_CONTROL_SETTINGS,{strict:true}),/Invalid API domain policy/);
});
