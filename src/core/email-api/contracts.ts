import { z } from "zod";
import { isValidUuid, validateLocalPart } from "@/core/mailboxes/validators";

export const API_SCOPES = ["domains:read", "mailboxes:read", "mailboxes:create", "messages:read", "usage:read"] as const;
export type ApiScope = (typeof API_SCOPES)[number];
export const MAX_JSON_BYTES = 16 * 1024;
export const MAX_ACTIVE_KEYS = 10;
export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string, message: string, readonly retryAfter?: number, readonly resetAt?: string) {
    super(message);
    this.name = "ApiError";
  }
}
export const invalidInput = () => new ApiError(400, "invalid_input", "Invalid request.");
export const invalidKey = () => new ApiError(401, "invalid_key", "A valid API key is required.");
export const forbidden = () => new ApiError(403, "forbidden", "API access is not permitted.");
export const notFound = () => new ApiError(404, "not_found", "Resource not found.");
export const unavailable = () => new ApiError(503, "unavailable", "Service temporarily unavailable.");
export const uuidSchema = z.string().refine(isValidUuid).transform(value => value.trim().toLowerCase());
const domainList = z.array(uuidSchema).max(500).refine(values => new Set(values).size === values.length);
export const grantInput = z.object({
  dailyCreateLimit: z.number().int().min(0).max(10000),
  maxApprovedDomains: z.number().int().min(0).max(500),
  requestsPerMinute: z.number().int().min(1).max(600),
  domainUuids: domainList,
}).strict().refine(value => value.domainUuids.length <= value.maxApprovedDomains);
export const requestInput = z.object({
  dailyCreateLimit: z.number().int().min(1).max(10000),
  maxApprovedDomains: z.number().int().min(1).max(500),
  requestsPerMinute: z.number().int().min(1).max(600),
  domainUuids: domainList,
}).strict().refine(value => value.domainUuids.length <= value.maxApprovedDomains);
export const keyInput = z.object({
  scopes: z.array(z.enum(API_SCOPES)).min(1).max(API_SCOPES.length).refine(values => new Set(values).size === values.length),
  expiresInDays: z.number().int().min(1).max(365),
}).strict();
export const mailboxInput = z.object({domainUuid: uuidSchema, localPart: z.string().min(1).max(64)}).strict();
export function parseMailboxInput(raw: unknown) {
  const parsed = mailboxInput.safeParse(raw);
  if (!parsed.success) throw invalidInput();
  try { return {domainUuid: parsed.data.domainUuid, localPart: validateLocalPart(parsed.data.localPart, {allowReserved: false})}; }
  catch { throw invalidInput(); }
}
export function parseIdempotencyKey(raw: string | null) {
  if (!raw || !/^[A-Za-z0-9._:-]{1,128}$/.test(raw)) throw invalidInput();
  return raw;
}
export function parsePagination(url: URL) {
  const page = url.searchParams.get("page") ?? "1";
  const size = url.searchParams.get("pageSize") ?? "25";
  for (const key of url.searchParams.keys()) if (key !== "page" && key !== "pageSize") throw invalidInput();
  if (url.searchParams.getAll("page").length > 1 || url.searchParams.getAll("pageSize").length > 1 ||
      !/^[1-9][0-9]{0,5}$/.test(page) || !/^[1-9][0-9]{0,2}$/.test(size) || Number(size) > 100) throw invalidInput();
  return {page: Number(page), pageSize: Number(size)};
}
