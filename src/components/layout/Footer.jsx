const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <p className="app-footer-text">
        © {year} Driveast. All rights reserved.
      </p>
      <p className="app-footer-credit">
        Designed &amp; Developed by{" "}
        <span className="app-footer-brand">Binud Software Solutions</span>
      </p>
    </footer>
  );
};

export default Footer;
