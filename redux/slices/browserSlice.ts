import { createSlice } from '@reduxjs/toolkit';

type BrowserState = {
  favourites: { [url: string]: string };
  trusted: { [url: string]: string };
};

const initialState: BrowserState = {
  favourites: {},
  trusted: {},
};

export const browserSlice = createSlice({
  name: 'browser',
  initialState,
  reducers: {
    addToFavorites: (state, action) => {
      state.favourites = { ...state.favourites, ...action.payload };
    },
    removeFromFavorites: (state, action) => {
      const obj = state.favourites;
      delete obj[action.payload];
      state.favourites = obj;
    },
    addToTrusted: (state, action) => {
      state.trusted = { ...state.trusted, ...action.payload };
    },
    removeFromTrusted: (state, action) => {
      const obj = state.trusted;
      delete obj[action.payload];
      state.trusted = obj;
    },
    resetBrowser: () => initialState,
  },
});

export const {
  addToFavorites,
  addToTrusted,
  removeFromFavorites,
  removeFromTrusted,
  resetBrowser,
} = browserSlice.actions;
export default browserSlice.reducer;
