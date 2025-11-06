import React, { useState, useEffect } from "react";
import Header from "./header";
import Sidebar from "./sidebar";
import SessionWatcher from "../sessionRefresh/sessionWatcher"; // <-- add this

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setSidebarVisible(false);
      } else {
        setSidebarOpen(true);
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => {
    if (isMobile) {
      setSidebarVisible((prev) => !prev);
    } else {
      setSidebarOpen((prev) => !prev);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-50">
      {/* Session watcher runs globally */}
      <SessionWatcher />

      {/* Header */}
      <div className="flex-shrink-0">
        <Header toggleSidebar={toggleSidebar} />
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div
          className={`flex-shrink-0 transition-all duration-300 ease-in-out transform
            ${
              isMobile
                ? sidebarVisible
                  ? "w-20"
                  : "w-0"
                : sidebarOpen
                ? "w-40"
                : "w-20"
            }`}
        >
          {(!isMobile || sidebarVisible) && (
            <Sidebar
              sidebarOpen={isMobile ? false : sidebarOpen}
              setSidebarOpen={setSidebarOpen}
            />
          )}
        </div>

        {/* Main content */}
        <main className="flex-1 p-4 md:p-6 overflow-auto lg:overflow-visible">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
