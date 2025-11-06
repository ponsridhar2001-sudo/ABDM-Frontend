import { createSlice } from "@reduxjs/toolkit";
import { getAbhaAddressProfile } from "./thunk";

const getProfileSlice = createSlice({
  name: "getProfile",  
  initialState: {
    profile: null as any,
    loading: false,
    error: null as string | null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAbhaAddressProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAbhaAddressProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(getAbhaAddressProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default getProfileSlice.reducer;

