import {
  FlatList,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { StackScreenProps } from '@react-navigation/stack';
import { NavigationProp, useFocusEffect } from '@react-navigation/native';
import { useSelector } from 'react-redux';

import { TokenID, VSYS } from '../../js-vsys/src/model';

import {
  fontScale,
  screenHeight,
  screenWidth,
  typography,
} from '@assets/utils';
import { RootState } from '../../redux/store';
import ReceiveSVG from '@assets/pics/receive.svg';
import SendSVG from '@assets/pics/send.svg';
import ManageTokensSVG from '@assets/pics/manageTokens.svg';
import { HomeStackParamList } from './HomeStack';
import VSYSToken from '@assets/tokens/VSYS.svg';
import OtherToken from '@assets/tokens/other.svg';
import { TokenData } from '../../redux/slices/tokenSlice';
import { getAccount, shouldKeepPreviousValue } from '../../utils/getters';
import FallbackImage from '@components/FallbackImage';

let VSYSRateBridge: number;
const VSYSRateTimer = (props: {
  navigation: NavigationProp<HomeStackParamList, 'HomeScreen'>;
  vbalance: number;
}) => {
  const [VSYSRate, setVSYSRate] = useState(0);

  useEffect(() => {
    VSYSRateBridge = VSYSRate;
  }, [VSYSRate]);

  useEffect(
    useCallback(() => {
      const VSYSRateApiURL =
        'https://mainnetexplorer.v.systems/api/v1/vsys/price';
      fetch(VSYSRateApiURL).then((res) =>
        res.json().then((res) => setVSYSRate(res['v-systems'].usd))
      );
      let interval = setInterval(async () => {
        const response = await fetch(VSYSRateApiURL);
        setVSYSRate((await response.json())['v-systems'].usd);
      }, 10000);
      const unsubscribe = props.navigation.addListener('blur', () => {
        clearInterval(interval);
      });

      return () => {
        clearInterval(interval);
        unsubscribe();
      };
    }, []),
    []
  );

  return (
    <Text style={styles.rate}>
      {isNaN(VSYSRate * props.vbalance)
        ? '0.00'
        : (VSYSRate * props.vbalance).toFixed(2)}{' '}
      USD
    </Text>
  );
};

const Home = (props: StackScreenProps<HomeStackParamList, 'HomeScreen'>) => {
  const account = useSelector(getAccount, shouldKeepPreviousValue)!;
  const chainType = useSelector((state: RootState) => state.chain.type);
  const tokenListMain = useSelector(
    (state: RootState) => state.tokens.tokenListMain
  );
  const tokenListTest = useSelector(
    (state: RootState) => state.tokens.tokenListTest
  );

  const [tokenList, setTokenList] = useState<TokenData[]>(
    chainType === 'M' ? tokenListMain : tokenListTest
  );
  const [balances, setBalances] = useState<number[]>([]);
  const [previousBalances, setPreviousBalances] = useState<number[]>([]);
  const [selected, setSelected] = useState(0);

  const fetchBalances = async () => {
    const res: number[] = [];
    const tokens = chainType === 'M' ? tokenListMain : tokenListTest;
    for (const token of tokens) {
      if (
        token.token_id ===
        (chainType === 'M'
          ? TokenID.MAINNET_VSYS_TOK_ID
          : TokenID.TESTNET_VSYS_TOK_ID)
      ) {
        const tokenBalance = (await account.api.addr.getBalanceDetails(
          account.addr.data
        )) as { available: number };
        res.push(tokenBalance.available / VSYS.UNIT);
        setBalances([...res]);
      } else {
        const tokenBalance = (await account.api.ctrt.getTokBal(
          account.addr.data,
          token.token_id
        )) as { balance: number; unity: number };
        const bal = tokenBalance.balance / tokenBalance.unity;
        res.push(isNaN(bal) ? 0 : bal);
        setBalances([...res]);
      }
    }
    setPreviousBalances(res);
  };

  useFocusEffect(
    useCallback(() => {
      fetchBalances();
    }, [account, tokenList])
  );

  useEffect(() => {
    setSelected(0);
    //close the Home subscreens
    while (props.navigation.getState().index > 0) props.navigation.pop();
    setTokenList(chainType === 'M' ? tokenListMain : tokenListTest);
  }, [account]);

  useEffect(() => {
    setTokenList(chainType === 'M' ? tokenListMain : tokenListTest);
  }, [tokenListMain.length, tokenListTest.length, chainType]);

  const TokenItem = ({ index, item }: { index: number; item: TokenData }) => (
    <TouchableOpacity
      style={[
        styles.tokenBox,
        { backgroundColor: index === selected ? '#383838' : '#2A2A2A' },
      ]}
      onPress={() => {
        if (index !== 0 && selected === index)
          props.navigation.navigate('EditToken', {
            tokenData: tokenList[index],
          });
        setSelected(index);
      }}>
      {tokenList[index].ticker === 'VSYS' ? (
        <VSYSToken
          style={styles.tokenLogo}
          width={screenHeight * 0.04}
          height={screenHeight * 0.04}
        />
      ) : tokenList[index].logo === '' ? (
        <OtherToken
          style={styles.tokenLogo}
          width={screenHeight * 0.04}
          height={screenHeight * 0.04}
        />
      ) : (
        <FallbackImage
          source={{ uri: tokenList[index].logo }}
          style={styles.tokenLogo}
        />
      )}
      <View style={styles.tokenInfo}>
        <Text style={typography.title2}>
          {item.name !== '' ? item.name : item.ticker}
        </Text>
        <Text style={typography.title3}>
          {(index === 0
            ? (balances[index] ?? previousBalances[index] ?? '') + ' '
            : '') + item.ticker}
        </Text>
      </View>
      {index === 0 && (
        <VSYSRateTimer navigation={props.navigation} vbalance={balances[0]} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.containerMain}>
      <View style={styles.tokenInfoSelected}>
        {tokenList[selected].ticker === 'VSYS' ? (
          <VSYSToken
            style={styles.tokenLogoBig}
            width={screenHeight * 0.08}
            height={screenHeight * 0.08}
          />
        ) : tokenList[selected].logo === '' ? (
          <OtherToken
            style={styles.tokenLogoBig}
            width={screenHeight * 0.08}
            height={screenHeight * 0.08}
          />
        ) : (
          <FallbackImage
            source={{ uri: tokenList[selected].logo }}
            style={styles.tokenLogoBig}
          />
        )}
        <Text style={styles.balanceSelected}>
          {(balances[selected] ?? previousBalances[selected] ?? '') +
            ' ' +
            tokenList[selected].ticker}
        </Text>
        <View style={styles.buttonsContainer}>
          <View>
            <TouchableOpacity
              style={styles.buttonTransaction}
              onPress={() =>
                props.navigation.navigate('Receive', {
                  tokenData: tokenList[selected],
                })
              }>
              <ReceiveSVG />
            </TouchableOpacity>
            <Text style={typography.title2}>Receive</Text>
          </View>
          <View>
            <TouchableOpacity
              disabled={
                balances[selected] === undefined &&
                previousBalances[selected] === undefined
              }
              style={styles.buttonTransaction}
              onPress={() =>
                props.navigation.navigate('Send', {
                  tokenData: tokenList[selected],
                  balance: balances[selected] ?? previousBalances[selected],
                  VSYSBalance: balances[0],
                  VSYSRate: VSYSRateBridge,
                })
              }>
              <SendSVG />
            </TouchableOpacity>
            <Text style={typography.title2}>Send</Text>
          </View>
        </View>
      </View>
      <FlatList
        style={styles.tokenList}
        data={tokenList}
        keyExtractor={(_, index) => index.toString()}
        renderItem={TokenItem}
      />
      <TouchableOpacity
        style={
          tokenList.length < 5
            ? styles.manageTokens
            : styles.manageTokensWrapped
        }
        onPress={() => {
          props.navigation.navigate('ManageTokens');
        }}>
        <ManageTokensSVG color={tokenList.length < 5 ? '#666666' : '#ffffff'} />
        {tokenList.length < 5 ? (
          <Text style={styles.manageTokensText}>Manage Tokens</Text>
        ) : undefined}
      </TouchableOpacity>
    </View>
  );
};

export default Home;

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    backgroundColor: '#1c1c1c',
    paddingHorizontal: screenWidth * 0.05,
    paddingTop: screenHeight * 0.05,
  },
  tokenInfoSelected: { alignItems: 'center' },
  tokenInfo: { marginLeft: screenWidth * 0.04 },
  tokenList: {
    flexGrow: 0,
    flexShrink: 1,
    marginVertical: screenHeight * 0.02,
  },
  tokenBox: {
    width: '100%',
    height: screenHeight * 0.08,
    borderRadius: 8,
    alignItems: 'center',
    flexDirection: 'row',
    padding: screenWidth * 0.04,
    marginTop: screenHeight * 0.01,
  },
  buttonTransaction: {
    alignItems: 'center',
    marginBottom: screenHeight * 0.01,
  },
  buttonsContainer: {
    flexDirection: 'row',
    width: '40%',
    marginRight: screenWidth * 0.025,
    justifyContent: 'space-between',
    marginTop: screenHeight * 0.02,
  },
  balanceSelected: {
    color: '#ffffff',
    fontSize: fontScale * 26,
    fontFamily: 'Aeonik-Bold',
    marginTop: screenHeight * 0.02,
  },
  manageTokens: {
    justifyContent: 'center',
    flexDirection: 'row',
  },
  manageTokensWrapped: {
    alignItems: 'center',
    justifyContent: 'center',
    width: screenWidth * 0.15,
    position: 'absolute',
    bottom: screenHeight * 0.03,
    right: screenWidth * 0.05,
    height: screenWidth * 0.15,
    backgroundColor: '#01A0C7',
    borderRadius: 50,
  },
  manageTokensText: {
    fontSize: fontScale * 18,
    fontFamily: 'Aeonik-Regular',
    color: '#666666',
  },
  tokenLogoBig: {
    width: screenHeight * 0.08,
    height: screenHeight * 0.08,
    resizeMode: 'contain',
    borderRadius: 8,
  },
  tokenLogo: {
    width: screenHeight * 0.04,
    height: screenHeight * 0.04,
    resizeMode: 'contain',
    borderRadius: 8,
  },
  rate: {
    position: 'absolute',
    right: '5%',
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Regular',
    color: '#ffffff',
  },
});
