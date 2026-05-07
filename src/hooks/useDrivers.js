import { useState, useEffect } from "react";
import { subscribeDrivers } from "../services/driverService";

const useDrivers = () => {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeDrivers((data) => {
      setDrivers(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return { drivers, loading, error };
};

export default useDrivers;
