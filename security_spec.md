# ZYNTRA Security Specification (Phase 0: Payload-First Security TDD)

## 1. Data Invariants
1. **Default Deny**: Any unmatched path is strictly denied (`allow read, write: if false;`).
2. **PII Isolation (`/users/{userId}`)**: User profiles contain PII (`email`, `fullName`) and may ONLY be read (`get`/`list`) by the document owner (`request.auth.uid == userId`) or a verified administrator (`isAdmin()`). Users can never self-assign `role: 'admin'`.
3. **Relational Sync (`/projects/{projectId}/versions/{versionId}`)**: A project version cannot be read or written unless the parent `/projects/{projectId}` exists and `get(.../projects/$(projectId)).data.ownerId == request.auth.uid` (or `isAdmin()`).
4. **Immutable Ownership & Creation Timestamps**: `ownerId`, `userId`, `uid`, and `createdAt` cannot be modified during `update` operations (`incoming().ownerId == existing().ownerId && incoming().createdAt == existing().createdAt`).
5. **Strict Server Timestamps**: `createdAt` on create and `updatedAt` on update must equal `request.time`.
6. **Verified Email Requirement**: Standard write operations require `request.auth.token.email_verified == true`.
7. **Query Enforcement on `list`**: Every `allow list` rule evaluates `resource.data` (e.g., `resource.data.ownerId == request.auth.uid` or `resource.data.published == true`) without delegating filtering to the client and without calling `get()`/`exists()` inside `list`.

## 2. The "Dirty Dozen" Payloads
1. **Privilege Escalation**: User creates `/users/u1` with `role: "admin"` when not an authorized admin. -> `PERMISSION_DENIED`
2. **Shadow Field Injection**: User updates `/projects/p1` with an extra undeclared field `isFeatured: true`. -> `PERMISSION_DENIED`
3. **Cross-Tenant Project Read**: Authenticated user `u2` attempts `get` or `list` on `/projects/p1` owned by `u1`. -> `PERMISSION_DENIED`
4. **Orphaned Version Creation**: User `u1` creates `/projects/nonexistent/versions/v1` where parent project does not exist. -> `PERMISSION_DENIED`
5. **Timestamp Forgery**: User creates `/projects/p1` with a past/future string or client-forged timestamp instead of `request.time`. -> `PERMISSION_DENIED`
6. **Unverified Admin Email Spoof**: User with `email == "luxelink.care@gmail.com"` but `email_verified == false` attempts to write to `/faqs/f1`. -> `PERMISSION_DENIED`
7. **PII Scraping on `/users`**: Authenticated non-admin user `u2` attempts `get` on `/users/u1`. -> `PERMISSION_DENIED`
8. **ID Poisoning**: User attempts to create a document with an invalid ID containing spaces or special characters (`proj$123!`). -> `PERMISSION_DENIED`
9. **Denial-of-Wallet Oversized String**: User attempts to write a `name` of 5,000 characters to `/projects/p1` (exceeding `maxLength: 140`). -> `PERMISSION_DENIED`
10. **Ownership Transfer Hijack**: Owner `u1` updates `/projects/p1` changing `ownerId` to `u2`. -> `PERMISSION_DENIED`
11. **Terminal Support Ticket Tampering**: Non-admin user attempts to update a support ticket after status is `"closed"` or attempts to modify `internalNotes`. -> `PERMISSION_DENIED`
12. **Unauthorized FAQ/Legal Modification**: Regular verified user attempts to create or update `/faqs/faq1` or `/legal_docs/terms`. -> `PERMISSION_DENIED`
