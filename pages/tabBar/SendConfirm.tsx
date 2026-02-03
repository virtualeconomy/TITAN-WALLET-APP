import { Image, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { StackScreenProps } from '@react-navigation/stack';
import { useSelector } from 'react-redux';

import {
  TokCtrtV2Blacklist,
  TokCtrtV2Whitelist,
} from 'js-vsys/src/contract/tok_ctrt_v2';
import { TokCtrtWithSplit } from 'js-vsys/src/contract/tok_ctrt_split.js';
import { TokCtrtWithoutSplit } from '../../js-vsys/src/contract/tok_ctrt_no_split.js';
import { Chain, ChainID } from '../../js-vsys/src/chain';
import { NodeAPI } from '../../js-vsys/src/api';
import { TokenID } from '../../js-vsys/src/model';
import BigNumber from 'bignumber.js';

import {
  fontScale,
  screenHeight,
  screenWidth,
  typography,
} from '@assets/utils';
import VSYSToken from '@assets/tokens/VSYS.svg';
import OtherToken from '@assets/tokens/other.svg';
import ArrowSVG from '@assets/pics/arrow.svg';
import BackButtonLabel from '@components/BackButtonLabel';
import InfoBox from '@components/InfoBox';
import Button from '@components/Button';
import store, { RootState } from '../../redux/store';
import { HomeStackParamList } from './HomeStack';
import { getAccount, shouldKeepPreviousValue } from '../../utils/getters';

const ContractTypes = {
  TokenContractWithWhitelist: TokCtrtV2Whitelist,
  TokenContractWithBlacklist: TokCtrtV2Blacklist,
  TokenContract: TokCtrtWithoutSplit,
  TokenContractWithSplit: TokCtrtWithSplit,
};

const SendConfirm = (
  props: StackScreenProps<HomeStackParamList, 'SendConfirm'>
) => {
  const { tokenData, amount, fee, description, address } = props.route.params;
  const accountName =
    store.getState().wallet.accounts[store.getState().wallet.selectedAccount]
      .name;
  const account = useSelector(getAccount, shouldKeepPreviousValue)!;
  const chainType = useSelector((state: RootState) => state.chain.type);
  const url =
    chainType === 'M'
      ? store.getState().chain.urlMainnet
      : store.getState().chain.urlTestnet;

  return (
    <View style={styles.containerMain}>
      <BackButtonLabel navigation={props.navigation} label="" />
      <View style={styles.header}>
        {tokenData.token_id ===
        (chainType === 'M'
          ? TokenID.MAINNET_VSYS_TOK_ID
          : TokenID.TESTNET_VSYS_TOK_ID) ? (
          <VSYSToken
            style={styles.tokenLogoBig}
            width={screenHeight * 0.05}
            height={screenHeight * 0.05}
          />
        ) : tokenData.logo === '' ? (
          <OtherToken
            style={styles.tokenLogoBig}
            width={screenHeight * 0.05}
            height={screenHeight * 0.05}
          />
        ) : (
          <Image source={{ uri: tokenData.logo }} style={styles.tokenLogoBig} />
        )}
        <Text style={styles.headText}>Send {tokenData.ticker}</Text>
      </View>
      <View>
        <Text style={typography.title2}>Transfer Details</Text>
        <View style={styles.detailsContainer}>
          <View style={styles.addressNameContainer}>
            <Text style={styles.addressName}>{accountName}</Text>
          </View>
          <ArrowSVG />
          <View style={styles.addressNameContainer}>
            <Text style={styles.addressName}>
              {address.slice(0, 8) + '...'}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.infoContainer}>
        <Text style={typography.title2}>Amount Transfer</Text>
        <InfoBox
          styleView={{ height: screenHeight * 0.07 }}
          text={'Transfer Amount'}
          ElemRight={() => (
            <Text style={styles.textInfo}>
              {amount + ' ' + tokenData.ticker}
            </Text>
          )}
        />
        <InfoBox
          styleView={{ height: screenHeight * 0.07 }}
          text={'Gas Fees'}
          ElemRight={() => <Text style={styles.textInfo}>{fee + ' VSYS'}</Text>}
        />
        <InfoBox
          styleView={{ height: screenHeight * 0.07 }}
          text={'Total Amount'}
          ElemRight={() => (
            <Text style={styles.textInfo}>
              {tokenData.ticker === 'VSYS'
                ? BigNumber(amount).plus(fee).toString() + ' VSYS'
                : amount + ' ' + tokenData.ticker + ' + ' + fee + ' VSYS'}
            </Text>
          )}
        />
      </View>
      <View style={styles.infoContainer}>
        <Text style={typography.title2}>Description</Text>
        <InfoBox
          styleView={{ height: screenHeight * 0.07 }}
          text={description === '' ? '-' : description}
          ElemRight={null}
        />
      </View>
      <View style={styles.bottomButtonContainer}>
        <Button
          type="outline"
          style={{ width: '40%' }}
          onPress={() => props.navigation.goBack()}>
          Cancel
        </Button>
        <Button
          style={{ width: '40%' }}
          onPress={async () => {
            if (
              tokenData.token_id ===
              (chainType === 'M'
                ? TokenID.MAINNET_VSYS_TOK_ID
                : TokenID.TESTNET_VSYS_TOK_ID)
            )
              account.pay(address, +amount);
            else {
              const api = NodeAPI.new(url);
              const { type } = (await api.ctrt.getCtrtInfo(
                tokenData.contract_id
              )) as { type: keyof typeof ContractTypes };
              const contract = new ContractTypes[type](
                tokenData.contract_id,
                new Chain(
                  api,
                  store.getState().chain.type === 'M'
                    ? new ChainID('MAIN_NET', ChainID.elems.MAIN_NET)
                    : new ChainID('TEST_NET', ChainID.elems.TEST_NET)
                )
              );
              contract.send(account, address.trim(), +amount);
            }
            props.navigation.navigate('HomeScreen');
          }}>
          Confirm
        </Button>
      </View>
    </View>
  );
};

export default SendConfirm;

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    backgroundColor: '#1c1c1c',
    paddingHorizontal: '5%',
    paddingTop: '10%',
  },
  tokenLogoBig: {
    width: screenHeight * 0.08,
    height: screenHeight * 0.08,
    resizeMode: 'contain',
    borderRadius: 8,
    marginBottom: '3%',
  },
  header: {
    alignSelf: 'center',
    alignItems: 'center',
    bottom: screenHeight * 0.03,
    marginBottom: -screenHeight * 0.02,
  },
  headText: {
    fontSize: fontScale * 22,
    color: '#ffffff',
    fontFamily: 'Aeonik-Bold',
  },
  textInfo: {
    fontSize: fontScale * 14,
    color: '#FFFFFF',
    fontFamily: 'Aeonik-Bold',
  },
  infoContainer: { marginTop: '5%' },
  addressName: {
    fontSize: fontScale * 14,
    fontFamily: 'Aeonik-Regular',
    color: '#ffffff',
  },
  detailsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '3%',
  },
  addressNameContainer: {
    borderColor: '#2A2A2A',
    borderWidth: 1.5,
    borderRadius: 8,
    height: screenHeight * 0.045,
    width: screenWidth * 0.35,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    position: 'absolute',
    bottom: '5%',
    width: screenWidth,
  },
});
