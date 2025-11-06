import { configureStore } from "@reduxjs/toolkit";
import sessionReducer from "../slices/session/sessionSlice";
import abhaCardReducer from  "../slices/abhaCard/abhaCardSlice"; 
import OtpReducer from "../slices/otp/otpslice"
import abhaSuggestionReducer from "../slices/suggestions/suggestionSlice"
import submitAbhaAddress from "../slices/suggestions/suggestionSlice";
import downloadcardReducer from "../slices/downloadCard/downloadSlice"
import aadhaarVerifyReducer from "../slices/verifyabha/verifyAbhaSlice"
import getProfileReducer from "../slices/getprofiledetails/getProfileSlice"
import dlMobileAuthReducer from "../slices/drivinglicense/sendOtpDlSlice"
import DlprofileReducer from "../slices/drivinglicense/DlprofileSlice"

export const store = configureStore({
  reducer: {
    session: sessionReducer,
    abhaCard:abhaCardReducer,
    otp:OtpReducer,
    suggestion:abhaSuggestionReducer,
    submitAddress:submitAbhaAddress,
    downloadcard:downloadcardReducer,
    aadhaarVerify:aadhaarVerifyReducer,
    getProfile:getProfileReducer,
    dlmobileauth:dlMobileAuthReducer,
    Dlprofile:DlprofileReducer
  
    
   
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),

});

// Types for hooks
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
