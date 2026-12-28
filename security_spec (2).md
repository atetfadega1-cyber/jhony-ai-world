# JHONY AI WORLD — Security Specification

## 1. Data Invariants
1. **Strict Account Isolation**: `/users/{userId}` and all subcollections (`library`, `transactions`, `telegramLinks`) are readable and writable only by the authenticated owner (`request.auth.uid == userId`) with a verified email, or an admin listed in `/admins/{uid}`.
2. **No Self-Assigned Roles or Free Credits**: User profiles must initialize with `planId == 'free'`, `creditsBalance == 120`, and `totalGenerations == 0`. Users cannot inject `role`, `isAdmin`, or shadow keys.
3. **Immutable Audit Ledger**: Records in `/users/{userId}/transactions/{txId}` cannot be updated or deleted by clients.
4. **Validated Subcollection Ownership**: Every `library`, `transaction`, and `telegramLink` document must match `ownerId == userId == request.auth.uid` and require the parent `/users/{userId}` document to exist.
5. **No Giant Base64 Blobs in Firestore**: `mediaUrl` is capped at 1000 characters and `content` is capped at 30000 characters.
6. **Temporal Integrity**: `createdAt` and `updatedAt` must match `request.time` on creation, and `updatedAt` must match `request.time` on updates.
7. **Telegram & Payment Webhooks**: Server-side routes validate shared webhook secrets (`TELEGRAM_WEBHOOK_SECRET`, `PAYMENT_WEBHOOK_SECRET`) using timing-safe comparison and never expose secrets or `GEMINI_API_KEY` to the browser.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Fail `PERMISSION_DENIED`)
1. Unauthenticated read of `/users/userA`.
2. Authenticated `userB` reading `/users/userA/library/item1`.
3. Create `/users/userA` with `planId: "studio"` or `creditsBalance: 999999`.
4. Create `/users/userA` with shadow key `isAdmin: true`.
5. Update `/users/userA` changing `uid` or `createdAt`.
6. Create `/users/userA/library/item1` with spoofed `ownerId: "userB"`.
7. Create `/users/userA/library/bad!id$with*symbols` (fails `isValidId`).
8. Create `/users/userA/library/item1` with `type: "malware"` or `mediaUrl` > 1000 chars.
9. Update `/users/userA/library/item1` changing `prompt` or `creditsUsed` (outside allowed action keys).
10. Update or delete an immutable `/users/userA/transactions/tx1` document.
11. List `/users/userA/library` as `userB` (blocked by `resource.data.ownerId == request.auth.uid`).
12. Create `/users/userA/telegramLinks/link1` with `code: "lowercase"` or `status: "linked"`.
