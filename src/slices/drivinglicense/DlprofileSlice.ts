import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { createDrivingLicenseProfile } from './thunkProfile';
// (Import your thunk, e.g. createDrivingLicenseProfile, as you have already defined it)

// --- Type definitions included in the slice file ---
interface EnrolProfile {
  enrolmentNumber: string;
  enrolmentState: string;
  firstName: string;
  middleName: string;
  lastName: string;
  dob: string;
  gender: string;
  mobile: string;
  address: string;
  districtCode: string;
  // Add more fields as needed from your response
}

interface EnrolmentState {
  loading: boolean;
  error: string | null;
  success: boolean;
  messageProfile: string | null;
  enrolProfile: EnrolProfile | null;
}

// --- Initial state ---
const initialState: EnrolmentState = {
  loading: false,
  error: null,
  success: false,
  messageProfile: null,
  enrolProfile: null,
};

// --- The slice ---
const DlprofileSlice = createSlice({
  name: 'enrolment',
  initialState,
  reducers: {
    resetEnrolment(state) {
      state.loading = false;
      state.error = null;
      state.success = false;
      state.messageProfile = null;
      state.enrolProfile = null;
    }
  },
  extraReducers: builder => {
    builder
      .addCase(createDrivingLicenseProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
        state.messageProfile = null;
      })
      .addCase(createDrivingLicenseProfile.fulfilled, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.success = true;
        state.messageProfile = action.payload?.message || "Enrolment successful";
        state.enrolProfile = action.payload?.enrolProfile || null;
      })
      .addCase(createDrivingLicenseProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || "Something went wrong";
        state.success = false;
      });
  }
});

export const { resetEnrolment } = DlprofileSlice.actions;
export default DlprofileSlice.reducer;
