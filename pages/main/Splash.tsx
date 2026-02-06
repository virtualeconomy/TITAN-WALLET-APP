import { AppState, Image, StyleSheet, View } from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import { StackScreenProps } from '@react-navigation/stack';
import { useDispatch, useSelector } from 'react-redux';

import { Wallet } from '../../js-vsys/src/account';
import { Seed, TokenID } from '../../js-vsys/src/model';
import { Chain, ChainID } from '../../js-vsys/src/chain';
import { NodeAPI } from '../../js-vsys/src/api';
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
import {
  setVerifiedCollectionsMain,
  setVerifiedCollectionsTest,
} from 'redux/slices/collectionSlice';

const Splash = (props: StackScreenProps<RootStackParamList, 'Splash'>) => {
  const dispatch = useDispatch();
  const seed = useSelector((state: RootState) => state.wallet.seed);

  const [ready, setReady] = useState(false);
  const hasNavRef = useRef(false);

  const initFirstAccount = (wallet: Wallet) => {
    return new Promise<void>((resolve) => {
      const chainMainnet = new Chain(
        NodeAPI.new(store.getState().chain.urlMainnet),
        new ChainID('MAIN_NET', ChainID.elems.MAIN_NET)
      );
      const chainTestnet = new Chain(
        NodeAPI.new(store.getState().chain.urlTestnet),
        new ChainID('TEST_NET', ChainID.elems.TEST_NET)
      );

      const am = wallet.getAcnt(chainMainnet, 0);
      const at = wallet.getAcnt(chainTestnet, 0);

      dispatch(
        setAccountsMainnet([
          { pri: am.keyPair.pri.data, pub: am.keyPair.pub.data, addr: am.addr.data },
        ])
      );
      dispatch(
        setAccountsTestnet([
          { pri: at.keyPair.pri.data, pub: at.keyPair.pub.data, addr: at.addr.data },
        ])
      );

      resolve();
    });
  };

  const fetchTokensAndCollections = async () => {
    try {
      const urlTokenBase =
        'https://raw.githubusercontent.com/virtualeconomy/tokenlist/main';
      const urlCollBase =
        'https://raw.githubusercontent.com/virtualeconomy/collection-list/main';

      const [
        mainTokensResp,
        testTokensResp,
        mainCollResp,
        testCollResp,
      ] = await Promise.all([
        fetch(urlTokenBase + '/tokenlist.json'),
        fetch(urlTokenBase + '/testnet_tokenlist.json'),
        fetch(urlCollBase + '/mainnet_collection_list.json'),
        fetch(urlCollBase + '/testnet_collection_list.json'),
      ]);

      const mainTokens = (await mainTokensResp.json()).tokens.map(
        (token: TokenData) => ({
          ...token,
          contract_id: new TokenID(token.token_id).getCtrtId().data,
        })
      );

      const testTokens = (await testTokensResp.json()).tokens.map(
        (token: TokenData) => ({
          ...token,
          contract_id: new TokenID(token.token_id).getCtrtId().data,
        })
      );

      dispatch(setVerifiedTokensMain(mainTokens));
      dispatch(setVerifiedTokensTest(testTokens));

      dispatch(
        setVerifiedCollectionsMain((await mainCollResp.json()).collections)
      );
      dispatch(
        setVerifiedCollectionsTest((await testCollResp.json()).collections)
      );
    } catch (e) {
      console.warn('fetch token fail', e);
    }
  };

  useEffect(() => {
    let cancel = false;

    const run = async () => {
      if (!seed) {
        setReady(true);
        return;
      }

      const wallet = new Wallet(new Seed(seed));

      fetchTokensAndCollections(); 

      const hasAccounts =
        store.getState().onload.accountsMainnet.length > 0;

      if (!hasAccounts) {
        await initFirstAccount(wallet);
      }

      if (!cancel) setReady(true);
    };

    run();
    return () => {
      cancel = true;
    };
  }, [seed]);

  useEffect(() => {
    if (!ready || hasNavRef.current) return;
    hasNavRef.current = true;

    if (seed) {
      props.navigation.reset({
        index: 0,
        routes: [{ name: 'Main', params: { screen: 'TabBar' } }],
      });
    } else if (store.getState().onload.firstLoad) {
      props.navigation.reset({
        index: 0,
        routes: [{ name: 'Onboarding' }],
      });
    } else {
      dispatch(setTimeLoggedOut(Date.now()));
      props.navigation.reset({
        index: 0,
        routes: [{ name: 'Register' }],
      });
    }
  }, [ready]);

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