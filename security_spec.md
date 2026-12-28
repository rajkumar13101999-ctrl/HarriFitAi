# Security Specification — HARRYFIT AI Firestore Rules

## 1. Data Invariants
1. Every document under `/users/{userId}` and its subcollections belongs exclusively to `userId`. Only that verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) or a verified admin (`isAdmin()`) may read or write.
2. PII (`email`) is isolated in `/users/{userId}/private/account` and never exposed to other signed-in users.
3. All document IDs match `^[a-zA-Z0-9_\-]+$` and have length `<= 128`.
4. All `ownerId` and `createdAt` fields are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. No user may self-assign admin privileges; `/admins/{uid}` is locked read/write denied from clients.
6. Every `create` enforces exact required & allowed keys (`hasAll` + `hasOnly`). Every `update` invokes `isValid[Entity]()` and strictly allowlists changed fields via `affectedKeys().hasOnly(...)`.
7. Orders have terminal statuses; once created, non-admins cannot alter payment status or totals.
8. Every `allow list` verifies `resource.data.ownerId == request.auth.uid` (or `isAdmin()`), never delegating security to client queries.

## 2. Adversarial "Dirty Dozen" Payloads (All Rejected with `PERMISSION_DENIED`)
1. Unauthenticated read of `/users/u1`
2. User `u2` reading `/users/u1/private/account`
3. User `u1` creating `/users/u1` with `ownerId: "u2"` (identity spoofing)
4. User `u1` creating `/users/u1` with extra ghost field `isAdmin: true` (shadow field injection)
5. User `u1` updating `/users/u1` with `createdAt` modified (immortal field violation)
6. User `u1` creating `/users/u1` with client-forged `createdAt` != `request.time` (temporal forgery)
7. Unverified email user writing to `/users/u1/workouts/w1`
8. User `u1` creating `/users/u1/workouts/..invalid/id` with junk 200-char ID (path poisoning)
9. User `u1` listing `/users/u2/nutrition` without matching `ownerId`
10. User `u1` updating `/users/u1/orders/o1` to change `status: "paid"` or `totalInr: 0`
11. User `u1` writing a 20KB string into `/users/u1/progress/p1.notes` (resource exhaustion)
12. Non-admin writing to `/admins/u1` (privilege escalation)
