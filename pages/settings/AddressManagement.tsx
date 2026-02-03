import {
  Clipboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';
import { StackScreenProps } from '@react-navigation/stack';
import { useDispatch, useSelector } from 'react-redux';

import {
  fontScale,
  screenHeight,
  screenWidth,
  typography,
} from '@assets/utils';
import store, { RootState } from '../../redux/store';
import InfoBox from '@components/InfoBox';
import BackButtonLabel from '@components/BackButtonLabel';
import { SettingsStackParamList } from './SettingsStack';
import { getAccount, shouldKeepPreviousValue } from '../../utils/getters';
import DismissKeyboardView from '@components/DismissKeyboardView';
import {
  addTimeout,
  countDown,
  showPopup,
} from '../../redux/slices/popupSlice';

const AddressManagement = (
  props: StackScreenProps<SettingsStackParamList, 'AddressManagement'>
) => {
  const dispatch = useDispatch();
  const account = useSelector(getAccount, shouldKeepPreviousValue)!;
  const seed = useSelector((state: RootState) => state.wallet.seed!);
  const address = account.addr.data;
  const pubKey = account.keyPair.pub.data;
  const priKey = account.keyPair.pri.data;
  const password = store.getState().wallet.password;

  const [privateKeyValue, setPrivateKeyValue] = useState('');
  const [seedValue, setSeedValue] = useState('');
  const [privateKeyShown, setPrivateKeyShown] = useState(false);
  const [seedShown, setSeedShown] = useState(false);

  return (
    <DismissKeyboardView>
      <View style={styles.containerMain}>
        <BackButtonLabel
          navigation={props.navigation}
          label={'Address Management'}
        />
        <Text style={styles.label}>Public Address</Text>
        <InfoBox
          copyMessage="Public Address has been copied!"
          text={address.slice(0, 21) + '...'}
          copy={address}
        />
        <Text style={styles.label}>Public Key</Text>
        <InfoBox
          copyMessage="Public Key has been copied!"
          text={pubKey.slice(0, 21) + '...'}
          copy={pubKey}
        />
        <Text style={styles.label}>Private Key</Text>
        <View style={styles.textInputBox}>
          <TextInput
            style={[typography.title2, { width: '80%' }]}
            placeholder={'Type your password'}
            placeholderTextColor={'#989898'}
            secureTextEntry={!privateKeyShown}
            editable={!privateKeyShown}
            value={privateKeyValue}
            onChangeText={(text) => {
              setPrivateKeyValue(text);
            }}
          />
          <TouchableOpacity
            onPress={() => {
              if (privateKeyValue === password && !privateKeyShown) {
                setPrivateKeyShown(true);
                setPrivateKeyValue(priKey);
              } else if (privateKeyShown) {
                Clipboard.setString(priKey);
                dispatch(
                  showPopup({
                    message: 'Private Key has been copied!',
                    type: 'success',
                  })
                );
                dispatch(
                  addTimeout(setTimeout(() => dispatch(countDown()), 4000))
                );
              }
            }}>
            <Text style={styles.showButton}>
              {privateKeyShown ? 'COPY' : 'SHOW'}
            </Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.label}>Show Seed Phrase</Text>
        <View style={styles.textInputBox}>
          <TextInput
            style={[typography.title2, { width: '80%' }]}
            placeholder={'Type your password'}
            placeholderTextColor={'#989898'}
            secureTextEntry={!seedShown}
            editable={!seedShown}
            value={seedValue}
            onChangeText={(text) => {
              setSeedValue(text);
            }}
          />
          <TouchableOpacity
            onPress={() => {
              if (seedValue === password && !seedShown) {
                setSeedShown(true);
                setSeedValue(seed);
              } else if (seedShown) {
                Clipboard.setString(seed);
                dispatch(
                  showPopup({
                    message: 'Seed has been copied!',
                    type: 'success',
                  })
                );
                dispatch(
                  addTimeout(setTimeout(() => dispatch(countDown()), 4000))
                );
              }
            }}>
            <Text style={styles.showButton}>{seedShown ? 'COPY' : 'SHOW'}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.warningContainer}>
          <Text style={[styles.warning, { fontFamily: 'Aeonik-Bold' }]}>
            Warning: Never disclose this info.
          </Text>
          <Text style={styles.warning}>
            Anyone with your private keys can steal any assets from your
            account.
          </Text>
        </View>
      </View>
    </DismissKeyboardView>
  );
};

export default AddressManagement;

const styles = StyleSheet.create({
  containerMain: {
    paddingHorizontal: 16,
    paddingVertical: screenHeight * 0.05,
    backgroundColor: '#1C1C1C',
    flex: 1,
  },
  label: {
    fontSize: fontScale * 18,
    marginTop: screenHeight * 0.03,
    color: '#ffffff',
    fontFamily: 'Aeonik-Regular',
  },
  textInputBox: {
    marginTop: screenHeight * 0.015,
    flexDirection: 'row',
    height: screenHeight * 0.08,
    paddingHorizontal: screenHeight * 0.02,
    borderColor: '#989898',
    borderWidth: 1,
    borderRadius: 8,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  showButton: {
    color: '#00A0C8',
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Regular',
  },
  warningContainer: {
    position: 'absolute',
    bottom: '5%',
    alignItems: 'center',
    width: screenWidth,
    paddingHorizontal: screenWidth * 0.05,
  },
  warning: {
    fontSize: fontScale * 14,
    fontFamily: 'Aeonik-Regular',
    color: '#ffffff',
    textAlign: 'center',
  },
});
