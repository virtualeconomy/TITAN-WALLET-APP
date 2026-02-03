import { createSlice } from '@reduxjs/toolkit';

type ChainState = {
  type: string;
  urlMainnet: string;
  urlTestnet: string;
};

const initialState: ChainState = {
  type: 'T',
  urlMainnet: 'https://wallet.v.systems/api',
  urlTestnet: 'http://veldidina.vos.systems:9928',
};

export const chainSlice = createSlice({
  name: 'chain',
  initialState,
  reducers: {
    setChainType: (state, action) => {
      state.type = action.payload;
    },
    setURL: (state, action) => {
      if (state.type === 'M') state.urlMainnet = action.payload;
      else state.urlTestnet = action.payload;
    },
    resetChain: () => initialState,
  },
});

export const { setChainType, setURL, resetChain } = chainSlice.actions;
export default chainSlice.reducer;
