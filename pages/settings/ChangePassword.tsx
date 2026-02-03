import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { StackScreenProps } from '@react-navigation/stack';
import { useDispatch } from 'react-redux';

import { screenHeight, typography } from '@assets/utils';
import store from '../../redux/store';
import Button from '@components/Button';
import InputBox, { InputActions, useInputReducer } from '@components/InputBox';
import BackButtonLabel from '@components/BackButtonLabel';
import { setPassword } from '../../redux/slices/walletSlice';
import { SettingsStackParamList } from './SettingsStack';
import DismissKeyboardView from '@components/DismissKeyboardView';

const ChangePassword = (
  props: StackScreenProps<SettingsStackParamList, 'ChangePassword'>
) => {
  const password = store.getState().wallet.password;
  const dispatch = useDispatch();

  const [passwordOld, passwordOldDispatch] = useInputReducer();
  const [passwordNew, passwordNewDispatch] = useInputReducer();
  const [passwordNewRepeat, passwordNewRepeatDispatch] = useInputReducer();

  return (
    <DismissKeyboardView>
      <View style={styles.containerMain}>
        <BackButtonLabel
          navigation={props.navigation}
          label={'Change password'}
        />
        <View style={styles.box}>
          <Text style={typography.title2}>Current Password</Text>
          <InputBox
            secureTextEntry
            state={passwordOld}
            dispatch={passwordOldDispatch}
            placeholder={'Insert Current Password Here'}
          />
        </View>
        <View style={styles.box}>
          <Text style={typography.title2}>
            New Password (Minimum 8 Characters)
          </Text>
          <InputBox
            secureTextEntry
            state={passwordNew}
            dispatch={passwordNewDispatch}
            placeholder={'Insert New Password Here'}
          />
        </View>
        <View style={styles.box}>
          <Text style={typography.title2}>Confirm New Password</Text>
          <InputBox
            secureTextEntry
            state={passwordNewRepeat}
            dispatch={passwordNewRepeatDispatch}
            placeholder={'Confirm New Password Here'}
          />
        </View>
        <Button
          style={styles.button}
          onPress={() => {
            const wrong = password !== passwordOld.value;
            const tooShort = passwordNew.value.length < 8;
            const noMatch = passwordNew.value !== passwordNewRepeat.value;

            if (wrong)
              passwordOldDispatch({
                type: InputActions.SET_ERROR,
                payload: 'Password is incorrect. Please, try again.',
              });
            if (tooShort)
              passwordNewDispatch({
                type: InputActions.SET_ERROR,
                payload: 'The password is too short',
              });
            if (noMatch)
              passwordOldDispatch({
                type: InputActions.SET_ERROR,
                payload: 'Passwords do not match.',
              });
            if (!wrong && !tooShort && !noMatch) {
              dispatch(setPassword(passwordNew.value));
              props.navigation.goBack();
            }
          }}>
          Change Password
        </Button>
      </View>
    </DismissKeyboardView>
  );
};

export default ChangePassword;

const styles = StyleSheet.create({
  containerMain: {
    paddingVertical: screenHeight * 0.05,
    paddingHorizontal: 16,
    backgroundColor: '#1C1C1C',
    flex: 1,
  },
  box: {
    marginTop: screenHeight * 0.03,
  },
  button: {
    alignSelf: 'center',
    marginTop: screenHeight * 0.05,
  },
});
