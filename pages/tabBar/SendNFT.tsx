import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Platform,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { StackScreenProps } from '@react-navigation/stack';
import { useSelector } from 'react-redux';
import { PERMISSIONS, request, RESULTS } from 'react-native-permissions';
import { NFTCtrt } from '../../js-vsys/src/contract/nft_ctrt';
import { NodeAPI } from '../../js-vsys/src/api';
import { Chain, ChainID } from '../../js-vsys/src/chain';
import { Addr, TokenID } from '../../js-vsys/src/model';
import QRCode from '@assets/pics/qrCode.svg';
import BackButtonLabel from '@components/BackButtonLabel';
import { NFTStackParamList } from './NFTStack';
import { screenHeight, screenWidth, typography } from '@assets/utils';
import CollectionItem from '@components/CollectionItem';
import Button from '@components/Button';
import store, { RootState } from '../../redux/store';
import { VSYS } from '../../js-vsys/src/model';
import { getAccount, shouldKeepPreviousValue } from '../../utils/getters';
import DismissKeyboardView from '@components/DismissKeyboardView';
import InputBox, { InputActions, useInputReducer } from '@components/InputBox';

const SendNFT = (props: StackScreenProps<NFTStackParamList, 'SendNFT'>) => {
  const { item, collection } = props.route.params;
  const [addressRecepient, addressRecepientDispatch] = useInputReducer(
    props.route.params.address
  );
  const chainType = useSelector((state: RootState) => state.chain.type);
  const url =
    chainType === 'M'
      ? store.getState().chain.urlMainnet
      : store.getState().chain.urlTestnet;
  const account = useSelector(getAccount, shouldKeepPreviousValue)!;
  useEffect(() => {
    if (!props.route.params.enoughVsys) {
      addressRecepientDispatch({
        type: InputActions.SET_ERROR,
        payload: 'Insufficient VSYS',
      });
    }
  }, [account]);
  useEffect(() => {
    addressRecepientDispatch({
      type: InputActions.SET_VALUE,
      payload: props.route.params.address ?? '',
    });
  }, [props.route.params]);
  return (
    <DismissKeyboardView>
      <View style={styles.containerMain}>
        <BackButtonLabel navigation={props.navigation} label={'Send'} />
        <View style={styles.itemContainer}>
          <CollectionItem
            name={item.name}
            type="grid"
            imageSource={item.image }
          />
        </View>
        <View style={styles.box}>
          <Text style={typography.title2}>Recipient Address</Text>
          <InputBox
            state={addressRecepient}
            dispatch={addressRecepientDispatch}
            placeholder="Insert Address Here">
            <TouchableOpacity
              onPress={async () => {
                const permission =
                  Platform.OS === 'ios'
                    ? PERMISSIONS.IOS.CAMERA
                    : PERMISSIONS.ANDROID.CAMERA;
                const result = await request(permission);
                if (result === RESULTS.GRANTED)
                  props.navigation.navigate('QRScanner', {
                    ...props.route.params,
                    source: 'SENDNFT',
                  });
              }}>
              <QRCode height={screenWidth * 0.07} width={screenWidth * 0.07} />
            </TouchableOpacity>
          </InputBox>
        </View>
        <View style={styles.bottomButtonContainer}>
          <Button
            type="primary"
            disabled={!props.route.params.enoughVsys}
            onPress={async () => {
              const api = NodeAPI.new(url);
              if (!item.ContractId) {
                const tokenInfo = (await api.ctrt.getTokInfo(
                  item.NftTokenId
                )) as {
                  contractId: string;
                };
                item.ContractId = tokenInfo.contractId;
              }
              const contract = new NFTCtrt(
                item.ContractId,
                new Chain(
                  api,
                  chainType === 'M'
                    ? new ChainID('MAIN_NET', ChainID.elems.MAIN_NET)
                    : new ChainID('TEST_NET', ChainID.elems.TEST_NET)
                )
              );
              try {
                new Addr(addressRecepient.value);
                contract.send(
                  account,
                  addressRecepient.value,
                  item.Index
                );
                props.navigation.navigate('NFTLanding');
              } catch (err) {
                console.log('err', err);
                addressRecepientDispatch({
                  type: InputActions.SET_ERROR,
                  payload:
                    'The recipient address is invalid. Please, try again.',
                });
              }
            }}>
            Send
          </Button>
        </View>
      </View>
    </DismissKeyboardView>
  );
};

export default SendNFT;

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    backgroundColor: '#1c1c1c',
    paddingHorizontal: screenWidth * 0.04,
    paddingTop: screenHeight * 0.03,
  },
  itemContainer: { alignSelf: 'center', marginTop: '5%' },
  box: { marginTop: screenHeight * 0.03 },
  bottomButtonContainer: {
    alignItems: 'center',
    position: 'absolute',
    bottom: '5%',
    width: screenWidth,
  },
});
