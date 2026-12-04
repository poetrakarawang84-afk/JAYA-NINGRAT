# Security Specification — PT Bintang Semesta Motor Firestore Rules

## 1. Data Invariants
1. Public catalog (`/products/{productId}`) and blog (`/blogPosts/{postId}`) can be read by any visitor without PII exposure, and can ONLY be created, updated, or deleted by a verified Admin (`bintangsemestamotor01@gmail.com` or registered `/admins/{uid}` with `email_verified == true`).
2. Document IDs in single-document operations (`get`, `create`, `update`, `delete`) MUST satisfy `^[a-zA-Z0-9_\\-]+$` and max length 128.
3. Timestamps (`createdAt`, `updatedAt`) MUST equal `request.time`; `createdAt` and `createdBy` / `authorUid` are immutable after creation.
4. No shadow/unexpected fields may be written (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update).
5. All string fields enforce explicit `.size()` boundaries and array fields enforce bounded `.size()` and first-element type validation.
6. Non-admin users cannot escalate privileges or mark self-submitted testimonials as `verifiedPartner: true`.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Product Create**: Unauthenticated user writes to `/products/prod-hack`.
2. **Unverified Email Admin Spoof**: Signed-in user with `email: 'bintangsemestamotor01@gmail.com'` and `email_verified: false` writes to `/products/prod-hack`.
3. **Shadow Field Injection on Product**: Payload includes extra key `isAdminOverride: true` alongside valid product fields.
4. **Oversized Product Name / Image DoW**: Product `name` > 200 chars or `image` > 600,000 chars.
5. **Invalid Product Category Enum**: Product `category: 'FAKE_BRAND'`.
6. **Immutable `createdAt` Tampering**: Admin or user tries to alter `createdAt` on `update`.
7. **Forged Server Timestamp**: Create payload supplies client timestamp `new Date(0)` instead of `serverTimestamp()`.
8. **ID Poisoning**: Document path ID contains invalid characters or exceeds 128 chars.
9. **Privilege Escalation to `/admins`**: Non-admin signed-in user tries to create `/admins/{myUid}` with `role: 'admin'`.
10. **Self-Verified Testimonial Spoof**: Non-admin user creates testimonial with `verifiedPartner: true`.
11. **Identity Spoofing on Testimonial**: Non-admin user creates testimonial with `authorUid` set to someone else's UID.
12. **Unauthorized Blog Delete**: Non-admin authenticated user attempts `deleteDoc` on `/blogPosts/post-1`.
