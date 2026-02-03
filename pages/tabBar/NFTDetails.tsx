import {
  ImageBackground,
  StyleSheet,
  Image,
  View,
  Text,
  ScrollView,
  Platform,
} from 'react-native';
import React, { useEffect } from 'react';
import { StackScreenProps } from '@react-navigation/stack';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useSelector } from 'react-redux';

import { NFTStackParamList } from './NFTStack';
import {
  fontScale,
  screenHeight,
  screenWidth,
  typography,
} from '@assets/utils';
import BackButtonLabel from '@components/BackButtonLabel';
import Button from '@components/Button';
import InfoBox from '@components/InfoBox';
import { getAccount, shouldKeepPreviousValue } from '../../utils/getters';

const NFTDetails = (
  props: StackScreenProps<NFTStackParamList, 'NFTDetails'>
) => {
  const { item, collection, jsonDescription } = props.route.params;
  const imageSource = item.image ? { uri: item.image } : require('@assets/collections/NftDef.jpg');
  const account = useSelector(getAccount, shouldKeepPreviousValue)!;
  const isMainnet = account.chain.chainId.key === 'MAIN_NET';

  return (
    <View style={{ backgroundColor: '#1C1C1C' }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: screenHeight * 0.03 }}>
        <ImageBackground
          imageStyle={{
            resizeMode: 'contain',
            transform: [{ scale: 1.25 }],
            flex: 1,
          }}
          style={{ height: screenHeight * 0.5, overflow: 'hidden' }}
          source={imageSource}
          blurRadius={20}>
          <View style={styles.mainDisplay}>
            <BackButtonLabel
              navigation={props.navigation}
              label={item.name}
              centered
            />
            <Image style={styles.image} source={imageSource} />
            <Svg
              height={screenHeight * 0.7}
              width={screenWidth}
              style={StyleSheet.absoluteFill}>
              <Defs>
                <LinearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <Stop offset="0" stopOpacity="0" />
                  <Stop offset="1" stopColor={'#001C26'} />
                </LinearGradient>
              </Defs>
              <Rect
                height={screenHeight * 0.5}
                width={screenWidth}
                fill="url(#gradient)"
              />
            </Svg>
          </View>
        </ImageBackground>
        <View style={styles.containerMain}>
          <View style={styles.buttonContainer}>
            <Button
              type="outline"
              style={{ width: '40%' }}
              onPress={() =>
                props.navigation.navigate('SendNFT', {
                  item: item,
                  collection: collection,
                  enoughVsys: props.route.params.enoughVsys,
                })
              }>
              Send
            </Button>

            <Button
              style={{ width: '40%' }}
              onPress={() => {
                const explorerURL = `https://${isMainnet ? 'mainnetexplorer' : 'testnetexplorer'}.v.systems/nft/nftInfo?id=${item.NftTokenId}`;
                props.navigation
                  .getParent()
                  ?.navigate('BrowserTab', { url: explorerURL });
              }}>
              View on Explorer
            </Button>
          </View>
          <Text style={typography.title1}>Token Description</Text>
          {/* <Text style={styles.description}>{item.description}</Text> */}
          {!jsonDescription ? (
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                flex: 1,
                justifyContent: 'space-between',
                marginBottom: 10,
              }}>
              {item.metaData && Object.keys(item.metaData).map((el: string) => {
                return (
                  <InfoBox
                    key={el}
                    styleView={styles.nftAttribute}
                    ElemRight={null}
                    textSecondary={el}
                    text={typeof (item.metaData[el]) === 'string' ? item.metaData[el] : JSON.stringify(item.metaData[el])}
                    centered
                  />
                );
              })}
            </View>
          ) : (
            <Text style={styles.description}>{item.description}</Text>
          )}
          <Text style={typography.title1}>Meta Properties</Text>
          <InfoBox
            copyMessage="Token ID has been copied!"
            text={item.NftTokenId.slice(0, 4) + '...' + item.NftTokenId.slice(-10)}
            textSecondary="Token ID"
            copy={item.NftTokenId}
          />
          {props.route.params.collection === 'Felix Dictionary' && (
            <InfoBox
              text={item.RegisterTime.toString()}
              textSecondary="Timestamp"
              ElemRight={null}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default NFTDetails;

const styles = StyleSheet.create({
  containerMain: {
    backgroundColor: '#1C1C1C',
    paddingHorizontal: screenWidth * 0.04,
    flex: 1,
  },
  mainDisplay: {
    paddingHorizontal: screenWidth * 0.04,
    paddingTop: screenHeight * 0.03,
  },
  image: {
    zIndex: 1,
    alignSelf: 'center',
    marginTop: '8%',
    width: screenHeight * 0.33,
    height: screenHeight * 0.33,
  },
  description: {
    fontFamily: 'Aeonik-Regular',
    fontSize: fontScale * 14,
    color: '#868686',
    lineHeight: 19,
    marginTop: '2%',
    marginBottom: '6%',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    bottom: screenHeight * 0.035,
  },
  nftAttribute: {
    padding: 10,
    // height: '100%',
    width: '48%',
    justifyContent: 'center',
  },
});
