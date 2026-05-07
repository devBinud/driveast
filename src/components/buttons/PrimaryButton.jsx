const PrimaryButton = ({
  children,
  onClick,
  type = "button",
  disabled = false,
  size = "md",
  icon: Icon,
}) => {
  const sizeClass = size === "sm" ? "btn-sm" : size === "lg" ? "btn-lg" : "";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`btn btn-primary ${sizeClass}`}
    >
      {Icon && <Icon size={15} strokeWidth={2.2} />}
      {children}
    </button>
  );
};

export default PrimaryButton;
