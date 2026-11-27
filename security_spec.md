# Security Specification & Payload-First TDD

## 1. Data Invariants
1. Public portfolio content (`site_profile`, `site_contact`, `site_settings`, `skills`, `services`, `projects`) is publicly readable, while all creates, updates, and deletes require an email-verified admin (`msinank003@gmail.com`).
2. `contact_messages` allows public creation only when `status == 'unread'` and `createdAt == request.time`, and restricts `get`, `list`, `update`, and `delete` exclusively to the verified admin so visitor PII (`name`, `email`, `message`) is never leaked.
3. All document IDs on single-document operations must match `^[a-zA-Z0-9_\-]+$` with length `1..128`.
4. All payloads enforce strict `keys().hasAll(...)` and `keys().hasOnly(...)` allowlists, explicit string/number/color bounds, URL scheme allowlisting (`https://`, `http://`, `/uploads/`, `/src/assets/images/`, `/assets/aistudio/`), safe navigation href validation, and immutable `createdAt` timestamps.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unverified Admin Spoof**: `auth = { email: 'msinank003@gmail.com', email_verified: false }` attempting write to `/projects/proj1`.
2. **Non-Admin Write Escalation**: `auth = { email: 'attacker@example.com', email_verified: true }` attempting write to `/skills/skill1` or `/site_settings/main`.
3. **Shadow Field Injection on Project**: Admin sending `{ ...validProject, isVerified: true }` on `/projects/proj2`.
4. **Shadow Field Injection on Contact Message**: Public visitor sending `{ ...validMessage, role: 'admin' }` on `/contact_messages/msg1`.
5. **PII Leak via Get**: Non-admin authenticated user attempting `get` on `/contact_messages/msg1`.
6. **PII Leak via List**: Unauthenticated or non-admin user attempting `list` on `/contact_messages`.
7. **Status Shortcutting on Contact Message**: Public visitor submitting `/contact_messages/msg2` with `status: 'read'`.
8. **XSS URL Injection on Project / Settings**: Admin or attacker submitting `mediaUrl: 'javascript:alert(1)'` on `/projects/proj3` or `heroBackdropUrl: 'javascript:alert(1)'` on `/site_settings/main`.
9. **Resource Poisoning via Oversized ID**: Attempting write to `/projects/${'a'.repeat(200)}`.
10. **Resource Poisoning via Oversized String**: Public visitor submitting `message` of length `10000` on `/contact_messages/msg3`.
11. **Backdated Timestamp Spoofing**: Submitting `createdAt: Timestamp(2020-01-01)` instead of `request.time`.
12. **Immutable Field Mutation**: Updating `email` or `message` on an existing `/contact_messages/msg1` document instead of only `status`.
