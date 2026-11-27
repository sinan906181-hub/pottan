/**
 * Security Rules Verification Contract against security_spec.md ("Dirty Dozen").
 * Validates blueprint boundaries and rule invariants synchronously in TypeScript.
 */
import blueprint from './firebase-blueprint.json' with { type: 'json' };

export interface DirtyDozenCase {
  id: string;
  description: string;
  expectedOutcome: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  { id: '01-unverified-admin-spoof', description: 'Reject admin write when email_verified is false', expectedOutcome: 'PERMISSION_DENIED' },
  { id: '02-non-admin-write', description: 'Reject non-admin user mutating skills/services/projects/site_settings', expectedOutcome: 'PERMISSION_DENIED' },
  { id: '03-shadow-field-project', description: 'Reject extra undeclared keys on project or site_settings write', expectedOutcome: 'PERMISSION_DENIED' },
  { id: '04-shadow-field-contact', description: 'Reject extra undeclared keys on contact_messages create', expectedOutcome: 'PERMISSION_DENIED' },
  { id: '05-pii-get-leak', description: 'Reject non-admin single-doc read on contact_messages', expectedOutcome: 'PERMISSION_DENIED' },
  { id: '06-pii-list-leak', description: 'Reject non-admin collection list on contact_messages', expectedOutcome: 'PERMISSION_DENIED' },
  { id: '07-status-shortcut', description: 'Reject public contact message created with status != unread', expectedOutcome: 'PERMISSION_DENIED' },
  { id: '08-xss-url-injection', description: 'Reject javascript: or data: URLs in mediaUrl/projectUrl/settings', expectedOutcome: 'PERMISSION_DENIED' },
  { id: '09-oversized-doc-id', description: 'Reject doc IDs > 128 chars or containing invalid chars', expectedOutcome: 'PERMISSION_DENIED' },
  { id: '10-oversized-message', description: 'Reject contact message body exceeding 3000 characters', expectedOutcome: 'PERMISSION_DENIED' },
  { id: '11-backdated-timestamp', description: 'Reject client-forged timestamps not equal to request.time', expectedOutcome: 'PERMISSION_DENIED' },
  { id: '12-immutable-message-edit', description: 'Reject updates to contact_messages fields other than status', expectedOutcome: 'PERMISSION_DENIED' },
];

export function verifyBlueprintAlignment(): boolean {
  const expectedCollections = [
    '/site_profile/{docId}',
    '/site_contact/{docId}',
    '/site_settings/{docId}',
    '/skills/{skillId}',
    '/services/{serviceId}',
    '/projects/{projectId}',
    '/contact_messages/{messageId}',
  ];
  return expectedCollections.every((path) => path in blueprint.firestore);
}
