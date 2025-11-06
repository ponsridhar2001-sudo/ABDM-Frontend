// sendOtpThunk.ts
import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import { service } from "../../service/common";
import { encryptIndex } from "../../encryption/InedexEncrypt";

interface SendOtpRequest {
  scope: string[];
  loginHint: string;
  loginId: string; 
  otpSystem: string;
}
//send otp api for abha number via aadhaar verification 
export const aadhaarSendOtp = createAsyncThunk(
  "aadhaar/sendOtp",
  async ({abhaInput}:{abhaInput:string},{ rejectWithValue }) => {
    try {
        
        const encryptedLoginId = encryptIndex(abhaInput, service.publickey);
      if (!encryptedLoginId) {
        throw new Error("Failed to encrypt ABHA number");
      }
      const token = localStorage.getItem("accessToken");
      const requestId = uuidv4();
      const timestamp = new Date().toISOString();
      const response = await axios.post(
        "https://abhasbx.abdm.gov.in/abha/api/v3/profile/login/request/otp",
        {
         
       "scope": [
          "abha-login",
          "aadhaar-verify"
         ],
        "loginHint": "abha-number",
        "loginId": encryptedLoginId,
        "otpSystem": "aadhaar"
             
        },
        
        {
          headers: {
            "REQUEST-ID":requestId ,
            "TIMESTAMP":timestamp,
            "Authorization":`Bearer ${token}`,
          },
        }
      );
      return response.data; 
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "Failed to send OTP");
    }
  }
);

//verify otp for abha number via aadhaar verification 


export const aadhaarVerifyOtp = createAsyncThunk(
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
        "https://abhasbx.abdm.gov.in/abha/api/v3/profile/login/verify",
        {
       
      "scope": [
        "abha-login",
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
      return response.data; 
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "Failed to send OTP");
    }
  }
);


