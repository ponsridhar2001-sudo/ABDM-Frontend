import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";

export const createSession = createAsyncThunk(
  "session/createSession",
  async (_, { rejectWithValue }) => {
    try {
      const requestId = uuidv4();
      const timestamp = new Date().toISOString();
      const xCmId = "SBX";

      const res = await axios.post(
        "https://dev.abdm.gov.in/api/hiecm/gateway/v3/sessions",
        {
          clientId: import.meta.env.VITE_Client_Id,
          clientSecret: import.meta.env.VITE_Client_secret,
          grantType: "client_credentials",
        },
        {
          headers: {
            "Content-Type": "application/json",
            "request-id": requestId,
            timestamp: timestamp,
            "x-cm-id": xCmId,
          },
        }
      );

      const token = res.data.accessToken;
      console.log("access token",res.data.accessToken)

      // Store in localStorage 
     const expiry = Date.now() + 19* 60 * 1000;

      
     

      localStorage.setItem("accessToken", token);
localStorage.setItem("tokenExpiry", expiry.toString());
      return token;
    } catch (err: any) {
      return rejectWithValue(err.message || "Something went wrong");
    }
  }
);