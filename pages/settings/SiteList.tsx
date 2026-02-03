import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { StackScreenProps } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { screenHeight, screenWidth, typography } from '@assets/utils';
import EmptySVG from '@assets/pics/empty.svg';
import DeleteSVG from '@assets/pics/delete.svg';
import BackButtonLabel from '@components/BackButtonLabel';
import { SettingsStackParamList } from './SettingsStack';
import { RootState } from '../../redux/store';
import {
  removeFromFavorites,
  removeFromTrusted,
} from '../../redux/slices/browserSlice';
import { MainStackParamList } from '../main/Main';

const SiteList = (
  props:
    | StackScreenProps<SettingsStackParamList, 'SiteList'>
    | StackScreenProps<MainStackParamList, 'SiteList'>
) => {
  const isTrustedSiteList = props.route.params.type === 'trusted';
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const sites = useSelector((state: RootState) =>
    isTrustedSiteList
      ? Object.keys(state.browser.trusted)
      : Object.keys(state.browser.favourites)
  );

  const SiteItem = ({ item }: { item: string }) => {
    return (
      <TouchableOpacity
        style={styles.item}
        onPress={() =>
          props.navigation.getParent()?.navigate('BrowserTab', { url: item })
        }>
        <Text style={typography.title2}>{item}</Text>
        <TouchableOpacity
          onPress={() =>
            dispatch(
              isTrustedSiteList
                ? removeFromTrusted(item)
                : removeFromFavorites(item)
            )
          }>
          <DeleteSVG />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <View
      style={[
        styles.containerMain,
        isTrustedSiteList
          ? { paddingVertical: screenHeight * 0.05 }
          : { paddingTop: screenHeight / 40 + insets.top },
      ]}>
      <BackButtonLabel
        label={isTrustedSiteList ? 'Trusted Sites' : 'Favourites'}
        navigation={props.navigation}
      />
      {sites.length > 0 ? (
        <FlatList
          style={styles.list}
          data={sites}
          keyExtractor={(_, index) => index.toString()}
          renderItem={SiteItem}
        />
      ) : (
        <View style={styles.containerEmpty}>
          <EmptySVG />
          <View style={{ alignItems: 'center' }}>
            <Text style={[typography.title1, { margin: '3%' }]}>
              You don't have any{' '}
              {isTrustedSiteList ? 'trusted websites' : 'favourites'}!
            </Text>
            <Text style={typography.title2}>
              All your {isTrustedSiteList ? 'trusted' : 'saved'} sites will
              appear here.
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default SiteList;

const styles = StyleSheet.create({
  containerMain: {
    paddingHorizontal: 16,
    backgroundColor: '#1C1C1C',
    flex: 1,
  },
  containerEmpty: {
    alignItems: 'center',
    justifyContent: 'space-around',
    height: '40%',
    width: '100%',
    alignSelf: 'center',
    marginTop: '40%',
  },
  item: {
    backgroundColor: '#2A2A2A',
    height: screenHeight * 0.07,
    paddingHorizontal: (screenWidth * 16) / 375,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 8,
    marginBottom: screenHeight * 0.02,
  },
  list: { marginVertical: screenHeight * 0.02 },
});
