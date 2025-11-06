import { useDispatch, useSelector } from "react-redux";
import React, { useEffect, useRef, useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { FiRefreshCcw } from "react-icons/fi";
import {
  loadCaptchaEnginge,
  LoadCanvasTemplate,
  LoadCanvasTemplateNoReload,
  validateCaptcha,
} from "react-simple-captcha";
import { AppDispatch, RootState } from "../../store/store";
import {
  aadhaarSendOtp,
  aadhaarVerifyOtp,
} from "../../slices/verifyabha/thunk";
import { mobileSendOtp, mobileVerifyOtp } from "../../slices/verifyabha/thunk1";
import {
  abhaAddressAadhaarSendOtp,
  abhaAddressAadhaarVerifyOtp,
  abhaAddressMobileSendOtp,
  abhaAddressMobileVerifyOtp,
} from "../../slices/verifyabha/thunkAbhaadd1";
import { getAbhaAddressProfile } from "../../slices/getprofiledetails/thunk";
// import { aadhaarSendOtp } from "../../slices/verifyabha/thunk";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  modalType: "mobileNo" | "aadhaar";
  modalTitle: "ABHA Number Verification" | "ABHA Address Verification";
}

const Modal = ({ isOpen, onClose, modalType, modalTitle }) => {
  const [abhaInput, setAbhaInput] = useState("");
  const [showNumber, setShowNumber] = useState(true);
  const [captcha, setCaptcha] = useState("");
  const [messages, setMessage] = useState("");
  const [step, setStep] = useState<"input" | "otp" | "profile">("input");
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const otpRefs = useRef<HTMLInputElement[]>([]);
  const [timer, setTimer] = useState(120);
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  const dispatch = useDispatch<AppDispatch>();
  const { txnId, message, success, error } = useSelector(
    (state: RootState) => state.aadhaarVerify
  );
  const { profile } = useSelector((state: RootState) => state.getProfile);

  const handleAbhaInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    let value = event.target.value;
    if (modalTitle === "ABHA Address Verification") {
      value = value.substring(0, 30);
    } else {
      value = value.replace(/\D/g, "").substring(0, 14);
    }
    setAbhaInput(value);
  };

  //timer
  useEffect(() => {
    if (timer <= 0) return;
    const countdown = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(countdown);
  }, [timer]);

  //resend otp
  // 🔹 Handle Resend OTP
  const handleResendOtp = async () => {
    setTimer(120); // reset timer
    try {
      let formattedInput = abhaInput.trim();

      if (modalTitle === "ABHA Number Verification") {
        formattedInput = formatAbhaNumber(formattedInput);
      }
      let response;
      if (
        modalTitle === "ABHA Number Verification" &&
        modalType === "aadhaar"
      ) {
        response = await dispatch(
          aadhaarSendOtp({ abhaInput: formattedInput })
        ).unwrap();
        console.log("Resent OTP (ABHA Number via Aadhaar)", response);
      } else if (
        modalTitle === "ABHA Number Verification" &&
        modalType === "mobileNo"
      ) {
        response = await dispatch(
          mobileSendOtp({ abhaInput: formattedInput })
        ).unwrap();
        console.log("Resent OTP (ABHA Number via Mobile)", response);
      } else if (
        modalTitle === "ABHA Address Verification" &&
        modalType === "aadhaar"
      ) {
        response = await dispatch(
          abhaAddressAadhaarSendOtp({ abhaAddressInput: formattedInput })
        ).unwrap();
        console.log("Resent OTP (ABHA Address via Aadhaar)", response);
      } else if (
        modalTitle === "ABHA Address Verification" &&
        modalType === "mobileNo"
      ) {
        // If you implement ABHA Address + Mobile flow
        console.log(
          "Resent OTP (ABHA Address via Mobile) — not implemented yet"
        );
      }
    } catch (error) {
      console.error("Failed to resend OTP:", error);
    }
  };

  //handle focus of otp input
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    idx: number
  ) => {
    const value = e.target.value;
    if (/^\d?$/.test(value)) {
      const otpnew = [...otp];
      otpnew[idx] = value;
      setOtp(otpnew);
      if (value && idx < otpRefs.current.length - 1) {
        otpRefs.current[idx + 1].focus();
      }
    }
  };

  //handle backspace
  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    idx: number
  ) => {
    if (e.key === "Backspace" && !e.currentTarget.value && idx > 0) {
      otpRefs.current[idx - 1].focus();
    }
  };

  const handleClose = () => {
    setAbhaInput("");
    setShowNumber(true);
    onClose();
    setCaptcha("");
    setMessage("");
    setStep("input"); //clear all messages when the close button is clicked
  };

  useEffect(() => {
    if (isOpen && step === "input") {
      loadCaptchaEnginge(6);
    }
  }, [isOpen, step]);

  const handleBack = () => {
    setStep("input");
    loadCaptchaEnginge(6); // Reload new captcha when going back
    setCaptcha("");
    setOtp(Array(6).fill(""));
  };

  if (!isOpen) return null;
  //abha number format function
  function formatAbhaNumber(input: string): string {
    const digits = input.replace(/\D/g, "").substring(0, 14);
    return digits.replace(
      /(\d{2})(\d{0,4})(\d{0,4})(\d{0,4})/,
      (_match, p1, p2, p3, p4) => [p1, p2, p3, p4].filter(Boolean).join("-")
    );
  }
  // send otp api
  const handleSubmit = async () => {
    if (step === "input") {
      if (!validateCaptcha(captcha)) {
        setMessage("Invalid Captcha*");
        setCaptcha("");
        loadCaptchaEnginge(6);
        return;
      }
      setMessage("");
      try {
        setLoading(true);
        let formattedInput = abhaInput.trim();
        // Format only for ABHA Number
        if (modalTitle === "ABHA Number Verification") {
          formattedInput = formatAbhaNumber(formattedInput);
        }
        let response;
        if (
          modalTitle === "ABHA Number Verification" &&
          modalType === "aadhaar"
        ) {
          // ABHA Number via Aadhaar
          response = await dispatch(
            aadhaarSendOtp({ abhaInput: formattedInput })
          ).unwrap();
          console.log("ABHA Number (Aadhaar) OTP sent:", response);
        } else if (
          modalTitle === "ABHA Number Verification" &&
          modalType === "mobileNo"
        ) {
          // ABHA Number via Mobile
          response = await dispatch(
            mobileSendOtp({ abhaInput: formattedInput })
          ).unwrap();
          console.log("ABHA Number (Mobile) OTP sent:", response);
        } else if (
          modalTitle === "ABHA Address Verification" &&
          modalType === "aadhaar"
        ) {
          // ABHA Address via Aadhaar
          response = await dispatch(
            abhaAddressAadhaarSendOtp({ abhaAddressInput: formattedInput })
          ).unwrap();
          console.log("ABHA Address (Aadhaar) OTP sent:", response);
        } else if (
          modalTitle === "ABHA Address Verification" &&
          modalType === "mobileNo"
        ) {
          // If you have a separate thunk for ABHA Address via Mobile, call it here
          // Example:
          response = await dispatch(
            abhaAddressMobileSendOtp({ abhaAddressInput: formattedInput })
          ).unwrap();
          console.log("ABHA Address (Mobile) OTP flow not yet implemented");
        }

        setStep("otp");
        setTimer(120);
      } catch (error: any) {
        console.error("Failed to send OTP:", error);
      } finally {
        setLoading(false);
      }
    }
  };

  //verify otp
  const handleSubmitOtp = async () => {
    const enteredOtp = otp.join("");
    if (enteredOtp.length !== 6) {
      console.error("Please enter a valid 6-digit OTP.");
      return;
    }
    if (!txnId) {
      console.error("Transaction ID missing. Please request OTP again.");
      return;
    }

    try {
      setLoading(true);
      let result;
      if (
        modalTitle === "ABHA Number Verification" &&
        modalType === "aadhaar"
      ) {
        result = await dispatch(
          aadhaarVerifyOtp({ txnId, otp: enteredOtp })
        ).unwrap();
      } else if (
        modalTitle === "ABHA Number Verification" &&
        modalType === "mobileNo"
      ) {
        result = await dispatch(
          mobileVerifyOtp({ txnId, otp: enteredOtp })
        ).unwrap();
      } else if (
        modalTitle === "ABHA Address Verification" &&
        modalType === "aadhaar"
      ) {
        result = await dispatch(
          abhaAddressAadhaarVerifyOtp({ txnId, otp: enteredOtp })
        ).unwrap();
      }else if(modalTitle === "ABHA Address Verification" && modalType === "mobileNo"){
  result = await dispatch(
    abhaAddressMobileVerifyOtp({ txnid: txnId, otp: enteredOtp })
  ).unwrap();
}

      if (result?.authResult === "success") {
        console.log("OTP verified ", result);
        setShow(true);

        // Navigate or show success
        if (modalTitle === "ABHA Address Verification") {
          setStep("profile");
          dispatch(getAbhaAddressProfile());
        }
      } else {
        console.error("OTP verification failed:", result);
      }
    } catch (err) {
      console.error("Error verifying OTP:", err);
    } finally {
      // Always stop the timer after submit (success or fail)
      setLoading(false);
      setTimer(0);
    }
  };

  return (
    <div className="fixed inset-0 backdrop-blur-[2px] bg-black/40 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-lg sm:max-w-xl md:max-w-2xl lg:max-w-3xl relative">
        {/* Header */}
        <header className="text-center text-white bg-blue-600 text-lg sm:text-xl font-bold py-3 rounded-t-lg relative">
          {modalTitle === "ABHA Number Verification"
            ? `ABHA Number - ${
                modalType === "mobileNo"
                  ? "Mobile OTP Verification"
                  : "Aadhaar OTP Verification"
              }`
            : `ABHA Address - ${
                modalType === "mobileNo"
                  ? "Mobile OTP Verification"
                  : "Aadhaar OTP Verification"
              }`}
          <button
            onClick={handleClose}
            className="absolute right-4 top-2 text-white hover:text-gray-200 text-3xl leading-none cursor-pointer"
          >
            ×
          </button>
        </header>

        {/* Main Content */}
        <main className="mt-4 p-4 sm:p-6">
          {/* ---- Step 1: Input ---- */}
          {step === "input" && (
            <>
              {/* ABHA Input */}
              <div className="relative">
                <label className="block mb-2 font-medium text-sm sm:text-base">
                  {modalTitle === "ABHA Address Verification"
                    ? "ABHA Address"
                    : "ABHA Number"}
                </label>
                <input
                  type={showNumber ? "password" : "text"}
                  value={abhaInput}
                  className="w-full border border-gray-300 rounded-md p-2 mb-4 text-sm sm:text-base"
                  onChange={handleAbhaInput}
                  placeholder={
                    modalTitle === "ABHA Address Verification"
                      ? "Enter your ABHA Address"
                      : "Enter your ABHA Number"
                  }
                />
                <button
                  type="button"
                  onClick={() => setShowNumber(!showNumber)}
                  className="absolute right-3 top-3 text-gray-500 cursor-pointer"
                >
                  {showNumber ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              {/* Captcha */}
              <h2 className="font-medium mb-2 text-sm sm:text-base">
                Captcha Verification
              </h2>
              <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 p-3 bg-gray-100 rounded">
                <div className="flex items-center">
                  <LoadCanvasTemplateNoReload />
                  <FiRefreshCcw
                    size={20}
                    className="cursor-pointer ml-3"
                    onClick={() => loadCaptchaEnginge(6)}
                  />
                </div>
                <input
                  type="text"
                  placeholder="Enter Captcha"
                  value={captcha}
                  onChange={(e) => setCaptcha(e.target.value)}
                  maxLength={6}
                  className="border rounded px-2 py-1 w-full sm:w-32 text-sm sm:text-base"
                />
                {messages && (
                  <p
                    className={`mt-2 text-xs sm:text-sm ${
                      messages === "Invalid captcha*"
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {messages}
                  </p>
                )}
              </div>

              {/* Footer */}
              <footer className="p-4 sm:p-6 mt-2 rounded-b-lg flex justify-end space-x-3">
                <button
                  className="danger px-4 py-2 rounded text-sm sm:text-base"
                  onClick={handleClose}
                >
                  Close
                </button>
                <button
                  className="success px-4 py-2 rounded text-sm sm:text-base"
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  {loading ? "Sending OTP..." : "Next"}
                </button>
              </footer>
            </>
          )}

          {/* ---- Step 2: OTP ---- */}
          {step === "otp" && (
            <>
              <h1 className="text-center mb-2 font-bold text-base sm:text-lg">
                Please Enter OTP sent to the Mobile Number
              </h1>
              <div className="flex justify-center gap-2 sm:gap-4 mb-4 mt-4">
                {[...Array(6)].map((_, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      if (el) otpRefs.current[idx] = el;
                    }}
                    type="text"
                    value={otp[idx]}
                    inputMode="numeric"
                    maxLength={1}
                    autoFocus={idx === 0}
                    className="border border-blue-600 w-10 h-10 sm:w-12 sm:h-12 text-center rounded text-base"
                    placeholder="-"
                    onChange={(e) => handleChange(e, idx)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                  />
                ))}
              </div>

              {/* Timer / Resend */}
              <div className="flex justify-center text-center items-center mb-4">
                {timer > 0 ? (
                  <p className="text-gray-600 text-sm sm:text-base">
                    Time left: {timer}s
                  </p>
                ) : (
                  <button
                    onClick={handleResendOtp}
                    className="text-blue-600 font-semibold hover:underline cursor-pointer text-sm sm:text-base"
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              {/* Submit OTP */}
              <div className="mt-4">
                <button
                  className="bg-green-500 px-4 py-2 rounded w-full cursor-pointer text-white text-sm sm:text-base"
                  onClick={handleSubmitOtp}
                  disabled={loading}
                >
                  {loading ? "Verifying OTP..." : "Submit"}
                </button>
                {success == true && (
                  <p className="text-center m-2 text-green-500">{message}</p>
                )}
                {success == false && (
                  <p className="text-center m-2 text-red-500">{message}</p>
                )}
              </div>

              {/* Back button */}
              <div className="text-center mt-3">
                <button
                  className="text-blue-500 text-sm sm:text-base hover:underline cursor-pointer"
                  onClick={handleBack}
                >
                  ← Back
                </button>
              </div>
            </>
          )}

          {/* ---- Step 3: Profile ---- */}
          {step === "profile" && profile && (
            <div className="mt-6 flex justify-center">
              <div className="w-full max-w-md bg-white shadow-lg rounded-2xl border border-gray-200 overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 text-center">
                  <h2 className="text-xl font-semibold">ABHA Profile</h2>
                </div>

                {/* Profile Picture */}
                <div className="flex flex-col items-center ">
                  {profile.profilePhoto ? (
                    <img
                      src={`data:image/jpeg;base64,${profile.profilePhoto}`}
                      alt="Profile"
                      className="w-24 h-24 rounded-full border-4 border-white shadow-md object-cover"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-gray-200 flex items-center justify-center text-gray-500 text-2xl">
                      ?
                    </div>
                  )}
                  {/* <p className="mt-3 text-lg font-semibold text-gray-800">
          {profile.abhaAddress}
        </p>
        <span className="text-sm text-gray-500">{profile.abhaNumber}</span> */}
                </div>

                {/* Info Section */}
                <div className="p-6 space-y-4">
                  <div className="flex justify-between border-b pb-2">
                    <span className="font-medium text-gray-600">
                      ABHA Number
                    </span>
                    <span className="text-gray-800">{profile.abhaNumber}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="font-medium text-gray-600">
                      ABHA Address
                    </span>
                    <span className="text-gray-800">{profile.abhaAddress}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-600">
                      Date of Birth
                    </span>
                    <span className="text-gray-800">{profile.dateOfBirth}</span>
                  </div>
                </div>

                {/* Footer */}
                <div className="bg-gray-50 px-6 py-3 flex justify-center">
                  <button onClick={handleClose} className="danger">
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
export default Modal;

function unwrap() {
  throw new Error("Function not implemented.");
}
