import { createSlice } from "@reduxjs/toolkit";
import { DrivingLicenseSendOtp, DrivingLicenseVerifyOtp} from "./thunk";


interface DlOtpState {
  loading: boolean;
  success: boolean;
  error: string | object | null;
  message: string | null;
  data: any;
  txnId: string | null;
}

const initialState: DlOtpState = {
  loading: false,
  success: false,
  error: null,
  data: null,
  txnId: null,
  message: null,
};

const  Dlmobileauth= createSlice({
  name: "Dlmobileauth",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // Aadhaar Send OTP
    builder
      .addCase(DrivingLicenseSendOtp.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
        state.message = null;
        state.txnId = null;
      })
      .addCase(DrivingLicenseSendOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.data = action.payload;
        state.txnId = action.payload.txnId || null;
        state.message = action.payload?.message || "OTP sent successfully";
      })
      .addCase(DrivingLicenseSendOtp.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error =
          action.payload || action.error?.message || "Failed to send OTP";
        state.message =
          (action.payload as any)?.message ||
          action.error?.message ||
          "Failed to send OTP";
      });
    
    
    builder
      .addCase(DrivingLicenseVerifyOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.data = null;
        state.message = null;
      })
      .addCase(DrivingLicenseVerifyOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.data = action.payload;
        state.message =
          action.payload?.message || "OTP verified successfully";
        state.error = null;
      })
      .addCase(DrivingLicenseVerifyOtp.rejected, (state, action) => {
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

export default Dlmobileauth.reducer
