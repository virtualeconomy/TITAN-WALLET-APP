import {
  StyleSheet,
  TouchableOpacity,
  Text,
  View,
  InteractionManager,
} from 'react-native';
import React from 'react';
import { StackScreenProps } from '@react-navigation/stack';

import { screenHeight, screenWidth, typography } from '@assets/utils';
import SettingButton from '@components/SettingButton';
import BackButtonLabel from '@components/BackButtonLabel';
import LinkSVG from '@assets/pics/link.svg';
import InfoSVG from '@assets/pics/info.svg';
import { resetStore } from '../../redux/store';
import { SettingsStackParamList } from './SettingsStack';

const Settings = (
  props: StackScreenProps<SettingsStackParamList, 'Settings'>
) => {
  return (
    <View style={styles.containerMain}>
      <BackButtonLabel navigation={props.navigation} label="Settings" />
      <SettingButton
        label="Your Accounts"
        description="Change, add and edit accounts"
        onClick={() => props.navigation.navigate('Accounts')}
      />
      <SettingButton
        label="Language"
        description="Change the default language of your wallet"
        onClick={() => {
          props.navigation.navigate('Languages');
        }}
      />
      <SettingButton
        label="Network"
        description="Change the network setting of your wallet"
        onClick={() => props.navigation.navigate('Network')}
      />
      <SettingButton
        label="Node"
        description="Change the default node of your wallet"
        onClick={() => props.navigation.navigate('Node')}
      />
      <SettingButton
        label="Security"
        description="Change security of your wallet"
        onClick={() => props.navigation.navigate('Security')}
      />
      <SettingButton
        label="Address Management"
        description="Change address settings for your wallet"
        onClick={() => props.navigation.navigate('AddressManagement')}
      />
      <View style={styles.bottomButtonContainer}>
        <TouchableOpacity
          style={styles.bottomButton}
          onPress={() => {
            props.navigation.navigate('SiteList', { type: 'trusted' });
          }}>
          <LinkSVG
            height={screenWidth * 0.07}
            width={screenWidth * 0.07}
            style={{ margin: screenWidth * 0.01 }}
          />
          <Text style={typography.title2}>Trusted Sites</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.bottomButton}
          onPress={() => {
            props.navigation.getParent()?.navigate('BrowserTab', {
              url: 'https://titanwallet.app/',
            });
          }}>
          <InfoSVG
            height={screenWidth * 0.07}
            width={screenWidth * 0.07}
            style={{ margin: screenWidth * 0.01 }}
          />
          <Text style={typography.title2}>About Titan Wallet</Text>
        </TouchableOpacity>
      </View>
      <View style={{ alignItems: 'center' }}>
        <TouchableOpacity
          style={styles.bottomButton}
          onPress={() => {
            props.navigation.reset({
              index: 0,
              routes: [{ name: 'Register' }],
            });
            InteractionManager.runAfterInteractions(resetStore);
          }}>
          <Text style={styles.logout}>LOGOUT</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Settings;

const styles = StyleSheet.create({
  containerMain: {
    paddingHorizontal: 16,
    backgroundColor: '#1C1C1C',
    flex: 1,
    paddingVertical: screenHeight * 0.05,
  },
  bottomButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: screenHeight * 0.03,
  },
  bottomButtonContainer: {
    marginTop: screenHeight * 0.04,
  },
  logout: {
    color: '#ff6969',
    fontFamily: 'Aeonik-Regular',
  },
});
