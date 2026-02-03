import React from 'react';
import {
  CardStyleInterpolators,
  createStackNavigator,
} from '@react-navigation/stack';
import NFTAdd from './NFTAdd';
import NFT, { NFTInfo } from './NFT';
import NFTCollection from './NFTCollection';
import NFTDetails from './NFTDetails';
import SendNFT from './SendNFT';
import { useNetInfo } from '@react-native-community/netinfo';
import QRScanner from './QRScanner';
import QRConfirm from './QRConfirm';
import NoConnection from './NoConnection';

export type NFTStackParamList = {
  NFTLanding: undefined;
  NFTAdd: { ctrID?: string };
  NFTCollection: {
    tokenList: NFTInfo[];
    collection: string;
    jsonDescription: boolean;
    vsysBalance: number;
  };
  NFTDetails: {
    item: NFTInfo;
    collection: string;
    jsonDescription: boolean;
    enoughVsys: boolean;
  };
  SendNFT: {
    item: NFTInfo;
    collection: string;
    enoughVsys: boolean;
    address?: string;
  };
  QRScanner: {
    source: 'NFT' | 'SENDNFT';
    item?: NFTInfo;
    collection?: string;
    enoughVsys?: boolean;
  };
  QRConfirm: {
    source: 'NFT' | 'SENDNFT';
    barcode: string;
    ctrID?: string;
    item?: NFTInfo;
    collection?: string;
    address?: string;
  };
};

const Stack = createStackNavigator<NFTStackParamList>();

const NFTStack = () => {
  const netInfo = useNetInfo();

  if (netInfo.isConnected || !netInfo)
    return (
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
        }}>
        <Stack.Screen name="NFTLanding" component={NFT} />
        <Stack.Screen name="NFTAdd" component={NFTAdd} />
        <Stack.Screen name="NFTCollection" component={NFTCollection} />
        <Stack.Screen name="NFTDetails" component={NFTDetails} />
        <Stack.Screen name="SendNFT" component={SendNFT} />
        <Stack.Screen name="QRScanner" component={QRScanner} />
        <Stack.Screen name="QRConfirm" component={QRConfirm} />
      </Stack.Navigator>
    );
  else return <NoConnection />;
};

export default NFTStack;
