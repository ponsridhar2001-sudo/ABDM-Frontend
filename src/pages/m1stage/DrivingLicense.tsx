import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/layout";
import {
  loadCaptchaEnginge,
  LoadCanvasTemplateNoReload,
  validateCaptcha,
} from "react-simple-captcha";
import { useDispatch, useSelector } from "react-redux";
import {
  DrivingLicenseSendOtp,
  DrivingLicenseVerifyOtp,
} from "../../slices/drivinglicense/thunk";
import { AppDispatch, RootState } from "../../store/store";
import { FiRefreshCcw } from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import Loader from "../../components/loader";
import { createDrivingLicenseProfile } from "../../slices/drivinglicense/thunkProfile";


const steps = [
  "Mobile Authentication",
  "Profile & Consent Collection",
  "Process Completion",
];

const DrivingLicense: React.FC = () => {
  const [mobile, setMobile] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [showOtp, setShowOtp] = useState(false);
  const [error, setError] = useState("");
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    mobile: "",
    licenseNumber: "",
    firstName: "",
    middleName: "",
    lastName: "",
    day: "",
    month: "",
    year: "",
    gender: "",
    address: "",
    pincode: "",
    district: "",
    state: "",
    frontImage: null as File | null,
    backImage: null as File | null,
  });
  const dispatch = useDispatch<AppDispatch>();
  const { txnId, message } = useSelector((state: RootState) => state.dlmobileauth);
const{messageProfile,  enrolProfile}=useSelector((state:RootState)=>state.Dlprofile)


const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
  const { name, value, type } = e.target;

  // Only update formData if input is NOT file type
  if (type !== "file") {
    setFormData(prev => ({ ...prev, [name]: value }));
  }
};

 const handleFileChange = (
  e: React.ChangeEvent<HTMLInputElement>,
  field: "frontImage" | "backImage"
) => {
  const file = e.target.files?.[0];
  if (file) {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove prefix: "data:image/...;base64,"
      const cleanBase64 = base64String.split(",")[1];
      setFormData(prev => ({
        ...prev,
        [field]: cleanBase64,
      }));
    };
    reader.readAsDataURL(file);
  }
};


  useEffect(() => {
    if (activeStep === 0) {
      loadCaptchaEnginge(6);
    }
  }, [activeStep]);

  const handleSendOtp = async () => {
    setLoading(true)
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError("Enter a valid 10-digit mobile number.");
      setLoading(false);
      return;
    }
    if (!validateCaptcha(captchaInput)) {
      setError("Invalid captcha. Try again.");
      setLoading(false);
      return;
    }
    setError("");
    setShowOtp(true);
    try {
      const resultAction = await dispatch(DrivingLicenseSendOtp({ mobileNo: mobile }));
      if (DrivingLicenseSendOtp.fulfilled.match(resultAction)) {
        // Optionally show toast/message
      } else if (DrivingLicenseSendOtp.rejected.match(resultAction)) {
        const payload = resultAction.payload as any;
        toast.error(payload?.error?.message || payload?.message || "OTP verification failed");
      }
    } catch (err) {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false)
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true)
    const enteredOtp = otp.join("");
    if (enteredOtp.length !== 6) {
      toast.error("Please enter the full 6-digit OTP.");
      setLoading(false);
      return;
    }
    if (!txnId) {
      toast.error("Transaction ID missing. Please request OTP again.");
      setLoading(false);
      return;
    }
    try {
      const resultAction = await dispatch(DrivingLicenseVerifyOtp({ otp: enteredOtp }));
      if (DrivingLicenseVerifyOtp.fulfilled.match(resultAction)) {
        toast.success("OTP verified successfully!");
        setActiveStep(1);
        setShowOtp(false);
      } else if (DrivingLicenseVerifyOtp.rejected.match(resultAction)) {
        const payload = resultAction.payload as any;
        toast.error(payload?.error?.message || payload?.message || "OTP verification failed");
      }
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false)
    }
  };
const handleProfile = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);

  // ✅ Format DOB
  const year = formData.year || "2000";
  const month = formData.month ? formData.month.toString().padStart(2, "0") : "01";
  const day = formData.day ? formData.day.toString().padStart(2, "0") : "01";
  const dob = `${year}-${month}-${day}`;

  try {
    const resultAction = await dispatch(
      createDrivingLicenseProfile({
        documentId: formData.licenseNumber,
        firstName: formData.firstName,
        middleName: formData.middleName ,
        lastName: formData.lastName,
        dob,
        gender: formData.gender,
        frontSideImage: formData.frontImage || null,
        backSideImage: formData.backImage || null,
        address: formData.address,
        district: formData.district,
        state: formData.state,
        pinCode: formData.pincode,
      })
    );

    // ✅ Handle success
    if (createDrivingLicenseProfile.fulfilled.match(resultAction)) {
      const payload = resultAction.payload as any;
      toast.success(payload?.message || "Profile created successfully!");
      // you can navigate or change step here if needed
    }

    // ❌ Handle failure
    else if (createDrivingLicenseProfile.rejected.match(resultAction)) {
      const payload = resultAction.payload as any;
      toast.error(payload?.error?.message || payload?.message || "Failed to create profile!");
    }
  } catch (err) {
    toast.error("Something went wrong. Please try again.");
  } finally {
    setLoading(false);
  }
};


  const Stepper = () => (
    <div className="flex flex-col mt-10">
      <h3 className="text-lg font-semibold text-center mb-4">Progress</h3>
      <div className="flex flex-col">
        {steps.map((label, index) => {
          let circleClasses = "w-10 h-10 flex items-center justify-center rounded-full font-bold z-10";
          if (index < activeStep) circleClasses += " bg-green-500 text-white";
          else if (index === activeStep) circleClasses += " bg-blue-600 text-white";
          else circleClasses += " bg-gray-300 text-gray-600";
          return (
            <div key={index} className="flex items-center relative mb-6 last:mb-0 mt-2">
              {index !== steps.length - 1 && (
                <div className="absolute left-3.5 top-8 w-1 h-full bg-gray-300"></div>
              )}
              <div className={circleClasses}>{index + 1}</div>
              <span
                className={`ml-3 text-sm ${
                  index === activeStep
                    ? "font-semibold text-blue-600"
                    : index < activeStep
                    ? "text-green-600"
                    : "text-gray-600"
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <Layout>
      {loading && <Loader />}
      <ToastContainer />
      {/* ✅ MAIN CONTAINER WITH CURSOR-POINTER - This will make entire portal show pointer cursor */}
      <div className="w-full px-4 md:py-10 cursor-pointer" style={{ cursor: 'pointer' }}>
        {/* Back Button - Added in top right corner */}
        <div className="w-full max-w-6xl mx-auto mb-6 flex justify-end">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg cursor-pointer shadow transition duration-200"
          >
            Back
          </button>
        </div>

        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">
          {/* Stepper */}
          <div className="w-full lg:w-1/4 bg-white shadow-md rounded-2xl p-6 mt-10 text-lg">
            <Stepper />
          </div>
          {/* Main Form Card with header and scroll */}
          <div className="w-full lg:flex-1 flex justify-center items-start">
            <div className="w-full max-w-4xl bg-white border border-gray-300 rounded-xl shadow-lg p-6 max-h-[80vh] overflow-y-auto">
             {activeStep !== 1 &&( <>
               <h3 className="text-xl md:text-2xl font-semibold text-center mb-2">
                Create ABHA Number Using Driving Licence
              </h3> 
              <p className="text-gray-600 text-center mb-4 text-sm md:text-base">
                ABHA Card (Health ID)
              </p>
              {/* Approved by NHA */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 text-sm md:text-lg font-semibold text-gray-800 mb-6 px-4 py-2">
                <span className="tracking-wide">Approved by NHA</span>
                <img
                  src="/img/nha.png"
                  alt="NHA Logo"
                  className="h-6 md:h-8 w-auto drop-shadow-sm"
                />
              </div>
              </>)}
              
              {/* Step 1 */}
              {activeStep === 0 && (
                <>
                  {!showOtp ? (
                    <>
                      <div className="mb-6">
                        <label className="block mb-2 font-medium">
                          Mobile Number
                        </label>
                        <input
                          type="text"
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          placeholder="Enter 10-digit mobile"
                          className="w-full p-2 rounded-md border border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-300 focus:border-blue-500 focus:outline-none bg-gray-50"
                        />
                      </div>
                      {/* Captcha */}
                      <div className="mb-6">
                        <label className="block mb-2 font-medium text-gray-700">
                          Captcha Verification
                        </label>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-gray-100 p-3 rounded-md">
                          <div className="flex items-center space-x-2">
                            <LoadCanvasTemplateNoReload />
                            <FiRefreshCcw
                              size={20}
                              className="cursor-pointer text-gray-600 hover:text-gray-800"
                              onClick={() => loadCaptchaEnginge(6)}
                            />
                          </div>
                          <input
                            type="text"
                            value={captchaInput}
                            onChange={(e) => setCaptchaInput(e.target.value)}
                            placeholder="Enter Captcha"
                            className="p-2 w-full border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
                          />
                        </div>
                      </div>
                      {error && (
                        <p className="text-red-500 text-sm mb-3">{error}</p>
                      )}
                      <div className="flex justify-center">
                        <button
                          onClick={handleSendOtp}
                          className="w-full sm:w-64 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                        >
                          Send OTP
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="font-medium mb-4 text-center">{message}</div>
                      <form onSubmit={handleVerifyOtp} className="flex flex-col items-center gap-4">
                        <div className="grid grid-cols-6 gap-2 sm:gap-3">
                          {otp.map((digit, idx) => (
                            <input
                              key={idx}
                              type="text"
                              maxLength={1}
                              value={digit}
                              onChange={(e) => {
                                const val = e.target.value.replace(/[^0-9]/g, "");
                                const newOtp = [...otp];
                                newOtp[idx] = val;
                                setOtp(newOtp);
                                if (val && idx < otp.length - 1) {
                                  const next = document.getElementById(
                                    `otp-${idx + 1}`
                                  ) as HTMLInputElement;
                                  next?.focus();
                                }
                              }}
                              id={`otp-${idx}`}
                              className="w-10 h-10 sm:w-14 sm:h-14 text-center text-lg border rounded-md focus:ring-2 focus:ring-blue-400"
                            />
                          ))}
                        </div>
                        {error && (
                          <p className="text-red-500 text-sm mt-2">{error}</p>
                        )}
                        <div className="mt-4 w-full flex justify-center">
                          <button
                            type="submit"
                            className="w-full sm:w-64 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
                          >
                            Verify OTP
                          </button>
                        </div>
                      </form>
                    </>
                  )}
                </>
              )}
              {/* Step 2 */}
             {activeStep === 1 && (
      <>
        <form className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <h2 className="col-span-full text-xl font-bold mb-2 text-center ">
            Verify Driving Licence for ABHA number
          </h2>
          {/* All input fields with reduced padding and margin */}
          <div>
            <label className="block text-sm font-medium mb-1">Mobile Number</label>
            <input
              type="text"
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
              className="w-full  px-3 py-1.5 rounded-md border border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-300 focus:border-blue-500 focus:outline-none bg-gray-50"
              placeholder="91 - 9876543210"
            />
          </div>
          {/* Repeat above pattern for other fields... */}
          {/* Driving Licence number */}
          <div>
            <label className="block text-sm font-medium mb-1 ">Driving Licence number<span className="text-red-500">*</span></label>
            <input
              type="text"
              name="licenseNumber"
              value={formData.licenseNumber}
              onChange={handleChange}
              className="w-full border rounded px-3 py-1.5  border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-300 focus:border-blue-500 focus:outline-none bg-gray-50"
              required
            />
          </div>
          {/* First name */}
          <div>
            <label className="block text-sm font-medium mb-1">First name<span className="text-red-500">*</span></label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              className="w-full  rounded px-3 py-1.5  border-gray-300 shadow-md focus:ring-2 focus:ring-blue-300 focus:border-blue-500 focus:outline-none bg-gray-50"
              required
            />
          </div>
          {/* Middle name */}
          <div>
            <label className="block text-sm font-medium mb-1">Middle name</label>
            <input
              type="text"
              name="middleName"
              value={formData.middleName}
              onChange={handleChange}
              className="w-full border rounded px-3 py-1.5  border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-300 focus:border-blue-500 focus:outline-none bg-gray-50"
            />
          </div>
          {/* Last name */}
          <div>
            <label className="block text-sm font-medium mb-1">Last name<span className="text-red-500">*</span></label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              className="w-full border rounded px-3 py-1.5  border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-300 focus:border-blue-500 focus:outline-none bg-gray-50"
              required
            />
          </div>
          {/* Date of Birth */}
            <div>
  <label className="block mb-2 text-sm font-semibold text-gray-700">Date of Birth <span className="text-red-500">*</span></label>
  <div className="flex space-x-2 rounded-lg border border-gray-300 bg-white p-1 shadow-sm">
    <select
      name="day"
      value={formData.day}
      onChange={handleChange}
      className="w-1/3 rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm font-medium text-gray-700 outline-none
                 transition duration-200 ease-in-out
                 focus:border-blue-500 focus:ring-1 focus:ring-blue-500
                 hover:border-blue-400 cursor-pointer"
      style={{ appearance: 'none', WebkitAppearance: 'none', MozAppearance: 'none' }}
    >
      <option value="" disabled>Day</option>
      {[...Array(31)].map((_, i) => (
        <option key={i + 1} value={i + 1}>{i + 1}</option>
      ))}
    </select>

    <select
      name="month"
      value={formData.month}
      onChange={handleChange}
      className="w-1/3 rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm font-medium text-blue-700 outline-none
                 transition duration-200 ease-in-out
                 focus:border-blue-500 focus:ring-1 focus:ring-blue-500
                 hover:border-blue-400 cursor-pointer"
      style={{ appearance: 'none', WebkitAppearance: 'none', MozAppearance: 'none' }}
    >
      <option value="" disabled>Month</option>
      {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((m, i) => (
        <option key={i} value={i + 1}>{m}</option>
      ))}
    </select>

    <select
      name="year"
      value={formData.year}
      onChange={handleChange}
      className="w-1/3 rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm font-medium text-gray-700 outline-none
                 transition duration-200 ease-in-out
                 focus:border-blue-500 focus:ring-1 focus:ring-blue-500
                 hover:border-blue-400 cursor-pointer"
      style={{ appearance: 'none', WebkitAppearance: 'none', MozAppearance: 'none' }}
    >
      <option value="" disabled>Year</option>
      {Array.from({length: 100}, (_, i) => new Date().getFullYear() - i).map(y => (
        <option key={y} value={y}>{y}</option>
      ))}
    </select>
  </div>
</div>     
          {/* Gender */}
          
           
 <div>
                      <label className="block mb-1 text-sm font-medium">Gender<span className="text-red-600">*</span></label>
                      <div className="flex gap-4 mt-1">
                        {["M", "F", "Transgender"].map((g) => (
                          <label key={g} className="flex items-center gap-2">
                            <input type="radio" name="gender" value={g} checked={formData.gender === g} onChange={handleChange} />
                            {g}
                          </label>
                        ))}
                      </div>
                    </div>
        
          {/* Address */}
          <div className="col-span-full">
            <label className="block text-sm font-medium mb-1">Address<span className="text-red-500">*</span></label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              className="w-full border rounded px-3 py-1.5  border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-300 focus:border-blue-500 focus:outline-none bg-gray-50"
              required
            />
          </div>
          {/* District */}
          <div>
            <label className="block text-sm font-medium mb-1">District<span className="text-red-500">*</span></label>
            <input
              type="text"
              name="district"
              value={formData.district}
              onChange={handleChange}
              className="w-full border rounded px-3 py-1.5  border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-300 focus:border-blue-500 focus:outline-none bg-gray-50"
            />
          </div>
          {/* State */}
          <div>
            <label className="block text-sm font-medium mb-1">State<span className="text-red-500">*</span></label>
            <input
              type="text"
              name="state"
              value={formData.state}
              onChange={handleChange}
              className="w-full border rounded px-3 py-1.5  border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-300 focus:border-blue-500 focus:outline-none bg-gray-50"
            />
          </div>
          {/* Pincode */}
          <div>
            <label className="block text-sm font-medium mb-1">Pincode<span className="text-red-500">*</span></label>
            <input
              type="text"
              name="pincode"
              value={formData.pincode}
              onChange={handleChange}
              className="w-full border rounded px-3 py-1.5  border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-300 focus:border-blue-500 focus:outline-none bg-gray-50"
            />
          </div>

          {/* File uploads in two column grid */}
          <div className="col-span-full grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Upload Driving Licence (Frontside)<span className="text-red-500">*</span>
              </label>
              <div className="border-2 border-dashed border-blue-400 rounded-lg p-3 mt-1 cursor-pointer">
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  onChange={e => handleFileChange(e, "frontImage")}
                  className="block mb-1"
                />
                <p className="text-xs text-gray-500">.png, .jpg, .jpeg files supported. Max size 150KB</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Upload Driving Licence (Backside)<span className="text-red-500">*</span>
              </label>
              <div className="border-2 border-dashed border-blue-400 rounded-lg p-3 mt-1 cursor-pointer">
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  onChange={e => handleFileChange(e, "backImage")}
                  className="block mb-1"
                />
                <p className="text-xs text-gray-500">.png, .jpg, .jpeg files supported. Max size 150KB</p>
              </div>
            </div>
          </div>
        </form>

        <button
          onClick={handleProfile}
          className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
        >
          Continue
        </button>
      </>
    )}
              
              {/* Step 3 */}
              {activeStep === 2 && (
                <div className="text-center text-green-600 font-semibold mb-4">
                  ✅ Process Completed Successfully!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default DrivingLicense;
function createDrivingProfile(arg0: {
  documentId: string; firstName: string; middleName: string; lastName: string; dob: string; gender: string; frontImage: File | null; // base64 string
  backImage: File | null; // base64 string
  address: string; district: string; state: string; pinCode: any;
}): any {
  throw new Error("Function not implemented.");
}