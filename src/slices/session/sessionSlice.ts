import { createSlice } from "@reduxjs/toolkit";
import { createSession } from "./thunk";

interface SessionState {
  accessToken: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: SessionState = {
  accessToken: null,
  loading: false,
  error: null,
};

const sessionSlice = createSlice({
  name: "session",
  initialState,
  reducers: {
    clearSession: (state) => {
      state.accessToken = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createSession.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSession.fulfilled, (state, action) => {
        state.loading = false;
        state.accessToken = action.payload;
      })
      .addCase(createSession.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearSession } = sessionSlice.actions;
export default sessionSlice.reducer;
