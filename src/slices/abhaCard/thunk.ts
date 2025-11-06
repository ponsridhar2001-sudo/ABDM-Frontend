
import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const searchAbha = createAsyncThunk(
  "abha/searchAbha",
  async (
    { mobileNumber }: { mobileNumber: string },
    { rejectWithValue }
  ) => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) throw new Error("No access token found. Please create session first.");

      const body = {
        mobile: mobileNumber,
        "token": token,
      };

      const res = await axios.post(
        "https://api.fifpclub.com/qa/api/ABDM/Health-Id/DownloadABHACardViaMobileNumber/search",
        body,
        { validateStatus: () => true }
      );
       const arr = res.data.data; 
      if (Array.isArray(arr) && arr.length > 0) {
  return {
    txnId: arr[0].txnId || null,
    index: arr[0].ABHA?.[0]?.index || null,
    ABHA: arr[0].ABHA || [],
    status: res.data.status || false, 
    message: res.data.message || null,
    consoleMessage: res.data.message || null,
  };
} 
else {
  return {
  txnId: null,
          index: null,
          ABHA: [],
          status: res.data.status === "true" || false,
          message: res.data.message || "No ABHA account found",
          consoleMessage: res.data.message || "No ABHA account found",
  };
}
    } catch (err: any) {
      return rejectWithValue({
        message: err.message || "Something went wrong while searching ABHA",
      });
    }
  }
);

export const sendOtp = createAsyncThunk(
  "abhaCard/sendOtp",
  async (
    { loginId, txnId }: { loginId: string; txnId: string },
    { rejectWithValue }
  ) => {
    try {
     const token = localStorage.getItem("accessToken");
      if (!token) throw new Error("No access token found. Please create session first.");

      const res = await axios.post(
        "https://api.fifpclub.com/qa/api/ABDM/Health-Id/DownloadABHACardViaMobileNumber/sendOtp",
        {
       
          loginId, 
          txnId,
        "token": token, 
         
        },
        
      );

     const apiResponse = res.data;

      return {
        message: apiResponse?.message,
        txnId: apiResponse?.data?.txnId || null, 
      };
    } catch (err: any) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const verifyOtp = createAsyncThunk(
  "abhaCard/verifyOtp",     
  async (
    { txnId,otp }: { txnId: string; otp: string},
    { rejectWithValue }
  ) => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) throw new Error("No access token found. Please create session first.");

      const res = await axios.post(
        "https://api.fifpclub.com/qa/api/ABDM/Health-Id/DownloadABHACardViaMobileNumber/verifyOtp",
        {
          
          txnId,
          "otp":otp,
        "token": token, 
        }
      );
      const result=res.data;
       //store the response for future use
       if (result.data?.token) {
        localStorage.setItem("xToken", result.data.token);
       }
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }       
);

//abha card download

export const cardDownload = createAsyncThunk(
  "abha/cardDownload",
  async (xToken: string, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) throw new Error("No access token found. Please create session first.");

      const response = await axios.post(
        "https://api.fifpclub.com/qa/api/ABDM/Health-Id/DownloadABHACardViaMobileNumber/download",
        { "token":token,
          "x_token":xToken
        }, 
        // { responseType: "arraybuffer" } 
      );
        if (response.data?.data) {
        const base64Data: string = response.data.data;
        const fileUrl = `data:image/png;base64,${base64Data}`;
        const messageCard:string=response.data.message
        return { fileUrl, type: "image/png", messageCard};
      } else {
        return rejectWithValue("Invalid response from server");
      }
    } catch (error) {
      return rejectWithValue("Failed to download ABHA card");
    }
  }
);


