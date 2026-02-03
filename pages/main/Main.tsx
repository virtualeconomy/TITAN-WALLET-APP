import { Platform } from 'react-native';
import React from 'react';
import {
  CardStyleInterpolators,
  createStackNavigator,
  StackNavigationOptions,
  StackScreenProps,
} from '@react-navigation/stack';

import TabBar from '../tabBar/TabBar';
import BrowserTab from '../tabBar/BrowserTab';
import TransactionScreen from '../tabBar/TransactionScreen';
import { RootStackParamList } from '../../App';
import SettingsStack from '../settings/SettingsStack';
import {
  ContractTransaction,
  TransferTransaction,
} from '@components/transactions/TransactionBase';
import SiteList from '../settings/SiteList';
import FilterTransactions, {
  filterOptions,
} from '../tabBar/FilterTransactions';

export type MainStackParamList = {
  TabBar: undefined;
  SettingsStack: undefined;
  Transaction: ContractTransaction | TransferTransaction;
  BrowserTab: { url: string };
  SiteList: { type: 'favourites' | 'trusted' };
  FilterTransactions: {
    filters: typeof filterOptions[number][];
    setFilters: React.Dispatch<
      React.SetStateAction<typeof filterOptions[number][]>
    >;
  };
};

const Stack = createStackNavigator<MainStackParamList>();

const Main = (props: StackScreenProps<RootStackParamList, 'Main'>) => {
  const modalOptions: StackNavigationOptions = {
    gestureEnabled: true,
    gestureResponseDistance: 1000,
    detachPreviousScreen: false,
    headerShown: false,
    presentation: 'modal',
    cardStyleInterpolator:
      Platform.OS === 'ios'
        ? undefined
        : CardStyleInterpolators.forModalPresentationIOS,
  };
  return (
    <Stack.Navigator id="MainStack">
      <Stack.Screen
        name="TabBar"
        component={TabBar}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SettingsStack"
        component={SettingsStack}
        options={{
          ...modalOptions,
          gestureResponseDistance: undefined,
        }}
      />
      <Stack.Screen
        name="Transaction"
        component={TransactionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name={'BrowserTab'}
        component={BrowserTab}
        options={{
          headerShown: false,
          presentation: 'transparentModal',
        }}
      />
      <Stack.Screen
        name={'SiteList'}
        component={SiteList}
        options={{
          headerShown: false,
          cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
        }}
      />
      <Stack.Screen
        name={'FilterTransactions'}
        component={FilterTransactions}
        options={{
          cardStyle: {
            justifyContent: 'flex-end',
            backgroundColor: '#222222',
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            marginTop: 'auto',
            flex: 0.7,
          },
          ...modalOptions,
        }}
      />
    </Stack.Navigator>
  );
};

export default Main;
