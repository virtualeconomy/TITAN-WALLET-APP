import { createSlice } from '@reduxjs/toolkit';
import { TokenID, VSYS } from '../../js-vsys/src/model';

export type CollectionData = {
  collection_id: string;
  description: string;
  logo?: string;
  name: string;
  supply?: number;
  ticker: string;
};

const initialState: {
  collectionListMain: CollectionData[];
  collectionListTest: CollectionData[];
  collectionListVerifiedMain: CollectionData[];
  collectionListVerifiedTest: CollectionData[];
} = {
  collectionListMain: [],
  collectionListTest: [],
  collectionListVerifiedMain: [],
  collectionListVerifiedTest: [],
};

export const collectionSlice = createSlice({
  name: 'collection',
  initialState,
  reducers: {
    addTestCollection: (state, action) => {
      state.collectionListTest.push(action.payload);
    },
    addMainCollection: (state, action) => {
      state.collectionListMain.push(action.payload);
    },
    setVerifiedCollectionsMain: (state, action) => {
      state.collectionListVerifiedMain = action.payload;
    },
    setVerifiedCollectionsTest: (state, action) => {
      state.collectionListVerifiedTest = action.payload;
    },
    resetCollections: (state) => {
      state.collectionListVerifiedMain =
        initialState.collectionListVerifiedMain;
      state.collectionListVerifiedTest =
        initialState.collectionListVerifiedTest;
    },
  },
});

export const {
  addTestCollection,
  addMainCollection,
  setVerifiedCollectionsMain,
  setVerifiedCollectionsTest,
  resetCollections,
} = collectionSlice.actions;
export default collectionSlice.reducer;
