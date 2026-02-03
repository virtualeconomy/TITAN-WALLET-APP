import { StackScreenProps } from '@react-navigation/stack';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from '../../App';
import { fontScale, screenHeight, screenWidth } from '@assets/utils';
import Button from '@components/Button';

const AccCreated = (
  props: StackScreenProps<RootStackParamList, 'AccCreated'>
) => {
  return (
    <SafeAreaView style={styles.containerMain}>
      <Image source={require('@assets/pics/logo.png')} style={styles.logo} />
      <Text style={styles.header}>Congratulations!</Text>
      <Text style={styles.title}>Your account has been created!</Text>
      <Button
        style={styles.button}
        onPress={() => {
          props.navigation.reset({
            index: 0,
            routes: [{ name: 'Splash' }],
          });
        }}>
        Open Wallet
      </Button>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    backgroundColor: '#1C1C1C',
    alignItems: 'center',
  },
  logo: {
    width: '47%',
    resizeMode: 'contain',
    marginTop: '23%',
  },
  header: {
    color: '#E0E0E0',
    fontSize: fontScale * 38,
    lineHeight: screenHeight / 12,
    fontFamily: 'Aeonik-Bold',
  },
  title: {
    color: '#E0E0E0',
    fontSize: fontScale * 18,
    lineHeight: screenHeight * 0.05,
    fontFamily: 'Aeonik-Regular',
  },
  button: {
    alignSelf: 'center',
    position: 'absolute',
    bottom: '5%',
  },
});

export default AccCreated;
