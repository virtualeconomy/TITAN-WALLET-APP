import { StackScreenProps } from '@react-navigation/stack';
import React, { useReducer, useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';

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
import { setPassword as setPasswordState } from '../../redux/slices/walletSlice';

import Checkbox from '@components/Checkbox';
import Dropdown from '@components/Dropdown';
import DismissKeyboardView from '@components/DismissKeyboardView';
import InputBox, { InputActions, useInputReducer } from '@components/InputBox';

const CreateAccount = (
  props: StackScreenProps<RootStackParamList, 'CreateAcc'>
) => {
  const [accountName, accountNameDispatch] = useInputReducer();
  const [password, passwordDispatch] = useInputReducer();
  const [passwordRepeat, passwordRepeatDispatch] = useInputReducer();
  const [confirm, setConfirm] = useState(false);
  const [networkSelected, setNetworkSelected] = useState('Mainnet');
  const dispatch = useDispatch();

  return (
    <DismissKeyboardView>
      <ImageBackground
        source={require('@assets/pics/bgunlock.png')}
        resizeMode="cover"
        style={{ flex: 1 }}>
        <SafeAreaView style={styles.containerMain}>
          <View style={styles.containerContent}>
            <Text style={typography.title1}>Create an Account</Text>
            <View style={styles.box}>
              <Text style={typography.title2}>Account Name</Text>
              <InputBox
                state={accountName}
                dispatch={accountNameDispatch}
                placeholder={'Insert Account Name Here'}
              />
            </View>
            <View style={styles.box}>
              <Text style={typography.title2}>
                Password (Minimum 8 Characters)
              </Text>
              <InputBox
                secureTextEntry
                state={password}
                dispatch={passwordDispatch}
                placeholder={'Insert Password Here'}
              />
            </View>
            <View style={styles.box}>
              <Text style={typography.title2}>Confirm Password</Text>
              <InputBox
                secureTextEntry
                state={passwordRepeat}
                dispatch={passwordRepeatDispatch}
                placeholder={'Confirm Password Here'}
              />
            </View>
            <View style={styles.box}>
              <Text style={typography.title2}>Select Network</Text>
              <Dropdown
                data={['Mainnet', 'Testnet']}
                selected={networkSelected}
                setSelected={setNetworkSelected}
                boxHeight={(screenHeight * 45) / 670}
                modalHeight={2}
              />
            </View>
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
              <Button
                style={{ marginBottom: 60 }}
                onPress={() => {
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
                    if (networkSelected === 'Mainnet')
                      dispatch(setChainType('M'));
                    else dispatch(setChainType('T'));
                    dispatch(setPasswordState(password.value));
                    const wallet = Wallet.register();
                    props.navigation.navigate('Seed', {
                      accountName: accountName.value,
                      wallet,
                    });
                  }
                }}
                disabled={!confirm}>
                Create Account
              </Button>
            </View>
          </View>
        </SafeAreaView>
      </ImageBackground>
    </DismissKeyboardView>
  );
};

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    // backgroundColor: '#1c1c1c',
    paddingHorizontal: screenWidth * 0.07,
    paddingTop: screenHeight * 0.07,
  },

  containerContent: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  box: {
    marginTop: screenHeight * 0.03,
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
  termsTextContainer: {
    marginLeft: '2%',
  },
  termsContainer: {
    flexDirection: 'row',
    marginTop: 42,
    marginBottom: 37,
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
  },
});

export default CreateAccount;
