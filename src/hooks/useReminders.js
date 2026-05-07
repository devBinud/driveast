import { useState, useEffect } from "react";
import { subscribeReminders } from "../services/reminderService";

const useReminders = () => {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeReminders((data) => {
      setReminders(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return { reminders, loading, error };
};

export default useReminders;
