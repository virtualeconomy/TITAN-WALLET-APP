import {
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useRef, useState } from 'react';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import {
  fontScale,
  screenHeight,
  screenWidth,
  typography,
} from '@assets/utils';
import { NodeData } from '../pages/tabBar/Lease';

type DropdownProps = {
  data: NodeData[] | string[];
  selected: string | NodeData;
  setSelected: React.Dispatch<React.SetStateAction<any>>;
  boxHeight?: number;
  modalHeight: number;
};

const Dropdown = (props: DropdownProps) => {
  const { data, selected, setSelected, boxHeight, modalHeight } = props;

  const [open, setOpen] = useState(false);
  const [dropdownTop, setDropdownTop] = useState(0);
  const [dropdownWidth, setDropdownWidth] = useState(0);
  const [dropdownLeft, setDropdownLeft] = useState(0);
  const openButton = useRef<TouchableOpacity>(null);

  const shared = useSharedValue(0);
  const ANIMATION_DURATION = 350;
  const animatedStyle = useAnimatedStyle(() => ({
    height: withTiming(shared.value, {
      easing: Easing.inOut(Easing.circle),
      duration: ANIMATION_DURATION,
    }),
  }));

  const ItemMemo = React.memo(({ item }: { item: string | NodeData }) => ( 
    <TouchableOpacity
      style={styles.item}
      onPress={() => {
        if(typeof item !== 'string' && item.isFull) return false
        setSelected(item);
        shared.value = 0;
        setTimeout(() => setOpen(false), ANIMATION_DURATION);
      }}>
      <Text style={[styles.statusBagde, {backgroundColor: typeof item !== 'string' && item.isFull ? '#FAA706' : '#0BAD73'}]}>
        {typeof item === 'string' ? item :  (item.isFull ? 'FULL' : 'AVAILABLE')}
      </Text>
      <Text style={[styles.itemText,{color:typeof item !== 'string' && item.isFull ? '#868686' : '#E0E0E0'}]}>
        {typeof item === 'string' ? item : item.nodeName}
      </Text>
      {typeof item !== 'string' && (
        <Text style={[typography.title3, {color:typeof item !== 'string' && item.isFull ? '#868686' : '#E0E0E0'}]}>
          {item.nodeAddress.slice(0, item.nodeAddress.length / 4) +
            '...' +
            item.nodeAddress.slice(
              (item.nodeAddress.length * 3) / 4,
              item.nodeAddress.length
            )}
        </Text>
      )}
    </TouchableOpacity>
  ));

  const DropdownItem = ({ item }: { item: string | NodeData }) => (
    <ItemMemo item={item} />
  );

  return (
    <View>
      <TouchableOpacity
        ref={openButton}
        style={[
          styles.optionBox,
          { height: boxHeight ?? (screenHeight * 48) / 873 },
        ]}
        onPress={() => {
          openButton.current?.measure((...props) => {
            setDropdownLeft(props[4]);
            setDropdownTop(props[5] + props[3] - screenHeight * 0.01);
            setDropdownWidth(props[2]);
            setOpen(true);
            shared.value =
              (modalHeight < 4 ? 0.04 * modalHeight + 0.009 : 0.169) *
              screenHeight;
          });
        }}>
        <Text style={[typography.title2, {borderWidth: 1, borderColor: 'transparent'}]}>
          {typeof selected === 'string' ? selected : selected.nodeName == '' ?  'Node Address' : `${selected.nodeName} (${selected.nodeAddress.slice(0, selected.nodeAddress.length / 6) +
            '...' +
            selected.nodeAddress.slice(
              (selected.nodeAddress.length * 3.5) / 4,
              selected.nodeAddress.length
            )})`}
        </Text>
        <Image
          source={require('@assets/pics/caretRight.png')}
          style={[
            styles.caretRight,
            { transform: [{ rotate: `${open ? '-' : ''}90deg` }] },
          ]}
        />
      </TouchableOpacity>
      <Modal visible={open} transparent>
        <TouchableOpacity
          activeOpacity={1}
          style={styles.overlay}
          onPress={() => {
            shared.value = 0;
            setTimeout(() => setOpen(false), ANIMATION_DURATION);
          }}>
          <Animated.View
            style={[
              styles.options,
              animatedStyle,
              {
                marginTop: dropdownTop,
                width: dropdownWidth,
                left: dropdownLeft,
              },
            ]}>
            <FlatList<string | NodeData>
              showsVerticalScrollIndicator={false}
              initialNumToRender={5}
              maxToRenderPerBatch={5}
              updateCellsBatchingPeriod={100}
              data={data}
              keyExtractor={(item) =>
                typeof item === 'string' ? item : item.nodeAddress
              }
              renderItem={DropdownItem}
            />
          </Animated.View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

export default Dropdown;

const styles = StyleSheet.create({
  caretRight: {
    height: screenWidth * 0.07,
    width: screenWidth * 0.07,
    resizeMode: 'contain',
  },
  optionBox: {
    paddingLeft: screenWidth * 0.03,
    paddingRight: screenWidth * 0.05,
    borderWidth: 1,
    borderRadius: 8,
    marginTop: (screenHeight * 5) / 600,
    alignItems: 'center',
    flexDirection: 'row',
    borderColor: '#646464',
    width: '100%',
    justifyContent: 'space-between',
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: '5%',
    height: screenHeight * 0.04,
  },
  options: {
    alignSelf: 'center',
    position: 'absolute',
    zIndex: 1,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    backgroundColor: '#1C1C1C',
    borderColor: '#646464',
    borderWidth: 1,
    borderTopWidth: 0,
    paddingTop: screenHeight * 0.009,
  },
  itemText: {
    color: '#ffffff',
    fontSize: fontScale * 14,
    fontFamily: 'Aeonik-Regular',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  statusBagde:{
    width: screenWidth * 0.2,
    height: screenWidth * 0.06,
    opacity: 1,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#4b4b4b',
    color: '#fff',
    fontSize: fontScale * 12,
    textAlign: 'center',
    lineHeight:  screenWidth * 0.06
  },
  overlay: {
    height: '100%',
    width: '100%',
  },
});
