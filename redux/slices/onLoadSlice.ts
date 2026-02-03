import { createSlice } from '@reduxjs/toolkit';

const initialState: {
  accountsMainnet: { pub: string; pri: string; addr: string }[];
  accountsTestnet: { pub: string; pri: string; addr: string }[];
  firstLoad: boolean;
} = {
  accountsMainnet: [],
  accountsTestnet: [],
  firstLoad: true,
};

export const onLoadSlice = createSlice({
  name: 'onload',
  initialState,
  reducers: {
    setAccountsMainnet: (state, action) => {
      state.accountsMainnet = [...action.payload];
    },
    setAccountsTestnet: (state, action) => {
      state.accountsTestnet = [...action.payload];
    },
    setFirstLoad: (state, action) => {
      state.firstLoad = action.payload;
    },
    resetAccounts: () => ({ ...initialState, firstLoad: false }),
  },
});

export const {
  setAccountsMainnet,
  setAccountsTestnet,
  setFirstLoad,
  resetAccounts,
} = onLoadSlice.actions;
export default onLoadSlice.reducer;
