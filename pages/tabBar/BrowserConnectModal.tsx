import { Image, Modal, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Identicon from '@components/Identicon';
import { fontScale, screenHeight, screenWidth } from '@assets/utils';
import ConnectCircleSVG from '@assets/pics/connectCircle.svg';
import Button from '@components/Button';

type BrowserConnectModalProps = {
  visible: boolean;
  onAllow: () => void;
  onRequestClose: () => void;
  baseURL: string;
  address: string;
};

const BrowserConnectModal = (props: BrowserConnectModalProps) => {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={props.visible}
      presentationStyle="formSheet"
      animationType={'slide'}
      onRequestClose={props.onRequestClose}>
      <View style={styles.modalConnect}>
        <View style={styles.connectSiteContainer}>
          <Image
            style={styles.websiteFavicon}
            source={{
              uri: `https://www.google.com/s2/favicons?domain=${props.baseURL}&sz=64`,
            }}
          />
          <View style={styles.dashed} />
          <ConnectCircleSVG />
          <View style={styles.dashed} />
          <Identicon size={screenHeight * 0.072} value={props.address} />
        </View>
        <Text style={styles.title}>
          {props.baseURL} would like to connect to your account
        </Text>
        <Text style={styles.description}>
          This site is requesting access to view your current account address.
          Always make sure you trust the sites you interact with.
        </Text>
        <View
          style={[
            styles.modalButtons,
            { bottom: screenHeight * 0.03 + insets.bottom },
          ]}>
          <Button
            type="outline"
            style={{ width: screenWidth * 0.413 }}
            onPress={props.onRequestClose}>
            Reject
          </Button>
          <Button
            style={{ width: screenWidth * 0.413 }}
            onPress={props.onAllow}>
            Allow
          </Button>
        </View>
      </View>
    </Modal>
  );
};

export default BrowserConnectModal;

const styles = StyleSheet.create({
  description: {
    fontFamily: 'Aeonik-Regular',
    color: '#ffffff',
    fontSize: fontScale * 16,
  },
  modalConnect: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: screenWidth * 0.09,
    backgroundColor: '#1c1c1c',
  },
  modalButtons: {
    width: screenWidth,
    flexDirection: 'row',
    justifyContent: 'space-around',
    position: 'absolute',
  },
  title: {
    fontFamily: 'Aeonik-Bold',
    color: '#ffffff',
    fontSize: fontScale * 20,
    marginBottom: screenHeight * 0.03,
  },
  websiteFavicon: {
    width: screenHeight * 0.072,
    height: screenHeight * 0.072,
    borderRadius: 50,
    overflow: 'hidden',
  },
  dashed: {
    width: '15%',
    borderColor: '#ffffff',
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  connectSiteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: screenHeight * 0.05,
  },
});
