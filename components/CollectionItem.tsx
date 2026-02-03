import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import {
  fontScale,
  screenHeight,
  screenWidth,
  typography,
} from '@assets/utils';
import { NFTInfo } from '../pages/tabBar/NFT';
import { collectionSlice } from 'redux/slices/collectionSlice';

export type CollectionItemProps = {
  imageSource: ImageSourcePropType;
  name: string;
  tokenList?: NFTInfo[];
  type: 'list' | 'grid';
  onClick?: () => void;
};

const CollectionItem = (props: CollectionItemProps) => {
  return (
    <TouchableOpacity
      disabled={!props.onClick}
      onPress={props.onClick}
      style={
        props.type === 'grid' ? styles.collectionGrid : styles.collectionList
      }>
      <Image
        resizeMode="stretch"
        source={ props.imageSource ? { uri: props.imageSource  } : require('@assets/collections/NftDef.jpg')}
        style={
          props.type === 'grid'
            ? styles.collectionGridImage
            : styles.collectionListImage
        }
      />
      <View
        style={[
          styles.tokenInfoContainer,
          props.type === 'list' && { alignSelf: 'center' },
        ]}>
        <Text style={[typography.title2, styles.collectionName]} numberOfLines={1}>{props.name}</Text>
        {props.tokenList && (
          <View
            style={[
              styles.number,
              { marginLeft: props.type === 'grid' ? '3%' : '7%' },
            ]}>
            <Text style={[typography.title2, { fontSize: fontScale * 12 }]}>
              {props.tokenList.length}
            </Text>
          </View>
        )}
      </View>
      {props.type === 'list' && (
        <Image
          source={require('@assets/pics/caretRight.png')}
          style={styles.caretRight}
        />
      )}
    </TouchableOpacity>
  );
};

export default CollectionItem;

const styles = StyleSheet.create({
  collectionGrid: {
    width: screenWidth * 0.45,
    height: screenWidth * 0.525,
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    alignItems: 'center',
    marginTop: '2%',
    justifyContent: 'space-evenly',
    paddingHorizontal: '2%',
  },
  collectionName:{
    width: '85%',
    overflow: 'hidden',
  },
  collectionGridImage: {
    height: '75%',
    width: '100%',
    borderRadius: 8,
    overflow: 'hidden',
    objectFit: 'cover'
  },
  collectionList: {
    backgroundColor: '#2A2A2A',
    flexDirection: 'row',
    padding: '2%',
    borderRadius: 8,
    marginVertical: '2%',
    alignItems: 'center',
    width: '100%',
  },
  collectionListImage: {
    width: screenWidth * 0.1,
    height: screenWidth * 0.1,
    borderRadius: 50,
    marginRight: '5%',
    objectFit: 'cover'
  },
  caretRight: {
    width: screenWidth * 0.07,
    height: screenWidth * 0.07,
    resizeMode: 'contain',
    marginLeft: 'auto',
  },
  tokenInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: screenHeight * 0.035,
    alignSelf: 'flex-start',
  },
  number: {
    height: '70%',
    backgroundColor: '#646464',
    aspectRatio: 1,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
