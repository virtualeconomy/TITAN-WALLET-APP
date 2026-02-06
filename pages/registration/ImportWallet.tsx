import { StackScreenProps } from '@react-navigation/stack';
import React, { useReducer, useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ImageBackground,
  Keyboard
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import { CommonActions } from '@react-navigation/native';

import { Wallet } from '../../js-vsys/src/account';

import { RootStackParamList } from '../../App';
import Button from '@components/Button';
import {
  fontScale,
  screenHeight,
  screenWidth,
  typography,
} from '@assets/utils';
import { setChainType } from '../../redux/slices/chainSlice';
import { resetAccounts } from '../../redux/slices/onLoadSlice';
import {
  addAccount,
  setPassword as setPasswordState,
  setSeed as setSeedState,
} from '../../redux/slices/walletSlice';
import { Seed } from '../../js-vsys/src/model';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Checkbox from '@components/Checkbox';
import DismissKeyboardView from '@components/DismissKeyboardView';
import InputBox, { InputActions, useInputReducer } from '@components/InputBox';

const ImportWallet = (
  props: StackScreenProps<RootStackParamList, 'ImportWallet'>
) => {
  const [accountName, accountNameDispatch] = useInputReducer();
  const [password, passwordDispatch] = useInputReducer();
  const [passwordRepeat, passwordRepeatDispatch] = useInputReducer();
  const [seed, seedDispatch] = useInputReducer();
  const [confirm, setConfirm] = useState(false);
  const [regStatus, setRegStatus] = useState<'username' | 'seed' | 'password'>(
    'username'
  );
  const shared = useSharedValue(0);
  const ANIMATION_DURATION = 250;
  const animatedStyle = useAnimatedStyle(() => ({
    right: withTiming(shared.value, {
      easing: Easing.inOut(Easing.circle),
      duration: ANIMATION_DURATION,
    }),
  }));

  const dispatch = useDispatch();
  const statusHandler = () => {
    const nextStage = regStatus === 'username' ? 'seed' : 'password';
    setRegStatus(nextStage);
  };
const importHandler = () => {
  const tooShort = password.value.length < 8;
  const noMatch = password.value !== passwordRepeat.value;
  if (tooShort)
    passwordDispatch({
      type: InputActions.SET_ERROR,
      payload: 'The password is too short.',
    });
  if (noMatch)
    passwordRepeatDispatch({
      type: InputActions.SET_ERROR,
      payload: "Passwords don't match. Please, try again.",
    });

  if (!(tooShort || noMatch)) {
    dispatch(resetAccounts());
    dispatch(setSeedState(seed.value.toLowerCase().trim()));
    dispatch(setChainType('M'));
    dispatch(setPasswordState(password.value));
    dispatch(
      addAccount({
        name:
          accountName.value.trim() !== '' ? accountName.value : 'Account 1',
        nonce: 0,
      })
    );

    props.navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Splash' }],
      })
    );
  }
};
  return (
    <DismissKeyboardView>
      <ImageBackground
        source={require('@assets/pics/bgunlock.png')}
        resizeMode="cover"
        style={{ flex: 1 }}>
        <SafeAreaView style={styles.containerMain}>
          <View style={styles.inforContainer}>
            <Animated.View style={[styles.flowContainer, animatedStyle]}>
              <View style={styles.box}>
                <Text style={[typography.title1, { paddingBottom: 24 }]}>
                  Import Wallet
                </Text>
                <Text style={typography.title2}>Account Name</Text>
                <InputBox
                  state={accountName}
                  dispatch={accountNameDispatch}
                  placeholder="Insert Account Name Here"
                />
              </View>
              <View style={styles.box}>
                <Text style={[typography.title1, { paddingBottom: 24 }]}>
                  Import Wallet
                </Text>
                <Text style={typography.title2}>Secret Backup Phrase</Text>
                <InputBox
                  multiline
                  blurOnSubmit={true}
                  returnKeyType="done"
                  onSubmitEditing={() => Keyboard.dismiss()}
                  state={seed}
                  style={styles.multilineInput}
                  contentContainerStyle={{ height: (screenHeight * 110) / 670 }}
                  dispatch={seedDispatch}
                  placeholder="Separate each word with a single space"
                />
              </View>
              <View style={styles.box}>
                <Text style={[typography.title1, { paddingBottom: 24 }]}>
                  Import Wallet
                </Text>
                <Text style={typography.title2}>
                  Password (Minimum 8 Characters)
                </Text>
                <InputBox
                  secureTextEntry
                  state={password}
                  dispatch={passwordDispatch}
                  placeholder={'Insert Password Here'}
                />
                <Text style={[typography.title2, { marginTop: 20 }]}>
                  Confirm Password
                </Text>
                <InputBox
                  secureTextEntry
                  state={passwordRepeat}
                  dispatch={passwordRepeatDispatch}
                  placeholder={'Confirm Password Here'}
                />
              </View>
            </Animated.View>
            {/* <View style={styles.box}></View> */}
          </View>

          <View style={styles.bottomContainer}>
            {regStatus !== 'password' ? (
              <View style={{ marginBottom: 20 }}>
                <Button
                  onPress={() => {
                    if (regStatus === 'seed') {
                      let guard = true;
                      try {
                        new Wallet(new Seed(seed.value.toLowerCase().trim()));
                        guard = false;
                      } catch {
                        seedDispatch({
                          type: InputActions.SET_ERROR,
                          payload:
                            'Wrong Secret Backup Phrase. Please, try again.',
                        });
                        guard = true;
                      }
                      if (guard) {
                        return;
                      }
                    }
                    statusHandler();
                    shared.value = shared.value + screenWidth;
                  }}>
                  Next
                </Button>
              </View>
            ) : (
              <View>
                <View style={styles.termsContainer}>
                  <Checkbox
                    onPress={() => setConfirm(!confirm)}
                    style={styles.checkbox}
                    value={!confirm}
                  />
                  <View style={styles.termsTextContainer}>
                    <Text style={styles.termsText}>
                      I confirm that I have read and agree to the
                    </Text>
                    <TouchableOpacity
                      onPress={() =>
                        props.navigation.navigate('BrowserTab', {
                          url: 'https://titanwallet.app/terms-and-condition',
                        })
                      }>
                      <Text style={styles.termsRef}>Terms of Service</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <Button onPress={importHandler} disabled={!confirm}>
                  Import
                </Button>
              </View>
            )}
          </View>
        </SafeAreaView>
      </ImageBackground>
    </DismissKeyboardView>
  );
};

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    marginTop: -screenHeight * 0.01,
    paddingTop: screenHeight * 0.07,
  },
  inforContainer: {
    marginBottom: screenHeight * 0.2,
  },
  flowContainer: {
    flexDirection: 'row',
    overflow: 'visible',
    // transform: [{ translateX: -screenWidth }],
    right: 0,
  },
  box: {
    marginTop: screenHeight * 0.02,
    width: '100%',
    paddingHorizontal: screenWidth * 0.07,
  },
  multilineInput: {
    height: (screenHeight * 100) / 670,
    textAlignVertical: 'top',
  },
  termsText: {
    color: '#E0E0E0',
    fontSize: fontScale * 14,
    fontFamily: 'Aeonik-Regular',
  },
  termsRef: {
    color: '#00A0C8',
    fontSize: fontScale * 14,
    fontFamily: 'Aeonik-Regular',
  },
  termsTextContainer: { marginLeft: '2%' },
  termsContainer: {
    flexDirection: 'row',
    marginTop: screenHeight / 35,
    marginBottom: screenHeight / 40,
  },
  checkbox: {
    height: '100%',
    width: '10%',
    resizeMode: 'contain',
  },
  bottomContainer: {
    position: 'absolute',
    width: screenWidth,
    alignItems: 'center',
    bottom: '7%',
  },
});

export default ImportWallet;
