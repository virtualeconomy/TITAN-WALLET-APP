import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { StackScreenProps } from '@react-navigation/stack';
import { useDispatch, useSelector } from 'react-redux';
import ReactNativeBiometrics from 'react-native-biometrics';

import { screenHeight, typography } from '@assets/utils';
import BackButtonLabel from '@components/BackButtonLabel';
import SelectButton from '@components/SelectButton';
import { setBiometricsAllowed } from '../../redux/slices/securitySlice';
import { RootState } from '../../redux/store';
import { SettingsStackParamList } from './SettingsStack';

const SecurityLock = (
  props: StackScreenProps<SettingsStackParamList, 'SecurityLock'>
) => {
  const biometricsAllowed = useSelector(
    (state: RootState) => state.security.biometricsAllowed
  );
  const dispatch = useDispatch();
  return (
    <View style={styles.containerMain}>
      <BackButtonLabel navigation={props.navigation} label={'Security Lock'} />
      <Text
        style={[
          typography.title2,
          { textAlign: 'center', marginTop: screenHeight / 40 },
        ]}>
        Allow Titan Wallet to use biometric authentication? (FaceID,
        fingerprint)
      </Text>
      <View style={styles.container}>
        <SelectButton
          text={'On'}
          isSelected={biometricsAllowed}
          onClick={() => {
            const rnBiometrics = new ReactNativeBiometrics();
            rnBiometrics.isSensorAvailable().then((res) => {
              if (res.available) dispatch(setBiometricsAllowed(true));
            })
          }
          }
        />
        <SelectButton
          text={'Off'}
          isSelected={!biometricsAllowed}
          onClick={() => {
            dispatch(setBiometricsAllowed(false));
          }}
        />
      </View>
    </View>
  );
};

export default SecurityLock;

const styles = StyleSheet.create({
  containerMain: {
    paddingHorizontal: 16,
    backgroundColor: '#1C1C1C',
    flex: 1,
    paddingVertical: screenHeight * 0.05,
  },
  container: {
    marginTop: screenHeight * 0.03,
  },
});
