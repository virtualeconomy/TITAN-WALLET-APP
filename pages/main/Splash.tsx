import {
  AppState,
  Image,
  InteractionManager,
  StyleSheet,
  View,
} from 'react-native';
import React, { useEffect } from 'react';
import { StackScreenProps } from '@react-navigation/stack';
import { useDispatch, useSelector } from 'react-redux';

import { Wallet } from '../../js-vsys/src/account';
import { Seed, TokenID } from '../../js-vsys/src/model';
import { Chain, ChainID } from '../../js-vsys/src/chain';
import { NodeAPI } from '../../js-vsys/src/api';
import {
  CollectionData,
  setVerifiedCollectionsMain,
  setVerifiedCollectionsTest,
} from 'redux/slices/collectionSlice';
import { RootStackParamList } from '../../App';
import { screenWidth } from '@assets/utils';
import store, { RootState } from '../../redux/store';
import { setTimeLoggedOut } from '../../redux/slices/securitySlice';
import {
  setAccountsMainnet,
  setAccountsTestnet,
} from '../../redux/slices/onLoadSlice';
import {
  setVerifiedTokensMain,
  setVerifiedTokensTest,
  TokenData,
} from '../../redux/slices/tokenSlice';

const Splash = (props: StackScreenProps<RootStackParamList, 'Splash'>) => {
  const dispatch = useDispatch();
  const seed = useSelector((state: RootState) => state.wallet.seed);

  useEffect(() => {
    InteractionManager.runAfterInteractions(() => {
      const fetchVerifiedTokens = async () => {
        const urlTokenlist =
          'https://raw.githubusercontent.com/virtualeconomy/tokenlist/main';
        const urlMainTokens = urlTokenlist + '/tokenlist.json';
        const urlTestTokens = urlTokenlist + '/testnet_tokenlist.json';
        let response = await fetch(urlMainTokens);
        let verifiedTokens = (await response.json()).tokens.map(
          (token: TokenData) => {
            const contract_id = new TokenID(token.token_id).getCtrtId().data;
            return { ...token, contract_id };
          }
        );

        dispatch(setVerifiedTokensMain(verifiedTokens));
        response = await fetch(urlTestTokens);
        verifiedTokens = (await response.json()).tokens.map(
          (token: TokenData) => {
            const contract_id = new TokenID(token.token_id).getCtrtId().data;
            return { ...token, contract_id };
          }
        );
        dispatch(setVerifiedTokensTest(verifiedTokens));
      };
      fetchVerifiedTokens();
    });
  }, []);

  useEffect(() => {
    InteractionManager.runAfterInteractions(() => {
      const fetchVerifiedCollections = async () => {
        const urlTokenlist =
          'https://raw.githubusercontent.com/virtualeconomy/collection-list/main';
        const urlMainTokens = urlTokenlist + '/mainnet_collection_list.json';
        const urlTestTokens = urlTokenlist + '/testnet_collection_list.json';
        let response = await fetch(urlMainTokens);
        let fetchVerifiedCollections = await response.json();
        dispatch(
          setVerifiedCollectionsMain(fetchVerifiedCollections.collections)
        );
        response = await fetch(urlTestTokens);
        fetchVerifiedCollections = await response.json();
        dispatch(
          setVerifiedCollectionsTest(fetchVerifiedCollections.collections)
        );
      };
      fetchVerifiedCollections();
    });
  }, []);

  useEffect(() => {
    InteractionManager.runAfterInteractions(() => {
      const isOnUnlockScreen =
        props.navigation.getState().routes[
          props.navigation.getState().routes.length - 1
        ].name === 'Unlock';
      if (seed) {
        if (
          store.getState().onload.accountsMainnet.length === 0 ||
          store.getState().onload.accountsTestnet.length === 0
        ) {
          const wallet = new Wallet(new Seed(store.getState().wallet.seed!));
          type AccountData = {
            pri: string;
            pub: string;
            addr: string;
          };
          const accountsMainnet: AccountData[] = [];
          const accountsTestnet: AccountData[] = [];
          const chainMainnet = new Chain(
            NodeAPI.new(store.getState().chain.urlMainnet),
            new ChainID('MAIN_NET', ChainID.elems.MAIN_NET)
          );
          const chainTestnet = new Chain(
            NodeAPI.new(store.getState().chain.urlTestnet),
            new ChainID('TEST_NET', ChainID.elems.TEST_NET)
          );
          for (let i = 0; i < 10; i++) {
            const accountMainnet = wallet.getAcnt(chainMainnet, i);
            accountsMainnet.push({
              pri: accountMainnet.keyPair.pri.data,
              pub: accountMainnet.keyPair.pub.data,
              addr: accountMainnet.addr.data,
            });

            const accountTestnet = wallet.getAcnt(chainTestnet, i);
            accountsTestnet.push({
              pri: accountTestnet.keyPair.pri.data,
              pub: accountTestnet.keyPair.pub.data,
              addr: accountTestnet.addr.data,
            });
          }

          dispatch(setAccountsMainnet(accountsMainnet));
          dispatch(setAccountsTestnet(accountsTestnet));
        }
        if (!isOnUnlockScreen)
          props.navigation.navigate('Main', { screen: 'TabBar' });
      } else if (store.getState().onload.firstLoad)
        props.navigation.navigate('Onboarding');
      else {
        dispatch(setTimeLoggedOut(Date.now()));
        props.navigation.navigate('Register');
      }
    });
  }, [seed]);

  useEffect(() => {
    const subscribe = AppState.addEventListener('change', (state) => {
      const isOnUnlockScreen =
        props.navigation.getState().routes[
          props.navigation.getState().routes.length - 1
        ].name === 'Unlock';
      if ((state === 'inactive' || state === 'background') && !isOnUnlockScreen)
        dispatch(setTimeLoggedOut(Date.now()));
      if (
        state === 'active' &&
        store.getState().security.timeLoggedOut +
          store.getState().security.sessionTimeout * 60 * 1e3 <
          Date.now() &&
        seed
      )
        props.navigation.navigate('Unlock');
    });
    return () => subscribe.remove();
  }, []);

  useEffect(() => {
    if (
      store.getState().security.timeLoggedOut +
        store.getState().security.sessionTimeout * 60 * 1e3 <
        Date.now() &&
      seed
    )
      props.navigation.navigate('Unlock');
  }, []);

  return (
    <View style={styles.containerMain}>
      <Image
        source={require('@assets/pics/logoTitle.png')}
        style={styles.logo}
      />
    </View>
  );
};

export default Splash;

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    backgroundColor: '#1C1C1C',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: screenWidth * 0.5,
    resizeMode: 'contain',
  },
});
