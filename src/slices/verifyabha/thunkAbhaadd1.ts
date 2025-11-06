// thunk file
import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import { service } from "../../service/common";
import { encryptIndex } from "../../encryption/InedexEncrypt";

// send otp api for abha address via aadhaar verification 
export const abhaAddressAadhaarSendOtp = createAsyncThunk(
  "aadhaar/sendOtp",
  async (
    { abhaAddressInput }: { abhaAddressInput: string },
    { rejectWithValue }
  ) => {
    try {
      const encryptedLoginId = encryptIndex(abhaAddressInput, service.publickey);
      console.log("Encrypted loginId:", encryptedLoginId);

      if (!encryptedLoginId) {
        throw new Error("Failed to encrypt ABHA Address");
      }

      const token = localStorage.getItem("accessToken");
      const requestId = uuidv4();
      const timestamp = new Date().toISOString();

      const response = await axios.post(
        "https://abhasbx.abdm.gov.in/abha/api/v3/phr/web/login/abha/request/otp",
        {
          scope: ["abha-address-login", "aadhaar-verify"], 
          loginHint: "abha-address",                       
          loginId: encryptedLoginId,
          otpSystem: "aadhaar",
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

      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "Failed to send OTP");
    }
  }
);
//veriy abhaaddress with aadhaar otp
export const abhaAddressAadhaarVerifyOtp = createAsyncThunk(
  "aadhaar/verifyOtp",
  async ({txnId,otp}:{txnId:string,otp:string},{ rejectWithValue }) => {
    try {
        
          const encryptedOtp = encryptIndex(otp, service.publickey);
      if (!encryptedOtp) {
        throw new Error("Failed to encrypt ABHA number");
      }
      const token = localStorage.getItem("accessToken");
      const requestId = uuidv4();
      const timestamp = new Date().toISOString();
      const response = await axios.post(
        "https://abhasbx.abdm.gov.in/abha/api/v3/phr/web/login/abha/verify",
        {
       
      "scope": [
        "abha-address-login",
        "aadhaar-verify"
      ],
      "authData": {
        "authMethods": [
            "otp"
        ],
        "otp": {
          txnId ,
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
      const x_token = response.data?.tokens?.token;
      if (x_token) {
        localStorage.setItem("xtoken", x_token);
      }
      return response.data; 
    
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "Failed to send OTP");
    }
  }
);


///mobile send otp 
export const abhaAddressMobileSendOtp = createAsyncThunk(
  "aadhaar/sendOtp",
  async (
    { abhaAddressInput }: { abhaAddressInput: string },
    { rejectWithValue }
  ) => {
    try {
      const encryptedLoginId = encryptIndex(abhaAddressInput, service.publickey);
      console.log("Encrypted loginId:", encryptedLoginId);

      if (!encryptedLoginId) {
        throw new Error("Failed to encrypt ABHA Address");
      }

      const token = localStorage.getItem("accessToken");
      const requestId = uuidv4();
      const timestamp = new Date().toISOString();

      const response = await axios.post(
        "https://abhasbx.abdm.gov.in/abha/api/v3/phr/web/login/abha/request/otp",
        {
          scope: ["abha-address-login", "mobile-verify"], 
          loginHint: "abha-address",                       
          loginId: encryptedLoginId,
          otpSystem: "abdm",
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
const txnId=response.data?.txnId
localStorage.setItem("txnId",txnId)

      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "Failed to send OTP");
    }
  }
);


/// mobile verify 
export const abhaAddressMobileVerifyOtp = createAsyncThunk(
  "aadhaar/verifyOtp",
  async ({ txnid, otp }: { txnid: string; otp: string }, { rejectWithValue }) => {
    try {

      const encryptedOtp = encryptIndex(otp, service.publickey);
      if (!encryptedOtp) throw new Error("Failed to encrypt OTP");

      const token = localStorage.getItem("accessToken");
      if (!token) throw new Error("Access token missing");

      const requestId = uuidv4();
      const timestamp = new Date().toISOString();
const txnId=localStorage.getItem("txnId")
      const response = await axios.post(
        "https://abhasbx.abdm.gov.in/abha/api/v3/phr/web/login/abha/verify",
        {
          scope: ["abha-address-login", "mobile-verify"],
          authData: {
            authMethods: ["otp"],
            otp: {
              txnId,
              otpValue: encryptedOtp,
            },
          },
        },
        {
          headers: {
            "REQUEST-ID": requestId,
            "TIMESTAMP": timestamp,
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const x_token = response.data?.tokens?.token;
      if (x_token) localStorage.setItem("xtoken", x_token);

      return response.data;
    } catch (error: any) {
      console.error("ABHA Mobile OTP verify error:", error);
      return rejectWithValue(error.response?.data || error.message || "Failed to verify OTP");
    }
  }
);
