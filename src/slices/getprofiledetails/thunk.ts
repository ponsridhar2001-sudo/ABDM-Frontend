import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";

export const getAbhaAddressProfile = createAsyncThunk(
  "abha/getAddressProfile",
  async (_, { rejectWithValue }) => {
    try {
      const xToken = localStorage.getItem("xtoken"); // ✅ fetch stored xtoken
      if (!xToken) {
        throw new Error("Missing X-Token. Please verify OTP first.");
      }
 const token = localStorage.getItem("accessToken");
      const requestId = uuidv4();
      const timestamp = new Date().toISOString();

      const response = await axios.get(
        "https://abhasbx.abdm.gov.in/abha/api/v3/phr/web/login/profile/abha-profile",
        {
          headers: {
            "X-token": `Bearer ${xToken}`, 
            "REQUEST-ID": requestId,
            TIMESTAMP: timestamp,
             "Authorization":`Bearer ${token}`

          },
        }
      );

      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "Failed to fetch ABHA Address Profile");
    }
  }
);
