import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  serverTimestamp,
  setDoc,
  getDocs,
  collection,
  deleteDoc,
  updateDoc,
  query,
  where
} from 'firebase/firestore';
import firebaseConfig from './firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Verbatim validation constants synchronized with firebase-blueprint.json & firestore.rules
 */
export const BLUEPRINT_CONSTRAINTS = {
  ID_PATTERN: /^[a-zA-Z0-9_\-]+$/,
  ID_MAX_LENGTH: 128,
  EMAIL_MAX_LENGTH: 254,
  USER_FULLNAME_MAX: 120,
  USER_BIO_MAX: 500,
  PROJECT_NAME_MAX: 140,
  PROJECT_DESC_MAX: 1000,
  PROJECT_CAT_MAX: 80,
  PROJECT_VERSION_MAX: 32,
  PROJECT_HTML_MAX: 250000,
  PROJECT_CODE_MAX: 250000,
  PROJECT_URL_MAX: 300,
  PRODUCT_TITLE_MAX: 140,
  PRODUCT_SKU_MAX: 64,
  PRODUCT_CAT_MAX: 80,
  PRODUCT_DESC_MAX: 1000,
  INQUIRY_NAME_MAX: 120,
  INQUIRY_MSG_MAX: 2000,
  PROMO_CODE_MAX: 40,
  PROMO_DESC_MAX: 240,
  FAQ_QUESTION_MAX: 300,
  FAQ_ANSWER_MAX: 5000,
  LEGAL_TITLE_MAX: 160,
  LEGAL_CONTENT_MAX: 100000,
  TICKET_SUBJECT_MAX: 200,
  TICKET_MESSAGE_MAX: 5000,
  TICKET_NOTES_MAX: 3000,
  ANNOUNCEMENT_TITLE_MAX: 160,
  ANNOUNCEMENT_BODY_MAX: 3000,
} as const;

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, BLUEPRINT_CONSTRAINTS.ID_MAX_LENGTH);
  return cleaned.length > 0 ? cleaned : `id_${Date.now()}`;
}

export function truncateString(val: string, maxLength: number): string {
  return String(val || '').slice(0, maxLength);
}

export const AUTHORIZED_ADMIN_EMAILS = [
  'luxelink.care@gmail.com',
  'nishantmishra14963@gmail.com',
];

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return AUTHORIZED_ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

/**
 * Mandatory Firestore connection test on boot
 */
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    // Permission denied on /test/connection proves online connectivity to Firestore
    return true;
  }
}

export {
  doc,
  setDoc,
  getDocs,
  collection,
  deleteDoc,
  updateDoc,
  query,
  where,
  serverTimestamp,
};
