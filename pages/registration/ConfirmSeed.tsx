import { StackScreenProps } from '@react-navigation/stack';
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  NativeSyntheticEvent,
  TextInputChangeEventData,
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
import { addAccount, setSeed } from '../../redux/slices/walletSlice';

const ConfirmSeed = (
  props: StackScreenProps<RootStackParamList, 'ConfirmSeed'>
) => {
  function mixArray(arr: unknown[]) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = arr[i];
      arr[i] = arr[j];
      arr[j] = temp;
    }
    return arr;
  }

  const wallet = props.route.params.wallet;
  const seed: string = wallet.seed.data;
  const seedProcessed = mixArray(
    seed.split(' ').map((e: string) => ({ word: e, selected: false }))
  ) as { word: string; selected: boolean }[];
  const [chosen, setChosen] = useState<string[]>([]);
  const [words, setWords] = useState('');
  const [inputSeed, setInputSeed] = useState('');
  const [wordsLeft, setWordsLeft] = useState(words.length);
  const isEqual = inputSeed === seed;
  const isWrong = inputSeed.trim().split(' ').length === 15 && !isEqual;
  const checkSeedHandler = () => {
    const trimmedInput = inputSeed.trim();
  };
  const dispatch = useDispatch();

  return (
    <ImageBackground
      source={require('@assets/pics/bgunlock.png')}
      resizeMode="cover"
      style={{ flex: 1 }}>
      <SafeAreaView style={styles.containerMain}>
        <View style={styles.container}>
          <View style={styles.elemContainer}>
            <Text style={typography.title1}>
              Confirm your Secret Backup Phrase
            </Text>
          </View>
          <View style={styles.elemContainer}>
            <Text style={typography.title2}>
              Import your 12 or 15-word secret recovery phrase{' '}
            </Text>
          </View>
          <View style={styles.elemContainer}>
            <View
              style={[
                styles.seedBox,
                isWrong
                  ? { borderColor: '#FF6969' }
                  : { borderColor: '#646464' },
              ]}>
              <TextInput
                multiline
                placeholder="Insert Secret Seed Phrase here"
                placeholderTextColor={'#646464'}
                onChange={(e: NativeSyntheticEvent<TextInputChangeEventData>) =>
                  setInputSeed(e.nativeEvent.text)
                }
                style={[
                  typography.title2,
                  { padding: screenWidth * 0.03 },
                ]}></TextInput>
            </View>
            {isWrong && (
              <Text style={styles.error}>
                Wrong Secret Backup Phrase. Please, try again.
              </Text>
            )}
          </View>
        </View>
        <View style={styles.buttonContainer}>
          <Button
            type="outline"
            style={{ width: '40%' }}
            onPress={() => {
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
              setTimeout(() => props.navigation.navigate('AccCreated'));
            }}>
            Remind me later
          </Button>
          <Button
            type="primary"
            style={{ width: '40%' }}
            disabled={!isEqual}
            onPress={() => {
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
              props.navigation.navigate('AccCreated');
            }}>
            Continue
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
    marginTop: screenHeight * 0.05,
  },
  elemContainer: {
    marginTop: screenHeight * 0.03,
    marginLeft: screenWidth * 0.075,
    marginRight: screenWidth * 0.07,
  },
  wordsContainer: {
    marginTop: screenHeight * 0.03,
    marginLeft: screenWidth * 0.075,
    marginRight: screenWidth * 0.07,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  wordButton: {
    paddingHorizontal: 20,
    borderColor: '#E0E0E0',
    borderWidth: 1,
    marginRight: 10,
    marginBottom: 10,
    borderRadius: 8,
  },
  wordButtonActive: {
    paddingHorizontal: 20,
    borderColor: '#00A0C8',
    borderWidth: 1,
    marginRight: 10,
    marginBottom: 10,
    borderRadius: 8,
  },
  wordText: {
    lineHeight: screenHeight * 0.04,
    color: '#E0E0E0',
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Regular',
  },
  wordTextActive: {
    lineHeight: screenHeight * 0.04,
    color: '#00A0C8',
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Regular',
  },
  seedBox: {
    width: '100%',
    height: screenHeight * 0.2,
    borderWidth: 1,
    borderRadius: 8,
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
  error: {
    color: '#FF6969',
    fontSize: fontScale * 12,
    fontFamily: 'Aeonik-Regular',
    marginTop: 5,
    marginLeft: 5,
  },
});

export default ConfirmSeed;
