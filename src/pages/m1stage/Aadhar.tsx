import React, { useEffect, useRef, useState } from "react";
import Layout from "../../components/layout";
import { FaEye, FaEyeSlash, FaCheck } from "react-icons/fa";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useDispatch, useSelector } from "react-redux";
import { requestOtp, verifyOtp } from "../../slices/otp/thunk";
import type { AppDispatch, RootState } from "../../store/store";
import axios from "axios";
import { fetchAbhaSuggestions } from "../../slices/suggestions/thunk";
import Loader from "../../components/loader";
import { downloadAbhaCard } from "../../slices/downloadCard/thunk";
import jsPDF from "jspdf";

const steps = [
  { title: "Aadhar Setup", description: "Add your Aadhar Details" },
  { title: "OTP Verification", description: "Enter Your OTP" },
  { title: "ABHA Address Setup", description: "Choose Your Address Details" },
  { title: "Complete", description: "Download Your ABHA Card" },
];

const TOTAL_STEPS = steps.length;

const Aadhar: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [parts, setParts] = useState<string[]>(["", "", ""]);
  const [otpParts, setOtpParts] = useState<string[]>(["", "", "", "", "", ""]);
  const [showPassword, setShowPassword] = useState(false); // Changed to false initially for dots
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [timer, setTimer] = useState<number>(120);
  const dispatch = useDispatch<AppDispatch>();
  const refs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];
  const [mobile, setMobile] = useState<string>("");
  const [profile, setProfile] = useState<Profile>();
  const [account, setAccount] = useState<boolean | null>(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState("");

  const otpRefs = Array.from({ length: 6 }, () =>
    useRef<HTMLInputElement>(null)
  );

  // Redux selectors
  const { message, loginId, txnId, messageVerify, xtoken, status } = useSelector(
    (state: RootState) => state.otp
  );

  const { suggestions, messagesug } = useSelector(
    (state: RootState) => state.suggestion
  );

  const { cardUrll, fileType, messageCard } = useSelector(
    (state: RootState) => state.downloadcard
  );

  const xtoken1 = localStorage.getItem("xToken");
  const accessToken = localStorage.getItem("accessToken");

  // Interface for profile
  interface Profile {
    ABHANumber: string;
    preferredAddress: string;
    firstName: string;
    middleName?: string;
    lastName: string;
    dob: string;
    photo?: string;
  }

  // Network status monitoring
  useEffect(() => {
    const handleOnline = () => {
      setError(null);
    };

    const handleOffline = () => {
      setError("You are offline. Please check your internet connection.");
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Timer effect
  useEffect(() => {
    if (timer === 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  // Aadhaar digit change handler
  const handleDigitChange = (idx: number, value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    const nextParts = [...parts];
    nextParts[idx] = digits;
    setParts(nextParts);

    const hasAnyValue = nextParts.some((p) => p.length > 0);
    const allFilled = nextParts.every((p) => p.length === 4);

    if (hasAnyValue && !completedSteps.includes(0)) {
      setActiveStep(0);
    } else if (!hasAnyValue) {
      setActiveStep(null);
    }

    if (allFilled) {
      // Keep activeStep if typing
    } else {
      setCompletedSteps((prev) => prev.filter((s) => s !== 0));
    }

    if (digits.length === 4 && idx < 2) refs[idx + 1].current?.focus();
  };

  // Aadhaar key down handler
  const handleKeyDown = (
    idx: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && parts[idx].length === 0 && idx > 0) {
      refs[idx - 1].current?.focus();
    }
  };

  // Send OTP handler - FIXED VERSION
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullAadhar = parts.join("");
    setLoading(true);
    setError(null);

    if (fullAadhar.length !== 12) {
      toast.error("Please enter full 12-digit Aadhaar number.");
      setLoading(false);
      return;
    }

    // Validate Aadhaar format
    if (!/^\d{12}$/.test(fullAadhar)) {
      toast.error("Aadhaar number should contain only digits.");
      setLoading(false);
      return;
    }

    setOtpParts(["", "", "", "", "", ""]);

    try {
      console.log("Sending OTP request for Aadhaar:", fullAadhar);
      const resultAction = await dispatch(requestOtp(fullAadhar));

      if (requestOtp.fulfilled.match(resultAction)) {
        const payload = resultAction.payload as any;
        console.log("OTP Response payload:", payload);

        // Check for success based on your API response structure
        if (payload?.status === true || payload?.status === "true" || payload?.success) {
          toast.success(payload?.data?.message || payload?.message || "OTP sent successfully!");
          setTimer(120);

          if (!completedSteps.includes(0)) {
            setCompletedSteps((prev) => [...prev, 0]);
          }

          setCurrentStep(1);
          setActiveStep(null);
        } else {
          // Handle API error response
          const errorMsg = payload?.data?.message || payload?.message || "Failed to send OTP";
          toast.error(errorMsg);
          setError(errorMsg);
        }
      } else if (requestOtp.rejected.match(resultAction)) {
        const payload = resultAction.payload as any;
        const errorMsg = payload?.message || "Failed to send OTP. Please check your network connection.";
        toast.error(errorMsg);
        setError(errorMsg);
        console.error("OTP request rejected:", payload);
      }
    } catch (err: any) {
      console.error("OTP request exception:", err);
      toast.error("Network error. Please check your internet connection.");
      setError("Network error. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  // OTP digit change handler
  const handleOtpChange = (idx: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(0, 1);
    if (!/^\d?$/.test(value)) return;
    const nextOtpParts = [...otpParts];
    nextOtpParts[idx] = digit;
    setOtpParts(nextOtpParts);

    const hasAnyValue = nextOtpParts.some((p) => p.length > 0);
    const allFilled = nextOtpParts.every((p) => p.length === 1);

    if (hasAnyValue && !completedSteps.includes(1)) {
      setActiveStep(1);
    } else if (!hasAnyValue) {
      setActiveStep(null);
    }

    if (!allFilled) {
      setCompletedSteps((prev) => prev.filter((s) => s !== 1));
    }

    if (digit.length === 1 && idx < otpRefs.length - 1)
      otpRefs[idx + 1].current?.focus();
  };

  // OTP key down handler
  const handleOtpKeyDown = (
    idx: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && otpParts[idx].length === 0 && idx > 0) {
      otpRefs[idx - 1].current?.focus();
    }
  };

  // OTP submit handler - FIXED VERSION
  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimer(0);
    setError(null);

    const allFilled = otpParts.every((p) => p.length === 1);
    if (!allFilled) {
      toast.error("Please enter full OTP.");
      setLoading(false);
      return;
    }

    if (!mobile || mobile.length !== 10 || !/^\d{10}$/.test(mobile)) {
      toast.error("Please enter a valid 10-digit mobile number.");
      setLoading(false);
      return;
    }

    if (!txnId) {
      toast.error("Transaction ID missing. Please request OTP again.");
      setLoading(false);
      return;
    }

    const otpValue = otpParts.join("");

    try {
      console.log("Verifying OTP with txnId:", txnId, "mobile:", mobile);
      const resultAction = await dispatch(
        verifyOtp({
          txnId: txnId,
          otpValue,
          mobile,
        })
      );

      if (verifyOtp.fulfilled.match(resultAction)) {
        const payload = resultAction.payload;
        console.log("OTP Verification response:", payload);

        // Check for success based on your API response structure
        if (payload?.status === true || payload?.status === "true" || payload?.success) {
          toast.success(payload.message || "OTP verified successfully");

          // Fetch suggestions for new user
          if (!account && txnId && accessToken) {
            await dispatch(fetchAbhaSuggestions({ txnId, accessToken }));
          }

          if (!completedSteps.includes(1)) {
            setCompletedSteps((prev) => [...prev, 1]);
          }

          setCurrentStep(2);
          setActiveStep(null);
        } else {
          const errorMsg = payload?.message || "OTP verification failed";
          toast.error(errorMsg);
          setError(errorMsg);
        }
      } else if (verifyOtp.rejected.match(resultAction)) {
        const payload = resultAction.payload as any;
        const errorMsg = payload?.message || "OTP verification failed";
        toast.error(errorMsg);
        setError(errorMsg);
        console.error("OTP verification rejected:", payload);
      }
    } catch (err) {
      console.error("OTP verification exception:", err);
      toast.error("Network error during OTP verification");
      setError("Network error during OTP verification");
    } finally {
      setLoading(false);
    }
  };

  // ABHA address change handler
  const handleAddressChange = (value: string) => {
    setSelectedAddress(value);

    if (value) {
      setActiveStep(2);
      setCompletedSteps((prev) => prev.filter((s) => s !== 2));
    } else {
      setActiveStep(null);
      setCompletedSteps((prev) => prev.filter((s) => s !== 2));
    }
  };

  // ABHA address submit handler
  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (!selectedAddress || selectedAddress.trim() === "") {
      toast.error("Please select or enter an ABHA address");
      setLoading(false);
      return;
    }

    if (!abhaRegex.test(selectedAddress)) {
      toast.error("Invalid ABHA address format");
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post(
        "https://api.fifpclub.com/qa/api/ABDM/EnrolmentViaAadhar/submitABHAAddress",
        { txnId, token: accessToken, abhaAddress: selectedAddress }
      );

      if (res.data?.status === "true") {
        if (!completedSteps.includes(2)) {
          setCompletedSteps((prev) => [...prev, 2]);
        }

        setCurrentStep(3);
        setActiveStep(3);

        toast.success(
          res.data?.message || "ABHA address submitted successfully"
        );

        dispatch(downloadAbhaCard({ accessToken, xtoken1 }));
      } else {
        toast.error(res.data?.message || "Failed to submit ABHA address");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // View card handler
  const handleViewCard = async () => {
    try {
      setLoading(true);
      const resultAction = await dispatch(
        downloadAbhaCard({ accessToken, xtoken1 })
      );
      if (downloadAbhaCard.fulfilled.match(resultAction)) {
        toast.success(resultAction.payload.messageCard);
      } else if (downloadAbhaCard.rejected.match(resultAction)) {
        toast.error(resultAction.payload as string);
      }
    } catch (err) {
      toast.error("Unexpected error while fetching ABHA Card");
    } finally {
      setLoading(false);
    }
    if (!completedSteps.includes(3)) {
      setCompletedSteps((prev) => [...prev, 3]);
    }
    setCurrentStep(4);
    setActiveStep(null);
  };

  // Download card handler
  const handleDownload = () => {
    if (!cardUrll) return;

    try {
      const pdf = new jsPDF();
      pdf.addImage(cardUrll, "PNG", 10, 10, 180, 250);
      pdf.save("ABHA_Card.pdf");
    } catch (error) {
      console.error("Error generating PDF:", error);
    }
  };

  // ABHA address regex
  const abhaRegex =
    /^(?=.{8,18}$)(?![._])(?!.*[._]$)[a-zA-Z0-9]+([._]?[a-zA-Z0-9]+)*$/;

  // Render form based on current step
  const renderForm = () => {
    switch (currentStep) {
            
   case 0:
  return (
    <>
      {loading && <Loader />}
      <form onSubmit={handleSendOtp} className="w-full max-w-lg mx-auto">
        <h2 className="text-2xl font-bold text-center mb-8 text-blue-900">
          Create Ayushman Bharat Health Account
        </h2>
        <p className="text-gray-600 text-center mb-4">ABHA Card (Health ID)</p>
        <div className="flex items-center justify-center gap-3 text-lg font-semibold text-gray-800 mb-6 px-4 py-2">
          <span className="tracking-wide">Approved by NHA</span>
          <img
            src="/img/nha.png"
            alt="NHA Logo"
            className="h-8 w-auto drop-shadow-sm"
          />
        </div>
        
        {/* Removed "Enter your Aadhaar Number to create ABHA" text */}

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded text-center">
            {error}
          </div>
        )}

        {/* Aadhaar Input Boxes + Single Eye Icon */}
        <div className="flex justify-center items-center gap-3 mb-6">
          {/* 3 Input Boxes */}
          <div className="flex items-center gap-4">
            {parts.map((val, i) => (
              <input
                key={i}
                ref={refs[i]}
                type={showPassword ? "text" : "password"} // Show dots initially (showPassword = false)
                value={val}
                onChange={(e) => handleDigitChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                inputMode="numeric"
                pattern="\d*"
                maxLength={4} 
                placeholder="••••"
                aria-label={`Aadhaar part ${i + 1}`}
                className="h-14 w-24 sm:w-28 rounded-lg border border-slate-400 text-center text-lg font-semibold tracking-widest outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            ))}
          </div>

          {/* Single Eye Icon — Placed Outside (Right Side) of 3rd box */}
          <span
            className="text-2xl cursor-pointer text-gray-600 hover:text-gray-800 transition-colors ml-2"
            onClick={() => setShowPassword(!showPassword)}
          >
             {showPassword ? <FaEyeSlash /> : <FaEye />} 
            
          </span>
        </div>

        <button
          type="submit"
          disabled={parts.join("").length !== 12 || loading}
          className={`w-full py-3 rounded-lg font-semibold text-white transition 
            ${
              parts.join("").length === 12 && !loading
                ? "bg-green-600 hover:bg-green-700 shadow-md"
                : "bg-green-300 cursor-not-allowed"
            }`}
        >
          {loading ? "Sending OTP..." : "Send OTP"}
        </button>
      </form>
    </>
  );
       

        

      // ... rest of your cases remain the same
      case 1:
        return (
          <div className="h-[calc(200vh-100px)] overflow-y-auto px-4">
            {loading && <Loader />}
            <form
              onSubmit={handleOtpSubmit}
              className="w-full max-w-md mx-auto pb-6 px-4 bg-white rounded-lg"
            >
              <h2 className="text-2xl font-bold text-center text-blue-900 mb-1">
                Create Ayushman Bharat Health Account
              </h2>
              <p className="text-gray-600 text-center mb-4">ABHA Card (Health ID)</p>

              <div className="flex items-center justify-center gap-2 text-base font-semibold text-gray-800 mb-6">
                <span>Approved by NHA</span>
                <img
                  src="/img/nha.png"
                  alt="NHA Logo"
                  className="h-7 w-auto drop-shadow-sm"
                />
              </div>

              <p className="text-center text-sm text-gray-700 mb-4">
                OTP has been sent to your Aadhaar-linked mobile number
              </p>

              {/* Network Error Display */}
              {error && (
                <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded text-center">
                  {error}
                </div>
              )}

              <div className="flex justify-center gap-3 mb-4">
                {otpParts.map((val, i) => (
                  <input
                    key={i}
                    ref={otpRefs[i]}
                    type="text"
                    value={val}
                    placeholder="-"
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    inputMode="numeric"
                    maxLength={1}
                    className="h-12 w-12 rounded-lg border border-slate-400 text-center text-lg font-semibold focus:border-blue-500 focus:ring-2 focus:ring-blue-300"
                  />
                ))}
              </div>

              <div className="flex justify-center items-center gap-2 text-sm mb-3">
                <span>Didn't receive OTP?</span>
                {timer > 0 ? (
                  <span className="text-gray-700">Resend in {timer}s</span>
                ) : (
                  <span
                    className="text-red-500 font-medium cursor-pointer"
                    onClick={handleSendOtp}
                  >
                    Resend OTP
                  </span>
                )}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 text-center">
                  Enter the Mobile Number you would like to link with ABHA
                </label>
                <input
                  type="tel"
                  placeholder="Mobile Number*"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                  className="w-full h-12 rounded-lg border border-slate-400 px-4 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                />
              </div>

              <p className="text-center text-green-600">{messageVerify}</p>

              <div className="flex justify-between gap-4 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentStep(0);
                    setActiveStep(0);
                    setError(null);
                  }}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg shadow text-sm font-medium"
                >
                  Previous
                </button>

                <button
                  type="submit"
                  className={`flex-1 py-2 rounded-lg font-semibold text-white transition ${
                    otpParts.join("").length === 6 && !loading
                      ? "bg-green-600 hover:bg-green-700 shadow-md"
                      : "bg-green-300 cursor-not-allowed"
                  }`}
                  disabled={otpParts.join("").length !== 6 || loading}
                >
                  {loading ? "Verifying..." : "Submit OTP"}
                </button>
              </div>
            </form>
          </div>
        );

      // ... rest of your cases remain unchanged
      case 2:
        return (
          <>
            {loading && <Loader />}
            <form
              onSubmit={handleAddressSubmit}
              className="w-full max-w-lg mx-auto"
            >
              <h2 className="text-1xl font-bold text-center m-2 text-blue-900 overflow-y-auto">
                Create Ayushman Bharat Health Account
              </h2>
              <p className="text-center text-sm font-semifold text-gray-500">
                We've generated suggested ABHA addresses based on your details.
                <br />
                Choose one or create your own.
              </p>

              <div className="mt-2 flex flex-col gap-3">
                {suggestions.map((sug, i) => (
                  <label
                    key={i}
                    className={`w-full flex items-center gap-3 p-4 m-1 rounded-xl cursor-pointer border
                      transition-all duration-200 shadow-sm
                      ${
                        selectedAddress === sug
                          ? "border-blue-500 bg-blue-50 shadow-md"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                  >
                    <input
                      type="radio"
                      name="abhaSuggestion"
                      value={sug}
                      checked={selectedAddress === sug}
                      onChange={(e) => handleAddressChange(e.target.value)}
                      className="hidden"
                    />
                    <span
                      className={`w-5 h-5 rounded-full border flex items-center justify-center
                        ${
                          selectedAddress === sug
                            ? "border-blue-500 bg-blue-500"
                            : "border-gray-300"
                        }`}
                    >
                      {selectedAddress === sug && (
                        <span className="w-2 h-2 bg-white rounded-full" />
                      )}
                    </span>
                    <span
                      className={`font-medium truncate ${
                        selectedAddress === sug
                          ? "text-blue-600"
                          : "text-gray-700"
                      }`}
                    >
                      {sug}
                    </span>
                  </label>
                ))}
              </div>

              <div className="mt-4">
                <div className="flex items-center m-2">
                  <div className="h-px bg-gray-400 w-full" />
                  <span className="px-3 text-gray-500 text-sm">or</span>
                  <div className="h-px bg-gray-400 w-full" />
                </div>
                <div className="flex justify-center">
                  <input
                    type="text"
                    placeholder="Enter custom address"
                    value={selectedAddress}
                    onChange={(e) => handleAddressChange(e.target.value)}
                    className="w-80 items-center justify-center h-12 rounded-lg border border-slate-400 px-4 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />
                </div>
                {selectedAddress && !abhaRegex.test(selectedAddress) && (
                  <p className="text-red-500 text-sm pt-1 text-center">
                    Must be 8–18 chars, letters/numbers, one dot/underscore
                    allowed (not at start/end)
                  </p>
                )}
                {selectedAddress && abhaRegex.test(selectedAddress) && (
                  <p className="text-green-600 text-sm text-center">
                    Valid ABHA address
                  </p>
                )}
              </div>

              <div className="flex justify-center">
                <button
                  type="submit"
                  className="success m-2"
                  disabled={
                    !selectedAddress || !abhaRegex.test(selectedAddress) || loading
                  }
                >
                  {loading ? "Processing..." : "Continue"}
                </button>
              </div>
            </form>
          </>
        );

      case 3:
        return (
          <>
            {loading && <Loader />}
            <div className="flex flex-col items-center gap-4">
              {error && <p className="text-red-500">{error}</p>}
              {cardUrll && (
                <div className="p-4">
                  <div className="flex justify-center mb-4">
                    {fileType === "image/png" && (
                      <img
                        src={cardUrll}
                        alt="ABHA Card"
                        className="w-full rounded shadow-inner h-80 w-[300px]"
                      />
                    )}

                    {fileType === "application/pdf" && (
                      <img
                        src={cardUrll}
                        title="ABHA Card PDF"
                        width="100%"
                        height="500px"
                        className="rounded border"
                      />
                    )}
                  </div>

                  <div className="flex items-center justify-center">
                    <a
                      href={cardUrll}
                      download="ABHA_Card"
                      onClick={() => {
                        handleDownload();
                        if (!completedSteps.includes(3)) {
                          setCompletedSteps((prev) => [...prev, 3]);
                        }
                      }}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      Download Card
                    </a>
                  </div>
                </div>
              )}
            </div>
          </>
        );

      default:
        return <div>Other steps...</div>;
    }
  };

  return (
    <Layout>
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="min-h-screen bg-gray-100 p-4">
        <div className="w-full bg-white shadow p-4 flex items-center justify-between rounded-lg">
          <h3 className="text-lg sm:text-xl font-bold text-center flex-1">
            Aadhar Enrollment
          </h3>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded cursor-pointer shadow"
          >
            Back
          </button>
        </div>

        {profile && account && (
          <h2 className="text-center font-semibold text-blue-500 mt-5 mb-2">
            Your profile Already Created
          </h2>
        )}
        
        {profile && account ? (
          <>
            {loading && <Loader />}
            <div className="flex justify-center items-center w-full">
              <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-4xl">
                <h2 className="text-2xl font-semibold text-black mb-6 text-center">
                  ABHA Profile
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="text-center">
                    <img
                      src={
                        profile.photo?.startsWith("http")
                          ? profile.photo
                          : `data:image/jpeg;base64,${profile.photo}`
                      }
                      alt="Profile"
                      className="w-32 h-40 mx-auto object-cover border-4 border-blue-200 shadow-md rounded-lg mb-4"
                    />

                    <div className="bg-gray-50 p-4 rounded-lg shadow-inner text-gray-700 text-left space-y-2">
                      <p>
                        <span className="font-semibold">ABHA Number:</span>{" "}
                        {profile.ABHANumber}
                      </p>
                      <p>
                        <span className="font-semibold">ABHA Address:</span>{" "}
                        {profile.preferredAddress}
                      </p>
                      <p>
                        <span className="font-semibold">Name:</span>{" "}
                        {profile.firstName} {profile.middleName}{" "}
                        {profile.lastName}
                      </p>
                      <p>
                        <span className="font-semibold">DOB:</span>{" "}
                        {profile.dob}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleViewCard}
                      className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700"
                    >
                      {loading ? "Loading..." : "View Card"}
                    </button>

                    {error && <p className="text-red-500 mt-2">{error}</p>}
                  </div>

                  {cardUrll && (
                    <div className="flex flex-col items-center">
                      <img
                        src={cardUrll}
                        title="ABHA Card"
                        className="w-full h-80 border rounded-lg shadow"
                      />
                      <button
                        onClick={handleDownload}
                        className="mt-3 px-4 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700"
                      >
                        Download Card
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="w-full mt-2 flex flex-col lg:flex-row gap-6">
            <div className="lg:w-1/4 flex flex-col mb-5 shadow-lg bg-white p-6 rounded-lg w-full h-125">
              {steps.map((step, i) => {
                let circleClasses =
                  "flex items-center justify-center rounded-full border-2 font-semibold transition-all duration-300 w-12 h-12 flex-shrink-0";

                if (completedSteps.includes(i)) {
                  circleClasses += " bg-green-500 border-green-500 text-white";
                } else if (activeStep === i) {
                  circleClasses += " bg-blue-500 border-blue-500 text-white";
                } else {
                  circleClasses += " bg-gray-300 border-gray-400 text-gray-600";
                }

                return (
                  <div key={i} className="flex flex-1">
                    <div className="flex flex-col items-center mr-2">
                      <div className={circleClasses}>
                        {completedSteps.includes(i) ? <FaCheck /> : i + 1}
                      </div>
                      {i < TOTAL_STEPS - 1 && (
                        <div
                          className={`w-0.5 flex-1 ${
                            completedSteps.includes(i)
                              ? "bg-green-500"
                              : "bg-slate-300"
                          }`}
                        />
                      )}
                    </div>

                    <div className="pt-2">
                      <span
                        className={`block font-semibold ${
                          completedSteps.includes(i)
                            ? "text-green-600"
                            : activeStep === i
                            ? "text-blue-600"
                            : "text-gray-600"
                        }`}
                      >
                        {step.title}
                      </span>
                      <span className="text-xs text-gray-500">
                        {step.description}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex-1 bg-white rounded-2xl shadow-lg p-8 flex flex-col justify-start h-120">
              {renderForm()}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Aadhar;