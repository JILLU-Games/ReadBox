import {methodNotAllowed,runApi} from "@/core/email-api/http";
import {listApiDomains} from "@/core/email-api/service";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(request:Request){return runApi(request,"domains:read",async(db,identity)=>({data:{items:await listApiDomains(db,identity)}}));}
export function HEAD(){return methodNotAllowed();}
export function OPTIONS(){return methodNotAllowed();}
export function PUT(){return methodNotAllowed();}
export function PATCH(){return methodNotAllowed();}
export function DELETE(){return methodNotAllowed();}
export function POST(){return methodNotAllowed();}
