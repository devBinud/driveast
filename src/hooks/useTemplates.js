import { useState, useEffect } from "react";
import { subscribeTemplates } from "../services/templateService";

const useTemplates = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeTemplates((data) => {
      setTemplates(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return { templates, loading, error };
};

export default useTemplates;
