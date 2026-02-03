import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { NFTStackParamList } from './NFTStack';
import QRCode from '@assets/pics/qrCode.svg';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';
import { showPopup, addTimeout, countDown } from 'redux/slices/popupSlice';
import { getAccount, shouldKeepPreviousValue } from '../../utils/getters';
import Button from '@components/Button';
import store from 'redux/store';
import { NodeAPI } from '../../js-vsys/src/api';
import { typography, screenWidth } from '@assets/utils';
import BackButtonLabel from '@components/BackButtonLabel';
import InputBox, { useInputReducer, InputActions } from '@components/InputBox';
import { PERMISSIONS, request, RESULTS } from 'react-native-permissions';

import DismissKeyboardView from '@components/DismissKeyboardView';
import React, { useEffect } from 'react';
import { addMainCollection } from 'redux/slices/collectionSlice';

const NFTAdd = (props: StackScreenProps<NFTStackParamList, 'NFTAdd'>) => {
  const dispatch = useDispatch();
  const account = useSelector(getAccount, shouldKeepPreviousValue)!;
  const [ctrID, ctridDispatch] = useInputReducer(props.route.params?.ctrID);
  const [name, nameDispatch] = useInputReducer();
  useEffect(() => {
    ctridDispatch({
      type: InputActions.SET_VALUE,
      payload: props.route.params.ctrID ?? '',
    });
  }, [props.route.params]);
  const addHandler = async () => {
    if (name.value.trim() === '') {
      nameDispatch({
        type: InputActions.SET_ERROR,
        payload: 'Please Insert Collection Name',
      });
    }
    const endpoint =
      store.getState().chain.type === 'M'
        ? store.getState().chain.urlMainnet
        : store.getState().chain.urlTestnet;
    const node = NodeAPI.new(endpoint);
    try {
      const { type } = (await node.ctrt.getCtrtInfo(ctrID.value)) as {
        type: string | undefined;
      };
      if (
        type !== 'NonFungibleContract' &&
        type !== 'NFTContractWithWhitelist'
      ) {
        ctridDispatch({
          type: InputActions.SET_ERROR,
          payload: 'Contract ID not valid',
        });
        return;
      }
      const INDEXER = 'http://54.169.218.206:5555';
      const ownedNFTsResponse = await fetch(
        `${INDEXER}/ctrt/${ctrID.value}/${account.addr.data}`
      );
      const ownedNFTs = await ownedNFTsResponse.json();
      if (ownedNFTs.length === 0) {
        dispatch(
          showPopup({
            message: 'You do now own any NFTs in this collection',
            type: 'error',
          })
        );
        dispatch(addTimeout(setTimeout(() => dispatch(countDown()), 4000)));
        return;
      }
      const collectionAdded = {
        collection_id: ctrID,
        description: 'Custom Contract',
        name,
        ticker: name,
      };
      dispatch(addMainCollection(collectionAdded));
      dispatch(
        showPopup({
          message: 'Collectible was added! Find it in your NFT Collections.',
          type: 'success',
        })
      );

      dispatch(addTimeout(setTimeout(() => dispatch(countDown()), 2000)));
      ctridDispatch({ type: InputActions.SET_VALUE, payload: '' });
      nameDispatch({ type: InputActions.SET_VALUE, payload: '' });
    } catch (err) {
      ctridDispatch({
        type: InputActions.SET_ERROR,
        payload: 'Contract ID not valid',
      });
    }
  };
  return (
    <DismissKeyboardView>
      <View
        style={{ flex: 1, backgroundColor: '#1c1c1c', paddingHorizontal: 16 }}>
        <View style={{ flex: 1 }}>
          <View style={{ paddingVertical: 20 }}>
            <BackButtonLabel label="" navigation={props.navigation} />
            <View style={styles.titlePage}>
              <Text
                style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '700' }}>
                Add Collection
              </Text>
            </View>
          </View>
          <View style={{ marginBottom: '5%' }}>
            <Text style={typography.title2}>Insert contract Address</Text>
            <InputBox
              state={ctrID}
              dispatch={ctridDispatch}
              placeholder={'Insert Contract ID'}>
              <TouchableOpacity
                onPress={async () => {
                  const permission =
                    Platform.OS === 'ios'
                      ? PERMISSIONS.IOS.CAMERA
                      : PERMISSIONS.ANDROID.CAMERA;
                  const result = await request(permission);
                  if (result === RESULTS.GRANTED)
                    props.navigation.navigate('QRScanner', { source: 'NFT' });
                }}>
                <QRCode
                  height={screenWidth * 0.07}
                  width={screenWidth * 0.07}
                />
              </TouchableOpacity>
            </InputBox>
          </View>
          <View style={{ marginBottom: '5%' }}>
            <Text style={typography.title2}>Insert Collection Name</Text>
            <InputBox
              state={name}
              dispatch={nameDispatch}
              placeholder={'Insert Collection Name'}></InputBox>
          </View>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Button style={{ marginBottom: 30 }} onPress={addHandler}>
            Add Collectibles
          </Button>
        </View>
      </View>
    </DismissKeyboardView>
  );
};

const styles = StyleSheet.create({
  titlePage: {
    position: 'absolute',
    alignItems: 'center',
    left: 0,
    right: 0,
    top: 20,
  },
});

export default NFTAdd;
