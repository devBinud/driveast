const EnquiryCard = ({ enquiry }) => {
  return (
    <div className="enquiry-card">
      <h4>{enquiry?.customerName}</h4>
      <p>{enquiry?.status}</p>
    </div>
  );
};

export default EnquiryCard;
