import assert from "node:assert/strict";
import {test} from "node:test";
import {randomUUID} from "node:crypto";
import {mkdtemp,rm,writeFile,lstat} from "node:fs/promises";
import {spawnSync} from "node:child_process";
import type {SqlQueryExecutor} from "@/core/mailserver/pg-adapter";
import {Client} from "pg";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {verifyAuthTestTarget} from "../../scripts/testing/postgres-target";

test("guarded PostgreSQL Email API: migration, access lifecycle, quotas, isolation, real provisioning and routes",async()=>{
 const target=await verifyAuthTestTarget();
 const root=await mkdtemp(join(tmpdir(),"readbox-email-api-ci-"));
 // The guarded test process alone receives a verified disposable URL. No production target.
 process.env.DATABASE_URL=target.connectionString;
 process.env.AUTH_ENABLED="true";process.env.AUTH_SECRET="disposable-email-api-test-secret-00000000";
 Object.assign(process.env,{DEV_AUTH_MODE:"off",NODE_ENV:"test",TRUST_PROXY_HEADERS:"false"});
 process.env.MAIL_STORAGE_ROOT=join(root,"mail");process.env.ATTACHMENT_STORAGE_ROOT=join(root,"attachments");
 process.env.MAILBOX_PROVISION_LOCK_ROOT=join(root,"locks");
 const {getPrismaClient}=await import("@/core/database/client");
 const {createPrismaSqlExecutor,ensureMailserverDomain,deleteMailserverMailbox,deleteMailserverDomain}=await import("@/core/mailserver/pg-adapter");
 const {configureApiGrant,requestApiAccess,decideApiRequest,issueApiKey,authenticateApiKey,revokeApiKey,disableApiGrant,getApiUserSnapshot}=await import("@/core/email-api/access");
 const {reserveCreation,failCreation,consumeRate,utcDay,digest}=await import("@/core/email-api/usage");
 const {createApiMailbox}=await import("@/core/email-api/service");
 const {createUserSelfMailbox,getMessageDetailForUser}=await import("@/core/messages/service");
 const {apiMailboxConfig}=await import("@/core/email-api/http");
 const domainsRoute=await import("@/app/api/v1/domains/route");
 const mailboxesRoute=await import("@/app/api/v1/mailboxes/route");
 const messagesRoute=await import("@/app/api/v1/mailboxes/[mailboxUuid]/messages/route");
 const detailRoute=await import("@/app/api/v1/mailboxes/[mailboxUuid]/messages/[messageUuid]/route");
 const usageRoute=await import("@/app/api/v1/usage/route");
 const db=getPrismaClient(),sql=createPrismaSqlExecutor(db);
 const suffix=randomUUID().slice(0,8),domainName="email-api-"+suffix+".example.test",foreignName="foreign-"+suffix+".example.test";
 const users:bigint[]=[],domainIds:bigint[]=[];let adminId:bigint|undefined;
 const status=(n:number)=>(e:unknown)=>typeof e==="object"&&e!==null&&"status" in e&&e.status===n;
 const headers=(token:string)=>({authorization:"Bearer "+token});
 const request=(url:string,token:string)=>new Request("https://api.example.test"+url,{headers:headers(token)});
 try{
  const migrations=await db.$queryRaw<{migration_name:string}[]>`SELECT migration_name FROM public."_prisma_migrations" WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`;
  assert.ok(migrations.some(m=>m.migration_name==="20261128000000_email_api_access"));
  const u=await db.user.create({data:{username:"eapi-"+suffix,passwordHash:"synthetic-only",isActive:true,verificationStatus:"verified",passwordResetRequired:false}});users.push(u.id);
  const foreign=await db.user.create({data:{username:"eapi-foreign-"+suffix,passwordHash:"synthetic-only",isActive:true,verificationStatus:"verified",passwordResetRequired:false}});users.push(foreign.id);
  const admin=await db.adminAccount.create({data:{username:"eapi-admin-"+suffix,passwordHash:"synthetic-only",isActive:true,passwordResetRequired:false}});adminId=admin.id;
  const actor={id:admin.id,authSource:"admin_table" as const};
  const domain=await db.domain.create({data:{name:domainName,status:"active",verificationStatus:"verified"}});domainIds.push(domain.id);
  const other=await db.domain.create({data:{name:foreignName,status:"active",verificationStatus:"verified"}});domainIds.push(other.id);
  await ensureMailserverDomain(sql,{domainName,active:true});await ensureMailserverDomain(sql,{domainName:foreignName,active:true});
  const limits={dailyCreateLimit:1,maxApprovedDomains:1,requestsPerMinute:120,domainUuids:[domain.uuid]};
  const scopes=["domains:read","mailboxes:read","mailboxes:create","messages:read","usage:read"];
  assert.equal(await db.apiAccessGrant.count({where:{userId:u.id}}),0);
  await assert.rejects(issueApiKey(db,u.id,{scopes,expiresInDays:1}),status(403));
  const pending=await requestApiAccess(db,u.id,limits);
  await assert.rejects(requestApiAccess(db,u.id,limits),status(409));
  await assert.rejects(configureApiGrant(db,{id:foreign.id,authSource:"user_table"},u.id,limits),status(403));
  await decideApiRequest(db,actor,pending.id,"approved",limits);
  await assert.rejects(decideApiRequest(db,actor,pending.id,"denied"),status(409));
  const a=await issueApiKey(db,u.id,{scopes,expiresInDays:1}),b=await issueApiKey(db,u.id,{scopes,expiresInDays:1});
  const stored=await db.apiKey.findUniqueOrThrow({where:{id:a.id}});assert.notEqual(stored.digest,a.token);assert.equal(stored.digest.length,64);
  const snap=await getApiUserSnapshot(db,u.id);assert.doesNotMatch(JSON.stringify(snap),/rb_live_[0-9a-f-]{36}\./);assert.doesNotMatch(JSON.stringify(snap),new RegExp(stored.digest));
  const ia=await authenticateApiKey(db,"Bearer "+a.token,"mailboxes:create"),ib=await authenticateApiKey(db,"Bearer "+b.token,"mailboxes:create");
  const forbiddenDomain={domainUuid:other.uuid,localPart:"forbidden"};
  await assert.rejects(createApiMailbox(db,ia,forbiddenDomain,"forbidden",apiMailboxConfig()),status(403));
  assert.equal((await domainsRoute.GET(request("/api/v1/domains?token=forbidden",a.token))).status,400);
  const domainResponse=await domainsRoute.GET(request("/api/v1/domains",a.token));
  assert.equal(domainResponse.status,200);assert.deepEqual(await domainResponse.json(),{items:[{uuid:domain.uuid,name:domain.name}]});
  assert.equal((await domainsRoute.GET(new Request("https://api.example.test/api/v1/domains",{headers:{cookie:"session=fake"}}))).status,401);
  const post=(token:string,localPart:string,idempotencyKey:string)=>mailboxesRoute.POST(new Request("https://api.example.test/api/v1/mailboxes",{method:"POST",headers:{...headers(token),"content-type":"application/json","idempotency-key":idempotencyKey},body:JSON.stringify({domainUuid:domain.uuid,localPart})}));
  const result=await Promise.all([post(a.token,"one","parallel-one"),post(b.token,"two","parallel-two")]);
  const succeeded=result.filter(x=>x.status===201);assert.equal(succeeded.length,1);
  const denied=result.filter(x=>x.status===429);assert.equal(denied.length,1);assert.ok(denied[0].headers.get("retry-after"));
  const mailbox=await succeeded[0].json() as {uuid:string;emailAddress:string;localPart:string};
  const winningKey=mailbox.localPart==="one"?"parallel-one":"parallel-two";
  const retry=await post(a.token,mailbox.localPart,winningKey);assert.equal(retry.status,200);assert.equal((await retry.json()).uuid,mailbox.uuid);
  await assert.rejects(createApiMailbox(db,ia,{domainUuid:domain.uuid,localPart:"changed"},winningKey,apiMailboxConfig()),status(409));
  const row=await db.mailbox.findUniqueOrThrow({where:{uuid:mailbox.uuid}});assert.equal(await db.mailboxMembership.count({where:{userId:u.id,mailboxId:row.id}}),1);
  const usage=await usageRoute.GET(request("/api/v1/usage",a.token));assert.equal(usage.status,200);const usageJson=await usage.json();assert.equal(usageJson.successful,1);assert.equal(usageJson.reserved,0);assert.equal(usageJson.remaining,0);
  const now=new Date();
  const message=await db.message.create({data:{mailboxId:row.id,sourceFileKey:"new/fixture",sourceSha256:"0".repeat(64),senderAddress:"sender@example.test",subject:"Synthetic message",receivedAt:now,parsedAt:now,textBody:"Synthetic body",sanitizedHtmlBody:"<p>Synthetic body</p>",sizeBytes:BigInt(14)}});
  const ctx={params:Promise.resolve({mailboxUuid:row.uuid,messageUuid:message.uuid})};
  const detail=await detailRoute.GET(request("/api/v1/mailboxes/"+row.uuid+"/messages/"+message.uuid,a.token),ctx);
  assert.equal(detail.status,200);const dto=await detail.json();assert.equal(dto.textBody,"Synthetic body");assert.equal(dto.sanitizedHtmlBody,"<p>Synthetic body</p>");assert.equal(dto.isRead,false);assert.equal(dto.sourceFileKey,undefined);
  assert.equal((await db.message.findUniqueOrThrow({where:{id:message.id}})).isRead,false);
  const list=await messagesRoute.GET(request("/api/v1/mailboxes/"+row.uuid+"/messages",a.token),{params:Promise.resolve({mailboxUuid:row.uuid})});assert.equal(list.status,200);assert.equal((await list.json()).items.length,1);
  await configureApiGrant(db,actor,foreign.id,limits);
  const foreignKey=await issueApiKey(db,foreign.id,{scopes,expiresInDays:1});
  assert.equal((await detailRoute.GET(request("/api/v1/foreign",foreignKey.token),ctx)).status,404);
  const foreignList=await mailboxesRoute.GET(request("/api/v1/mailboxes",foreignKey.token));assert.equal(foreignList.status,200);assert.deepEqual((await foreignList.json()).items,[]);
  assert.equal((await messagesRoute.GET(request("/api/v1/foreign",foreignKey.token),{params:Promise.resolve({mailboxUuid:row.uuid})})).status,404);
  await db.userAccessPolicy.upsert({where:{userId:u.id},create:{userId:u.id,autoDeleteEnabled:true,autoDeleteDays:1},update:{autoDeleteEnabled:true,autoDeleteDays:1}});
  await db.message.update({where:{id:message.id},data:{receivedAt:new Date(now.getTime()-3*86400000)}});
  assert.equal((await detailRoute.GET(request("/api/v1/old",a.token),ctx)).status,404);
  await db.message.update({where:{id:message.id},data:{receivedAt:now}});
  const browser=await getMessageDetailForUser(db,{userId:u.id,isAdministrator:false,authSource:"user_table"},row.uuid,message.uuid);assert.ok(browser);assert.equal((await db.message.findUniqueOrThrow({where:{id:message.id}})).isRead,true);
  await db.userAccessPolicy.update({where:{userId:u.id},data:{maxMailboxes:2}});
  await configureApiGrant(db,actor,u.id,{...limits,dailyCreateLimit:10});
  const combined=await Promise.allSettled([createApiMailbox(db,ia,{domainUuid:domain.uuid,localPart:"api-mixed"},"mixed-api",apiMailboxConfig()),createUserSelfMailbox(db,{userId:u.id,isAdministrator:false,authSource:"user_table"},{domainUuid:domain.uuid,localPart:"ui-mixed"},apiMailboxConfig())]);
  assert.equal(await db.mailbox.count({where:{deletedAt:null,memberships:{some:{userId:u.id}}}}),2);
  assert.equal(combined.filter(x=>x.status==="fulfilled"&&("mailbox" in x.value || x.value.ok)).length,1);
  const uncertain=await reserveCreation(db,ia,{domainUuid:domain.uuid,localPart:"uncertain"},"uncertain");if(uncertain.kind!=="reserved")throw new Error("Expected uncertain reservation fixture");
  await failCreation(db,ia,uncertain.id,false);
  await assert.rejects(reserveCreation(db,ib,{domainUuid:domain.uuid,localPart:"uncertain"},"uncertain"),status(409));
  const confirmed=await reserveCreation(db,ia,{domainUuid:domain.uuid,localPart:"retry-safe"},"retry-safe");if(confirmed.kind!=="reserved")throw new Error("Expected confirmed reservation fixture");await failCreation(db,ia,confirmed.id,true);
  const readmit=await reserveCreation(db,ib,{domainUuid:domain.uuid,localPart:"retry-safe"},"retry-safe");if(readmit.kind!=="reserved")throw new Error("Expected retry reservation fixture");await failCreation(db,ib,readmit.id,true);
  assert.ok((await db.apiUsageDay.findUniqueOrThrow({where:{userId_day:{userId:u.id,day:utcDay(new Date())}}})).reserved>=1);
  const rateBucket="fixture:"+suffix;await consumeRate(db,rateBucket,1);await assert.rejects(consumeRate(db,rateBucket,1),status(429));await db.apiRateBucket.update({where:{bucket:rateBucket},data:{windowStart:new Date(Date.now()-120000)}});await consumeRate(db,rateBucket,1);await db.apiRateBucket.delete({where:{bucket:rateBucket}});
  const readOnly=await issueApiKey(db,u.id,{scopes:["messages:read"],expiresInDays:1});assert.equal((await mailboxesRoute.GET(request("/api/v1/mailboxes",readOnly.token))).status,403);
  await db.user.update({where:{id:u.id},data:{verificationStatus:"pending_approval"}});assert.equal((await domainsRoute.GET(request("/api/v1/domains",a.token))).status,403);
  await db.user.update({where:{id:u.id},data:{verificationStatus:"verified",passwordResetRequired:true}});assert.equal((await domainsRoute.GET(request("/api/v1/domains",a.token))).status,403);
  await db.user.update({where:{id:u.id},data:{passwordResetRequired:false,isActive:false}});assert.equal((await domainsRoute.GET(request("/api/v1/domains",a.token))).status,403);
  await db.user.update({where:{id:u.id},data:{isActive:true}});
  const expired=await issueApiKey(db,u.id,{scopes,expiresInDays:1});await db.apiKey.update({where:{id:expired.id},data:{expiresAt:new Date(0)}});assert.equal((await domainsRoute.GET(request("/api/v1/domains",expired.token))).status,401);
  await db.domain.update({where:{id:domain.id},data:{verificationStatus:"pending"}});assert.deepEqual(await (await domainsRoute.GET(request("/api/v1/domains",a.token))).json(),{items:[]});assert.equal((await detailRoute.GET(request("/api/v1/x",a.token),ctx)).status,404);
  await db.domain.update({where:{id:domain.id},data:{verificationStatus:"verified"}});
  const rotated=await issueApiKey(db,u.id,{scopes,expiresInDays:1},a.id);
  assert.equal((await domainsRoute.GET(request("/api/v1/domains",a.token))).status,401);
  await revokeApiKey(db,u.id,b.id);assert.equal((await domainsRoute.GET(request("/api/v1/domains",b.token))).status,401);
  await disableApiGrant(db,actor,u.id,"revoked");assert.equal((await domainsRoute.GET(request("/api/v1/domains",rotated.token))).status,401);
  await configureApiGrant(db,actor,u.id,limits);assert.equal((await domainsRoute.GET(request("/api/v1/domains",rotated.token))).status,401);
  const newKey=await issueApiKey(db,u.id,{scopes,expiresInDays:1});assert.equal((await domainsRoute.GET(request("/api/v1/domains",newKey.token))).status,200);
  // A01: direct database constraints, fresh permissions, durable quotas and fault paths.
  const active=await authenticateApiKey(db,"Bearer "+newKey.token,"mailboxes:create");
  const grant=await db.apiAccessGrant.findUniqueOrThrow({where:{userId:u.id}});
  const today=utcDay(new Date()), yesterday=new Date(today.getTime()-86400000);
  const raw=new Client({connectionString:target.connectionString,connectionTimeoutMillis:3000});
  await raw.connect();
  const rejectSql=async(statement:string,values:unknown[],code:string)=>{
   await assert.rejects(raw.query(statement,values),(e:unknown)=>typeof e==="object"&&e!==null&&"code" in e&&e.code===code,"Expected PostgreSQL constraint "+code);
  };
  try {
   await rejectSql("UPDATE public.api_access_grants SET daily_create_limit=-1 WHERE id=$1",[grant.id.toString()],"23514");
   await rejectSql("UPDATE public.api_access_grants SET status='invalid' WHERE id=$1",[grant.id.toString()],"23514");
   await rejectSql("UPDATE public.api_access_grants SET requests_per_minute=0 WHERE id=$1",[grant.id.toString()],"23514");
   await rejectSql("UPDATE public.api_keys SET user_id=$1 WHERE id=$2",[foreign.id.toString(),newKey.id],"23503");
   await rejectSql("UPDATE public.api_keys SET scopes=ARRAY['admin']::text[] WHERE id=$1",[newKey.id],"23514");
   await rejectSql("UPDATE public.api_keys SET digest='bad' WHERE id=$1",[newKey.id],"23514");
   await rejectSql("INSERT INTO public.api_domain_grants(grant_id,domain_id) VALUES($1,$2)",[grant.id.toString(),domain.id.toString()],"23505");
   await rejectSql("UPDATE public.api_usage_days SET reserved=-1 WHERE user_id=$1 AND day=$2::date",[u.id.toString(),today.toISOString().slice(0,10)],"23514");
   const requestId=randomUUID();
   await rejectSql("INSERT INTO public.api_access_requests(id,user_id,status,requested_daily_limit,requested_domain_count,requested_domain_uuids,requested_requests_per_minute) VALUES($1,$2,'approved',1,1,ARRAY[]::uuid[],1)",[requestId,u.id.toString()],"23514");
   const pending2=await requestApiAccess(db,u.id,limits);
   await rejectSql("INSERT INTO public.api_access_requests(id,user_id,requested_daily_limit,requested_domain_count,requested_domain_uuids,requested_requests_per_minute) VALUES($1,$2,1,1,ARRAY[]::uuid[],1)",[requestId,u.id.toString()],"23505");
   await decideApiRequest(db,actor,pending2.id,"denied");
   await rejectSql("UPDATE public.api_create_operations SET status='succeeded',mailbox_uuid=NULL WHERE user_id=$1 AND idempotency_digest=$2",[u.id.toString(),digest("uncertain")],"23514");
   await rejectSql("INSERT INTO public.api_rate_buckets(bucket,window_start,count,expires_at) VALUES('a01-invalid',now(),0,now())",[],"23514");
  } finally {await raw.end();}
  console.log("EMAIL_API_A01_SQL_CONSTRAINTS_PASS");

  await db.administratorProfile.create({data:{userId:u.id}});
  assert.equal((await domainsRoute.GET(request("/api/v1/domains",newKey.token))).status,403);
  await db.administratorProfile.delete({where:{userId:u.id}});
  await db.userAccessPolicy.update({where:{userId:u.id},data:{allowedDomainUuids:[other.uuid]}});
  assert.deepEqual(await (await domainsRoute.GET(request("/api/v1/domains",newKey.token))).json(),{items:[]});
  assert.equal((await detailRoute.GET(request("/api/v1/message",newKey.token),ctx)).status,404);
  await assert.rejects(createApiMailbox(db,active,{domainUuid:domain.uuid,localPart:"narrowed"},"narrowed",apiMailboxConfig()),status(403));
  await db.userAccessPolicy.update({where:{userId:u.id},data:{allowedDomainUuids:[]}});
  const global=await db.userControlSettings.findFirst({orderBy:{id:"asc"}});
  const policy=global?await db.userControlSettings.update({where:{id:global.id},data:{allowedDomainUuids:[other.uuid]}}):await db.userControlSettings.create({data:{allowedDomainUuids:[other.uuid]}});
  try {assert.deepEqual(await (await domainsRoute.GET(request("/api/v1/domains",newKey.token))).json(),{items:[]});}
  finally {if(global)await db.userControlSettings.update({where:{id:policy.id},data:{allowedDomainUuids:global.allowedDomainUuids as string[]}});else await db.userControlSettings.delete({where:{id:policy.id}});}
  await configureApiGrant(db,actor,u.id,{...limits,domainUuids:[]});
  assert.deepEqual(await (await domainsRoute.GET(request("/api/v1/domains",newKey.token))).json(),{items:[]});
  await assert.rejects(createApiMailbox(db,active,{domainUuid:domain.uuid,localPart:"empty"},"empty",apiMailboxConfig()),status(403));
  await configureApiGrant(db,actor,u.id,{...limits,dailyCreateLimit:100});
  await db.userAccessPolicy.update({where:{userId:u.id},data:{maxMailboxes:100}});
  console.log("EMAIL_API_A01_DYNAMIC_PERMISSIONS_PASS");

  const second=await db.mailbox.findFirstOrThrow({where:{id:{not:row.id},domainId:domain.id,memberships:{some:{userId:u.id}}}});
  const counters=await db.mailbox.findUniqueOrThrow({where:{id:row.id},select:{totalMessages:true,unreadMessages:true,lastReceivedAt:true}});
  await db.message.update({where:{id:message.id},data:{isRead:false}});
  assert.equal((await detailRoute.GET(request("/api/v1/message",newKey.token),ctx)).status,200);
  assert.deepEqual(await db.mailbox.findUniqueOrThrow({where:{id:row.id},select:{totalMessages:true,unreadMessages:true,lastReceivedAt:true}}),counters);
  assert.equal((await db.message.findUniqueOrThrow({where:{id:message.id}})).isRead,false);
  assert.equal((await detailRoute.GET(request("/api/v1/message",newKey.token),{params:Promise.resolve({mailboxUuid:second.uuid,messageUuid:message.uuid})})).status,404);
  await db.message.update({where:{id:message.id},data:{deletedAt:new Date()}});
  assert.equal((await detailRoute.GET(request("/api/v1/message",newKey.token),ctx)).status,404);
  assert.deepEqual((await (await messagesRoute.GET(request("/api/v1/messages",newKey.token),{params:Promise.resolve({mailboxUuid:row.uuid})})).json()).items,[]);
  await db.message.update({where:{id:message.id},data:{deletedAt:null}});
  await db.mailbox.update({where:{id:row.id},data:{deletedAt:new Date()}});
  assert.equal((await detailRoute.GET(request("/api/v1/message",newKey.token),ctx)).status,404);
  assert.equal((await messagesRoute.GET(request("/api/v1/messages",newKey.token),{params:Promise.resolve({mailboxUuid:row.uuid})})).status,404);
  await db.mailbox.update({where:{id:row.id},data:{deletedAt:null}});
  console.log("EMAIL_API_A01_MESSAGE_NEGATIVES_PASS");

  const getOp=(key:string)=>db.apiCreateOperation.findUniqueOrThrow({where:{userId_idempotencyDigest:{userId:u.id,idempotencyDigest:digest(key)}}});
  const config=apiMailboxConfig();
  const input=(localPart:string)=>({domainUuid:domain.uuid,localPart});
  const create=(localPart:string,key:string,options:{sqlExecutor?:SqlQueryExecutor}={},cfg=config)=>createApiMailbox(db,active,input(localPart),key,cfg,options);
  const beforeDuplicate=await db.apiUsageDay.findUniqueOrThrow({where:{userId_day:{userId:u.id,day:today}}});
  await assert.rejects(create(mailbox.localPart,"a01-duplicate"),status(409));
  assert.equal((await getOp("a01-duplicate")).status,"failed");
  assert.deepEqual(await db.apiUsageDay.findUniqueOrThrow({where:{userId_day:{userId:u.id,day:today}}}),beforeDuplicate);
  const fileRoot=join(root,"file-instead-of-directory");
  await writeFile(fileRoot,"fixture");
  await assert.rejects(create("fs-fault","a01-fs",{}, {...config,mailStorageRoot:fileRoot}),status(503));
  assert.equal((await getOp("a01-fs")).status,"uncertain");
  assert.equal(await db.mailbox.count({where:{domainId:domain.id,localPart:"fs-fault"}}),0);

  // Simulate disappearance after the mailserver write and before app transaction owner check.
  const ownerLost:SqlQueryExecutor={async query<TRow>(statement:string,params?:readonly unknown[],signal?:AbortSignal){
   const result=await sql.query<TRow>(statement,params,signal);
   if(statement.startsWith("INSERT INTO")&&statement.includes('"mailboxes"'))await db.user.update({where:{id:u.id},data:{isActive:false}});
   return result;
  }};
  try {
   await assert.rejects(create("owner-lost","a01-owner",{sqlExecutor:ownerLost}),status(503));
   assert.equal((await getOp("a01-owner")).status,"failed");
   assert.equal(await db.mailbox.count({where:{domainId:domain.id,localPart:"owner-lost"}}),0);
   assert.equal((await sql.query('SELECT 1 FROM mailserver.mailboxes WHERE email=$1',["owner-lost@"+domainName])).rows.length,0);
   await assert.rejects(lstat(join(config.mailStorageRoot,domainName,"owner-lost")),{code:"ENOENT"});
  } finally {await db.user.update({where:{id:u.id},data:{isActive:true}});}

  const lostRemoteReply:SqlQueryExecutor={async query<TRow>(statement:string,params?:readonly unknown[],signal?:AbortSignal){
   const result=await sql.query<TRow>(statement,params,signal);
   if(statement.startsWith("INSERT INTO")&&statement.includes('"mailboxes"'))throw new Error("synthetic remote commit response lost");
   return result;
  }};
  await assert.rejects(create("lost-reply","a01-lost-reply",{sqlExecutor:lostRemoteReply}),status(503));
  assert.equal((await getOp("a01-lost-reply")).status,"uncertain");
  assert.equal(await db.mailbox.count({where:{domainId:domain.id,localPart:"lost-reply"}}),0);
  assert.equal((await sql.query('SELECT 1 FROM mailserver.mailboxes WHERE email=$1',["lost-reply@"+domainName])).rows.length,1);
  await assert.rejects(create("lost-reply","a01-lost-reply"),status(409));
  await deleteMailserverMailbox(sql,{email:"lost-reply@"+domainName});

  // SQL trigger injects app-transaction rollback only for this fixture address.
  const faultEmail="tx-fault@"+domainName;
  await db.$executeRawUnsafe("CREATE FUNCTION public.eapi_a01_fixture_reject() RETURNS trigger LANGUAGE plpgsql AS $fixture$ BEGIN IF NEW.local_part = 'tx-fault' THEN RAISE EXCEPTION 'synthetic transaction failure'; END IF; RETURN NEW; END; $fixture$");
  await db.$executeRawUnsafe("CREATE TRIGGER eapi_a01_fixture_reject BEFORE INSERT ON public.mailboxes FOR EACH ROW EXECUTE FUNCTION public.eapi_a01_fixture_reject()");
  try {
   await assert.rejects(create("tx-fault","a01-tx-fault"),status(503));
   assert.equal((await getOp("a01-tx-fault")).status,"failed");
   assert.equal((await sql.query('SELECT 1 FROM mailserver.mailboxes WHERE email=$1',[faultEmail])).rows.length,0);
   await assert.rejects(lstat(join(config.mailStorageRoot,domainName,"tx-fault")),{code:"ENOENT"});
   const rollbackFault:SqlQueryExecutor={async query<TRow>(statement:string,params?:readonly unknown[],signal?:AbortSignal){
    if(statement.startsWith("DELETE FROM")&&statement.includes('"mailboxes"'))throw new Error("synthetic rollback failure");
    return sql.query<TRow>(statement,params,signal);
   }};
   await assert.rejects(create("tx-fault","a01-rollback-fault",{sqlExecutor:rollbackFault}),status(503));
   assert.equal((await getOp("a01-rollback-fault")).status,"uncertain");
   assert.equal((await sql.query('SELECT 1 FROM mailserver.mailboxes WHERE email=$1',[faultEmail])).rows.length,1);
   await deleteMailserverMailbox(sql,{email:faultEmail});
  } finally {
   await db.$executeRawUnsafe("DROP TRIGGER eapi_a01_fixture_reject ON public.mailboxes");
   await db.$executeRawUnsafe("DROP FUNCTION public.eapi_a01_fixture_reject()");
  }
  // Simulate loss of the application transaction reply after a real committed transaction.
  let transactionCount=0;
  const replyLostDb=new Proxy(db,{get(target,property){
   if(property==="$transaction")return async (callback:Parameters<typeof db.$transaction>[0],...args:unknown[])=>{
    transactionCount++;
    const current=transactionCount;
    const result=await Reflect.apply(target.$transaction,target,[callback,...args]);
    if(current===2)throw new Error("synthetic committed application reply lost");
    return result;
   };
   const value=Reflect.get(target,property,target);
   return typeof value==="function"?value.bind(target):value;
  }});
  await assert.rejects(createApiMailbox(replyLostDb,active,input("app-reply"),"a01-app-reply",config),status(503));
  const appReply=await getOp("a01-app-reply");
  assert.equal(appReply.status,"succeeded");
  const recovered=await create("app-reply","a01-app-reply");
  assert.equal(recovered.replay,true);
  assert.equal(recovered.mailbox.uuid,appReply.mailboxUuid);
  assert.equal((await sql.query('SELECT 1 FROM mailserver.mailboxes WHERE email=$1',["app-reply@"+domainName])).rows.length,1);
  console.log("EMAIL_API_A01_PROVISION_FAULTS_PASS");

  await db.apiUsageDay.create({data:{userId:u.id,day:yesterday,successful:100,reserved:1}});
  const beforeToday=await db.apiUsageDay.findUniqueOrThrow({where:{userId_day:{userId:u.id,day:today}}});
  const todayReservation=await reserveCreation(db,active,input("day-rollover"),"a01-rollover");
  if(todayReservation.kind!=="reserved")throw new Error("Expected fresh day reservation");
  assert.equal(todayReservation.day.toISOString(),today.toISOString());
  assert.equal((await db.apiUsageDay.findUniqueOrThrow({where:{userId_day:{userId:u.id,day:yesterday}}})).successful,100);
  assert.equal((await db.apiUsageDay.findUniqueOrThrow({where:{userId_day:{userId:u.id,day:today}}})).reserved,beforeToday.reserved+1);
  await failCreation(db,active,todayReservation.id,true);

  // Real process termination after durable admission, before provisioning. No raw key passed.
  const crashEnvironment:NodeJS.ProcessEnv={...process.env,A01_USER:u.id.toString(),A01_GRANT:active.grantId.toString(),A01_KEY_ID:active.keyId,A01_DOMAIN:domain.uuid};
  delete crashEnvironment.DATABASE_URL;
  const child=spawnSync(process.execPath,["--conditions=react-server","--import","tsx","--input-type=module","-e",
    'const load=async(p)=>{const m=await import(p);return m.default??m;};const {verifyAuthTestTarget}=await load("./scripts/testing/postgres-target.ts");const target=await verifyAuthTestTarget();process.env.DATABASE_URL=target.connectionString;const {getPrismaClient}=await load("./src/core/database/client.ts");const {reserveCreation}=await load("./src/core/email-api/usage.ts");const x=await reserveCreation(getPrismaClient(),{userId:BigInt(process.env.A01_USER),grantId:BigInt(process.env.A01_GRANT),keyId:process.env.A01_KEY_ID,scope:"mailboxes:create"},{domainUuid:process.env.A01_DOMAIN,localPart:"crash-fixture"},"a01-crash");if(x.kind!=="reserved")process.exit(2);process.kill(process.pid,"SIGKILL");'
  ],{env:crashEnvironment,encoding:"utf8",timeout:20000});
  assert.equal(child.error,undefined);assert.equal(child.signal,"SIGKILL");
  assert.equal((await getOp("a01-crash")).status,"pending");
  await assert.rejects(create("crash-fixture","a01-crash"),status(409));
  assert.equal(await db.mailbox.count({where:{domainId:domain.id,localPart:"crash-fixture"}}),0);
  console.log("EMAIL_API_A01_DURABLE_QUOTA_CRASH_PASS");

  const another=await issueApiKey(db,u.id,{scopes,expiresInDays:1});
  await configureApiGrant(db,actor,u.id,{...limits,dailyCreateLimit:100,requestsPerMinute:1});
  // Fill the next minute boundary deterministically: fixture window from DB clock,
  // avoid a race across a natural minute rollover by retrying neither test nor request.
  const [clock]=await db.$queryRaw<{now:Date}[]>`SELECT clock_timestamp() AS now`;
  if(clock.now.getUTCSeconds()>=57) await new Promise(resolve=>setTimeout(resolve,(61-clock.now.getUTCSeconds())*1000));
  await db.apiRateBucket.deleteMany({where:{bucket:"user:"+u.id.toString()}});
  const rates=await Promise.all([domainsRoute.GET(request("/api/v1/domains",newKey.token)),domainsRoute.GET(request("/api/v1/domains",another.token))]);
  assert.deepEqual(rates.map(r=>r.status).sort(),[200,429]);
  await db.$executeRaw`INSERT INTO public.api_rate_buckets(bucket,window_start,count,expires_at) VALUES('pre:unknown',date_trunc('minute',clock_timestamp()),1200,date_trunc('minute',clock_timestamp())+interval '2 minutes') ON CONFLICT(bucket) DO UPDATE SET window_start=EXCLUDED.window_start,count=1200,expires_at=EXCLUDED.expires_at`;
  const blocked=await domainsRoute.GET(new Request("https://api.example.test/api/v1/domains",{headers:{authorization:"Bearer invalid"}}));
  assert.equal(blocked.status,429);
  await db.apiRateBucket.deleteMany({where:{bucket:{in:["pre:unknown","user:"+u.id.toString()]}}});
  console.log("EMAIL_API_A01_RATE_BOUNDARY_PASS");
  const audit=await db.auditLog.findMany({where:{targetType:"email_api",targetIdentifier:u.id.toString()},select:{details:true}});
  assert.ok(audit.length>=6);assert.doesNotMatch(JSON.stringify(audit),new RegExp(stored.digest));assert.doesNotMatch(JSON.stringify(audit),/rb_live_[0-9a-f-]{36}\./);
 }finally{
  // Only this guarded test's synthetic domains/accounts are removed.
  const boxes=await db.mailbox.findMany({where:{domainId:{in:domainIds}},select:{emailAddress:true,id:true}});
  for(const box of boxes)await deleteMailserverMailbox(sql,{email:box.emailAddress}).catch(()=>undefined);
  await db.mailbox.deleteMany({where:{domainId:{in:domainIds}}});
  await db.domain.deleteMany({where:{id:{in:domainIds}}});
  for(const name of [domainName,foreignName])await deleteMailserverDomain(sql,{domainName:name}).catch(()=>undefined);
  await db.user.deleteMany({where:{id:{in:users}}});
  if(adminId!==undefined)await db.adminAccount.delete({where:{id:adminId}});
  await db.$disconnect();await rm(root,{recursive:true,force:true});
 }
});
