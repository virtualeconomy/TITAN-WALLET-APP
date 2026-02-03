import {
  ActivityIndicator,
  FlatList,
  Image,
  ImageSourcePropType,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { VSYS } from '../../js-vsys/src/model';
import { CollectionData as CollectionInterface } from 'redux/slices/collectionSlice';
import { useFocusEffect } from '@react-navigation/native';
import { StackScreenProps } from '@react-navigation/stack';
import PlusSVG from '@assets/pics/plus.svg';
import AddPlusSVG from '@assets/pics/addPlus.svg';
import { getAccount, shouldKeepPreviousValue } from '../../utils/getters';
import { screenHeight, screenWidth, typography } from '@assets/utils';
import CollectionItem from '@components/CollectionItem';
import { NFTStackParamList } from './NFTStack';
import { NodeAPI } from '../../js-vsys/src/api';

import Toggle from '@components/Toggle';
import store from 'redux/store';
export type NFTInfo = {
  name?: string;
  description?: string;
  token_id?: string;
  timestamp?: number;
  contract_id?: string;
  token_index?: number;
  NftTokenId?: string;
  Index?: number;
  image?: string;
};

export const felix = {
  contractId: 'CCPnua6p6pvuaKkMqrd1PcrnseW3Jpu3xs9',
  url: 'https://saveaword.com',
};
export const octopusMainnet = {
  contractId: 'CCN76475dV1yUzsTthQXWBsbr8dXBUTsrKf',
  url: 'https://nftoctopus.com/api/wallet/',
};
export const octopusTestnet = {
  contractId: 'CExvAKzeFZW328vMYFFG4fCLAUHjVUUdV76',
  url: 'https://api.octopus.bianzhou.net/api/wallet/',
};

export const MAINNET_COLLECTIONURL = "https://mainnetexplorer.v.systems/api/v1/nft/all/collections?page=1&size=100"
export const TESTNET_COLLECTIONURL = "https://testnetexplorer.v.systems/api/v1/nft/all/collections?page=1&size=100"
export const DEVNET_COLLECTIONURL = "https://devexplorer.v.systems/api/v1/nft/all/collections?page=1&size=100"
export const MAINNET_MY_NFT = "https://mainnetexplorer.v.systems/api/v1/nft/address/contract/nfts"
export const TESTNET_MY_NFT = "https://testnetexplorer.v.systems/api/v1/nft/address/contract/nfts"

const NFT = (props: StackScreenProps<NFTStackParamList, 'NFTLanding'>) => {
  const account = useSelector(getAccount, shouldKeepPreviousValue)!;
  const [VSYSBalance, setVSYSRBalance] = useState<number>(0);
  const fetchVsys = async () => {
    try {
      const tokenBalance = (await account.api.addr.getBalanceDetails(
        account.addr.data
      )) as { available: number };
      const balance = tokenBalance.available / VSYS.UNIT;
      return balance;
    } catch (err) {
      console.log(err);
      return 0;
    }
  };
  useEffect(() => {
    fetchVsys().then((bal) => setVSYSRBalance(bal));
  }, [account]);
  const getNftNum = async (val: any) => {
    const isMainnet = account.chain.chainId.key === 'MAIN_NET';
    const amountUrl = isMainnet ? MAINNET_MY_NFT : TESTNET_MY_NFT;

    return new Promise(async (resolve, reject) => {
      let myNftList: any = (
        await fetch(
          amountUrl +
          `?contractId=${val.ContractId}&address=${account.addr.data}&page=1&size=0`
        )
      );
      let myNftListRes = await myNftList.json();

      resolve(myNftListRes.code === 0 ? myNftListRes?.data?.data : []);
    });
  }
  const fetchVerifiedCollection = async () => {
    let res = {};

    const isMainnet = account.chain.chainId.key === 'MAIN_NET';
    const url = isMainnet ? MAINNET_COLLECTIONURL : TESTNET_COLLECTIONURL;

    try {
      const response = await fetch(url);
      const verifiedCollectionsRes = await response.json();
      const verifiedCollections = verifiedCollectionsRes.data.data || [];

      const results = await Promise.all(
        verifiedCollections.map(async (item: any) => {
          const myNftListData: any = await getNftNum(item);
          const nfts = myNftListData.map((nft: any) => ({
            ...nft,
            name: `#${nft.Index}`,
          }));

          return {
            name: item.Name,
            data: {
              tokenList: nfts,
              image: item.IconUrl,
              jsonDescription: false,
            },
          };
        })
      );

      const obj: Record<string, CollectionData> = {};
      results.forEach(r => {
        obj[r.name] = r.data;
      });

      setCollections(obj);
    } catch (err) {
    }

  }
  const fetchFelix = async () => {
    const tokenListResponse = await fetch(
      felix.url +
      '/indexer/associatedtokens/' +
      'CCPnua6p6pvuaKkMqrd1PcrnseW3Jpu3xs9/' +
      account.addr.data
    );
    const tokenIDList = await tokenListResponse.text();
    const dbKeyListResponse = await fetch(`${felix.url}/api/inspectnft`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: tokenIDList,
    });
    const dbKeyList = await dbKeyListResponse.text();
    const tokenDataResponse = await fetch(`${felix.url}/api/fetchdefinition`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: dbKeyList,
    });
    const info: { [key: string]: string }[] = await tokenDataResponse.json();
    const words: NFTInfo[] = [];
    info.map((info, index) => {
      const tokenData = JSON.parse(Object.values(info)[0]);
      words.push({
        name: tokenData.w,
        description: tokenData.def,
        token_id: JSON.parse(tokenIDList)[index],
        timestamp: tokenData.snapshot,
      });
    });
    return words;
  };

  const fetchOctopus = async () => {
    const octopusURL =
      account.chain.chainId.key === 'MAIN_NET'
        ? octopusMainnet.url
        : octopusTestnet.url;
    const tokenListResponse = await fetch(octopusURL + account.addr.data);
    const tokenList = await tokenListResponse.json();
    const nfts: NFTInfo[] = tokenList?.data?.nfts.map((nft: NFTInfo) => ({
      ...nft,
      name: `NFT Octopus #${nft.token_index}`,
    }));
    return nfts;
  };

  const fetchOtherCollection = async (
    contractId: string,
    collectionName: string
  ) => {
    const endpoint =
      store.getState().chain.type === 'M'
        ? store.getState().chain.urlMainnet
        : store.getState().chain.urlTestnet;
    const api = NodeAPI.new(endpoint);

    const INDEXER = 'http://54.169.218.206:5555';
    const ownedNFTsResponse = await fetch(
      `${INDEXER}/ctrt/${contractId}/${account.addr.data}`
    );
    const tokenList: NFTInfo[] = [];
    const ownedNFTs: { tokenId: string; tokenIndex: number }[] = (
      await ownedNFTsResponse.json()
    ).map(
      (nft: {
        nft_ctrt_id: string;
        nft_tok_id: string;
        owner_addr: string;
        tok_idx: number;
      }) => ({ tokenId: nft.nft_tok_id, tokenIndex: nft.tok_idx })
    );
    for (const tok of ownedNFTs) {
      try {
        const { description } = (await api.ctrt.getTokInfo(tok.tokenId)) as {
          description: string;
        };

        const { entry, timestamp } = (await api.tx.getInfo(description)) as {
          entry: { data: string };
          timestamp: number;
        };
        const nftInfo = JSON.parse(entry.data);
        tokenList.push({
          name: `${collectionName} ${tok.tokenIndex}`,
          description: JSON.stringify(nftInfo.attributes),
          token_id: tok.tokenId,
          timestamp: timestamp,
          token_index: tok.tokenIndex,
          image: `https://moccasin-additional-prawn-519.mypinata.cloud/ipfs/${nftInfo.content}`,
        });
      } catch (err) {
        console.log(err);
        return null;
      }
    }
    return tokenList;
  };

  const fetchOthers = async (collections: CollectionInterface[]) => {
    let res: Record<string, CollectionData> = {};
    for (let i = 0; i < collections.length; i++) {
      const collectionsToken = await fetchOtherCollection(
        collections[i].collection_id,
        collections[i].ticker
      );
      if (collectionsToken !== null)
        res = {
          ...res,
          [collections[i].ticker]: {
            tokenList: collectionsToken,
            image: { uri: collections[i].logo },
            jsonDescription: true,
          },
        };
    }

    return res;
  };

  const fetchCollections = async () => {
    let res = {};

    try {
      const words = await fetchFelix();
      if (words.length > 0) {
        res = {
          ...res,
          'Felix Dictionary': {
            tokenList: words,
            image: require('@assets/collections/felix.png'),
            jsonDescription: false,
          },
        };
      }
    } catch { }

    try {
      const octopi = await fetchOctopus();
      if (octopi?.length > 0) {
        res = {
          ...res,
          'NFT Octopus': {
            tokenList: octopi,
            image: require('@assets/collections/NFTOctopus.png'),
            jsonDescription: false,
          },
        };
      }
    } catch { }

    try {
      const others = await fetchOthers(verifiedCollection);

      Object.keys(others).forEach((name) => {
        if (others[name].tokenList.length > 0) {
          others[name].tokenList.sort(
            (a, b) => a.token_index! - b.token_index!
          );
          res = { ...res, [name]: others[name] };
        }
      });
    } catch { }
    setCollections({ ...res });
  };

  type CollectionData = {
    tokenList: NFTInfo[];
    image: ImageSourcePropType;
    jsonDescription: boolean;
  };

  const [collections, setCollections] = useState<
    Record<string, CollectionData>
  >({});
  const [displayType, setDisplayType] = useState<'grid' | 'list'>('grid');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const verifiedCollection =
    store.getState().chain.type === 'M'
      ? store.getState().collection.collectionListVerifiedMain
      : store.getState().collection.collectionListVerifiedTest;
  useFocusEffect(
    useCallback(() => {
      fetchVerifiedCollection();
    }, [account])
  );
  useEffect(() => {
    //if the user is on the NFT page, close the NFT subscreens
    while (props.navigation.getState().index > 0) props.navigation.pop();
    setLoading(true);
    fetchVerifiedCollection().then(() => {
      setLoading(false);
    });
  }, [account]);
  //Fetch VSYS

  const Collection = ({
    item,
    index,
  }: {
    item: CollectionData;
    index: number;
  }) => {
    const collectionNames = Object.keys(collections);
    return (
      <CollectionItem
        onClick={() =>
          props.navigation.navigate('NFTCollection', {
            tokenList: item.tokenList,
            collection: collectionNames[index],
            jsonDescription: item.jsonDescription,
            vsysBalance: VSYSBalance,
          })
        }
        type={displayType}
        tokenList={item.tokenList}
        name={collectionNames[index]}
        imageSource={item.image}
      />
    );
  };

  return (
    <View style={styles.containerMain}>
      <View style={styles.header}>
        <Text style={typography.title1}>Collections</Text>
        <View style={styles.number}>
          <Text style={typography.title2}>
            {Object.keys(collections).length}
          </Text>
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
      ) : Object.keys(collections).length > 0 ? (
        <View style={styles.container}>
          <FlatList
            contentContainerStyle={{ height: '100%' }}
            key={displayType}
            columnWrapperStyle={
              displayType === 'grid'
                ? { justifyContent: 'space-between' }
                : undefined
            }
            data={Object.values(collections)}
            numColumns={displayType === 'grid' ? 2 : 1}
            refreshControl={
              <RefreshControl
                colors={['#01A0C7', '#0081A1']}
                tintColor={'#01A0C7'}
                refreshing={refreshing}
                onRefresh={() => {
                  setRefreshing(true);
                  fetchVerifiedCollection().then(() => setRefreshing(false));
                }}
              />
            }
            renderItem={Collection}
          />
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <Image
            style={styles.image}
            source={require('@assets/pics/collectionEmpty.png')}
          />
          <Text style={typography.title1}>Your Collection is empty!</Text>
          <Text
            style={[
              typography.title2,
              { textAlign: 'center', marginTop: '5%' },
            ]}>
            There are no collectibles right now.
          </Text>
        </View>
      )}
      {/* {displayType === 'grid' || Object.keys(collections).length === 0 ? (
        <TouchableOpacity
          style={styles.addContainer}
          onPress={() => props.navigation.navigate('NFTAdd', { ctrID: '' })}>
          <AddPlusSVG />
          <Text style={{ color: '#666666', paddingLeft: 5 }}>
            Add Collection
          </Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.svgPlus}
          onPress={() => props.navigation.navigate('NFTAdd', { ctrID: '' })}>
          <PlusSVG
            preserveAspectRatio="none"
            width={35}
            height={35}
            color={'white'}
          />
        </TouchableOpacity>
      )} */}
    </View>
  );
};

export default NFT;

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    backgroundColor: '#1C1C1C',
    paddingHorizontal: screenWidth * 0.04,
    paddingTop: screenHeight * 0.03,
  },
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  emptyContainer: {
    alignItems: 'center',
    width: '80%',
    alignSelf: 'center',
    marginTop: '15%',
  },
  header: {
    flexDirection: 'row',
    height: '6%',
    marginBottom: '5%',
    alignItems: 'center',
  },
  tokenNumberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: screenHeight * 0.035,
    alignSelf: 'flex-start',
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
  image: {
    height: '70%',
    aspectRatio: 0.7,
    resizeMode: 'contain',
    marginBottom: '10%',
  },
  svgPlus: {
    alignItems: 'center',
    justifyContent: 'center',
    width: screenWidth * 0.15,
    position: 'absolute',
    bottom: screenHeight * 0.03,
    right: screenWidth * 0.05,
    height: screenWidth * 0.15,
    backgroundColor: '#01A0C7',
    borderRadius: 50,
  },
  addContainer: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    left: 0,
    right: 0,
    bottom: 15,
    marginBottom: 20,
  },
});
