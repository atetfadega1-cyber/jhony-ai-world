import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  BLUEPRINT_LIMITS,
  STARTER_CREDITS,
  TELEGRAM_BOT_HANDLE,
  generateTelegramLinkCode,
  isStorableMediaUrl,
  sanitizeId,
  truncateForBlueprint,
} from '../shared/domain';
import type {
  CreditTransaction,
  LibraryItem,
  SupportedLanguage,
  TelegramLink,
  UserProfile,
} from '../shared/types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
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
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;
export async function testFirestoreConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function registerWithEmail(
  name: string,
  email: string,
  password: string
): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(result.user, {
    displayName: truncateForBlueprint(name, BLUEPRINT_LIMITS.displayNameMaxLength),
  });
  await sendEmailVerification(result.user);
  return result.user;
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function ensureUserProfile(
  user: User,
  preferredLanguage: SupportedLanguage = 'en'
): Promise<UserProfile> {
  const userPath = `users/${user.uid}`;
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);

    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: data.uid,
        email: data.email,
        displayName: data.displayName,
        photoURL: data.photoURL,
        preferredLanguage: data.preferredLanguage ?? preferredLanguage,
        planId: data.planId ?? 'free',
        creditsBalance: Number(data.creditsBalance ?? STARTER_CREDITS),
        totalGenerations: Number(data.totalGenerations ?? 0),
        telegramLinked: Boolean(data.telegramLinked),
        telegramUsername: data.telegramUsername,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    }

    const displayName = truncateForBlueprint(
      user.displayName || user.email?.split('@')[0] || 'Creator',
      BLUEPRINT_LIMITS.displayNameMaxLength
    );
    const txId = sanitizeId(`tx_welcome_${Date.now()}`);
    const batch = writeBatch(db);

    batch.set(userRef, {
      uid: user.uid,
      email: user.email || '',
      displayName,
      ...(user.photoURL ? { photoURL: user.photoURL.slice(0, 500) } : {}),
      preferredLanguage,
      planId: 'free',
      creditsBalance: STARTER_CREDITS,
      totalGenerations: 0,
      telegramLinked: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const txRef = doc(db, 'users', user.uid, 'transactions', txId);
    batch.set(txRef, {
      id: txId,
      ownerId: user.uid,
      kind: 'starter_grant',
      amount: STARTER_CREDITS,
      balanceAfter: STARTER_CREDITS,
      description: 'Welcome starter credits on JHONY AI WORLD',
      provider: 'system',
      status: 'completed',
      createdAt: serverTimestamp(),
    });

    await batch.commit();

    const now = new Date().toISOString();
    return {
      uid: user.uid,
      email: user.email || '',
      displayName,
      photoURL: user.photoURL || undefined,
      preferredLanguage,
      planId: 'free',
      creditsBalance: STARTER_CREDITS,
      totalGenerations: 0,
      telegramLinked: false,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function updatePreferredLanguage(
  uid: string,
  preferredLanguage: SupportedLanguage
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      preferredLanguage,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchUserLibrary(uid: string): Promise<LibraryItem[]> {
  const path = `users/${uid}/library`;
  try {
    const q = query(
      collection(db, 'users', uid, 'library'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        ownerId: data.ownerId,
        type: data.type,
        title: data.title,
        prompt: data.prompt,
        language: data.language,
        summary: data.summary,
        content: data.content,
        mediaUrl: data.mediaUrl,
        aspectRatio: data.aspectRatio,
        duration: data.duration,
        style: data.style,
        creditsUsed: Number(data.creditsUsed ?? 0),
        source: data.source ?? 'web',
        isFavorite: Boolean(data.isFavorite),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveLibraryItemAndSpend(
  uid: string,
  profile: UserProfile,
  item: Omit<LibraryItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
): Promise<{ savedItem: LibraryItem; nextBalance: number; nextTotalGenerations: number }> {
  const itemId = sanitizeId(`item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const txId = sanitizeId(`tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const nextBalance = Math.max(0, profile.creditsBalance - item.creditsUsed);
  const nextTotalGenerations = profile.totalGenerations + 1;
  const path = `users/${uid}/library/${itemId}`;

  const safeMediaUrl = isStorableMediaUrl(item.mediaUrl) ? item.mediaUrl : undefined;

  const payload: Record<string, unknown> = {
    id: itemId,
    ownerId: uid,
    type: item.type,
    title: truncateForBlueprint(item.title, BLUEPRINT_LIMITS.titleMaxLength) || 'Untitled Creation',
    prompt: truncateForBlueprint(item.prompt, BLUEPRINT_LIMITS.promptMaxLength),
    language: item.language,
    creditsUsed: item.creditsUsed,
    source: item.source,
    isFavorite: Boolean(item.isFavorite),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (item.summary) payload.summary = truncateForBlueprint(item.summary, BLUEPRINT_LIMITS.summaryMaxLength);
  if (item.content) payload.content = truncateForBlueprint(item.content, BLUEPRINT_LIMITS.contentMaxLength);
  if (safeMediaUrl) payload.mediaUrl = safeMediaUrl;
  if (item.aspectRatio) payload.aspectRatio = truncateForBlueprint(item.aspectRatio, BLUEPRINT_LIMITS.aspectRatioMaxLength);
  if (item.duration) payload.duration = truncateForBlueprint(item.duration, BLUEPRINT_LIMITS.durationMaxLength);
  if (item.style) payload.style = truncateForBlueprint(item.style, BLUEPRINT_LIMITS.styleMaxLength);

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', uid, 'library', itemId), payload);
    batch.update(doc(db, 'users', uid), {
      creditsBalance: nextBalance,
      totalGenerations: nextTotalGenerations,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'users', uid, 'transactions', txId), {
      id: txId,
      ownerId: uid,
      kind: 'generation_spend',
      amount: -item.creditsUsed,
      balanceAfter: nextBalance,
      description: truncateForBlueprint(
        `Generated ${item.type.replace('_', ' ')}: ${item.title}`,
        BLUEPRINT_LIMITS.descriptionMaxLength
      ),
      provider: 'system',
      status: 'completed',
      createdAt: serverTimestamp(),
    });
    await batch.commit();

    const now = new Date().toISOString();
    return {
      savedItem: {
        ...item,
        id: itemId,
        ownerId: uid,
        mediaUrl: safeMediaUrl,
        createdAt: now,
        updatedAt: now,
      },
      nextBalance,
      nextTotalGenerations,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleLibraryFavorite(
  uid: string,
  itemId: string,
  isFavorite: boolean
): Promise<void> {
  const path = `users/${uid}/library/${itemId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'library', itemId), {
      isFavorite,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteLibraryItem(uid: string, itemId: string): Promise<void> {
  const path = `users/${uid}/library/${itemId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'library', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUserTransactions(uid: string): Promise<CreditTransaction[]> {
  const path = `users/${uid}/transactions`;
  try {
    const q = query(
      collection(db, 'users', uid, 'transactions'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        ownerId: data.ownerId,
        kind: data.kind,
        amount: Number(data.amount ?? 0),
        balanceAfter: Number(data.balanceAfter ?? 0),
        description: data.description,
        provider: data.provider,
        status: data.status,
        createdAt: toIsoString(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createTelegramLinkCode(uid: string): Promise<TelegramLink> {
  const linkId = sanitizeId(`tg_${Date.now()}`);
  const code = generateTelegramLinkCode(8);
  const expiresDate = new Date(Date.now() + 15 * 60 * 1000);
  const path = `users/${uid}/telegramLinks/${linkId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'telegramLinks', linkId), {
      id: linkId,
      ownerId: uid,
      code,
      status: 'pending',
      botHandle: TELEGRAM_BOT_HANDLE,
      createdAt: serverTimestamp(),
      expiresAt: Timestamp.fromDate(expiresDate),
    });
    return {
      id: linkId,
      ownerId: uid,
      code,
      status: 'pending',
      botHandle: TELEGRAM_BOT_HANDLE,
      createdAt: new Date().toISOString(),
      expiresAt: expiresDate.toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchActiveTelegramLink(uid: string): Promise<TelegramLink | null> {
  const path = `users/${uid}/telegramLinks`;
  try {
    const q = query(
      collection(db, 'users', uid, 'telegramLinks'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(5)
    );
    const snap = await getDocs(q);
    for (const d of snap.docs) {
      const data = d.data();
      const expiresAt = toIsoString(data.expiresAt);
      if (data.status === 'pending' && new Date(expiresAt).getTime() > Date.now()) {
        return {
          id: data.id,
          ownerId: data.ownerId,
          code: data.code,
          status: data.status,
          botHandle: data.botHandle,
          createdAt: toIsoString(data.createdAt),
          expiresAt,
        };
      }
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
