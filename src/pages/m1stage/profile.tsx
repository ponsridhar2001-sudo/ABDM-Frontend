import React, { useState, useRef, useEffect } from "react";
import Layout from "../../components/layout";
import {  useNavigate } from "react-router-dom";
import Loader from "../../components/loader";
import Modal from "./modal";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "../../store/store";
import { searchAbha,sendOtp,verifyOtp,cardDownload} from "../../slices/abhaCard/thunk";
import { toast, ToastContainer} from "react-toastify";
import { clearAbhaCard } from "../../slices/abhaCard/abhaCardSlice";
import jsPDF from "jspdf";

const Profile: React.FC = () => {
  const [creation, setCreation] = useState(false);
  const [verification, setVerification] = useState(false);
  const [downloadAbha, setDownloadAbha] = useState(false);
  const [method, setMethod] = useState<null | "mobile" | "address"|"otp">(null);
  const [mobileNumber,setMobileNumber]=useState("");
  const [abhaAddress,setAbhaAddress]=useState("");
  const[messageError,setMessageError]=useState("");
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [timer, setTimer] = useState(120);
  const inputRefs = useRef<HTMLInputElement[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [profiles, setProfiles] = useState<AccountProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<AccountProfile | null>(null);
  const [modalType, setModalType] = useState<"mobileNo" | "aadhaar" | null>(null);
  //checkbox
  const[abhaNumberMethod,setabhaNumberMethod]=useState<"mobileNo"| "aadhaar"|null>(null);
    const[abhaAddressMethod,setAbhaAddressMethod]=useState<"mobileNo"| "aadhaar"|null>(null);

 const [modalTitle, setModalTitle] = useState<string>("");



  const dispatch = useDispatch<AppDispatch>();
  const {  error,otpTxnId,cardUrl,fileType,messageCard,message} =
    useSelector((state: RootState) => state.abhaCard);

    
   const handleOpenModal = (type: "mobileNo" | "aadhaar", title: string) => {
  setModalType(type);         
  setModalTitle(title);       
  setModalOpen(true);
  setabhaNumberMethod(null);   
  setAbhaAddressMethod(null);
};



  //   const handleOpenModal = (type: "mobileNo" | "aadhaar") => {
  //   setModalType(type);
  //   setModalOpen(true);
  //   setabhaNumberMethod(null);
  //   setAbhaAddressMethod(null);
    
    
    
  // };
  
  const navigate=useNavigate()

    interface AccountProfile {
  ABHANumber: string;
  preferredAbhaAddress: string;
  name: string;
  status: string;
  profilePhoto: string;
  mobileVerified: boolean;
}
const handleProfileClick = async (profile: AccountProfile) => {  
  setSelectedProfile(profile);
  const xToken1 = localStorage.getItem("xToken");
  if (!xToken1) {
    toast.error("No token found. Please log in again.");
    return;
  }
  setLoading(true);
  try {
    const res=await dispatch(cardDownload(xToken1)).unwrap();
   if (cardDownload.fulfilled.match(res)) {
        toast.success(res.payload.messageCard);
      } else if (cardDownload.rejected.match(res)) {
        toast.error(res.payload as string);
      }
    } catch (err) {
      toast.error("Unexpected error while fetching ABHA Card");
    }
    finally {
      setLoading(false);
    }
};


 //downlod card
  const handleDownload = () => {
    if (!cardUrl) return;

    try {
      const pdf = new jsPDF();
      // If card is an image (PNG/JPG in base64 form)
      pdf.addImage(cardUrl, "PNG", 10, 10, 180, 250);
      // Save as PDF
      pdf.save("ABHA_Card.pdf");
    } catch (error) {
      console.error("Error generating PDF:", error);
    }
  };

  const handleClick = () => {
    // dispatch(clearAbhaCard());
    setCreation(true);
    setVerification(false);
    setDownloadAbha(false);
    setabhaNumberMethod(null);
    setAbhaAddressMethod(null);
  };

  const handleAadhar = () => {
    navigate("/aadhar")
  };

  const handleClickVerify = () => {
    // dispatch(clearAbhaCard());
    setVerification(true);
    setCreation(false);
    setDownloadAbha(false);
    
  };
  const handleClickDownload = () => {  
    setDownloadAbha(true);
    setVerification(false);
    setCreation(false);
    setMethod(null);
    setMobileNumber("");
    setAbhaAddress("");
    setMessageError("");
    setOtp(Array(6).fill(""));
    setTimer(0);
    setProfiles([]);
    setSelectedProfile(null);
    dispatch(clearAbhaCard());
    setabhaNumberMethod(null);
    setAbhaAddressMethod(null);
  };

  // Handle mobile number input
  const handleMobileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {

    const value = event.target.value;
    // Allow only digits
    if (/^\d*$/.test(value)) {
      setMobileNumber(value);
      if (value.length === 0 || value.length === 10) {
        setMessageError(value.length === 10 ? "Mobile number is valid*" : "");
      } else {
        setMessageError("Mobile number must be need 10 digits*");
      }
    }
    else {
      setMessageError("Only digits are allowed*");
    }
  };

  // Handle abha address input

  const handleAddressInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    if (/^[a-zA-Z0-9@._-]*$/.test(value)) {
      setAbhaAddress(value);
      setMessageError("");
    }
    else{
      setMessageError("Enter a ABHA address");
    }

  }


  useEffect(() => {
    if (timer <= 0) return;
    const countdown = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(countdown);
  }, [timer]);


  //handle focus of otp input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, idx: number) => {
    const value = e.target.value;

    if (/^\d?$/.test(value)) {
      const updatedOtp = [...otp];
      updatedOtp[idx] = value;
      setOtp(updatedOtp);


      if (value && idx < inputRefs.current.length - 1) {
        inputRefs.current[idx + 1].focus();
      }
    }
  };

  //handle backspace
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === "Backspace" && !e.currentTarget.value && idx > 0) {
      inputRefs.current[idx - 1].focus();
    }
  };


const handleSendOtpNum = async () => {

  if (mobileNumber.length !== 10) {
    toast.error("Please enter a valid 10-digit mobile number.");
    return;
  }
  setLoading(true);
  try {
    //search abha api call
    const result = await dispatch(searchAbha({ mobileNumber })).unwrap();

    if (!result.status || result.ABHA.length === 0) {
    const apiMessage = "No ABHA account found for this mobile number";
    toast.error(apiMessage);
    return;
  }
    const loginId = result?.index !== null ? String(result.index) : null;
    const searchTxnId = result?.txnId || null;
    if (!loginId || !searchTxnId) {
   toast.error("Missing loginId or txnId. Please search again.");
    return;
    } 
    

  //send otp api call
  const otpResult =
  await dispatch(sendOtp({ loginId, txnId: searchTxnId })).unwrap();
  setMethod("otp");
  setTimer(120);
 
  } catch (error: any) {
    const message =
    error?.response?.data?.message ||
    "Failed to fetch ABHA details.";
  toast.error(message);
  }
  finally {
    setLoading(false);
  }
};


  //handle otp submit timer setted
  const handleSubmitOtp = async () => {
  const enteredOtp = otp.join("");
  if (enteredOtp.length !== 6) {
    toast.error("Please enter a valid 6-digit OTP.");
    return;
  }

  if (!otpTxnId) {
    toast.error("OTP Transaction ID is missing. Please resend the OTP.");
    return;
  }
  setLoading(true);
  try {
    //verify otp api call
    const result = await dispatch(verifyOtp({ txnId: otpTxnId, otp: enteredOtp })).unwrap();

    if (result?.data?.accounts?.length > 0) {
      const accounts = result.data.accounts;
      setProfiles(accounts);

      if (accounts.length === 1) {
        setSelectedProfile(accounts[0]);
      }
      console.log("OTP verified successfully! Profiles fetched");   
    }
    else {
      console.log("OTP verified successfully, but no profiles found.");  
    }
  } catch (error) {
    console.error("Error verifying OTP:", error);
    toast.error("Failed to verify OTP. Please try again.");
  }
  finally {
    setLoading(false);
  }
};

  //send otp for abha address
  const handleSendOtpAdd=()=>{
    if(abhaAddress.length==0){
      setMessageError("Please Enter a ABHA address*");
      return;
    }
    setMethod("otp");
    setTimer(120);
  }
//license
const handleLicense=()=>{
  navigate("/license")
}
  const handleBack = () => {
    setMobileNumber("");
    setAbhaAddress("");
    setMessageError("");
    setMethod(null);

  }

  const resendOtp = () => {
    setTimer(120); // Reset timer
    console.log("Resend OTP triggered");
  };



  const methods = [

     {
      title: "ABHA Number Verification",
      desc: "Select a method below to verify your ABHA number using Aadhaar OTP or Mobile OTP",
      color: "text-amber-500",
    },
    // {
    //   title: "ABHA Number - Aadhaar OTP",
    //   desc: "Verify your ABHA number using Aadhaar OTP authentication",
    //   badge: "Recommended",
    //   color: "text-amber-500",
    //   onClick: () => setShowModal(true),
    // },
    // {
    //   title: "ABHA Number - Mobile OTP",
    //   desc: "Verify using mobile OTP (ABHA linked mobile number)",
    //   badge: "Alternative",
    //   color: "text-sky-700",

    // },
    // {
    //   title: "Fetch ABHA - Mobile",
    //   desc: "Fetch ABHA details using mobile communication authentication",
    //   badge: "Secure",
    //   color: "text-violet-600",
    // },
    {
      title: "ABHA Address Verification",
      desc: "Select a method below to verify your ABHA address using Aadhaar OTP or Mobile OTP",
      // badge: "Recommended",
      color: "text-red-500",
    },
    // {
    //   title: "ABHA Address - Mobile OTP",
    //   desc: "Verify using mobile OTP (ABHA linked mobile number)",
    //   badge: "Alternative",
    //   color: "text-pink-500",
    // },
    // {
    //   title: "Fetch ABHA - Aadhaar",
    //   desc: "Fetch ABHA details using Aadhaar number authentication",
    //   badge: "Recommended",
    //   color: "text-green-700",
    // },
  ];

  return (
    <Layout>
      {loading && <Loader />}
      <ToastContainer position="top-right" autoClose={5000} />
      
      {/* Initial Create / Verify section */}
      {(
        <div className="flex flex-wrap justify-center gap-6 mt-2">
          {/* Create ABHA */}
          <div className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-0.75rem)] 
                  rounded-2xl p-5 text-left shadow-lg bg-gradient-to-r from-blue-200 to-cyan-200 
                  hover:scale-105 hover:shadow-xl transform transition-all duration-300">
            <h2 className="text-lg font-semibold text-gray-800">Create ABHA</h2>
            <p className="text-gray-600 mt-2 text-sm">
              Create your new ABHA health ID to access digital health services
            </p>
            <button
              onClick={handleClick} 
              className="mt-4 w-full bg-blue-600 text-white font-semibold py-2 rounded-xl cursor-pointer"
            >
              Create New ABHA
            </button>
          </div>

          {/* Verify ABHA */}
          <div className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-0.75rem)] 
                  rounded-2xl p-5 text-left shadow-lg bg-gradient-to-r from-green-200 to-green-200 
                  hover:scale-105 hover:shadow-xl transform transition-all duration-300">
            <h2 className="text-lg font-semibold text-gray-800">Verify ABHA</h2>
            <p className="text-gray-600 mt-2 text-sm">
              Verify your existing ABHA Health ID and access your records
            </p>
            <button
              onClick={handleClickVerify}
              className="mt-4 w-full bg-green-600 text-white font-semibold py-2 rounded-xl cursor-pointer"
            >
              Verify Existing ABHA
            </button>
          </div>

          {/* Download ABHA */}
          <div className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-0.75rem)] 
                  rounded-2xl p-5 text-left shadow-lg bg-gradient-to-r from-orange-100 to-orange-200 
                  hover:scale-105 hover:shadow-xl transform transition-all duration-300">
            <h2 className="text-lg font-semibold text-gray-800">Download ABHA</h2>
            <p className="text-gray-600 mt-2 text-sm">
              Download and store your ABHA health  card for future references
            </p>
            <button
              onClick={handleClickDownload}
              className="mt-4 w-full bg-orange-500 text-white font-semibold py-2 rounded-xl cursor-pointer"
            >
              Download ABHA Card
            </button>
          </div>
        </div>

      )}

      <div>
        <hr className="border-gray-500 my-3" />
      </div>
      {/* Creation options */}
      {creation && !verification && (
        <div className="flex flex-wrap justify-center gap-6 mt-4">
          <div
            className="w-full sm:w-[calc(50%-0.75rem)] md:w-[calc(33.333%-0.75rem)] lg:w-[calc(20%-0.75rem)] rounded-lg bg-white  shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1),0_4px_6px_-1px_rgba(0,0,0,0.1)] p-6 text-center cursor-pointer hover:-translate-y-1 hover:scale-105 transition"
            onClick={handleAadhar}
          >
            <div className="flex items-center justify-center">
              <img src="\img\adr.png" alt="Aadhaar" className="h-16" />
            </div>
            <h2 className="font-bold mt-2">Aadhaar</h2>
            <p className="text-gray-600">Create ABHA using your Aadhaar card details</p>
            <h1 className="text-orange-400">Recommended</h1>
          </div>

          <div className="w-full sm:w-[calc(50%-0.75rem)] md:w-[calc(33.333%-0.75rem)] lg:w-[calc(20%-0.75rem)] rounded-lg bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1),0_4px_6px_-1px_rgba(0,0,0,0.1)] p-6 text-center hover:-translate-y-1 hover:scale-105 transition" onClick={handleLicense}>
            <div className="flex items-center justify-center">
              <img src="\img\DL.png" alt="Driving Licence" className="h-16" />
            </div>
            <h2 className="font-bold mt-2">Driving Licence</h2>
            <p className="text-gray-600">Create ABHA using your Driving Licence</p>
            <h1 className="text-violet-500">Alternative</h1>
          </div>

          <div className="w-full sm:w-[calc(50%-0.75rem)] md:w-[calc(33.333%-0.75rem)] lg:w-[calc(20%-0.75rem)] rounded-lg bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1),0_4px_6px_-1px_rgba(0,0,0,0.1)] p-6 text-center hover:-translate-y-1 hover:scale-105 transition">
            <div className="flex items-center justify-center">
              <img src="\img\bio.png" alt="Biometric" className="h-16" />
            </div>
            <h2 className="font-bold mt-2">Biometric</h2>
            <p className="text-gray-600">Create ABHA using Biometric verification</p>
            <h1 className="text-red-500">Secure</h1>
          </div>
        </div>
      )}

     
       {verification && !creation &&  (
       <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 justify-center mt-10 px-4">
  {methods.map((item, idx) => (
    <div
      key={idx}
      className="rounded-xl bg-white shadow-md hover:shadow-xl p-6 cursor-pointer 
                 hover:-translate-y-1 hover:scale-105 transition w-full max-w-md mx-auto"
    >
      <h2 className="font-bold text-xl">{item.title}</h2>
      <p className="text-gray-600">{item.desc}</p>
      <h4 className={`${item.color} font-bold text-center`}></h4>

      {item.title === "ABHA Number Verification" ? (
        <div className="mt-4 flex flex-col gap-3">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={abhaNumberMethod === "aadhaar"}
              onChange={() => setabhaNumberMethod("aadhaar")}
            />
            Aadhaar OTP
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={abhaNumberMethod === "mobileNo"}
              onChange={() => setabhaNumberMethod("mobileNo")}
            />
            Mobile OTP
          </label>

          <button
            className="mt-3 bg-green-500 text-white font-semibold py-2 rounded-xl 
                       w-full cursor-pointer hover:bg-green-700"
            onClick={() =>
              abhaNumberMethod && handleOpenModal(abhaNumberMethod, item.title)
            }
            disabled={!abhaNumberMethod}
          >
            Submit
          </button>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={abhaAddressMethod === "aadhaar"}
              onChange={() => setAbhaAddressMethod("aadhaar")}
            />
            Aadhaar OTP
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={abhaAddressMethod === "mobileNo"}
              onChange={() => setAbhaAddressMethod("mobileNo")}
            />
            Mobile OTP
          </label>

          <button
            onClick={() =>
              abhaAddressMethod && handleOpenModal(abhaAddressMethod, item.title)
            }
            disabled={!abhaAddressMethod}
            className="mt-3 bg-green-500 text-white font-semibold py-2 rounded-xl 
                       w-full cursor-pointer hover:bg-green-700"
          >
            Submit
          </button>
        </div>
      )}
    </div>
  ))}
</div>

      )} 

      { downloadAbha && !verification && !creation && !selectedProfile && !cardUrl && (
        
  <div className="flex justify-center text-center items-center mt-10">
    <div className="bg-white rounded-lg shadow-lg w-130 h-90 relative">
      <h4 className="text-xl font-bold mt-4">Download Existing ABHA Card</h4>
      <h3 className="text-gray-500 font-bold mt-1">ABHA Card (Health ID)</h3>

            <div className="flex justify-center items-center mt-2 space-x-2 font-bold">
              <h2>Approved by NHA</h2>
              <img src="\img\nha.png" alt="nha" className="h-9" />
            </div>

    {loading ? (
       <div className="flex justify-center items-center mt-10">
            <Loader />
        </div>
    ) : (
      <>
      {!method &&!selectedProfile && !cardUrl && (
        <div className="pl-5 pr-5">
          <div
            className="flex justify-center border-2 p-2 mt-8 font-bold rounded bg-green-400 text-white cursor-pointer"
           
            onClick={() => 
              {
                setLoading(true);
                setTimeout(() => {
                setMethod("mobile");   // Simulate loading, then switch view
                setLoading(false);     // Hide loader after
               }, 300);
              }
              }
          >
            <h2>Using Mobile number</h2>
          </div>

                <div
                  className="flex border-2 p-2 mt-5 justify-center font-bold rounded text-green-500 cursor-pointer"
                   onClick={() => 
              {
                setLoading(true);
                setTimeout(() => {
                setMethod("address");   
                setLoading(false);    
               }, 300);
              }
              }
                  
                >
                  <h2>Using ABHA address</h2>
                </div>
              </div>
            )}
          </>
           ) }

        
      {method === "mobile" && !selectedProfile && !cardUrl &&(
  <div className="pl-5 pr-5">
   
    <h2 className="mt-8 font-bold">
      Enter Your Mobile Number Linked with ABHA
    </h2>

                <input
                  type="text"
                  placeholder="Mobile Number*"
                  value={mobileNumber}
                  onChange={handleMobileInputChange}
                  className="border rounded p-2 w-full mt-3"
                />

                {/* Local validation message */}
                {messageError && (
                  <p
                    className={`mt-2 text-sm float-left ${messageError === "Mobile number is valid*"
                        ? "text-green-500"
                        : "text-red-500"
                      }`}
                  >
                    {messageError}
                  </p>
                )}


                <button className="bg-green-500 text-white font-semibold py-2 rounded w-full mt-4 cursor-pointer"
                  onClick={handleSendOtpNum}>
                  Send OTP
                </button>
                <button
                  className="text-blue-500 text-sm mt-3 cursor-pointer"
                  onClick={handleBack}
                >
                  ← Back
                </button>
              </div>
            )}

        
      {/* ABHA address input field */}
      {method === "address" &&!selectedProfile && !cardUrl && (
        <div className="pl-5 pr-5">
          <h2 className="mt-8 font-bold">Enter ABHA address*</h2>
            <div className="flex border rounded overflow-hidden mt-3">
              
              <input
                type="text"
                value={abhaAddress}
                onChange={handleAddressInputChange}
                placeholder="PHR Address (Username)*"
                className="p-2 flex-grow"
              />
              <span className="p-2 bg-gray-100 text-gray-500">@abdm</span>

                </div>
                {messageError && (
                  <p
                    className={`float-left mt-2 text-sm ${messageError === "Please Enter a ABHA address" ? "text-green-500" : "text-red-500"
                      }`}
                  >
                    {messageError}
                  </p>
                )}
                <button className="bg-green-500 text-white font-semibold py-2 rounded w-full mt-4 cursor-pointer"
                  onClick={handleSendOtpAdd}
                >
                  Send OTP
                </button>
                <button
                  className="text-blue-500 text-sm mt-3 cursor-pointer"
                  onClick={handleBack}
                >
                  ← Back
                </button>

              </div>

            )}

    {/* Otp field */}
    {method === "otp" &&!selectedProfile && !cardUrl && (
        <div className="mt-6">
          <p className="text-center font-semibold mb-2">
            Please enter OTP sent to the mobile number
          </p>
          <div className="flex justify-center gap-6 mb-4">
            {[...Array(6)].map((_, idx) => (
              <input
              key={idx}
            ref={(el) => {
              if (el) inputRefs.current[idx] = el;
            }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                placeholder="-"
                value={otp[idx]}
                autoFocus={idx === 0}
                className="border border-blue-600 w-13 h-11 text-center rounded"
                onChange={(e) => handleChange(e, idx)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
              
              />
            ))}

                </div>
                {timer > 0 ? (
                  <p className="text-center text-gray-600 float-left pl-6">Time left: {timer}s</p>
                ) : (

                  <div className="text-center">
                    <button
                      onClick={resendOtp}
                      className="text-blue-600 font-semibold hover:underline float-left pl-6 cursor-pointer"
                    >
                      Resend OTP
                    </button>
                  </div>
                )}

                <div className="pl-5 pr-5">
                  <button className="bg-green-500 text-white px-3 py-2 rounded w-full cursor-pointer"
                    onClick={handleSubmitOtp}
                  >
                    Submit OTP
                  </button>
                </div>
                <button
                  className="text-blue-500 text-sm mt-3 cursor-pointer"
                  onClick={() => setMethod("mobile")}
                >
                  ← Back
                </button>
              </div>
            )}

    </div>
  </div>
    
)}

      {/* // Show multiple profiles to choose */}
  {!selectedProfile && profiles.length > 0 && (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    {profiles.map((profile, index) => (
      <div
        key={index}
        className="cursor-pointer text-center border p-4 rounded-lg shadow mt-5 hover:shadow-lg hover:bg-gray-50 transform transition-all duration-300"
        onClick={ () => handleProfileClick(profile)}
      >
        <img
          src={
            
                `data:image/jpeg;base64,${profile.profilePhoto}`
                    }
          
          alt="Profile"
          className="w-20 h-20 rounded-full mx-auto mb-3 object-cover"
        />
        <div className="text-lg font-semibold mb-1">{profile.name}</div>
        <p><strong>ABHA Number:</strong> {profile.ABHANumber}</p>
        <p><strong>ABHA Address:</strong> {profile.preferredAbhaAddress}</p>
            <p><strong>Name:</strong> { profile.name}</p>
        
      </div>
    ))}
  </div>
)} 

        {/* //Show selected profile */}
     {selectedProfile && !cardUrl  &&(
      <div className="p-6 border rounded-lg shadow max-w-md mx-auto text-center mt-5 cursor-pointer transform transition-all duration-300 "
      onClick={() => handleProfileClick(selectedProfile)} >
  <div>
    <h2 className="text-xl font-bold mb-4">Profile Details</h2>
    <img
      src={`data:image/jpeg;base64,${selectedProfile.profilePhoto}`}
      alt="Profile"
      className="w-24 h-24 rounded-full mx-auto mb-4 object-cover "
    />
    <div>
    <p><strong>ABHA Number:</strong> {selectedProfile.ABHANumber}</p>
    <p><strong>ABHA Address:</strong> {selectedProfile.preferredAbhaAddress}</p>
    <p><strong>Name:</strong> {selectedProfile.name}</p>
    </div>
 </div>
 </div>
 )}   

    
   {error && <p className="text-red-500">{error}</p>}
   
    {downloadAbha && !verification&& !creation && cardUrl && ( 
                     <div className="flex flex-col justify-center items-center mt-4 mb-4 ">

                    {fileType === "image/png" && (
                      <img
                        src={cardUrl}
                        alt="ABHA Card"
                        className="rounded shadow-inner h-90 w-[900px]"
                      />
                    )}

                    {/* {fileType === "application/pdf" && (
                      <img
                        src={cardUrl}
                        title="ABHA Card PDF"
                        width="100%"
                        height="500px"
                        className="rounded border"
                      ></img>
                    )} */}
                    
                    {/* //download button */}
                    <div className="flex justify-center items-center mt-4">
                    <a
                      href={cardUrl}
                      download="ABHA_Card"
                      onClick={handleDownload}
                      className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition "
                    >
                      Download Card
                    </a>
                   </div>
                   <div>
                    <button
                      className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded cursor-pointer shadow mt-4 float-top" 
                      onClick={() =>dispatch(clearAbhaCard())}
                    >
                      Back
                    </button>
                   </div>
                  </div>
                     
             )} 
          
 
        <Modal
  isOpen={modalOpen}
  onClose={() => setModalOpen(false)}
  modalType={modalType}
  modalTitle={modalTitle} // <-- add this
/>

          
         {/* <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
         modalType={modalType}
         />  */}
    </Layout>
  );
};

export default Profile;