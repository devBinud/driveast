import {
  addDocument,
  updateDocument,
  deleteDocument,
  getDocuments,
  subscribeToCollection,
  orderBy,
} from "../firebase/firestore";

const COL = "templates";

export const getTemplates = () =>
  getDocuments(COL, [orderBy("createdAt", "desc")]);

export const addTemplate = (data) => addDocument(COL, data);

export const updateTemplate = (id, data) => updateDocument(COL, id, data);

export const deleteTemplate = (id) => deleteDocument(COL, id);

export const subscribeTemplates = (callback) =>
  subscribeToCollection(COL, callback, [orderBy("createdAt", "desc")]);
