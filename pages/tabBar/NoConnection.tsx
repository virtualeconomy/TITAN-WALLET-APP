import { Image, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { fontScale, screenHeight, screenWidth } from '@assets/utils';

const NoConnection = () => {
  return (
    <View style={styles.containerMain}>
      <Image
        source={require('@assets/pics/noConnection.png')}
        style={styles.image}
      />
      <Text style={styles.text}>You are offline.</Text>
      <Text style={styles.textSmall}>
        We are unable to connect with the blockchain host.
      </Text>
    </View>
  );
};

export default NoConnection;

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    backgroundColor: '#1c1c1c',
    paddingHorizontal: screenWidth * 0.05,
    paddingTop: screenHeight * 0.05,
    alignItems: 'center',
  },
  image: {
    height: screenHeight * 0.2,
    width: screenWidth * 0.5,
    left: screenWidth * 0.07,
    resizeMode: 'contain',
    marginTop: '35%',
  },
  text: {
    fontFamily: 'Aeonik-Regular',
    fontSize: fontScale * 34,
    marginTop: '5%',
    color: '#ffffff',
  },
  textSmall: {
    fontFamily: 'Aeonik-Light',
    fontSize: fontScale * 18,
    textAlign: 'center',
    color: '#ffffff',
  },
});
