import {
  Image,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React from 'react';
import { StackScreenProps } from '@react-navigation/stack';

import SettingButton from '@components/SettingButton';
import { screenHeight, screenWidth, typography } from '@assets/utils';
import { SettingsStackParamList } from './SettingsStack';

const Security = (
  props: StackScreenProps<SettingsStackParamList, 'Security'>
) => {
  return (
    <View style={styles.containerMain}>
      <View style={styles.containerBack}>
        <TouchableWithoutFeedback
          onPress={() => {
            props.navigation.goBack();
          }}>
          <View>
            <Image
              source={require('@assets/pics/backIcon.png')}
              style={styles.backButton}
            />
          </View>
        </TouchableWithoutFeedback>
        <Text style={typography.title1}>Security</Text>
      </View>
      <SettingButton
        label="Security lock"
        description="Change lock settings"
        onClick={() => {
          props.navigation.navigate('SecurityLock');
        }}
      />
      <SettingButton
        label="Change Password"
        description="Change the account password"
        onClick={() => props.navigation.navigate('ChangePassword')}
      />
      <SettingButton
        label="Session Timeout"
        description="Change the default Timeout Settings"
        onClick={() => props.navigation.navigate('SessionTimeout')}
      />
    </View>
  );
};

export default Security;

const styles = StyleSheet.create({
  containerMain: {
    paddingHorizontal: 16,
    backgroundColor: '#1C1C1C',
    flex: 1,
    paddingVertical: screenHeight * 0.05,
  },
  containerBack: {
    flexDirection: 'row',
  },
  backButton: {
    width: screenWidth * 0.05,
    height: screenWidth * 0.05,
    resizeMode: 'contain',
    marginRight: screenWidth * 0.02,
  },
});
