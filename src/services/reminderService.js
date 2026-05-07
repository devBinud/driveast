import {
  addDocument,
  updateDocument,
  deleteDocument,
  getDocuments,
  subscribeToCollection,
  orderBy,
  where,
} from "../firebase/firestore";

const COL = "reminders";

export const getReminders = () =>
  getDocuments(COL, [orderBy("dueDate", "asc")]);

export const getTodayReminders = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return getDocuments(COL, [
    where("dueDate", ">=", start),
    where("dueDate", "<=", end),
    orderBy("dueDate", "asc"),
  ]);
};

export const addReminder = (data) => addDocument(COL, data);

export const updateReminder = (id, data) => updateDocument(COL, id, data);

export const deleteReminder = (id) => deleteDocument(COL, id);

export const subscribeReminders = (callback) =>
  subscribeToCollection(COL, callback, [orderBy("dueDate", "asc")]);
