import {methodNotAllowed,runApi} from "@/core/email-api/http";
import {parsePagination} from "@/core/email-api/contracts";
import {listApiMessages} from "@/core/email-api/service";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(request:Request,context:{params:Promise<{mailboxUuid:string}>}){return runApi(request,"messages:read",async(db,identity)=>({data:await listApiMessages(db,identity,(await context.params).mailboxUuid,parsePagination(new URL(request.url)))}));}
export function HEAD(){return methodNotAllowed();}
export function OPTIONS(){return methodNotAllowed();}
export function PUT(){return methodNotAllowed();}
export function PATCH(){return methodNotAllowed();}
export function DELETE(){return methodNotAllowed();}
export function POST(){return methodNotAllowed();}
