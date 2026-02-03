import { StyleSheet, View } from 'react-native';
import React from 'react';
import { useDispatch } from 'react-redux';
import { StackScreenProps } from '@react-navigation/stack';

import { screenHeight } from '@assets/utils';
import { SettingsStackParamList } from './SettingsStack';
import BackButtonLabel from '@components/BackButtonLabel';
import SettingButton from '@components/SettingButton';
import store from '../../redux/store';
import { addAccount } from '../../redux/slices/walletSlice';

const AddAccount = (
  props: StackScreenProps<SettingsStackParamList, 'AddAccount'>
) => {
  const dispatch = useDispatch();
  return (
    <View style={styles.containerMain}>
      <BackButtonLabel label="Add account" navigation={props.navigation} />
      <SettingButton
        label="Create a new account"
        description="Generate a new wallet address"
        onClick={() => {
          const accounts = store.getState().wallet.accounts;
          if (accounts.length < 10) {
            const usedAccounts = accounts.map((account) => account.nonce);
            for (let i = 0; i < 10; i++) {
              if (!usedAccounts.includes(i)) {
                dispatch(
                  addAccount({
                    name: `Account ${i + 1}`,
                    nonce: i,
                  })
                );
                props.navigation.navigate('ChangeAccountName', {
                  index: i,
                });
                break;
              }
            }
          }
        }}
      />
      <SettingButton
        label="Import from Private Key"
        description="Import an existing wallet from your private key"
        onClick={() => props.navigation.navigate('ImportFromKey')}
      />
    </View>
  );
};

export default AddAccount;

const styles = StyleSheet.create({
  containerMain: {
    paddingHorizontal: 16,
    paddingVertical: screenHeight * 0.05,
    backgroundColor: '#1C1C1C',
    flex: 1,
  },
});
