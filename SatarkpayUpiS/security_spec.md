# SatarkPay Firestore Security Specification (Phase 0)

## 1. Data Invariants

1. **PII Isolation & Owner-Only Profiles (`/users/{userId}`)**:
   - Only the authenticated, email-verified user whose `request.auth.uid == userId` may `get`, `create`, `update`, or `delete` their profile document.
   - `list` on `/users` is strictly denied (`if false`) so no user can enumerate accounts or emails.
   - `uid` is immutable after creation (`incoming().uid == existing().uid == userId`), and `createdAt == request.time` on creation and immutable on update.
2. **User-Scoped Analysis History (`/users/{userId}/analyses/{analysisId}`)**:
   - Every saved analysis document lives under `/users/{userId}/analyses/{analysisId}` where `userId == request.auth.uid` and `ownerId == request.auth.uid`.
   - `analysisId` and `userId` must match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars).
   - `red_flags` is strictly bounded to `<= 10` elements (`data.red_flags.size() <= 10`) and verified as a list (with first element type check when non-empty).
   - No client can read, list, create, or delete another user's saved analyses.
3. **Public Masked Community Reports (`/community_reports/{reportId}`)**:
   - Unauthenticated and authenticated visitors can read (`get` / `list`) sanitized, non-PII community reports where `resource.data.is_public == true`.
   - Only verified authenticated users (`request.auth != null && request.auth.token.email_verified == true`) can create a report, and `authorId` must equal `request.auth.uid`, `status` must equal `'unverified'`, `report_count` must equal `1`, `is_public` must equal `true`, and `createdAt == request.time`.
   - Updates and deletes from client SDKs on `/community_reports/{reportId}` are denied (immutable after submission from client, preventing status tampering to `'confirmed_pattern'` or inflation of `report_count`).
4. **Connection Probe (`/test/connection`)**:
   - Read-only `get` is denied or unnecessary if `getDocFromServer` catches permission-denied gracefully without throwing `'client is offline'`, or explicitly allowed only for `get` on `/test/connection` (`allow list, write: if false`).

## 2. The "Dirty Dozen" Attack Payloads (All Must Yield `PERMISSION_DENIED`)

1. **Cross-User Profile Read (`get /users/victimUid` by `attackerUid`)**: Denied because `userId != request.auth.uid`.
2. **User Directory Enumeration (`list /users` by signed-in user)**: Denied because `allow list: if false`.
3. **Profile UID Spoofing on Create (`create /users/attackerUid` with `uid: "victimUid"`)**: Denied by `incoming().uid == userId`.
4. **Shadow Field Injection on Profile (`create /users/attackerUid` with `isAdmin: true`)**: Denied by `data.keys().hasOnly(...)`.
5. **Immutable `createdAt` Tampering on Profile Update (`update /users/attackerUid` altering `createdAt`)**: Denied by `incoming().createdAt == existing().createdAt` and `affectedKeys().hasOnly(...)`.
6. **Fake Server Timestamp (`create /users/attackerUid` with backdated `createdAt`)**: Denied by `incoming().createdAt == request.time`.
7. **Unverified Email Write (`create /users/uid` with `email_verified: false`)**: Denied by `request.auth.token.email_verified == true`.
8. **Oversized ID Poisoning (`create /users/uid/analyses/<200-char id>`)**: Denied by `isValidId(analysisId)`.
9. **Cross-User Analysis History List (`list /users/victimUid/analyses` by `attackerUid`)**: Denied because `userId != request.auth.uid`.
10. **Unbounded Array / Denial-of-Wallet (`create /users/uid/analyses/a1` with 25 `red_flags`)**: Denied by `data.red_flags.size() <= 10`.
11. **Community Report Self-Verification (`create /community_reports/r1` with `status: "confirmed_pattern"` and `report_count: 999`)**: Denied by `data.status == 'unverified' && data.report_count == 1`.
12. **Community Report Author Spoofing (`create /community_reports/r1` with `authorId: "someoneElse"`)**: Denied by `data.authorId == request.auth.uid`.
