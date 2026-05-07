const IconButton = ({ icon: Icon, onClick, title, className = "", size = 16 }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`btn-icon ${className}`}
    >
      {Icon && <Icon size={size} strokeWidth={1.8} />}
    </button>
  );
};

export default IconButton;
