# Security Specification — Vườn Trẻ AIP Firestore Rules

## 1. Data Invariants
1. **Default Deny**: All unmatched paths are denied read/write by default.
2. **Verified Auth for Writes**: Every write requires `request.auth != null && request.auth.token.email_verified == true`.
3. **Identity Integrity**:
   - `guestbook_entries.authorId` must equal `request.auth.uid` on create.
   - `consultation_requests.submittedBy` must equal `request.auth.uid` on create and remain immutable on update.
   - `news_posts.authorId` must equal `request.auth.uid` on create and requires `isAdmin()`.
4. **PII Isolation**: `consultation_requests` holds `parentName` and `phone`. Only the submitting parent (`submittedBy == request.auth.uid`) or verified `isAdmin()` may read (`get` or `list`) these documents.
5. **Strict Key & Size Enforcement**: Every create enforces `hasAll` + `hasOnly`, string `.size()` bounds, enum allowlists, regex validation for IDs, Facebook URLs, and phone numbers, and `createdAt == request.time`.
6. **Terminal State Locking**: Once a `consultation_requests` document reaches `status == 'completed'`, further updates are rejected.
7. **No Self-Assigned Roles**: `/admins/{uid}` forbids all client-side `create`, `update`, `delete`, and `list`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Guestbook Identity Spoofing**: Creating `/guestbook_entries/e1` with `authorId: "other_uid"` when signed in as `uid_a` -> `PERMISSION_DENIED`.
2. **Guestbook Ghost Field Injection**: Creating `/guestbook_entries/e2` with extra field `isPinned: true` -> `PERMISSION_DENIED`.
3. **Guestbook Oversized Message (DoW)**: Creating `/guestbook_entries/e3` with 401-char `message` -> `PERMISSION_DENIED`.
4. **Guestbook Forged Timestamp**: Creating `/guestbook_entries/e4` with client-provided past `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
5. **Guestbook Unauthorized Delete**: Deleting another user's `/guestbook_entries/e1` as non-admin `uid_b` -> `PERMISSION_DENIED`.
6. **News Post Non-Admin Creation**: Non-admin user attempting to create `/news_posts/n1` -> `PERMISSION_DENIED`.
7. **News Post Non-Facebook URL Injection**: Admin attempting to create `/news_posts/n2` with `facebookUrl: "javascript:alert(1)"` -> `PERMISSION_DENIED`.
8. **Consultation PII Read Leak**: Signed-in non-admin `uid_b` attempting `get` or `list` on `uid_a`'s `/consultation_requests/c1` -> `PERMISSION_DENIED`.
9. **Consultation Initial Status Bypass**: Parent creating `/consultation_requests/c2` with `status: "completed"` instead of `"new"` -> `PERMISSION_DENIED`.
10. **Consultation Shadow Update**: Admin updating `/consultation_requests/c1` changing `phone` alongside `status` -> `PERMISSION_DENIED`.
11. **Consultation Terminal State Mutation**: Admin attempting to update `/consultation_requests/c_done` where `existing().status == "completed"` -> `PERMISSION_DENIED`.
12. **Admin Privilege Escalation & Path Poisoning**: User attempting to write `/admins/{uid}` or create a document with a 200-char/invalid-symbol document ID -> `PERMISSION_DENIED`.
