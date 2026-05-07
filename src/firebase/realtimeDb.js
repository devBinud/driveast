import {
  getDatabase,
  ref,
  set,
  push,
  update,
  remove,
  onValue,
  off,
  serverTimestamp,
} from "firebase/database";
import app from "./config";

export const rtdb = getDatabase(app);

/** Write data to a path */
export const writeData = (path, data) =>
  set(ref(rtdb, path), { ...data, updatedAt: serverTimestamp() });

/** Push new child to a list */
export const pushData = (path, data) =>
  push(ref(rtdb, path), { ...data, createdAt: serverTimestamp() });

/** Update specific fields at a path */
export const updateData = (path, data) =>
  update(ref(rtdb, path), { ...data, updatedAt: serverTimestamp() });

/** Remove data at a path */
export const removeData = (path) => remove(ref(rtdb, path));

/** Subscribe to real-time changes at a path */
export const subscribeToPath = (path, callback) => {
  const dbRef = ref(rtdb, path);
  onValue(dbRef, (snapshot) => {
    callback(snapshot.val());
  });
  // Return unsubscribe function
  return () => off(dbRef);
};
