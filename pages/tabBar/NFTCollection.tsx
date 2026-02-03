import { FlatList, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import React, { useState, useEffect } from 'react';
import { StackScreenProps } from '@react-navigation/stack';
import { useSelector } from 'react-redux';

import { NFTStackParamList } from './NFTStack';
import CollectionItem from '@components/CollectionItem';
import { screenHeight, screenWidth, typography } from '@assets/utils';
import BackButtonLabel from '@components/BackButtonLabel';
import Toggle from '@components/Toggle';
import { NFTInfo } from './NFT';
import { getAccount, shouldKeepPreviousValue } from '../../utils/getters';

export const TRANSACTION_INFO_LIST_EXPLORER = "https://mainnetexplorer.v.systems/api/v1/transactions/list/";
export const TRANSACTION_INFO_LIST_TEST_EXPLORER = "https://testnetexplorer.v.systems/api/v1/transactions/list/";

const NFTCollection = (
  props: StackScreenProps<NFTStackParamList, 'NFTCollection'>
) => {
  const { tokenList, collection, jsonDescription } = props.route.params;
  const account = useSelector(getAccount, shouldKeepPreviousValue)!;
  const [displayType, setDisplayType] = useState<'grid' | 'list'>('grid');
  const enoughVsys = props.route.params.vsysBalance - 0.3 < 0 ? false : true;
  const [loading, setLoading] = useState(true);

  const setipfsIconUrlName = (str: any, index = 1) => {
    //set NFT ipfs IconUrl Name
    const BuseUrl = [
      "gateway.ipfs.io",
      "gateway.pinata.cloud",
      "cloudflare-ipfs.com",
      "gateway.ipfs.io",
      "gateway.pinata.cloud",
      "gateway.pinata.cloud",
      "gateway.ipfs.io",
      "gateway.pinata.cloud",
      "gateway.pinata.cloud",
      "gateway.ipfs.io",
      "gateway.ipfs.io",
      "gateway.pinata.cloud",
      "gateway.ipfs.io",
      "gateway.pinata.cloud",
      "cloudflare-ipfs.com",
      "cloudflare-ipfs.com",
    ];
    let IconUrl = "";
    let Name = "";
    let CollectionName = "";
    // if (str[0] === "{") {
    let url = str;
    if (url.img) {
      IconUrl = "https://" + BuseUrl[index % 16] + "/ipfs/" + url.img;
    } else if (url.image) {
      IconUrl = "https://" + BuseUrl[index % 16] + "/ipfs/" + url.image;
    } else if (url.content) {
      IconUrl = "https://" + BuseUrl[index % 16] + "/ipfs/" + url.content;
    } else if (url.ipfs_json_file) {
      // let result = getNftimg(url.ipfs_json_file).data?.image;
      // IconUrl = result;
    } else if (url.url) {
      IconUrl = url.url;
      Name = url.properties?.name;
    }
    if (url.name) {
      CollectionName = url.name;
    }
    // }
    return { IconUrl, Name, CollectionName };
  }
  const getMyNft = async () => {

    const isMainnet = account.chain.chainId.key === 'MAIN_NET';

    const detailUrl = isMainnet
      ? TRANSACTION_INFO_LIST_EXPLORER
      : TRANSACTION_INFO_LIST_TEST_EXPLORER;
    let nftAttrTXList: any = [];

    try {
      tokenList.map((item: any) => {
        const data = setipfsIconUrlName(
          JSON.parse(item.Attributes.Description)
        );
        item.image = data.IconUrl || '';
        item.metaData = JSON.parse(item.Attributes.Description);
      });
    } catch (e) {
      tokenList.map((item: any) => {
        nftAttrTXList.push(item.Attributes.Description)
      });
      const myNftAttr = await fetch(detailUrl, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ txList: nftAttrTXList })
        ,
      });

      const myNftAttrRes = await myNftAttr.json();
      myNftAttrRes?.data.map((item: any, idx: number) => {
        const data = JSON.parse(item.DBEntry.Data);
        const metaData = setipfsIconUrlName(data);
        tokenList.map((val: any) => {
          if (val.Attributes.Description === item.Id) {
            val.image = metaData.IconUrl || '';
            val.metaData = data || {};
          }
        });
      });
    }
    setLoading(false);
  }

  useEffect(() => {
    getMyNft();
  }, [tokenList]);

  const NFTItem = ({ index, item }: { index: number; item: NFTInfo }) => (
    <CollectionItem
      onClick={() =>
        props.navigation.navigate('NFTDetails', {
          item: item,
          collection: collection,
          jsonDescription,
          enoughVsys,
        })
      }
      name={item.name ? item.name : ``}
      type={displayType}
      imageSource={item.image ? item.image : ''}
    />
  );

  return (
    <View style={styles.containerMain}>
      <View style={styles.header}>
        <BackButtonLabel navigation={props.navigation} label={collection} />
        <View style={styles.number}>
          <Text style={typography.title2}>{tokenList.length}</Text>
        </View>
        <Toggle displayType={displayType} setDisplayType={setDisplayType} />
      </View>

      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator
            color={'#01A0C7'}
            size={'large'}
            style={styles.loader}
          />
        </View>
      ) : <FlatList
        contentContainerStyle={{ paddingBottom: screenHeight * 0.03 }}
        key={displayType}
        columnWrapperStyle={
          displayType === 'grid'
            ? { justifyContent: 'space-between' }
            : undefined
        }
        data={tokenList}
        numColumns={displayType === 'grid' ? 2 : 1}
        renderItem={NFTItem}
      />}
    </View>
  );
};

export default NFTCollection;

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    backgroundColor: '#1c1c1c',
    paddingHorizontal: screenWidth * 0.04,
    paddingTop: screenHeight * 0.03,
  },
  header: {
    flexDirection: 'row',
    height: '6%',
    marginBottom: '5%',
    alignItems: 'center',
  },
  number: {
    height: '70%',
    backgroundColor: '#646464',
    aspectRatio: 1,
    marginLeft: '2%',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loader: { bottom: screenHeight * 0.1 },
});
