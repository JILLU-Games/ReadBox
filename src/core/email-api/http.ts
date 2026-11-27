import "server-only";
import { randomUUID } from "node:crypto";
import type { PrismaClient } from "@prisma/client";
import { env } from "@/config/env";
import { getPrismaClient } from "@/core/database/client";
import { extractClientIp } from "@/core/auth/proxy-request";
import { authenticateApiKey, recheckIdentity, type ApiIdentity } from "./access";
import { ApiError, invalidInput, MAX_JSON_BYTES, unavailable, type ApiScope } from "./contracts";
import { consumeRate, preAuthBucket } from "./usage";
const headers = {"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"};
export function apiResponse(data: unknown,status=200,requestId:string=randomUUID(),extra:Record<string,string>={}) {
  return Response.json(data,{status,headers:{...headers,"X-Request-ID":requestId,...extra}});
}
export function apiFailure(error:unknown,requestId:string=randomUUID()) {
  const safe=error instanceof ApiError?error:unavailable();
  return apiResponse({error:{code:safe.code,message:safe.message,requestId,...(safe.resetAt?{resetAt:safe.resetAt}:{})}},safe.status,requestId,safe.retryAfter?{"Retry-After":String(safe.retryAfter)}:{});
}
export function methodNotAllowed() { return apiFailure(new ApiError(405,"method_not_allowed","Method not allowed.")); }
export function isSecureApiTransport(request:Request,trustProxy:boolean) {
  return new URL(request.url).protocol==="https:" || (trustProxy && request.headers.get("x-forwarded-proto")?.trim().toLowerCase()==="https");
}
export async function readApiJson(request:Request) {
  if(request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase()!=="application/json") throw new ApiError(415,"unsupported_media_type","JSON is required.");
  const length=request.headers.get("content-length");
  if(length!==null&&(!/^\d+$/.test(length)||Number(length)>MAX_JSON_BYTES)) throw new ApiError(413,"body_too_large","Request body exceeds the limit.");
  if(!request.body) throw invalidInput();
  const reader=request.body.getReader(); let size=0; const chunks:Uint8Array[]=[];
  try {for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_JSON_BYTES){await reader.cancel().catch(()=>undefined);throw new ApiError(413,"body_too_large","Request body exceeds the limit.");}chunks.push(value);}}
  finally {reader.releaseLock();}
  try{return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(Buffer.concat(chunks)));}catch{throw invalidInput();}
}
export async function runApi(request:Request,scope:ApiScope,handler:(db:PrismaClient,identity:ApiIdentity)=>Promise<{data:unknown;status?:number}>) {
  const requestId:string=randomUUID();
  try {
    if(!isSecureApiTransport(request,env.trustProxyHeaders))throw new ApiError(400,"https_required","HTTPS is required.");
    if(!env.databaseUrl||!env.authEnabled||env.devAuthMode!=="off")throw unavailable();
    // Never accept query credentials or unknown query parameters. Pagination only.
    const search=new URL(request.url).searchParams;
    const paginated=request.method==="GET" && (scope==="mailboxes:read" || scope==="messages:read");
    for(const key of search.keys()) if(!paginated || (key!=="page"&&key!=="pageSize")) throw invalidInput();
    const db=getPrismaClient();
    await consumeRate(db,preAuthBucket(extractClientIp(request.headers,{trustProxyHeaders:env.trustProxyHeaders})),1200);
    const identity=await authenticateApiKey(db,request.headers.get("authorization"),scope);
    const grant=await recheckIdentity(db,identity);
    await consumeRate(db,"user:"+identity.userId.toString(),grant.requestsPerMinute);
    await db.apiKey.updateMany({where:{id:identity.keyId,revokedAt:null},data:{lastUsedAt:new Date()}});
    const result=await handler(db,identity);
    return apiResponse(result.data,result.status??200,requestId);
  }catch(error){return apiFailure(error,requestId);}
}
export function apiMailboxConfig(){
  return {mailDomain:env.mailDomain,mailStorageRoot:env.mailStorageRoot,attachmentStorageRoot:env.attachmentStorageRoot,mailboxProvisionLockRoot:env.mailboxProvisionLockRoot,defaultQuotaBytes:env.mailboxDefaultQuotaBytes};
}
