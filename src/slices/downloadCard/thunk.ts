import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const downloadAbhaCard = createAsyncThunk(
  "abha/downloadAbhaCard",
  async (
    { accessToken, xtoken1 }: { accessToken: string | null; xtoken1: string | null },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.post(
        "https://api.fifpclub.com/qa/api/ABDM/Health-Id/DownloadABHACardViaMobileNumber/download",
        { token: accessToken, x_token: xtoken1 }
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
