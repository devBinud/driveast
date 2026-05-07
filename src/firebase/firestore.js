import {
  getFirestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import app from "./config";

export const db = getFirestore(app);

// ── Helpers ──────────────────────────────────────────

export const colRef = (name) => collection(db, name);

export const docRef = (name, id) => doc(db, name, id);

/** Add a document with server timestamp */
export const addDocument = (collectionName, data) =>
  addDoc(colRef(collectionName), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

/** Update a document */
export const updateDocument = (collectionName, id, data) =>
  updateDoc(docRef(collectionName, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });

/** Delete a document */
export const deleteDocument = (collectionName, id) =>
  deleteDoc(docRef(collectionName, id));

/** Get all documents from a collection */
export const getDocuments = async (collectionName, constraints = []) => {
  const q = constraints.length
    ? query(colRef(collectionName), ...constraints)
    : colRef(collectionName);
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

/** Get a single document by ID */
export const getDocument = async (collectionName, id) => {
  const snap = await getDoc(docRef(collectionName, id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

/** Real-time listener for a collection */
export const subscribeToCollection = (collectionName, callback, constraints = []) => {
  const q = constraints.length
    ? query(colRef(collectionName), ...constraints)
    : colRef(collectionName);
  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(data);
  });
};

export { where, orderBy, serverTimestamp };
