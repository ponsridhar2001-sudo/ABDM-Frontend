import { useState, useRef, useEffect } from "react";
import { FaCog, FaBars, FaPhone, FaTimes, FaEnvelope, FaUser, FaSignOutAlt, FaInfoCircle } from "react-icons/fa";
import { CgProfile } from "react-icons/cg";

interface HeaderProps {
  toggleSidebar: () => void;
}

// Language type definition
type AppLanguage = "english" | "tamil";

// Language translations
const translations = {
  english: {
    search: "Search",
    settings: "Settings",
    language: "Language",
    helpDesk: "Help Desk",
    callNow: "Call Now",
    close: "Close",
    contactSupport: "Contact Support",
    emailSupport: "Email Support",
    profile: "Profile",
    logout: "Logout",
    userInfo: "User Information",
    name: "Name",
    email: "Email",
    mobile: "Mobile",
    // role: "Role",
    memberSince: "Member Since"
  },
  tamil: {
    search: "தேடல்",
    settings: "அமைப்புகள்",
    language: "மொழி",
    helpDesk: "உதவி மையம்",
    callNow: "இப்போது அழைக்கவும்",
    close: "மூடு",
    contactSupport: "ஆதரவைத் தொடர்பு கொள்ள",
    emailSupport: "மின்னஞ்சல் ஆதரவு",
    profile: "சுயவிவரம்",
    logout: "வெளியேறு",
    userInfo: "பயனர் தகவல்",
    name: "பெயர்",
    email: "மின்னஞ்சல்",
    mobile: "கைபேசி",
    // role: "பங்கு",
    memberSince: "உறுப்பினர் முதல்"
  }
};

// Create a global language context
let currentAppLanguage: AppLanguage = "english";

export const setAppLanguage = (language: AppLanguage) => {
  currentAppLanguage = language;
  window.dispatchEvent(new CustomEvent('languageChanged', { detail: language }));
};

export const getCurrentLanguage = (): AppLanguage => {
  return currentAppLanguage;
};

const Header: React.FC<HeaderProps> = ({ toggleSidebar }) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState<AppLanguage>("english");
  const settingsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Sample user data - replace with actual user data from your app
  const userData = {
    name: "xxxx yyyyy",
    email: "xxx@yyyy.com",
    mobile: "+xxxxxxxxxxx",
    // role: "Administrator",
    memberSince: "January 2024"
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setIsSettingsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle language change - updates globally
  const handleLanguageChange = (language: AppLanguage) => {
    setCurrentLanguage(language);
    setAppLanguage(language); // Update global language
    setIsSettingsOpen(false);
    console.log(`Language changed to: ${language}`);
  };

  // Handle help desk call
  const handleHelpDeskCall = () => {
    const phoneNumber = "+91-9876543210";
    if (window.confirm(`${translations[currentLanguage].callNow}: ${phoneNumber}?`)) {
      window.open(`tel:${phoneNumber}`, '_self');
    }
  };

  // Handle email support
  const handleEmailSupport = () => {
    const email = "Help@company.com";
    const subject = "Support Request - ABHA Enrollment";
    const body = "Hello Support Team,\n\nI need assistance with:\n\n";
    
    window.open(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_self');
  };

  // Handle logout
  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      // Add your logout logic here
      console.log("Logging out...");
      // Example: clear localStorage, redirect to login, etc.
      localStorage.clear();
      window.location.href = "/login";
    }
  };

  const t = translations[currentLanguage];

  return (
    <header className="relative top-0 left-0 right-0 flex items-center justify-between px-2 w-full py-1 bg-[#ffff] border-b border-gray-300 md:px-8">
      {/* Left section - No changes */}
      <div className="flex items-center space-x-3 -ml-2">
        <img
          src="/img/logo.png"
          alt="Logo"
          className="h-22 w-22 object-contain mt-2"
        />
        <button
          className="text-gray-600 text-2xl hover:bg-gray-300 p-2 rounded-md hover:cursor-pointer transition-transform duration-200 ease-in-out"
          onClick={toggleSidebar}
        >
          <FaBars />
        </button>
      </div>

      {/* Right section - Updated with profile dropdown */}
      <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
        <div className="relative">
          <input
            type="text"
            placeholder={t.search}
            className="border rounded pl-10 pr-3 py-1 text-xl w-full max-w-[350px] sm:max-w-[200px] md:max-w-[250px] -mt-2"
          />
          <div className="absolute left-55 top-1/2 transform -translate-y-1/2 -mt-1">
            <svg 
              className="w-4 h-4 text-green-500" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24" 
              // xmlns="http://www.w3.org/2000/svg"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
              />
            </svg>
          </div>
        </div>
        
        <div className="flex flex-column gap-3 relative">
          {/* Settings Icon with Dropdown */}
          <div className="relative" ref={settingsRef}>
            <FaCog 
              className="text-green-500 cursor-pointer text-3xl relative -top-[1px] hover:text-blue-600 transition-colors"
              onClick={() => {
                setIsSettingsOpen(!isSettingsOpen);
                setIsProfileOpen(false);
              }}
            />
            
            {/* Settings Dropdown */}
            {isSettingsOpen && (
              <div className="absolute right-0 top-8 mt-2 w-64 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                {/* Header */}
                <div className="flex items-center justify-between p-3 border-b border-gray-200">
                  <h3 className="text-sm font-semibold text-gray-700">{t.settings}</h3>
                  <button 
                    onClick={() => setIsSettingsOpen(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <FaTimes size={14} />
                  </button>
                </div>
                
                {/* Language Section */}
                <div className="p-3 border-b border-gray-200">
                  <h4 className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">
                    {t.language}
                  </h4>
                  <div className="space-y-1">
                    <button
                      onClick={() => handleLanguageChange("english")}
                      className={`w-full text-left px-2 py-1 text-sm rounded hover:bg-gray-100 ${
                        currentLanguage === "english" ? "bg-blue-50 text-blue-600 font-medium" : "text-gray-700"
                      }`}
                    >
                      English
                    </button>
                    <button
                      onClick={() => handleLanguageChange("tamil")}
                      className={`w-full text-left px-2 py-1 text-sm rounded hover:bg-gray-100 ${
                        currentLanguage === "tamil" ? "bg-blue-50 text-blue-600 font-medium" : "text-gray-700"
                      }`}
                    >
                      Tamil
                    </button>
                  </div>
                </div>
                
                {/* Help Desk Section */}
                <div className="p-3">
                  <h4 className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">
                    {t.helpDesk}
                  </h4>
                  {/* Email Support */}
                  <div className="flex items-center justify-between bg-blue-50 p-2 rounded border">
                    <div className="flex items-center space-x-2">
                      <FaEnvelope className="text-blue-600 text-sm" />
                      <span className="text-sm text-gray-700">Help@company.com</span>
                    </div>
                    {/* <button
                      onClick={handleEmailSupport}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-2 py-1 rounded transition-colors"
                    >
                      {t.emailSupport}
                    </button> */}
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Profile Icon with Dropdown */}
          <div className="relative" ref={profileRef}>
            <CgProfile 
              className="text-green-600 cursor-pointer text-3xl relative -top-[1px] hover:text-blue-600 transition-colors"
              onClick={() => {
                setIsProfileOpen(!isProfileOpen);
                setIsSettingsOpen(false);
              }}
            />
            
            {/* Profile Dropdown */}
            {isProfileOpen && (
              <div className="absolute right-0 top-8 mt-2 w-80 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-blue-50 rounded-t-md">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                      <FaUser className="text-white text-lg" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-800">{userData.name}</h3>
                      {/* <p className="text-xs text-gray-600">{userData.role}</p> */}
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsProfileOpen(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <FaTimes size={14} />
                  </button>
                </div>
                
                {/* User Information Section */}
                <div className="p-4 border-b border-gray-200">
                  <h4 className="text-xs font-medium text-gray-500 mb-3 uppercase tracking-wide flex items-center gap-1">
                    <FaInfoCircle className="text-blue-500" />
                    {t.userInfo}
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 font-medium">{t.name}:</span>
                      <span className="text-sm text-gray-800">{userData.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 font-medium">{t.email}:</span>
                      <span className="text-sm text-gray-800 truncate max-w-[150px]">{userData.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 font-medium">{t.mobile}:</span>
                      <span className="text-sm text-gray-800">{userData.mobile}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 font-medium">{t.memberSince}:</span>
                      <span className="text-sm text-gray-800">{userData.memberSince}</span>
                    </div>
                     
                  </div>
                </div>
                
                {/* Actions Section */}
                <div className="p-3">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md transition-colors text-sm font-medium"
                  >
                    <FaSignOutAlt />
                    {t.logout}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;