import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { useDispatch } from 'react-redux';
import { StackScreenProps } from '@react-navigation/stack';

import { fontScale, screenHeight } from '@assets/utils';
import DeleteSVG from '@assets/pics/delete.svg';
import BackButtonLabel from '@components/BackButtonLabel';
import SettingButton from '@components/SettingButton';
import InfoBox from '@components/InfoBox';
import Identicon from '@components/Identicon';
import { removeAccount } from '../../redux/slices/walletSlice';
import { SettingsStackParamList } from './SettingsStack';
import store from '../../redux/store';

const AccountInfo = (
  props: StackScreenProps<SettingsStackParamList, 'AccountInfo'>
) => {
  const { name, index, address } = props.route.params;
  const dispatch = useDispatch();
  return (
    <View style={styles.containerMain}>
      <BackButtonLabel label="" navigation={props.navigation} />
      <View style={{ alignItems: 'center' }}>
        <Identicon value={address} size={screenHeight * 0.08} />
        <Text style={styles.label}>
          {address.slice(0, 8) + '...' + address?.slice(-8)}
        </Text>
      </View>
      <SettingButton
        label={name}
        description={'Account Name'}
        onClick={() =>
          props.navigation.navigate('ChangeAccountName', {
            index: index,
          })
        }
      />
      <InfoBox
        copyMessage="Account Address has been copied!"
        text={address.slice(0, 8) + '...' + address?.slice(-8)}
        textSecondary="Account Address"
        copy={address}
      />
      {store.getState().wallet.accounts.length > 1 && (
        <SettingButton
          label="Delete Account"
          onClick={() => {
            props.navigation.goBack();
            dispatch(removeAccount(index));
          }}
          ElemRight={() => (
            <DeleteSVG
              height={screenHeight * 0.035}
              width={screenHeight * 0.035}
            />
          )}
        />
      )}
    </View>
  );
};

export default AccountInfo;

const styles = StyleSheet.create({
  containerMain: {
    paddingHorizontal: 16,
    paddingVertical: screenHeight * 0.05,
    backgroundColor: '#1C1C1C',
    flex: 1,
  },
  label: {
    marginTop: screenHeight * 0.02,
    marginBottom: screenHeight * 0.03,
    color: '#ffffff',
    fontFamily: 'Aeonik-Bold',
    fontSize: fontScale * 26,
  },
});
