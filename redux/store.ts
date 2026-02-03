import { combineReducers, configureStore } from '@reduxjs/toolkit';
import walletReducer, { resetWallet } from './slices/walletSlice';
import chainReducer, { resetChain } from './slices/chainSlice';
import tokenReducer, { resetTokens } from './slices/tokenSlice';
import collectionSlice, { resetCollections } from './slices/collectionSlice';
import securityReducer, { resetSecuritySettings } from './slices/securitySlice';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import browserSlice, { resetBrowser } from './slices/browserSlice';
import onLoadSlice, { resetAccounts } from './slices/onLoadSlice';
import popupSlice from './slices/popupSlice';

const reducers = combineReducers({
  wallet: walletReducer,
  chain: chainReducer,
  security: securityReducer,
  tokens: tokenReducer,
  browser: browserSlice,
  onload: onLoadSlice,
  popup: popupSlice,
  collection: collectionSlice,
});

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
};

const rootReducer = persistReducer(persistConfig, reducers);

const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const resetStore = () => {
  store.dispatch(resetChain());
  store.dispatch(resetWallet());
  store.dispatch(resetSecuritySettings());
  store.dispatch(resetTokens());
  store.dispatch(resetBrowser());
  store.dispatch(resetAccounts());
  store.dispatch(resetCollections());
};

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const persistor = persistStore(store);
export default store;
