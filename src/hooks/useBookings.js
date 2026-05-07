import { useState, useEffect } from "react";
import { subscribeBookings } from "../services/bookingService";

const useBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeBookings((data) => {
      setBookings(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return { bookings, loading, error };
};

export default useBookings;
