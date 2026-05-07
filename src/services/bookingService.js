import {
  addDocument,
  updateDocument,
  deleteDocument,
  getDocuments,
  subscribeToCollection,
  orderBy,
} from "../firebase/firestore";

const COL = "bookings";

export const getBookings = () =>
  getDocuments(COL, [orderBy("createdAt", "desc")]);

export const addBooking = (data) => addDocument(COL, data);

export const updateBooking = (id, data) => updateDocument(COL, id, data);

export const deleteBooking = (id) => deleteDocument(COL, id);

export const subscribeBookings = (callback) =>
  subscribeToCollection(COL, callback, [orderBy("createdAt", "desc")]);
