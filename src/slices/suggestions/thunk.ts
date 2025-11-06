import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// ✅ Thunk to fetch ABHA Suggestions
export const fetchAbhaSuggestions = createAsyncThunk(
  "abha/fetchSuggestions",
  async (
    { txnId, accessToken }: { txnId: string; accessToken: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.post(
        "https://api.fifpclub.com/qa/api/ABDM/EnrolmentViaAadhar/ABHASuggestion",
        {
          txnId,
          token: accessToken,
        }
      );

      console.log(response.data);

      // ✅ Correct extraction from API response
      return response.data?.data?.abhaAddressList?.slice(0, 3) || [];
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "Failed to fetch suggestions");
    }
  }
);
