import { type StackScreenProps } from '@react-navigation/stack';
import React, { useEffect } from 'react';
import {
  BackHandler,
  Image,
  StyleSheet,
  Text,
  View,
  ImageBackground,
} from 'react-native';

import { RootStackParamList } from '../../App';
import Button from '@components/Button';
import LineBreak from '@components/LineBreak';

import LockSVG from '@assets/pics/lock.svg';
import { fontScale } from '@assets/utils';

const Register = (props: StackScreenProps<RootStackParamList, 'Register'>) => {
  useEffect(() => {
    const backButtonListener = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        const routes = props.navigation.getState().routes;
        if (routes[routes.length - 1].name === 'Register') return true;
        else return false;
      }
    );
    return () => backButtonListener.remove();
  });

  return (
    <ImageBackground
      source={require('@assets/pics/bgunlock.png')}
      resizeMode="cover"
      style={styles.container}>
      <Image
        source={require('@assets/pics/logoTitle.png')}
        style={styles.logo}
      />
      <View style={styles.buttonContainer}>
        <Button onPress={() => props.navigation.navigate('CreateAcc')}>
          Create a new wallet
        </Button>
        <LineBreak text="OR" />
        <Button
          onPress={() => props.navigation.navigate('ImportWallet')}
          type="secondary">
          <View style={styles.importButton}>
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
  );
};

const styles = StyleSheet.create({
  container: {
    // backgroundColor: '#1c1c1c',
    flex: 1,
    alignItems: 'center',
  },
  logo: {
    width: '50%',
    resizeMode: 'contain',
    top: '20%',
  },
  buttonContainer: {
    position: 'absolute',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    height: '24%',
    top: '56%',
  },
  importButton: { flexDirection: 'row', alignItems: 'center' },
  lock: { marginTop: '0.6%', marginRight: '1%' },
  importText: {
    color: '#989898',
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Regular',
  },
});

export default Register;
