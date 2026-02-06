import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';
import { StackScreenProps } from '@react-navigation/stack';
import { useDispatch, useSelector } from 'react-redux';

import { NodeAPI } from '../../js-vsys/src/api';
import FallbackImage from '@components/FallbackImage';

import {
  fontScale,
  screenHeight,
  screenWidth,
  typography,
} from '@assets/utils';
import store, { RootState } from '../../redux/store';
import {
  addTestToken,
  addMainToken,
  TokenData,
} from '../../redux/slices/tokenSlice';
import Button from '@components/Button';
import BackButtonLabel from '@components/BackButtonLabel';
import { HomeStackParamList } from './HomeStack';
import DismissKeyboardView from '@components/DismissKeyboardView';
import InputBox, { InputActions, useInputReducer } from '@components/InputBox';

const ManageTokens = (
  props: StackScreenProps<HomeStackParamList, 'ManageTokens'>
) => {
  const chainType = useSelector((state: RootState) => state.chain.type);
  const url =
    chainType === 'M'
      ? store.getState().chain.urlMainnet
      : store.getState().chain.urlTestnet;
  const verifiedTokens =
    chainType === 'M'
      ? store.getState().tokens.tokenListVerifiedMain
      : store.getState().tokens.tokenListVerifiedTest;
  const [selected, setSelected] = useState(0);
  const [selectedToken, setSelectedToken] = useState(0);
  const [customTokenID, customTokenIDDispatch] = useInputReducer();
  const [customTokenTicker, customTokenTickerDispatch] = useInputReducer();
  const dispatch = useDispatch();
  const [addedTokens, setAddedTokens] = useState(
    (chainType === 'M'
      ? store.getState().tokens.tokenListMain
      : store.getState().tokens.tokenListTest
    ).map((tokenInfo) => tokenInfo.token_id)
  );

  const TokenItem = ({ index, item }: { index: number; item: TokenData }) => {
    const added = addedTokens.includes(item.token_id);
    return (
      <TouchableOpacity
        style={[
          styles.tokenBox,
          {
            backgroundColor: index === selectedToken ? '#383838' : '#2A2A2A',
          },
        ]}
        onPress={() => {
          setSelectedToken(index);
          if (added)
            props.navigation.navigate('EditToken', {
              tokenData: verifiedTokens[index],
            });
        }}>
        <FallbackImage
          source={{ uri: item.logo }}
          style={{
            width: '10%',
            height: '100%',
            resizeMode: 'contain',
          }}
        />
        <View style={styles.tokenInfo}>
          <Text style={typography.title2}>{item.name}</Text>
          <Text style={typography.title3}>{item.ticker}</Text>
        </View>
        {added && <Text style={styles.added}>Added</Text>}
      </TouchableOpacity>
    );
  };

  return (
    <DismissKeyboardView>
      <View style={styles.containerMain}>
        <BackButtonLabel label="Manage Tokens" navigation={props.navigation} />
        <View style={styles.toggle}>
          <TouchableOpacity
            onPress={() => setSelected(0)}
            style={[
              styles.toggleElem,
              { backgroundColor: selected === 0 ? '#1C1C1C' : '#222222' },
            ]}>
            <Text
              style={
                selected === 0 ? styles.toggleTextActive : styles.toggleText
              }>
              Verified Tokens
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSelected(1)}
            style={[
              styles.toggleElem,
              { backgroundColor: selected === 1 ? '#1C1C1C' : '#222222' },
            ]}>
            <Text
              style={
                selected === 1 ? styles.toggleTextActive : styles.toggleText
              }>
              Custom Tokens
            </Text>
          </TouchableOpacity>
        </View>
        {selected === 0 && (
          <>
            <FlatList
              style={styles.tokenList}
              data={verifiedTokens}
              keyExtractor={(_, index) => index.toString()}
              renderItem={TokenItem}
            />
            <Button
              style={[styles.button, { marginBottom: '5%' }]}
              disabled={addedTokens.includes(
                verifiedTokens[selectedToken]?.token_id ?? true
              )}
              onPress={() => {
                if (chainType === 'M')
                  dispatch(addMainToken(verifiedTokens[selectedToken]));
                else dispatch(addTestToken(verifiedTokens[selectedToken]));
                const tokenTemp = [...addedTokens];
                tokenTemp.push(verifiedTokens[selectedToken].token_id);
                setAddedTokens(tokenTemp);
              }}>
              Import Token
            </Button>
          </>
        )}
        {selected === 1 && (
          <>
            <View style={styles.box}>
              <Text style={typography.title2}>Token ID</Text>

              <InputBox
                state={customTokenID}
                dispatch={customTokenIDDispatch}
                placeholder="Input Token ID"
              />
            </View>
            <View style={styles.box}>
              <Text style={typography.title2}>Token Symbol</Text>
              <InputBox
                state={customTokenTicker}
                dispatch={customTokenTickerDispatch}
                placeholder="Input Token Symbol"
              />
            </View>
            <View style={styles.buttonContainer}>
              <Button
                style={styles.button}
                onPress={async () => {
                  if (customTokenID.value === '') {
                    customTokenIDDispatch({
                      type: InputActions.SET_ERROR,
                      payload: 'This field cannot be empty.',
                    });
                  } else {
                    const api = NodeAPI.new(url);
                    const info = (await api.ctrt.getTokInfo(
                      customTokenID.value.trim()
                    )) as {
                      message: string;
                      error?: string;
                      contractId?: string;
                      max?: number;
                      unity?: number;
                      description?: string;
                    };

                    if (info.error)
                      customTokenIDDispatch({
                        type: InputActions.SET_ERROR,
                        payload:
                          info.message.slice(0, 1).toUpperCase() +
                          info.message.slice(1) +
                          '. Please, try again.',
                      });
                    else {
                      const { type } = (await api.ctrt.getCtrtInfo(
                        info.contractId!
                      )) as {
                        type: string;
                      };
                      const tokenInfo = {
                        name: '',
                        token_id: customTokenID.value.trim(),
                        ticker:
                          customTokenTicker.value !== ''
                            ? customTokenTicker.value
                            : 'TOKEN',
                        contract_id: info.contractId,
                        logo: '',
                        max_supply: info.max,
                        unity: info.unity,
                        description: info.description,
                        type: type,
                      };
                      if (chainType === 'M') dispatch(addMainToken(tokenInfo));
                      else dispatch(addTestToken(tokenInfo));
                      const tokenTemp = [...addedTokens];
                      tokenTemp.push(tokenInfo.token_id);
                      setAddedTokens(tokenTemp);
                      props.navigation.goBack();
                    }
                  }
                }}>
                Import Token
              </Button>
              <Button
                style={styles.button}
                type="outline"
                onPress={() => props.navigation.navigate('IssueToken')}>
                Issue Token
              </Button>
            </View>
          </>
        )}
      </View>
    </DismissKeyboardView>
  );
};

export default ManageTokens;

const styles = StyleSheet.create({
  buttonContainer: {
    position: 'absolute',
    bottom: '2%',
    alignSelf: 'center',
  },
  containerMain: {
    paddingTop: screenHeight / 40,
    paddingHorizontal: 16,
    backgroundColor: '#1c1c1c',
    flex: 1,
  },
  toggle: {
    width: '100%',
    backgroundColor: '#222222',
    height: screenHeight * 0.05,
    marginTop: screenHeight * 0.03,
    borderRadius: 8,
    flexDirection: 'row',
  },
  toggleElem: {
    width: '48%',
    margin: '1%',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleTextActive: {
    color: '#01A0C7',
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Bold',
  },
  toggleText: {
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Regular',
    color: '#FFFFFF',
  },
  tokenInfo: { marginLeft: screenWidth * 0.04 },
  tokenList: { flexGrow: 0, flexShrink: 1, marginTop: '5%' },
  tokenBox: {
    width: '100%',
    height: screenHeight * 0.08,
    borderRadius: 8,
    alignItems: 'center',
    flexDirection: 'row',
    padding: screenWidth * 0.04,
    marginTop: screenHeight * 0.01,
  },
  button: { alignSelf: 'center', marginTop: '5%' },
  added: { color: '#01A0C7', position: 'absolute', right: '5%' },
  box: { marginTop: screenHeight * 0.03 },
});
