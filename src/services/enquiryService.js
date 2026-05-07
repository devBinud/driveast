import {
  addDocument,
  updateDocument,
  deleteDocument,
  getDocuments,
  subscribeToCollection,
  orderBy,
} from "../firebase/firestore";

const COL = "enquiries";

export const getEnquiries = () =>
  getDocuments(COL, [orderBy("createdAt", "desc")]);

export const addEnquiry = (data) => addDocument(COL, data);

export const updateEnquiry = (id, data) => updateDocument(COL, id, data);

export const deleteEnquiry = (id) => deleteDocument(COL, id);

/** Real-time listener — returns unsubscribe fn */
export const subscribeEnquiries = (callback) =>
  subscribeToCollection(COL, callback, [orderBy("createdAt", "desc")]);
