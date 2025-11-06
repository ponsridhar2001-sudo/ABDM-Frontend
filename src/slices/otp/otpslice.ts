import { createSlice } from "@reduxjs/toolkit";
import { requestOtp, verifyOtp } from "./thunk";

interface OtpState {
  txnId: string | null;
  message: string | null;
  loginId: string | null;
  token: string | null;
  mobile: string | null;
  loading: boolean;
  error: string | null;
  messageVerify: string | null;
  xtoken: string | null;
  status: boolean;
}

const initialState: OtpState = {
  txnId: null,
  message: null,
  loginId: null,
  token: null,
  mobile: null,
  loading: false,
  error: null,
  messageVerify: null,
  xtoken: null,
  status: false,
};

const otpSlice = createSlice({
  name: "otp",
  initialState,
  reducers: {
    clearOtp: (state) => {
      state.txnId = null;
      state.message = null;
      state.loginId = null;
      state.token = null;
      state.mobile = null;
      state.error = null;
      state.messageVerify = null;
      state.xtoken = null;
      state.status = false;
    },
    setMobile: (state, action) => {
      state.mobile = action.payload;
    }
  },
  extraReducers: (builder) => {
    // --- requestOtp ---
    builder
      .addCase(requestOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
        state.txnId = null;
        state.loginId = null;
        state.status = false;
      })
      .addCase(requestOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.txnId = action.payload.data?.txnId ?? null;
        state.message = action.payload.data?.message ?? "OTP sent successfully";
        state.status = action.payload.status === "true";
      })
      .addCase(requestOtp.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload?.message || "OTP request failed";
        state.status = false;
      });

    // --- verifyOtp ---
    builder
      .addCase(verifyOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.messageVerify = null;
      })
      .addCase(verifyOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.messageVerify = action.payload.message || "OTP verified successfully";
        state.xtoken = action.payload.data?.tokens?.token ?? null;

        if (state.xtoken) {
          localStorage.setItem("xToken", state.xtoken);
        }
      })
      .addCase(verifyOtp.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload?.message || "OTP verification failed";
      });
  },
});

export const { clearOtp, setMobile } = otpSlice.actions;
export default otpSlice.reducer;