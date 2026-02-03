import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { StackScreenProps } from '@react-navigation/stack';

import { fontScale, screenHeight, screenWidth } from '@assets/utils';
import BackButtonLabel from '@components/BackButtonLabel';
import Button from '@components/Button';
import { SettingsStackParamList } from './SettingsStack';
import store, { RootState } from '../../redux/store';
import { addAccount, setSelectedAccount } from '../../redux/slices/walletSlice';
import DismissKeyboardView from '@components/DismissKeyboardView';
import InputBox, { InputActions, useInputReducer } from '@components/InputBox';

const ImportFromKey = (
  props: StackScreenProps<SettingsStackParamList, 'ImportFromKey'>
) => {
  const accounts = useSelector((state: RootState) =>
    state.chain.type === ' M'
      ? state.onload.accountsMainnet
      : state.onload.accountsTestnet
  );
  const [accountName, accountNameDispatch] = useInputReducer();
  const [privateKey, privateKeyDispatch] = useInputReducer();
  const dispatch = useDispatch();
  return (
    <DismissKeyboardView>
      <View style={styles.containerMain}>
        <BackButtonLabel
          navigation={props.navigation}
          label={'Import from Private Key'}
        />
        <Text style={styles.label}>Account Name</Text>
        <InputBox
          autoCorrect={false}
          placeholder="Insert Account Name"
          state={accountName}
          dispatch={accountNameDispatch}
        />
        <Text style={styles.label}>Private Key</Text>
        <InputBox
          state={privateKey}
          dispatch={privateKeyDispatch}
          placeholder={'Input Wallet Private Key'}
        />
        <Button
          style={styles.button}
          onPress={() => {
            const privateKeys = accounts.map((accountData) => accountData.pri);
            const usedNonces = store
              .getState()
              .wallet.accounts.map((account) => account.nonce);
            const nonce = privateKeys.indexOf(privateKey.value);
            if (usedNonces.includes(nonce)) {
              dispatch(setSelectedAccount(usedNonces.indexOf(nonce)));
              props.navigation.navigate('Accounts');
            } else if (nonce !== -1) {
              dispatch(
                addAccount({
                  name:
                    accountName.value.trim() !== ''
                      ? accountName.value
                      : `Account ${nonce + 1}`,
                  nonce: nonce,
                })
              );
              props.navigation.navigate('Accounts');
            } else
              privateKeyDispatch({
                type: InputActions.SET_ERROR,
                payload: 'This private key is invalid. Please, try again.',
              });
          }}>
          Confirm
        </Button>
      </View>
    </DismissKeyboardView>
  );
};

export default ImportFromKey;

const styles = StyleSheet.create({
  containerMain: {
    paddingHorizontal: 16,
    paddingVertical: screenHeight * 0.05,
    backgroundColor: '#1C1C1C',
    flex: 1,
  },
  label: {
    fontSize: fontScale * 16,
    marginTop: screenHeight * 0.03,
    color: '#ffffff',
    fontFamily: 'Aeonik-Regular',
  },
  button: {
    alignSelf: 'center',
    position: 'absolute',
    bottom: '5%',
  },
});
