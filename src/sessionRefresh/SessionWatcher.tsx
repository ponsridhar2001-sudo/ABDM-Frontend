import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { createSession } from "../slices/session/thunk";
import { AppDispatch } from "../store/store";
import { motion } from "framer-motion";
import { FcExpired } from "react-icons/fc";


const SessionWatcher: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [showPopup, setShowPopup] = useState<boolean>(false);

  // ✅ Refresh session
  const refreshSession = async (): Promise<void> => {
    try {
      await dispatch(createSession()).unwrap();
      setShowPopup(false);
    } catch (error) {
      console.error("Failed to refresh session:", error);
      endSession();
    }
  };

  // ✅ End session
  const endSession = (): void => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("tokenExpiry");
    setShowPopup(false);
    window.location.href = "/"; // or your logout flow
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const expiryStr = localStorage.getItem("tokenExpiry");
      if (!expiryStr) return;

      const expiry = Number(expiryStr);
      if (isNaN(expiry)) return;

      const timeLeft = expiry - Date.now();

      if (timeLeft <= 60 * 1000 && timeLeft > 0) {
        // <1 minute left
        setShowPopup(true);
      }

      if (timeLeft <= 0) {
        // token expired
        endSession();
      }
    }, 5000); // check every 5s

    return () => clearInterval(interval);
  }, []);

  return (
    <>
{showPopup && (
  <>
    {/* Blur Overlay */}
    <div className="fixed inset-0 bg-gradient-to-br from-black/40 to-black/20 backdrop-blur-sm z-40"></div>

    {/* Popup */}
    <div className="fixed inset-0 flex items-center justify-center z-50 ">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md text-center "
      >
        {/* Icon */}
        <div className="flex justify-center mb-4">
      <FcExpired className="w-13 h-13 mx-auto mb-4" />

        </div>

        <h2 className="text-xl font-bold text-gray-800 mb-2">
          Session Expiring
        </h2>
        <p className="text-gray-600 mb-6">
          Do you want to continue your session?
        </p>

        {/* Buttons */}
        <div className="flex justify-center gap-4">
          <button
            onClick={refreshSession}
            className="success"
          >
            Yes, Continue
          </button>
          <button
            onClick={endSession}
            className="danger"
          >
            No, Logout
          </button>
        </div>
      </motion.div>
    </div>
  </>
)}


    </>
  );
};

export default SessionWatcher;
