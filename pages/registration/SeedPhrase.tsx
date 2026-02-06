import { StackScreenProps } from '@react-navigation/stack';
import React from 'react';
import {
  Clipboard,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';

import { RootStackParamList } from '../../App';
import {
  fontScale,
  screenHeight,
  screenWidth,
  typography,
} from '@assets/utils';
import Button from '@components/Button';
import CopySVG from '@assets/pics/copy.svg';
import {
  addTimeout,
  countDown,
  showPopup,
} from '../../redux/slices/popupSlice';
import { addAccount, setSeed } from '../../redux/slices/walletSlice';
import SeedContainer from '@components/SeedContainer';

const SeedPhrase = (props: StackScreenProps<RootStackParamList, 'Seed'>) => {
  const dispatch = useDispatch();
  const wallet = props.route.params.wallet;
  const accountName = props.route.params.accountName;
  const seed = wallet.seed.data;
  const renderSeedBox = ({ item, index }: { item: string; index: number }) => {
    return <SeedContainer num={index + 1} word={item} />;
  };
  return (
    <ImageBackground
      source={require('@assets/pics/bgunlock.png')}
      resizeMode="cover"
      style={{ flex: 1 }}>
      <SafeAreaView style={styles.containerMain}>
        <View style={styles.container}>
          <Text style={typography.title1}>Secret Seed Phrase</Text>
          <View style={styles.elemContainer}>
            <Text style={typography.title2}>
              Your secret backup phrase makes it easy to back up and restore
              your personal account.{' '}
              <Text style={[typography.title2, { fontFamily: 'Aeonik-Bold' }]}>
                WARNING:
              </Text>{' '}
              Never disclose your backup phrase.
            </Text>
          </View>
          <View style={[styles.elemContainer, { marginRight: 0 }]}>
            <Text
              style={[
                typography.title2,
                { fontFamily: 'Aeonik-Bold', marginBottom: 6 },
              ]}>
              Secret Seed Phrase
            </Text>
            {/* <View style={styles.seedContainer}>
            <Text style={typography.title2}>{seed}</Text>
          </View> */}
            <View style={styles.seedBoxContainer}>
              <FlatList<string>
                showsVerticalScrollIndicator={false}
                data={seed.split(' ')}
                keyExtractor={(item) => item}
                renderItem={renderSeedBox}
                numColumns={2}
                columnWrapperStyle={{ justifyContent: 'space-between' }}
              />
            </View>
          </View>

          <TouchableOpacity
            style={styles.copyButton}
            onPress={async () => {
              Clipboard.setString(seed);
              if (props.route.params)
                dispatch(
                  showPopup({
                    message: 'Secreet seed has been copied to clipboard',
                    type: 'success',
                  })
                );
              dispatch(
                addTimeout(setTimeout(() => dispatch(countDown()), 2000))
              );
            }}>
            <CopySVG color={'#01A0C7'} style={{ marginRight: 11 }} />
            <Text style={styles.copyButtonText}>Copy Secret Seed Phrase</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.buttonContainer}>
          <Button
            type="outline"
            style={{ width: '40%' }}
            onPress={() => {
              props.navigation.navigate('AccCreated');
              setTimeout(() => {
                dispatch(setSeed(seed));
                dispatch(
                  addAccount({
                    name:
                      props.route.params.accountName.trim() !== ''
                        ? props.route.params.accountName
                        : 'Account 1',
                    nonce: 0,
                  })
                );
              }, 0);
            }}>
            Remind me later
          </Button>
          <Button
            style={{ width: '40%' }}
            onPress={() =>
              props.navigation.navigate('ConfirmSeed', { wallet, accountName })
            }>
            Back up now
          </Button>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
  },
  container: {
    marginHorizontal: '7%',
    marginTop: screenHeight * 0.11,
  },
  elemContainer: {
    marginRight: '5%',
    marginTop: screenHeight * 0.04,
  },
  seedContainer: {
    padding: screenHeight * 0.02,
    paddingBottom: screenHeight * 0.07,
    borderColor: '#00A0C8',
    borderWidth: 1,
    borderRadius: 8,
    marginTop: screenHeight * 0.01,
  },
  textHighlight: {
    color: '#00A0C8',
    fontSize: fontScale * 18,
    fontFamily: 'Aeonik-Regular',
    fontWeight: '900',
    marginBottom: screenHeight * 0.01,
  },
  copyButton: {
    marginTop: screenHeight * 0.03,
    flexDirection: 'row',
    alignItems: 'center',
  },
  copyButtonText: {
    color: '#00A0C8',
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Regular',
    fontWeight: '900',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    width: screenWidth * 0.95,
    alignItems: 'center',
    alignSelf: 'center',
    position: 'absolute',
    bottom: '5%',
  },
  seedBoxContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
});

export default SeedPhrase;
