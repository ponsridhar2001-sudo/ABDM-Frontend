import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import { service } from "../../service/common";
import { encryptIndex } from "../../encryption/InedexEncrypt";

// send otp api for abha address via aadhaar verification 
export const DrivingLicenseSendOtp = createAsyncThunk(
  "aadhaar/sendOtp",
  async (
    { mobileNo}: { mobileNo: string },
    { rejectWithValue }
  ) => {
    try {
      const encryptedLoginId = encryptIndex(mobileNo, service.publickey);
      console.log("Encrypted loginId:", encryptedLoginId);

      if (!encryptedLoginId) {
        throw new Error("Failed to encrypt ABHA Address");
      }

      const token = localStorage.getItem("accessToken");
      const requestId = uuidv4();
      const timestamp = new Date().toISOString();

      const response = await axios.post(
        "https://abhasbx.abdm.gov.in/abha/api/v3/enrollment/request/otp",
        {
           "scope": [
        "abha-enrol",
        "mobile-verify",
        "dl-flow"
        
    ],
    "loginHint":"mobile",
    "loginId": encryptedLoginId,
    "otpSystem": "abdm"
        },
        {
          headers: {
            "REQUEST-ID": requestId,
            "TIMESTAMP": timestamp,
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",   
            "Accept": "application/json",         
          },
        }
      );
const dlTxnid=response.data?.txnId
localStorage.setItem("dltxnid",dlTxnid)
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "Failed to send OTP");
    }
  }
);


//verify otp
export const  DrivingLicenseVerifyOtp = createAsyncThunk(
  "aadhaar/verifyOtp",
  async ({otp}:{otp:string},{ rejectWithValue }) => {
    try {
        
          const encryptedOtp = encryptIndex(otp, service.publickey);
      if (!encryptedOtp) {
        throw new Error("Failed to encrypt otp");
      }
      const token = localStorage.getItem("accessToken");
      const txnId=localStorage.getItem("dltxnid")
      const requestId = uuidv4();
      const timestamp = new Date().toISOString();
      const response = await axios.post(
        "https://abhasbx.abdm.gov.in/abha/api/v3/enrollment/auth/byAbdm",
        {
      "scope": [
        "abha-enrol",
        "mobile-verify",
        "dl-flow"
    ],
      "authData": {
        "authMethods": [
            "otp"
        ],
       "otp": {
            "timeStamp": timestamp,
            "txnId": txnId,
            "otpValue": encryptedOtp
        }
       }
             
        },
        
        {
          headers: {
            "REQUEST-ID":requestId ,
            "TIMESTAMP":timestamp,
            "Authorization":`Bearer ${token}`,
          },
        }
      );
      const dlverifytxnId=response.data?.txnId
      localStorage.setItem("dlverifytxnid",dlverifytxnId)
      return response.data; 
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "Failed to send OTP");
    }
  }
);
