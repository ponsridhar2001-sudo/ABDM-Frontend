import { FaAddressCard, FaHome, FaHospitalUser, FaNotesMedical,FaChevronUp,FaChevronDown, FaQrcode } from "react-icons/fa";
import { Link, useLocation } from "react-router-dom";
import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";
import { useState,useEffect } from "react";
import { use } from "react";

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const location = useLocation();
  const [openDropdown, setOpenDropdown] =useState(false);
  const isActive = (path: string) => location.pathname === path;

  // 🔑 Shared style for label transition
  const labelClasses = `
    ml-3 whitespace-nowrap overflow-hidden
    transition-all duration-300 ease-in-out
    ${sidebarOpen ? "opacity-100 w-auto" : "opacity-0 w-0"}
  `;

   useEffect(() => {
  if (location.pathname.startsWith('/scandesk')) {
    setOpenDropdown(true);  
  }
}, [location])

  return (
    <aside
      className={`h-screen bg-white shadow-sm transition-[width] duration-300 ease-in-out
        ${sidebarOpen ? "w-40" : "w-16"}
      `}
    >
      <nav className="flex-1 p-2 space-y-2">
        {/* Dashboard */}
        <Tippy content="Dashboard" placement="right" disabled={sidebarOpen} arrow={false}>
          <Link
            to="/"
            className={`flex items-center px-3 py-2 rounded transition-colors ${
              isActive("/") ? "bg-gray-300 text-black" : "hover:bg-black hover:text-white"
            }`}
          >
            <FaHome className="text-xl flex-shrink-0" />
            <span className={labelClasses}>Home</span>
          </Link>
        </Tippy>

          {/* Milestone 1 */}
          <Tippy content="Milestone 1" arrow={false} placement="right" disabled={sidebarOpen}>
            <div className="w-full">
              <div className={`flex items-center px-3 py-2 rounded transition-colors 
      ${isActive("/profile") ? "bg-gray-300 text-black" : "hover:bg-black hover:text-white"}`}>
        <Link to="/profile" className="flex items-center flex-grow">
        <FaAddressCard className="text-xl flex-shrink-0" />
         <span className={labelClasses}>Patient</span>
         </Link>

          {/* Dropdown toggle icon — outside Link */}
             <button
                onClick={(e) => {
                  e.stopPropagation(); // prevent triggering Link navigation
                  setOpenDropdown(!openDropdown);
               }}
                className={`${labelClasses} focus:outline-none`}
              >
               {openDropdown ? <FaChevronUp /> : <FaChevronDown />}
            </button>
             </div>
           
            
                {openDropdown && (
                  <Link to="/scandesk" className={`flex items-center mt-2 px-3 py-2 rounded transition-colors ${
                isActive("/scandesk") ? "bg-gray-300 text-black" : "hover:bg-black hover:text-white"
              }`}
                  
                  >
                  <FaQrcode className=" text-xl flex-shrink-0"/>
                  <span className={labelClasses}>
                   Scan Desk 
               </span>
               </Link>
                 )}
            </div>
          </Tippy>

        {/* Milestone 2 */}
        <Tippy content="Milestone 2" placement="right" disabled={sidebarOpen} arrow={false}>
          <Link
            to="/profile2"
            className={`flex items-center px-3 py-2 rounded transition-colors ${
              isActive("/profile2") ? "bg-gray-300 text-black" : "hover:bg-black hover:text-white"
            }`}
          >
            <FaHospitalUser className="text-xl flex-shrink-0" />
            <span className={labelClasses}>Admin</span>
          </Link>
        </Tippy>

          {/* Milestone 3 */}
          <Tippy content="Milestone 3" arrow={false} placement="right" disabled={sidebarOpen}>
            <Link
              to="/profile3"
              className={`flex items-center px-3 py-2 rounded transition-colors ${
                isActive("/profile3") ? "bg-gray-300 text-black" : "hover:bg-black hover:text-white"
              }`}
            >
              <FaNotesMedical className="text-xl flex-shrink-0" />
              <span className={labelClasses}>My Area</span>
            </Link>
          </Tippy>
        </nav>
      </aside>
    // </div>

    
  );
};

export default Sidebar;
