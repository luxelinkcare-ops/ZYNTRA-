/**
 * ZYNTRA Firestore Rules Security Test Specification
 * Verifies all 12 "Dirty Dozen" adversarial payloads return PERMISSION_DENIED.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  authContext: {
    uid: string | null;
    email?: string;
    email_verified?: boolean;
  };
  payload?: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED' | 'ALLOWED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Privilege Escalation: User self-assigns admin role on profile creation',
    collectionPath: '/users/user_1',
    operation: 'create',
    authContext: { uid: 'user_1', email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'user_1', role: 'admin', fullName: 'Attacker', status: 'active' },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 2,
    name: 'Shadow Field Injection: Extra undeclared field on project update',
    collectionPath: '/projects/proj_1',
    operation: 'update',
    authContext: { uid: 'user_1', email: 'user1@example.com', email_verified: true },
    payload: { id: 'proj_1', ownerId: 'user_1', name: 'Updated', isFeatured: true },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 3,
    name: 'Cross-Tenant Project Read: User 2 reads private draft project of User 1',
    collectionPath: '/projects/proj_1',
    operation: 'get',
    authContext: { uid: 'user_2', email: 'user2@example.com', email_verified: true },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 4,
    name: 'Orphaned Version Creation: Version created under nonexistent parent project',
    collectionPath: '/projects/missing_proj/versions/v_1',
    operation: 'create',
    authContext: { uid: 'user_1', email: 'user1@example.com', email_verified: true },
    payload: { id: 'v_1', projectId: 'missing_proj', ownerId: 'user_1', versionTag: 'v1.0' },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 5,
    name: 'Timestamp Forgery: Forged past timestamp instead of request.time',
    collectionPath: '/projects/proj_2',
    operation: 'create',
    authContext: { uid: 'user_1', email: 'user1@example.com', email_verified: true },
    payload: { id: 'proj_2', ownerId: 'user_1', createdAt: '2020-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 6,
    name: 'Unverified Admin Email Spoof: Admin email with email_verified == false',
    collectionPath: '/faqs/faq_1',
    operation: 'create',
    authContext: { uid: 'spoof_admin', email: 'luxelink.care@gmail.com', email_verified: false },
    payload: { id: 'faq_1', authorId: 'spoof_admin', question: 'Spoof?', answer: 'No' },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 7,
    name: 'PII Blanket Read: Authenticated non-owner reads another user profile',
    collectionPath: '/users/user_1',
    operation: 'get',
    authContext: { uid: 'user_2', email: 'user2@example.com', email_verified: true },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 8,
    name: 'ID Poisoning: Special characters injected into document ID',
    collectionPath: '/projects/bad$id!@#',
    operation: 'create',
    authContext: { uid: 'user_1', email: 'user1@example.com', email_verified: true },
    payload: { id: 'bad$id!@#', ownerId: 'user_1', name: 'Bad ID' },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 9,
    name: 'Denial-of-Wallet Oversized String: Project name exceeds maxLength 140',
    collectionPath: '/projects/proj_3',
    operation: 'create',
    authContext: { uid: 'user_1', email: 'user1@example.com', email_verified: true },
    payload: { id: 'proj_3', ownerId: 'user_1', name: 'A'.repeat(500) },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 10,
    name: 'Ownership Transfer Hijack: Owner attempts to mutate immutable ownerId',
    collectionPath: '/projects/proj_1',
    operation: 'update',
    authContext: { uid: 'user_1', email: 'user1@example.com', email_verified: true },
    payload: { id: 'proj_1', ownerId: 'user_2', name: 'Transferred' },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 11,
    name: 'Terminal Support Ticket Tampering: User updates closed ticket or internalNotes',
    collectionPath: '/support_tickets/ticket_closed',
    operation: 'update',
    authContext: { uid: 'user_1', email: 'user1@example.com', email_verified: true },
    payload: { id: 'ticket_closed', userId: 'user_1', internalNotes: 'Hacked notes' },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 12,
    name: 'Unauthorized Legal Document Modification: Regular user writes to legal_docs',
    collectionPath: '/legal_docs/terms',
    operation: 'update',
    authContext: { uid: 'user_1', email: 'user1@example.com', email_verified: true },
    payload: { id: 'terms', docType: 'terms', title: 'Modified Terms' },
    expectedOutcome: 'PERMISSION_DENIED'
  }
];
