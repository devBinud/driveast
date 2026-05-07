import { useState } from "react";
import { useLocation } from "react-router-dom";
import Navbar  from "./Navbar";
import Sidebar from "./Sidebar";
import Footer  from "./Footer";
import "../../styles/global.css";

const FULL_HEIGHT_ROUTES = ["/chat"];

const MainLayout = ({ children }) => {
  const { pathname }          = useLocation();
  const isFullHeight          = FULL_HEIGHT_ROUTES.includes(pathname);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="layout">
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay${sidebarOpen ? " open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-content">
        <Navbar onMenuClick={() => setSidebarOpen((v) => !v)} />
        <main className={isFullHeight ? "page-content-full" : "page-content"}>
          {children}
        </main>
        {!isFullHeight && <Footer />}
      </div>
    </div>
  );
};

export default MainLayout;
