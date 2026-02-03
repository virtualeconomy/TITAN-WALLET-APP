import {
  BackHandler,
  Image,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ImageBackground,
} from 'react-native';
import React, { useCallback, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { StackScreenProps } from '@react-navigation/stack';
import ReactNativeBiometrics from 'react-native-biometrics';
import { useFocusEffect } from '@react-navigation/native';

import { fontScale, screenWidth } from '@assets/utils';
import LockSVG from '@assets/pics/lock.svg';

import Button from '@components/Button';
import LineBreak from '@components/LineBreak';
import { RootStackParamList } from '../../App';
import store from '../../redux/store';
import { setTimeLoggedOut } from '../../redux/slices/securitySlice';
import DismissKeyboardView from '@components/DismissKeyboardView';
import InputBox, { InputActions, useInputReducer } from '@components/InputBox';

const Unlock = (props: StackScreenProps<RootStackParamList, 'Unlock'>) => {
  const setupBiometrics = async () => {
    const result = await ReactNativeBiometrics.simplePrompt({
      promptMessage: 'Please authenticate',
    });
    if (result.success) {
      dispatch(setTimeLoggedOut(Date.now()));
      setTimeout(() => props.navigation.navigate('Main'));
    }
  };

  const [password, passwordDispatch] = useInputReducer();
  const dispatch = useDispatch();

  useFocusEffect(
    useCallback(() => {
      if (store.getState().security.biometricsAllowed) setupBiometrics();
    }, [])
  );

  useEffect(() => {
    const backButtonListener = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        const routes = props.navigation.getState().routes;
        if (routes[routes.length - 1].name === 'Unlock') return true;
        else return false;
      }
    );
    return () => backButtonListener.remove();
  });

  return (
    <DismissKeyboardView>
      {/* <View style={styles.containerMain}> */}
      <ImageBackground
        source={require('@assets/pics/bgunlock.png')}
        resizeMode="cover"
        style={styles.imageBG}>
        <Image
          source={require('@assets/pics/logoTitle.png')}
          style={styles.logo}
        />
        <InputBox
          secureTextEntry
          state={password}
          dispatch={passwordDispatch}
          placeholder={'Enter your password'}
          contentContainerStyle={styles.bgColor}
        />
        <View style={styles.buttonContainer}>
          <Button
            onPress={() => {
              if (store.getState().wallet.password === password.value) {
                passwordDispatch({
                  type: InputActions.SET_VALUE,
                  payload: '',
                });
                dispatch(setTimeLoggedOut(Date.now()));
                props.navigation.navigate('Main');
              } else
                passwordDispatch({
                  type: InputActions.SET_ERROR,
                  payload: 'Wrong password. Please, try again.',
                });
            }}>
            Unlock
          </Button>
          <LineBreak text="OR" />
          <Button
            type="secondary"
            onPress={() => props.navigation.navigate('ImportWallet')}>
            <View style={{ flexDirection: 'row' }}>
              <LockSVG
                style={styles.lock}
                width={fontScale * 20}
                height={fontScale * 20}
              />
              <Text style={styles.importText}>
                Import using secret key phrase
              </Text>
            </View>
          </Button>
        </View>
      </ImageBackground>
      {/* </View> */}
    </DismissKeyboardView>
  );
};

export default Unlock;

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    backgroundColor: '#1C1C1C',
    justifyContent: 'center',
    alignItems: 'center',
    padding: screenWidth * 0.08,
  },
  imageBG: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: screenWidth * 0.08,
  },
  bgColor: {
    backgroundColor: '#1C1C1C',
  },
  logo: {
    flex: 0.6,
    width: screenWidth * 0.5,
    resizeMode: 'contain',
  },
  buttonContainer: {
    marginVertical: '5%',
    flex: 0.3,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  lock: { marginRight: '1%' },
  importText: {
    color: '#989898',
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Regular',
  },
});
