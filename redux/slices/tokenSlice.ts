import { createSlice } from '@reduxjs/toolkit';
import { TokenID, VSYS } from '../../js-vsys/src/model';

export type TokenData = {
  token_id: string;
  contract_id: string;
  ticker: string;
  name: string;
  logo: string;
  max_supply: number;
  unity: number;
  description: string;
  type?: string;
};

const initialState: {
  tokenListMain: TokenData[];
  tokenListTest: TokenData[];
  tokenListVerifiedMain: TokenData[];
  tokenListVerifiedTest: TokenData[];
} = {
  tokenListMain: [
    {
      token_id: TokenID.MAINNET_VSYS_TOK_ID,
      ticker: 'VSYS',
      name: 'VSYS',
      logo: '',
      contract_id: '',
      max_supply: -1,
      unity: VSYS.UNIT,
      description: 'VSYS',
    },
  ],
  tokenListTest: [
    {
      token_id: TokenID.TESTNET_VSYS_TOK_ID,
      ticker: 'VSYS',
      name: 'VSYS',
      logo: '',
      contract_id: '',
      max_supply: -1,
      unity: VSYS.UNIT,
      description: 'VSYS',
    },
  ],
  tokenListVerifiedMain: [],
  tokenListVerifiedTest: [],
};

export const tokenSlice = createSlice({
  name: 'token',
  initialState,
  reducers: {
    addTestToken: (state, action) => {
      state.tokenListTest.push(action.payload);
    },
    addMainToken: (state, action) => {
      state.tokenListMain.push(action.payload);
    },
    removeTestToken: (state, action) => {
      state.tokenListTest = state.tokenListTest.filter(
        (tok) => tok.token_id !== action.payload
      );
    },
    removeMainToken: (state, action) => {
      state.tokenListMain = state.tokenListMain.filter(
        (tok) => tok.token_id !== action.payload
      );
    },
    setVerifiedTokensMain: (state, action) => {
      state.tokenListVerifiedMain = action.payload;
    },
    setVerifiedTokensTest: (state, action) => {
      state.tokenListVerifiedTest = action.payload;
    },
    resetTokens: (state) => {
      state.tokenListMain = initialState.tokenListMain;
      state.tokenListTest = initialState.tokenListTest;
    },
  },
});

export const {
  addTestToken,
  addMainToken,
  removeMainToken,
  removeTestToken,
  setVerifiedTokensMain,
  setVerifiedTokensTest,
  resetTokens,
} = tokenSlice.actions;
export default tokenSlice.reducer;
