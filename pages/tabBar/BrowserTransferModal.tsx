import { Image, Modal, StyleSheet, Text, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExecCtrtFee, PaymentFee, TokenID } from '../../js-vsys/src/model';
import { NodeAPI } from '../../js-vsys/src/api';

import Button from '@components/Button';
import {
  fontScale,
  screenHeight,
  screenWidth,
  typography,
} from '@assets/utils';
import VSYSToken from '@assets/tokens/VSYS.svg';
import OtherToken from '@assets/tokens/other.svg';
import ArrowSVG from '@assets/pics/arrow.svg';
import InfoBox from '@components/InfoBox';
import store from '../../redux/store';

type BrowserTransferModalProps = {
  visible: boolean;
  onConfirm: () => void;
  onRequestClose: () => void;
  transferType: 'send' | 'sendNFT' | 'depositToken' | 'withdrawToken';
  contractId?: string;
  publicKey: string;
  amount?: number;
  tokenId?: string;
  recipient?: string;
  description?: string;
};

const BrowserTransferModal = (props: BrowserTransferModalProps) => {
  const [tokenInfo, setTokenInfo] = useState<{
    ticker: string;
    id: string;
    logo: string;
  }>();
  const [fee, setFee] = useState<number>(0);

  const insets = useSafeAreaInsets();

  const accountName =
    store.getState().wallet.accounts[store.getState().wallet.selectedAccount]
      .name;
  const VSYSId =
    store.getState().chain.type === 'M'
      ? TokenID.MAINNET_VSYS_TOK_ID
      : TokenID.TESTNET_VSYS_TOK_ID;

  const aliases = {
    depositToken: 'Deposit',
    send: 'Send',
    sendNFT: 'Send',
    withdrawToken: 'Withdraw',
  };

  const getTokenTicker = async () => {
    let tokenId;
    if (props.contractId) {
      const api = NodeAPI.new(
        store.getState().chain.type === 'M'
          ? store.getState().chain.urlMainnet
          : store.getState().chain.urlTestnet
      );
      const contractInfo = (await api.ctrt.getCtrtInfo(props.contractId)) as {
        info: { data: string }[];
      };
      tokenId = contractInfo.info[1].data;
    } else tokenId = props.tokenId! === '' ? VSYSId : props.tokenId!;
    if (props.transferType === 'sendNFT')
      return { ticker: 'NFT', id: '', logo: '' };
    else {
      const {
        tokenListMain,
        tokenListVerifiedMain,
        tokenListTest,
        tokenListVerifiedTest,
      } = store.getState().tokens;
      const tokenList =
        store.getState().chain.type === 'M'
          ? [...tokenListMain, ...tokenListVerifiedMain]
          : [...tokenListTest, ...tokenListVerifiedTest];
      for (const token of tokenList) {
        if (token.token_id === tokenId)
          return { ticker: token.ticker, id: tokenId, logo: token.logo };
      }
      return { ticker: 'TOK', id: '', logo: '' };
    }
  };

  useEffect(() => {
    if (props.visible)
      getTokenTicker().then((info) => {
        setTokenInfo({ ...info });
        setFee(
          +(
            props.transferType === 'send' && info.id === VSYSId
              ? PaymentFee.default().amount
              : ExecCtrtFee.default().amount
          )!
        );
      });
  }, [props]);

  return (
    <Modal
      visible={props.visible}
      presentationStyle="formSheet"
      animationType={'slide'}
      onRequestClose={props.onRequestClose}>
      <View style={styles.modalTransfer}>
        <View style={styles.header}>
          {tokenInfo?.id === VSYSId ? (
            <VSYSToken
              style={styles.tokenLogo}
              width={screenHeight * 0.05}
              height={screenHeight * 0.05}
            />
          ) : tokenInfo?.logo === '' ? (
            <OtherToken
              style={styles.tokenLogo}
              width={screenHeight * 0.05}
              height={screenHeight * 0.05}
            />
          ) : (
            <Image source={{ uri: tokenInfo?.logo }} style={styles.tokenLogo} />
          )}
          <Text style={styles.headText}>
            {aliases[props.transferType]} {tokenInfo?.ticker}
          </Text>
        </View>
        <View style={{ width: '100%' }}>
          {props.contractId ? (
            <>
              <Text style={typography.title2}>Transfer Details</Text>
              <InfoBox
                text="Contract ID"
                ElemRight={() => (
                  <Text style={styles.textInfo}>
                    {props.contractId!.slice(0, 6)}...
                    {props.contractId!.slice(-6)}
                  </Text>
                )}
              />
              <InfoBox
                text="Public Key"
                ElemRight={() => (
                  <Text style={styles.textInfo}>
                    {props.publicKey.slice(0, 6)}...
                    {props.publicKey.slice(-6)}
                  </Text>
                )}
              />
            </>
          ) : (
            <View>
              <Text style={typography.title2}>Transfer Details</Text>
              <View style={styles.detailsContainer}>
                <View style={styles.addressNameContainer}>
                  <Text style={styles.addressName}>{accountName}</Text>
                </View>
                <ArrowSVG />
                <View style={styles.addressNameContainer}>
                  <Text style={styles.addressName}>
                    {props.recipient?.slice(0, 8) + '...'}
                  </Text>
                </View>
              </View>
            </View>
          )}
        </View>
        <View style={styles.container}>
          <Text style={typography.title2}>Amount Details</Text>
          <InfoBox
            text="Transfer Amount"
            ElemRight={() => (
              <Text style={styles.textInfo}>
                {props.amount} {tokenInfo?.ticker}
              </Text>
            )}
          />
          <InfoBox
            text="Gas Fees"
            ElemRight={() => <Text style={styles.textInfo}>{fee} VSYS</Text>}
          />
          <InfoBox
            text="Total Amount"
            ElemRight={() => (
              <Text style={styles.textInfo}>
                {tokenInfo?.id === VSYSId
                  ? `${+props.amount! + fee} VSYS`
                  : `${props.amount ?? 1} ${tokenInfo?.ticker} + ${fee} VSYS`}
              </Text>
            )}
          />
        </View>

        <View style={styles.container}>
          <Text style={typography.title2}>Description</Text>
          <InfoBox
            height={screenHeight * 0.07}
            text={props.description ? props.description : '-'}
            ElemRight={null}
          />
        </View>
      </View>
      <View
        style={[
          styles.modalButtons,
          { bottom: screenHeight * 0.03 + insets.bottom },
        ]}>
        <Button
          type="outline"
          style={{ width: screenWidth * 0.413 }}
          onPress={props.onRequestClose}>
          Reject
        </Button>
        <Button
          style={{ width: screenWidth * 0.413 }}
          onPress={props.onConfirm}>
          Allow
        </Button>
      </View>
    </Modal>
  );
};

export default BrowserTransferModal;

const styles = StyleSheet.create({
  modalTransfer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: screenWidth * 0.09,
    paddingTop: screenHeight * 0.07,
    backgroundColor: '#1c1c1c',
  },
  container: { width: '100%', marginTop: '3%' },
  modalButtons: {
    width: screenWidth,
    flexDirection: 'row',
    justifyContent: 'space-around',
    position: 'absolute',
  },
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
  tokenLogo: {
    width: screenHeight * 0.05,
    height: screenHeight * 0.05,
    resizeMode: 'contain',
    borderRadius: 8,
    marginBottom: '3%',
    overflow: 'hidden',
  },
  header: {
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
});
