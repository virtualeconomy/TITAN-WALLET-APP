import { StyleSheet, Text, View } from 'react-native';
import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { StackScreenProps } from '@react-navigation/stack';

import { Camera, useCameraDevices, useCodeScanner } from 'react-native-vision-camera';

import { Addr } from '../../js-vsys/src/model';

import ScanSVG from '@assets/pics/scan.svg';
import { fontScale, screenHeight, screenWidth } from '@assets/utils';
import { HomeStackParamList } from './HomeStack';
import BackButtonLabel from '@components/BackButtonLabel';
import { NFTStackParamList } from './NFTStack';

const QRScanner = (
  props:
    | StackScreenProps<HomeStackParamList, 'QRScanner'>
    | StackScreenProps<NFTStackParamList, 'QRScanner'>
) => {
  const [message, setMessage] = useState('Scanning...');
  const devices = useCameraDevices();
  const device = devices.find(d => d.position === 'back');
  useFocusEffect(
    useCallback(() => {
      setMessage('Scanning...');
    }, [])
  );
  const errMessage =
    props.route.params.source === 'NFT'
      ? 'Invalid contract. Try scanning again.'
      : 'Invalid address. Try scanning again.';
      const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: (codes) => {
      const value = codes[0]?.value;
      if (!value) return;

      try {
        if (
          props.route.params.source === 'SEND' ||
          props.route.params.source === 'SENDNFT'
        ) {
          const address = JSON.parse(value).address;
          props.navigation.getParent()!.navigate('QRConfirm', {
            ...props.route.params,
            address,
            barcode: value,
          });
        } else {
          const ctrID = JSON.parse(value).ctrID;
          props.navigation.getParent()!.navigate('QRConfirm', {
            barcode: value,
            ctrID,
          });
        }
      } catch {
        setMessage(errMessage);
      }
    },
  });
  if (!device) return <View style={{ flex: 1, backgroundColor: 'black' }} />;

  return (
    <View style={StyleSheet.absoluteFill}>
      <View style={styles.backButton}>
        <BackButtonLabel navigation={props.navigation} label="" />
      </View>

       <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        codeScanner={codeScanner}
      />

      <View style={styles.container}>
        <ScanSVG
          width={screenHeight * 0.3}
          height={screenHeight * 0.3}
          style={{ alignSelf: 'center', marginTop: '40%' }}
        />
        <View style={styles.gradient}>
          <Svg
            height={screenHeight * 0.7}
            width={screenWidth}
            style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0" stopOpacity="0" />
                <Stop offset="1" stopColor={'#000000'} />
              </LinearGradient>
            </Defs>
            <Rect
              height={screenHeight * 0.5}
              width={screenWidth}
              fill="url(#gradient)"
            />
          </Svg>
          <Text style={styles.text}>{message}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
  },
  container: {
    height: '100%',
    width: '100%',
    alignItems: 'center',
    position: 'absolute',
  },
  text: {
    color: '#01A0C7',
    fontSize: fontScale * 16,
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: screenHeight * 0.5,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: '5%',
  },
  backButton: {
    position: 'absolute',
    alignSelf: 'flex-start',
    marginLeft: '5%',
    marginTop: '5%',
  },
});

export default QRScanner;
