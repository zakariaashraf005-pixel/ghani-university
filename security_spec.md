# Ghani University — Firestore Security Specification (Phase 0)

## 1. Core Data Invariants
1. **Strict RBAC & Anti-Privilege Escalation**: Users creating `/users/{userId}` can only self-register as `student` or `applicant` with `status == 'active'`. Only verified administrators can assign or change privileged roles (`super_admin`, `admin`, `faculty`, `teacher`, `admission_officer`, `exam_officer`, `finance_officer`, `librarian`, `content_manager`).
2. **Verified Email Mandate**: Every write operation requires `request.auth != null && request.auth.token.email_verified == true`.
3. **PII & Student Record Isolation**: `/users/{uid}`, `/admissions/{id}`, `/hifz_records/{id}`, `/attendance_records/{id}`, `/exam_results/{id}`, `/fee_records/{id}`, `/contact_inquiries/{id}`, and `/notifications/{id}` are strictly scoped to the record owner (`uid`) or authorized university staff/admin.
4. **Result Publication Gate**: Students can only read `/exam_results/{id}` when `resource.data.published == true`. Unpublished draft marks are invisible to students.
5. **Financial Integrity**: Students cannot create, modify, or mark their own `/fee_records/{id}` as `Paid`. Only Finance Officers or Administrators may update payment statuses.
6. **Admission Terminal State Lock**: Once an `/admissions/{id}` document reaches `Approved`, `Rejected`, or `Enrolled`, applicants can no longer edit it; only authorized Admission Officers or Administrators may adjust states.
7. **Immutable Audit Logs**: `/audit_logs/{id}` documents are append-only for authenticated staff/admins and cannot be updated or deleted.

## 2. "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Self-Admin Escalation on Create**: Non-admin creates `/users/attackerUid` with `{ role: "super_admin", status: "active" }`.
2. **Role Shadow Update**: Student updates `/users/studentUid` changing `role` to `"admin"`.
3. **Unverified Admin Email Spoof**: User with email `zakaria.ashraf.005@gmail.com` and `email_verified: false` attempts write to `/site_settings/main`.
4. **Cross-User PII Read**: Student A attempts `get` on `/users/studentBUid` or `list` on `/admissions` without `applicantUid == request.auth.uid`.
5. **Admission Status Shortcutting**: Applicant creates `/admissions/app1` with `status: "Approved"` or updates own application `status` from `"Submitted"` to `"Enrolled"`.
6. **Ghost / Shadow Field Injection**: Applicant creates `/admissions/app2` with extra field `isScholarshipApproved: true`.
7. **ID Poisoning**: Attacker attempts write to `/admissions/../../evil$id` or 200-char ID string.
8. **Client Timestamp Forgery**: User submits `createdAt: "2020-01-01T00:00:00Z"` instead of server `request.time`.
9. **Unpublished Exam Result Snooping**: Student attempts `get` on `/exam_results/res1` where `studentUid == request.auth.uid` and `published == false`.
10. **Self-Paid Fee Fraud**: Student attempts `update` on `/fee_records/fee1` setting `status: "Paid"`.
11. **Oversized String DoW Attack**: User submits `/contact_inquiries/inq1` with 50KB `message`.
12. **Audit Log Tampering**: Staff member attempts `update` or `delete` on `/audit_logs/log1`.
