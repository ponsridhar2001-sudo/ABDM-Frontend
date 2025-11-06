import { createSlice } from "@reduxjs/toolkit";
import { searchAbha, sendOtp,verifyOtp,cardDownload } from "./thunk";

interface AbhaCardState {
  txnId: string | null;
  xtoken?: string | null;
  status?: boolean; 
  searchTxnId?: string | null;
  loginId: string | null;   
  otpTxnId?: string | null;
  message: string | null;
  loading: boolean;
  error: string | null;
  token?: string | null;
  cardUrl?: string | null;
  fileType?: string | null;
  messageCard?: string | null;
  abhaList: any[];
}

const initialState: AbhaCardState = {
  txnId: null,
  status: false,
  xtoken: null,
  searchTxnId: null,
  loginId: null,
  otpTxnId: null,
  message: null,
  loading: false,
  error: null,
  cardUrl: null,
  token: null,
  fileType: null,
  messageCard: null,
  abhaList: [],
};

const abhaCardSlice = createSlice({
  name: "abhaCard",
  initialState,
  reducers: {
    clearAbhaCard: (state) => {
      state.txnId = null;
      state.xtoken = null;
      state.message = null;
      state.cardUrl = null;
      state.fileType = null;
      state.loginId = null;
      state.error = null;
      state.status = false;
      state.searchTxnId = null;
      state.otpTxnId = null;
      state.abhaList = [];
    },
  },
  extraReducers: (builder) => {
    builder  //search api
      
      .addCase(searchAbha.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.txnId = null;
        state.loginId = null;
      })
      .addCase(searchAbha.fulfilled, (state, action) => {
        state.searchTxnId = action.payload.txnId || null;
        state.loginId =
         action.payload.index !== null && action.payload.index !== undefined
         ? String(action.payload.index)
         : null;
        state.abhaList = action.payload.ABHA || [];
        state.status = action.payload.status || false; 
        state.message = action.payload.message || null;
        state.loading = false;
       })
      .addCase(searchAbha.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.message
      });

    builder
      //  Send OTP API
      .addCase(sendOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(sendOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.message = action.payload?.message || "OTP sent successfully";
        state.otpTxnId = action.payload?.txnId;
      })
      .addCase(sendOtp.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to send OTP";
      });

     // Verify OTP API
     builder
  .addCase(verifyOtp.pending, (state) => {
    state.loading = true;
    state.error = null;
    state.message = null;
  })
  .addCase(verifyOtp.fulfilled, (state, action) => {
    state.loading = false;
    state.message = action.payload?.message || "OTP verified successfully";
    state.txnId = action.payload?.txnId || state.txnId;
    state.xtoken = action.payload?.token || null; 
    
        if (state.xtoken) {
          localStorage.setItem("xToken", state.xtoken);
        }


   
  })
  .addCase(verifyOtp.rejected, (state, action: any) => {
    state.loading = false;
    state.error = action.payload?.message || "Failed to verify OTP";
  });
  // //card download api

  builder
      .addCase(cardDownload.pending, (state) => {
       state.loading = true;
        state.error = null;
        state.cardUrl = null;
        state.fileType = null;
          state.messageCard = null;
      })
      .addCase(cardDownload.fulfilled, (state, action) => {
         state.loading = false;
        state.cardUrl = action.payload.fileUrl;   
        state.fileType = action.payload.type; 
        state.messageCard = action.payload.messageCard;
      })
      .addCase(cardDownload.rejected, (state, action) => {
        state.loading = false;
        state.cardUrl = null;
        state.fileType = null;
        state.error = action.payload as string;
      });

  },
});

export const { clearAbhaCard } = abhaCardSlice.actions;
export default abhaCardSlice.reducer;
