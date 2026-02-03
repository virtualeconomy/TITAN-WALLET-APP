import {
  Image,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React from 'react';
import { StackNavigationProp } from '@react-navigation/stack';

import { screenWidth, typography } from '@assets/utils';
import { MainStackParamList } from '../pages/main/Main';
import { HomeStackParamList } from '../pages/tabBar/HomeStack';
import { SettingsStackParamList } from '../pages/settings/SettingsStack';
import { NFTStackParamList } from '../pages/tabBar/NFTStack';

type BackButtonLabelProps = {
  navigation:
    | StackNavigationProp<SettingsStackParamList, keyof SettingsStackParamList>
    | StackNavigationProp<HomeStackParamList, keyof HomeStackParamList>
    | StackNavigationProp<MainStackParamList, keyof MainStackParamList>
    | StackNavigationProp<NFTStackParamList, keyof NFTStackParamList>;
  label: string;
  centered?: boolean;
};

type BackButtonState = {
  onPress: () => void;
  label: string;
  centered?: boolean;
};

const BackButtonLabel = (props: BackButtonLabelProps) => {
  return (
    <View
      style={[
        styles.container,
        props.centered && { justifyContent: 'space-between' },
      ]}>
      <TouchableWithoutFeedback onPress={() => props.navigation.goBack()}>
        <View>
          <Image
            source={require('@assets/pics/backIcon.png')}
            style={styles.backButton}
          />
        </View>
      </TouchableWithoutFeedback>
      <Text style={typography.title1}>{props.label}</Text>
      {props.centered && <View style={styles.backButton}></View>}
    </View>
  );
};
export const BackButtonState = (props: BackButtonState) => {
  return (
    <View
      style={[
        styles.container,
        props.centered && { justifyContent: 'space-between' },
      ]}>
      <TouchableWithoutFeedback onPress={props.onPress}>
        <View>
          <Image
            source={require('@assets/pics/backIcon.png')}
            style={styles.backButton}
          />
        </View>
      </TouchableWithoutFeedback>
      <Text style={typography.title1}>{props.label}</Text>
      {props.centered && <View style={styles.backButton}></View>}
    </View>
  );
};

export default BackButtonLabel;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    zIndex: 10,
  },
  backButton: {
    width: screenWidth * 0.05,
    height: screenWidth * 0.05,
    resizeMode: 'contain',
    marginRight: screenWidth * 0.02,
  },
});
