import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Create axios instance with CORS workaround
const api = axios.create({
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Request OTP - With CORS handling
export const requestOtp = createAsyncThunk(
  "aadhar/requestOtp",
  async (aadharNumber: string, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        return rejectWithValue("No access token found. Please create session first.");
      }

      console.log("🔄 Sending OTP request...", {
        aadhar: aadharNumber,
        tokenAvailable: !!token
      });

      const body = {
        aadhar: aadharNumber,
        token: token,
      };

      // Try with different approaches
      let res;
      try {
        // Approach 1: Normal request
        res = await api.post(
          "https://api.fifpclub.com/qa/api/ABDM/EnrolmentViaAadhar/sendOTP",
          body,
          { 
            validateStatus: (status) => true // Accept all status codes
          }
        );
      } catch (axiosError: any) {
        console.log("📡 Axios error details:", axiosError);
        
        // If CORS error, try with fetch API
        if (axiosError.message?.includes('CORS') || axiosError.code === 'NETWORK_ERROR') {
          console.log("🔄 Trying with fetch API due to CORS issue...");
          
          const fetchResponse = await fetch(
            "https://api.fifpclub.com/qa/api/ABDM/EnrolmentViaAadhar/sendOTP",
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(body),
              mode: 'cors' // Explicitly set CORS mode
            }
          );
          
          // Even if fetch fails due to CORS, we get more info
          if (!fetchResponse.ok) {
            throw new Error(`Fetch failed: ${fetchResponse.status} ${fetchResponse.statusText}`);
          }
          
          const fetchData = await fetchResponse.json();
          return fetchData;
        }
        throw axiosError;
      }

      console.log("📨 OTP API Response:", {
        status: res.status,
        statusText: res.statusText,
        data: res.data,
        headers: res.headers
      });

      // Handle response
      if (res.status === 200) {
        const responseData = res.data;
        
        if (responseData?.status === true || 
            responseData?.status === "true" || 
            responseData?.success === true ||
            responseData?.data?.txnId) {
          
          const txnId = responseData.data?.txnId;
          if (txnId) {
            localStorage.setItem("txnId", txnId);
            console.log("✅ Transaction ID saved:", txnId);
          }
          return responseData;
        } else {
          return rejectWithValue({
            message: responseData?.message || responseData?.error || "Failed to send OTP",
            data: responseData
          });
        }
      } else {
        return rejectWithValue({
          message: res.data?.message || `Request failed with status ${res.status}`,
          status: res.status,
          data: res.data
        });
      }
    } catch (err: any) {
      console.error("❌ OTP request error details:", err);
      
      // Detailed CORS detection
      if (err.message?.includes('CORS') || 
          err.message?.includes('cross-origin') ||
          err.code === 'NETWORK_ERROR' ||
          err.name === 'TypeError') {
        
        return rejectWithValue({
          message: "CORS Error: The server is blocking requests from your website. Please contact the backend team to enable CORS for your domain.",
          code: 'CORS_ERROR',
          suggestion: "Ask backend to add: Access-Control-Allow-Origin: your-website-domain.com"
        });
      }
      
      if (err.response) {
        return rejectWithValue({
          message: err.response.data?.message || `Server error: ${err.response.status}`,
          status: err.response.status,
          data: err.response.data
        });
      }
      
      return rejectWithValue({
        message: err.message || "Unknown error occurred while sending OTP",
      });
    }
  }
);

// Verify OTP - Similar CORS handling
export const verifyOtp = createAsyncThunk(
  "aadhar/verifyOtp",
  async (
    { txnId, otpValue, mobile }: { txnId: string; otpValue: string; mobile: string },
    { rejectWithValue }
  ) => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        return rejectWithValue("No access token found.");
      }

      const body = {
        txnId: txnId,
        otp: otpValue,
        mobile: mobile,
        token: token,
      };

      const res = await api.post(
        "https://api.fifpclub.com/qa/api/ABDM/EnrolmentViaAadhar/verifyOTP",
        body,
        { 
          validateStatus: (status) => true
        }
      );

      console.log("OTP Verification Response:", res.data);

      if (res.status === 200) {
        const responseData = res.data;
        
        if (responseData?.status === true || 
            responseData?.status === "true" || 
            responseData?.success === true) {
          
          if (responseData.data?.tokens?.token) {
            localStorage.setItem("xToken", responseData.data.tokens.token);
            console.log("✅ xToken stored");
          }
          return responseData;
        } else {
          return rejectWithValue({
            message: responseData?.message || "OTP verification failed",
            data: responseData
          });
        }
      } else {
        return rejectWithValue({
          message: res.data?.message || `Verification failed with status ${res.status}`,
          status: res.status,
          data: res.data
        });
      }
    } catch (err: any) {
      console.error("OTP verification error:", err);
      
      if (err.message?.includes('CORS') || err.code === 'NETWORK_ERROR') {
        return rejectWithValue({
          message: "CORS Error during OTP verification. Please contact support.",
          code: 'CORS_ERROR'
        });
      
      
      return rejectWithValue({
        message: err.message || "Unknown error occurred while verifying OTP",
      });
    }
  }
);