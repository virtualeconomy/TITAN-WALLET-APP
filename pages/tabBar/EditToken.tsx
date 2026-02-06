import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import DismissKeyboardView from '@components/DismissKeyboardView';
import BackButtonLabel from '@components/BackButtonLabel';
import { HomeStackParamList } from './HomeStack';
import { NodeAPI } from '../../js-vsys/src/api';
import { screenHeight, screenWidth, typography } from '@assets/utils';
import { StackScreenProps } from '@react-navigation/stack';
import TrashSVG from '@assets/pics/Trash.svg';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';
import { removeTestToken, removeMainToken } from 'redux/slices/tokenSlice';
import store, { RootState } from 'redux/store';
import { ScrollView } from 'react-native-gesture-handler';
import OtherToken from '@assets/tokens/other.svg';
import { getAccount, shouldKeepPreviousValue } from 'utils/getters';
import { Chain, ChainID } from 'js-vsys/src/chain';
import { TokCtrtWithoutSplit } from 'js-vsys/src/contract/tok_ctrt_no_split';
import InputBox, { useInputReducer } from '@components/InputBox';
import FallbackImage from '@components/FallbackImage';

interface ContractInfo {
  data: string;
  type: string;
  name: string;
}
const EditToken = (
  props: StackScreenProps<HomeStackParamList, 'EditToken'>
) => {
  const chainType = useSelector((state: RootState) => state.chain.type);
  const account = useSelector(getAccount, shouldKeepPreviousValue)!;
  const url =
    chainType === 'M'
      ? store.getState().chain.urlMainnet
      : store.getState().chain.urlTestnet;
  const tokenData = props.route.params.tokenData;
  const dispatch = useDispatch();
  const [issuedToken, setIssuedToken] = useState<number>();
  const [issuerMaker, setIssuerMaker] = useState({ issuer: '', maker: '' });
  const [regTime, setRegTime] = useState<number>();
  const [amount, amountDispatch] = useInputReducer();
  useEffect(() => {
    const api = NodeAPI.new(url);
    const getTokenInfo = async () => {
      const { info, transactionId } = (await api.ctrt.getCtrtInfo(
        tokenData.contract_id
      )) as {
        info: ContractInfo[];
        transactionId: string;
      };
      setIssuerMaker({ issuer: info[0].data, maker: info[1].data });
      const { timestamp } = (await api.tx.getInfo(transactionId)) as {
        timestamp: number;
      };
      setRegTime(timestamp / 1000000);
    };
    (
      api.ctrt.getTokInfo(tokenData.token_id) as Promise<{ total: number }>
    ).then(({ total }) => {
      setIssuedToken(total / tokenData.unity);
    });
    getTokenInfo();
  }, []);
  const issueTokenHandler = async (amount: number) => {
    const api = NodeAPI.new(url);
    const chainId =
      chainType === 'M'
        ? new ChainID('MAIN_NET', ChainID.elems.MAIN_NET)
        : new ChainID('TEST_NET', ChainID.elems.TEST_NET);
    const chain = new Chain(api, chainId);
    const contract = new TokCtrtWithoutSplit(tokenData.contract_id, chain);
    contract.issue(account, amount);
    setIssuedToken((prev) => prev! + amount);
  };
  const deleteTokenHandler = () => {
    if (chainType === 'M') dispatch(removeMainToken(tokenData.token_id));
    else dispatch(removeTestToken(tokenData.token_id));
    props.navigation.navigate('HomeScreen');
  };
  return (
    <DismissKeyboardView>
      <ScrollView style={{ backgroundColor: '#1c1c1c' }}>
        <View style={styles.containerMain}>
          <BackButtonLabel label="Edit Token" navigation={props.navigation} />
          <View style={styles.tokenBox}>
            {tokenData.logo === '' ? (
              <OtherToken width="10%" height="100%" />
            ) : (
              <FallbackImage
                source={{ uri: tokenData.logo }}
                style={styles.image}
              />
            )}

            <View style={styles.tokenInfo}>
              <Text style={typography.title1}>
                {tokenData.name === '' ? tokenData.ticker : tokenData.name}
              </Text>
              <Text style={typography.title2}>{tokenData.ticker}</Text>
            </View>
            <Text style={styles.added}>Added</Text>
          </View>
          {issuerMaker.issuer === account?.addr.data && (
            <>
              <Text style={typography.title1}>Issue Token</Text>
              <InputBox
                state={amount}
                dispatch={amountDispatch}
                placeholder="Insert Token Amount"
              />
              <TouchableOpacity
                style={styles.button}
                disabled={+amount.value <= 0}
                onPress={() => issueTokenHandler(+amount.value)}>
                <Text
                  style={[
                    styles.text1,
                    { color: +amount.value <= 0 ? '#868686' : '#E0E0E0' },
                  ]}>
                  Issue Token
                </Text>
              </TouchableOpacity>
            </>
          )}
          <Text style={typography.title1}>Token Details</Text>
          <View style={styles.tokenInfoBox}>
            <Text style={styles.text1}>Max Supply</Text>
            <Text style={styles.text2}>
              {tokenData.max_supply / tokenData.unity}
            </Text>
          </View>
          <View style={styles.tokenInfoBox}>
            <Text style={styles.text1}>Issued Token</Text>
            <Text style={styles.text2}>
              {issuedToken === undefined ? '...' : issuedToken}
            </Text>
          </View>
          <View style={styles.tokenInfoBox}>
            <Text style={styles.text1}>Register Time</Text>
            <Text style={styles.text2}>
              {regTime === undefined
                ? '...'
                : new Date(regTime).toLocaleDateString(undefined, {
                  hour: 'numeric',
                  minute: 'numeric',
                  second: 'numeric',
                })}
            </Text>
          </View>
          <View style={styles.tokenInfoBox}>
            <Text style={styles.text1}>Issuer</Text>
            <Text style={styles.text2}>
              {issuerMaker.issuer === '' ? '...' : issuerMaker.issuer}
            </Text>
          </View>
          <View style={styles.tokenInfoBox}>
            <Text style={styles.text1}>Maker</Text>
            <Text style={styles.text2}>
              {issuerMaker.maker === '' ? '...' : issuerMaker.maker}
            </Text>
          </View>
          <View style={styles.tokenInfoBox}>
            <Text style={styles.text1}>Description</Text>
            <Text style={styles.text2}>
              {tokenData.description === '' ? '-' : tokenData.description}
            </Text>
          </View>

          <TouchableOpacity style={styles.button} onPress={deleteTokenHandler}>
            <Text style={styles.text1}>Delete Token</Text>
            <TrashSVG />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </DismissKeyboardView>
  );
};

const styles = StyleSheet.create({
  containerMain: {
    paddingTop: screenHeight / 40,
    paddingHorizontal: 16,
    backgroundColor: '#1c1c1c',
    flex: 1,
  },
  tokenBox: {
    width: '100%',
    height: screenHeight * 0.1,
    borderRadius: 8,
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: screenWidth * 0.04,
    marginTop: screenHeight * 0.035,
    marginBottom: screenHeight * 0.014,
    backgroundColor: '#2A2A2A',
  },
  tokenInfo: { marginLeft: screenWidth * 0.04 },
  tokenInfoBox: {
    backgroundColor: '#2A2A2A',
    minHeight: screenHeight * 0.085,
    paddingHorizontal: screenWidth * 0.04,
    paddingVertical: screenHeight * 0.015,
    borderRadius: 4,
    marginVertical: screenHeight * 0.007,
  },
  added: {
    color: '#01A0C7',
    position: 'absolute',
    right: '5%',
    fontSize: 14,
    fontWeight: '500',
  },
  text1: {
    color: '#E0E0E0',
    fontWeight: '500',
    fontSize: 18,
  },
  text2: {
    color: '#868686',
    paddingTop: 4,
  },
  button: {
    backgroundColor: '#222222',
    minHeight: screenHeight * 0.05,
    paddingHorizontal: screenWidth * 0.04,
    paddingVertical: screenHeight * 0.015,
    borderRadius: 4,
    marginTop: screenHeight * 0.01,
    marginBottom: screenHeight * 0.02,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  image: {
    width: '10%',
    height: '100%',
    resizeMode: 'contain',
  },
});
export default EditToken;
