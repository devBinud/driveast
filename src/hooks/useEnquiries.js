import { useState, useEffect } from "react";
import { subscribeEnquiries } from "../services/enquiryService";

const useEnquiries = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeEnquiries((data) => {
      setEnquiries(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return { enquiries, loading, error };
};

export default useEnquiries;
