import { createSlice } from "@reduxjs/toolkit";
import { aadhaarSendOtp, aadhaarVerifyOtp } from "./thunk";
import { abhaAddressMobileSendOtp,abhaAddressAadhaarVerifyOtp } from "./thunkAbhaadd1";

interface AadhaarOtpState {
  loading: boolean;
  success: boolean;
  error: string | object | null;
  message: string | null;
  data: any;
  txnId: string | null;
}

const initialState: AadhaarOtpState = {
  loading: false,
  success: false,
  error: null,
  data: null,
  txnId: null,
  message: null,
};

const aadhaarSlice = createSlice({
  name: "aadhaarVerify",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // Aadhaar Send OTP
    builder
      .addCase(aadhaarSendOtp.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
        state.message = null;
        state.txnId = null;
      })
      .addCase(aadhaarSendOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.data = action.payload;
        state.txnId = action.payload.txnId || null;
        state.message = action.payload?.message || "OTP sent successfully";
      })
      .addCase(aadhaarSendOtp.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error =
          action.payload || action.error?.message || "Failed to send OTP";
        state.message =
          (action.payload as any)?.message ||
          action.error?.message ||
          "Failed to send OTP";
      });

    // Aadhaar Verify OTP
    builder
      .addCase(aadhaarVerifyOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.data = null;
        state.message = null;
      })
      .addCase(aadhaarVerifyOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.data = action.payload;
        state.message =
          action.payload?.message || "OTP verified successfully";
        state.error = null;
      })
      .addCase(aadhaarVerifyOtp.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error =
          action.payload ||
          action.error?.message ||
          "OTP verification failed";
        state.data = null;
        state.message =
          (action.payload as any)?.message ||
          action.error?.message ||
          "OTP verification failed";
      });
  },
});

export default aadhaarSlice.reducer;
