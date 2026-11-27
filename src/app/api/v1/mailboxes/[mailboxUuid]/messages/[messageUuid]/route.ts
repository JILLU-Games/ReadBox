import {methodNotAllowed,runApi} from "@/core/email-api/http";
import {readApiMessage} from "@/core/email-api/service";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(request:Request,context:{params:Promise<{mailboxUuid:string;messageUuid:string}>}){return runApi(request,"messages:read",async(db,identity)=>{const p=await context.params;return {data:await readApiMessage(db,identity,p.mailboxUuid,p.messageUuid)};});}
export function HEAD(){return methodNotAllowed();}
export function OPTIONS(){return methodNotAllowed();}
export function PUT(){return methodNotAllowed();}
export function PATCH(){return methodNotAllowed();}
export function DELETE(){return methodNotAllowed();}
export function POST(){return methodNotAllowed();}
