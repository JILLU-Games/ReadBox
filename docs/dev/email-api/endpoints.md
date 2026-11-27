---
title: "Email API endpoints"
description: "Exact request and response projections"
order: 30
draft: false
---

# Email API endpoints

Base: https://readbox.example.test/api/v1. All require HTTPS and Bearer. Synthetic JSON examples, not live responses.

## GET /domains

List approved domains; scope `domains:read`. No query parameters.  
200 success.

```json
{
  "items": [
    {
      "uuid": "11111111-1111-4111-8111-111111111111",
      "name": "example.test"
    }
  ]
}
```
Active verified approved domains only; no pagination.

## GET /mailboxes

List mailboxes; scope `mailboxes:read`. Query page (1–999999, default 1), pageSize (1–100, default 25); each once, requested page clamped to last page, minimum totalPages 1.  
200 success.

```json
{
  "items": [
    {
      "uuid": "22222222-2222-4222-8222-222222222222",
      "emailAddress": "sample@example.test",
      "localPart": "sample",
      "domainUuid": "11111111-1111-4111-8111-111111111111",
      "domainName": "example.test",
      "status": "active",
      "createdAt": "2026-01-01T12:00:00Z"
    }
  ],
  "page": 1,
  "pageSize": 25,
  "totalCount": 1,
  "totalPages": 1
}
```


## POST /mailboxes

Create or replay mailbox; scope `mailboxes:create`. No query parameters.  
Content-Type application/json; Idempotency-Key required (1–128 ASCII letters/digits/dot/underscore/colon/hyphen); 16 KiB maximum. Only domainUuid/localPart; trimmed lowercase local part 1–64, alphanumeric ends, dot/underscore/hyphen allowed, no consecutive dots or reserved names.

```json
{
  "domainUuid": "11111111-1111-4111-8111-111111111111",
  "localPart": "sample"
}
```

201 new, 200 confirmed replay.

```json
{
  "uuid": "22222222-2222-4222-8222-222222222222",
  "emailAddress": "sample@example.test",
  "localPart": "sample"
}
```


## GET /mailboxes/{mailboxUuid}/messages

List received messages; scope `messages:read`. Query page (1–999999, default 1), pageSize (1–100, default 25); each once, requested page clamped to last page, minimum totalPages 1. mailboxUuid = accessible mailbox UUID. 
200 success.

```json
{
  "items": [
    {
      "uuid": "33333333-3333-4333-8333-333333333333",
      "senderName": "Example",
      "senderAddress": "sender@example.test",
      "subject": "Synthetic message",
      "preview": "Synthetic body",
      "receivedAt": "2026-01-01T12:00:00Z",
      "isRead": false,
      "hasAttachments": false
    }
  ],
  "page": 1,
  "pageSize": 25,
  "totalCount": 1,
  "totalPages": 1
}
```


Message list `receivedAt` can be null. An empty stored subject becomes "(No subject)".

## GET /mailboxes/{mailboxUuid}/messages/{messageUuid}

Read a message; scope `messages:read`. No query parameters. mailboxUuid = accessible mailbox UUID. messageUuid = message UUID within mailbox.
200 success.

```json
{
  "uuid": "33333333-3333-4333-8333-333333333333",
  "senderName": "Example",
  "senderAddress": "sender@example.test",
  "recipientAddresses": [
    "sample@example.test"
  ],
  "ccAddresses": [],
  "subject": "Synthetic message",
  "receivedAt": "2026-01-01T12:00:00Z",
  "textBody": "Synthetic body",
  "sanitizedHtmlBody": "<p>Synthetic body</p>",
  "sizeBytes": "14",
  "isRead": false,
  "hasAttachments": false
}
```
sizeBytes is a decimal string. Detail receivedAt uses the creation timestamp if no received timestamp exists; the original subject may be empty. Reading does not mark read or update mailbox counters. No raw MIME or attachment content.

## GET /usage

Get usage; scope `usage:read`. No query parameters.  
200 success.

```json
{
  "dailyCreateLimit": 100,
  "reserved": 0,
  "successful": 1,
  "remaining": 99,
  "resetAt": "2026-01-02T00:00:00Z",
  "approvedDomains": 1,
  "requestsPerMinute": 60
}
```
approvedDomains is a count, resetAt UTC, remaining clamped at zero.

[Error reference](errors-and-limits.md) · [OpenAPI](openapi.yaml).
