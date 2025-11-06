import { createSlice } from "@reduxjs/toolkit";
import { fetchAbhaSuggestions } from "./thunk";

interface AbhaState {
  suggestions: string[];
  loading: boolean;
  error: string | null;
  messagesug:string|null
}

const initialState: AbhaState = {
  suggestions: [],
  loading: false,
  error: null,
  messagesug:null
};

const abhaSlice = createSlice({
  name: "abha",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAbhaSuggestions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAbhaSuggestions.fulfilled, (state, action) => {
        state.loading = false;
        state.suggestions = action.payload; // already an array
        state.messagesug=action.payload.message
      })
      .addCase(fetchAbhaSuggestions.rejected, (state, action) => {
        state.loading = false;
         state.messagesug = (action.payload as any)?.message || "";
        state.error = action.payload as string;
      });
  },
});

export default abhaSlice.reducer;
