import { Platform, InteractionManager } from 'react-native';
import React, { useEffect } from 'react';
import {
  CardStyleInterpolators,
  createStackNavigator,
  StackNavigationOptions,
  StackScreenProps,
} from '@react-navigation/stack';
import { useDispatch, useSelector } from 'react-redux';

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

import { Wallet } from '../../js-vsys/src/account';
import { Seed } from '../../js-vsys/src/model';
import { Chain, ChainID } from '../../js-vsys/src/chain';
import { NodeAPI } from '../../js-vsys/src/api';
import store, { RootState } from '../../redux/store';
import {
  setAccountsMainnet,
  setAccountsTestnet,
} from '../../redux/slices/onLoadSlice';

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
  const dispatch = useDispatch();
  const seed = useSelector((state: RootState) => state.wallet.seed);
  const accountsMainnet = useSelector(
    (state: RootState) => state.onload.accountsMainnet
  );

  useEffect(() => {
    if (!seed) return;
    if (accountsMainnet.length >= 10) return;

    const wallet = new Wallet(new Seed(seed));

    InteractionManager.runAfterInteractions(async () => {
      const chainMainnet = new Chain(
        NodeAPI.new(store.getState().chain.urlMainnet),
        new ChainID('MAIN_NET', ChainID.elems.MAIN_NET)
      );
      const chainTestnet = new Chain(
        NodeAPI.new(store.getState().chain.urlTestnet),
        new ChainID('TEST_NET', ChainID.elems.TEST_NET)
      );

      const newMain = [...store.getState().onload.accountsMainnet];
      const newTest = [...store.getState().onload.accountsTestnet];

      for (let i = newMain.length; i < 10; i++) {
        const am = wallet.getAcnt(chainMainnet, i);
        const at = wallet.getAcnt(chainTestnet, i);

        newMain.push({
          pri: am.keyPair.pri.data,
          pub: am.keyPair.pub.data,
          addr: am.addr.data,
        });

        newTest.push({
          pri: at.keyPair.pri.data,
          pub: at.keyPair.pub.data,
          addr: at.addr.data,
        });

        await new Promise(r => setTimeout(r, 0));
      }

      dispatch(setAccountsMainnet(newMain));
      dispatch(setAccountsTestnet(newTest));
    });
  }, [seed]);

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