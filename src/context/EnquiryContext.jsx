import { createContext, useContext, useState } from "react";

const EnquiryContext = createContext(null);

export const EnquiryProvider = ({ children }) => {
  const [enquiries, setEnquiries] = useState([]);

  return (
    <EnquiryContext.Provider value={{ enquiries, setEnquiries }}>
      {children}
    </EnquiryContext.Provider>
  );
};

export const useEnquiries = () => useContext(EnquiryContext);
