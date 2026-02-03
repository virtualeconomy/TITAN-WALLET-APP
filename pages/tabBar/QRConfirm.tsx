import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import BackButtonLabel from '@components/BackButtonLabel';
import { StackScreenProps } from '@react-navigation/stack';
import { HomeStackParamList } from './HomeStack';
import {
  fontScale,
  screenHeight,
  screenWidth,
  typography,
} from '@assets/utils';
import QRCode from 'react-native-qrcode-svg';
import Button from '@components/Button';
import ScanSVG from '@assets/pics/scan.svg';
import { NFTStackParamList } from './NFTStack';

const QRConfirm = (
  props:
    | StackScreenProps<HomeStackParamList, 'QRConfirm'>
    | StackScreenProps<NFTStackParamList, 'QRConfirm'>
) => {
  const { source, barcode } = props.route.params;
  const isSend = source === 'SEND' || source === 'SENDNFT';
  return (
    <View style={styles.containerMain}>
      <BackButtonLabel
        navigation={props.navigation}
        label="Scan QR Code"
        centered
      />
      <Text
        style={[
          typography.title2,
          { marginVertical: '15%', fontFamily: 'Aeonik-Bold' },
        ]}>
        {isSend ? 'Address:' : 'Contract ID:'}{' '}
        <Text style={typography.title2}>
          {source === 'SEND' || source === 'SENDNFT'
            ? props.route.params.address
            : props.route.params.ctrID}
        </Text>
      </Text>
      <View style={styles.QRCode}>
        <ScanSVG style={styles.QRScanBorders} />
        <QRCode value={barcode} size={screenHeight * 0.25} />
      </View>
      <View style={styles.bottomButtonContainer}>
        <Button
          type="outline"
          style={{ width: '40%' }}
          onPress={() => props.navigation.goBack()}>
          Scan again
        </Button>
        <Button
          style={{ width: '40%' }}
          onPress={() => {
            if (props.route.params.source === 'SEND') {
              props.navigation.getParent()!.navigate('Send', {
                ...props.route.params,
              });
            } else if (source === 'NFT') {
              props.navigation
                .getParent()!
                .navigate('NFTAdd', { ctrID: props.route.params.ctrID });
            } else {
              props.navigation
                .getParent()!
                .navigate('SendNFT', { ...props.route.params });
            }
          }}>
          Confirm
        </Button>
      </View>
    </View>
  );
};

export default QRConfirm;

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    backgroundColor: '#1c1c1c',
    paddingHorizontal: '5%',
    paddingTop: '10%',
  },
  tokenLogoBig: {
    width: screenHeight * 0.08,
    height: screenHeight * 0.08,
    resizeMode: 'contain',
    borderRadius: 8,
    marginBottom: '3%',
  },
  header: {
    alignSelf: 'center',
    alignItems: 'center',
    bottom: screenHeight * 0.03,
  },
  headText: {
    fontSize: fontScale * 22,
    color: '#ffffff',
    fontFamily: 'Aeonik-Bold',
  },
  bottomButtonContainer: {
    justifyContent: 'space-evenly',
    alignItems: 'center',
    position: 'absolute',
    bottom: '5%',
    width: screenWidth,
    flexDirection: 'row',
  },
  QRCode: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '7%',
    height: screenHeight * 0.3,
    width: '100%',
  },
  QRScanBorders: {
    position: 'absolute',
    height: screenHeight * 0.3,
    width: screenHeight * 0.3,
  },
});
