// store/abhaSlice.ts
import { createSlice } from "@reduxjs/toolkit";
import { downloadAbhaCard } from "./thunk";

interface AbhaState {
  loading: boolean;
  error: string | null;
  cardUrll: string | null;
  fileType: string | null;
  messageCard:string|null
}

const initialState: AbhaState = {
  loading: false,
  error: null,
  cardUrll: null,
  fileType: null,
  messageCard:null
};

const abhaSlice = createSlice({
  name: "abha",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(downloadAbhaCard.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.cardUrll = null;
        state.fileType = null;
          state.messageCard = null;
      })
      .addCase(downloadAbhaCard.fulfilled, (state, action) => {
        state.loading = false;
        state.cardUrll = action.payload.fileUrl;   
        state.fileType = action.payload.type; 
        state.messageCard = action.payload.messageCard;    
      })
      .addCase(downloadAbhaCard.rejected, (state, action) => {
        state.loading = false;
        state.cardUrll = null;
        state.fileType = null;
        state.error = action.payload as string;
      });
  },
});

export default abhaSlice.reducer;
