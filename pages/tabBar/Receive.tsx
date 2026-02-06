import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import QRCode from 'react-native-qrcode-svg';
import { StackScreenProps } from '@react-navigation/stack';
import { useSelector } from 'react-redux';

import VSYSToken from '@assets/tokens/VSYS.svg';
import OtherToken from '@assets/tokens/other.svg';
import { fontScale, screenHeight, screenWidth } from '@assets/utils';
import Button from '@components/Button';
import InfoBox from '@components/InfoBox';
import BackButtonLabel from '@components/BackButtonLabel';
import { HomeStackParamList } from './HomeStack';
import { getAccount, shouldKeepPreviousValue } from '../../utils/getters';
import FallbackImage from '@components/FallbackImage';

const Receive = (props: StackScreenProps<HomeStackParamList, 'Receive'>) => {
  const { tokenData } = props.route.params;
  const account = useSelector(getAccount, shouldKeepPreviousValue)!;
  const address = account.addr.data;
  const isMainnet = account.chain.chainId.key === 'MAIN_NET';

  return (
    <View style={styles.containerMain}>
      <BackButtonLabel navigation={props.navigation} label="" />
      <View style={styles.header}>
        {tokenData.ticker === 'VSYS' ? (
          <VSYSToken
            style={styles.tokenLogoBig}
            width={screenHeight * 0.05}
            height={screenHeight * 0.05}
          />
        ) : tokenData.logo === '' ? (
          <OtherToken
            style={styles.tokenLogoBig}
            width={screenHeight * 0.05}
            height={screenHeight * 0.05}
          />
        ) : (
          <FallbackImage
            source={{ uri: tokenData.logo }}
            style={styles.tokenLogoDef}
          />
        )}
        <Text style={styles.headText}>Receive {tokenData.ticker}</Text>
      </View>
      <View style={styles.QRCode}>
        {address ? (
          <QRCode
            value={JSON.stringify({ address: address })}
            size={screenHeight * 0.25}
          />
        ) : (
          <ActivityIndicator color={'#01A0C7'} size={'large'} />
        )}
      </View>
      <InfoBox
        text={address}
        copy={address}
        textSecondary={tokenData.ticker + ' Wallet Address'}
        copyMessage="Wallet Address has been copied!"
      />
      <Button
        style={styles.button}
        onPress={() => {
          const explorerURL = `https://${isMainnet ? 'mainnetexplorer' : 'testnetexplorer'}.v.systems/address/${address}`;
          props.navigation
            .getParent()
            ?.navigate('BrowserTab', { url: explorerURL });
        }}>
        View on Explorer
      </Button>
    </View>
  );
};

export default Receive;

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
  tokenLogoDef: {
    width: screenHeight * 0.07,
    height: screenHeight * 0.1,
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
  button: {
    alignSelf: 'center',
    position: 'absolute',
    bottom: '5%',
  },
  QRCode: {
    alignSelf: 'center',
    justifyContent: 'center',
    marginBottom: '7%',
    height: screenHeight * 0.26,
    width: screenHeight * 0.26,
    backgroundColor: '#ffffff',
    padding: screenHeight * 0.005,
  },
});
