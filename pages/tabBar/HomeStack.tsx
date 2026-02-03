import React from 'react';
import {
  CardStyleInterpolators,
  createStackNavigator,
} from '@react-navigation/stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

import Home from './Home';
import ManageTokens from './ManageTokens';
import Send from './Send';
import Receive from './Receive';
import SendConfirm from './SendConfirm';
import { TabBarParamList } from './TabBar';
import { TokenData } from '../../redux/slices/tokenSlice';
import { useNetInfo } from '@react-native-community/netinfo';
import NoConnection from './NoConnection';
import QRScanner from './QRScanner';
import EditToken from './EditToken';
import QRConfirm from './QRConfirm';
import IssueToken from './IssueToken';

export type HomeStackParamList = {
  HomeScreen: undefined;
  ManageTokens: undefined;
  IssueToken: undefined;
  EditToken: { tokenData: TokenData };
  Receive: { tokenData: TokenData };
  Send: {
    tokenData: TokenData;
    balance: number;
    VSYSRate: number;
    VSYSBalance: number;
    address?: string;
  };
  SendConfirm: {
    tokenData: TokenData;
    amount: string;
    fee: number;
    description: string;
    address: string;
  };
  QRScanner: {
    tokenData: TokenData;
    balance: number;
    VSYSRate: number;
    VSYSBalance: number;
    source: 'SEND';
  };
  QRConfirm: {
    tokenData: TokenData;
    balance: number;
    VSYSRate: number;
    VSYSBalance: number;
    address: string;
    barcode: string;
    source: 'SEND';
  };
};

const Stack = createStackNavigator<HomeStackParamList>();

const HomeStack = (props: BottomTabScreenProps<TabBarParamList, 'Home'>) => {
  const netInfo = useNetInfo();

  if (netInfo.isConnected || !netInfo)
    return (
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
        }}>
        <Stack.Screen name="HomeScreen" component={Home} />
        <Stack.Screen name="ManageTokens" component={ManageTokens} />
        <Stack.Screen name="IssueToken" component={IssueToken} />
        <Stack.Screen name="EditToken" component={EditToken} />
        <Stack.Screen name="Send" component={Send} />
        <Stack.Screen name="Receive" component={Receive} />
        <Stack.Screen name="SendConfirm" component={SendConfirm} />
        <Stack.Screen name="QRScanner" component={QRScanner} />
        <Stack.Screen name="QRConfirm" component={QRConfirm} />
      </Stack.Navigator>
    );
  else return <NoConnection />;
};

export default HomeStack;
