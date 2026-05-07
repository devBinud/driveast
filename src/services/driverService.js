import {
  addDocument,
  updateDocument,
  deleteDocument,
  getDocuments,
  subscribeToCollection,
  orderBy,
} from "../firebase/firestore";

const COL = "drivers";

export const getDrivers = () =>
  getDocuments(COL, [orderBy("createdAt", "desc")]);

export const addDriver = (data) => addDocument(COL, data);

export const updateDriver = (id, data) => updateDocument(COL, id, data);

export const deleteDriver = (id) => deleteDocument(COL, id);

export const subscribeDrivers = (callback) =>
  subscribeToCollection(COL, callback, [orderBy("createdAt", "desc")]);
