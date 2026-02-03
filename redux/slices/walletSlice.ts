import { createSlice } from '@reduxjs/toolkit';

type WalletState = {
  password: string;
  seed?: string;
  accounts: { name: string; nonce: number }[];
  selectedAccount: number;
};

const initialState: WalletState = {
  password: '',
  seed: undefined,
  accounts: [],
  selectedAccount: 0,
};

export const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    addAccount: (state, action) => {
      if (state.accounts.length < 10) {
        state.accounts.push(action.payload);
      }
    },
    changeAccountName: (state, action) => {
      const changed = [...state.accounts];
      changed[action.payload.index].name = action.payload.name;
      state.accounts = changed;
    },
    removeAccount: (state, action) => {
      state.selectedAccount =
        (state.selectedAccount + state.accounts.length - 1) %
        (state.accounts.length - 1);
      const changed = [...state.accounts];
      changed.splice(action.payload, 1);
      state.accounts = changed;
    },
    setPassword: (state, action) => {
      state.password = action.payload;
    },
    setSeed: (state, action) => {
      state.seed = action.payload;
    },
    setSelectedAccount: (state, action) => {
      state.selectedAccount = action.payload;
    },
    resetWallet: () => initialState,
  },
});

export const {
  addAccount,
  changeAccountName,
  removeAccount,
  setPassword,
  setSeed,
  setSelectedAccount,
  resetWallet,
} = walletSlice.actions;
export default walletSlice.reducer;
