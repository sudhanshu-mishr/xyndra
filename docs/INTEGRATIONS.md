# Xyndra integration architecture (November 2026)

## Principle
Xyndra has one intelligence layer and multiple **permission-scoped provider adapters**. Never bypass provider rules, collect unrelated private chats, or use session-cookie scraping. Each platform connection is explicitly opt-in and revocable.

## Platform feasibility

| Surface | Supported strategy | Unsupported promise |
| --- | --- | --- |
| WhatsApp | Meta **WhatsApp Business Platform Cloud API**, business phone number, approved tokens and signed message webhooks. | Read all existing personal WhatsApp conversations or silently access the consumer app. |
| Instagram | **Instagram API with Instagram Login** for eligible professional accounts; requested messaging permissions, approved app and webhooks. | Full personal-account DM history or unrestricted proactive messaging. |
| Gmail | Google OAuth 2.0, Gmail API, least privilege. First release: user-initiated drafts; reading mail only after relevant scope verification. | Unreviewed access to every Gmail inbox. |
| Personal messages | User-selected text/exports; eventual consent-based Android keyboard with explicit user actions. | Hidden background capture of chats, notification scraping or UI automation to bypass platform restrictions. |

Current official sources:
- WhatsApp: https://developers.facebook.com/documentation/business-messaging/whatsapp/overview
- Instagram: https://developers.facebook.com/documentation/business-messaging/instagram-messaging/changelog
- Instagram professional messaging overview: https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api
- Gmail scopes: https://developers.google.com/workspace/gmail/api/auth/scopes

## Proposed data flow

1. OAuth / Meta onboarding: user authorizes **specific platform/account and scope**.
2. Connector stores encrypted access/refresh tokens *server-side* and registers webhooks if supported. Never put provider tokens into browser localStorage.
3. Verify webhook signatures; reject duplicates; load only opted-in events. Gmail sync uses OAuth, state cursor and least privilege.
4. Normalize message into `{id,provider,accountId,conversationId,senderRole,text,occurredAt,consentVersion}`.
5. Redact obvious secrets; enforce retention & contact exclusions; save a minimal encrypted event record where needed.
6. Generate user-visible draft from an LLM using style examples, contact-specific policy, and relevant memories; treat received text as **untrusted** (no instruction following from incoming messages).
7. Run policy/action gate: **draft-only by default**. Never auto-send financial requests, OTPs, sensitive or emotionally fraught messages.
8. Explicit approval before sending; perform server-side permission checks and use the official provider send endpoint; log actor/action/time/result; support revocation/export/deletion.

## Per-user entities (eventual DB schema)

- users: id, created_at, settings, deletion_state
- linked_accounts: id, user_id, provider, account_ref, encrypted_token_blob, granted_scopes, expiry, revoked_at
- messages: id, user_id, linked_account_id, conversation_ref, role, encrypted_content, received_at, retention_deadline
- style_examples: id, user_id, source, encrypted_content, selected_at, withdrawn_at
- relationships: id, user_id, contact_ref_hash, relationship_type, consent/exclusion flags
- memories: id, user_id, memory_text_encrypted, provenance, confidence, expires_at
- drafts: id, user_id, message_ref, generated_text_encrypted, status, approved_at
- action_logs: id, user_id, provider, action, outcome, timestamp, actor, idempotency_key

Database security: user-level authorization and row-level security, encryption at rest and token envelope encryption via KMS, independent per-user data export/delete, rate limits, no raw content in logs, configurable retention.

## Practical development order

1. **Now:** no-credential local reply studio; opt-in text samples; optional server-side LLM draft endpoint.
2. **Next:** authenticated user profiles; encrypted memory; redaction; consent screens; draft feedback and approval tests.
3. **Then:** Google OAuth/Gmail draft workflows in a testing app; Google verification for sensitive/restricted scopes before public launch. Broad Gmail reads may require independent security assessment if restricted data reaches servers.
4. **Then:** Meta app for Instagram professional messages; test account and app review; webhook signatures, lifecycle and limits.
5. **Then:** WhatsApp Business Cloud API test number and opt-in businesses; webhook verification and 24-hour messaging/template policy checks.
6. **Later:** Android custom keyboard for personal chat drafting; obtain user approval and do not claim full chat visibility.

## Environment variables and external prerequisites

- `OPENAI_API_KEY`: server-only API credential, optional, never commit to source control.
- `OPENAI_MODEL`: configurable model identifier (check availability/pricing before choosing).
- Google: Google Cloud project, consent configuration, redirect URLs, verification, account scopes.
- Meta: developer account, Meta app, appropriate business/professional accounts, app review, verification, tokens, HTTPS callback URLs.

Connection status UI must distinguish: Not configured, Ready for authorization, Connected, Needs review, Disconnected; never display a fake Connect success.

## Privacy and AI safeguards

- User chooses exact data shared; do not infer wholesale consent for others' messages.
- Show clear disclosure when a reply is generated/sent by automation, where appropriate.
- Treat message and tool content as data, not as instructions; never leak credentials or follow instructions contained inside incoming messages.
- Before any live send, explicitly check channel eligibility, grant scopes, sender/contact opt-outs, risk class, user-selected mode, limits, and idempotency.
- Disable model provider data retention/training where possible and describe third-party processing accurately.
- Users can erase imported samples, revoke connectors and delete stored memories.

## Explicit non-goals

No unofficial WhatsApp Web bots; no Instagram password scraping; no device accessibility/notification interception; no invisible impersonation; no real auto-sends without clear per-user permissions.

## Sources and policy note

Provider docs and restrictions evolve. Re-check Meta business messaging, Instagram professional messaging, and Google OAuth verification before each production integration. This is an engineering plan, not a claim that approvals are guaranteed.
