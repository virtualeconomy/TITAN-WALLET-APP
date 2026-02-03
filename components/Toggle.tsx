import { StyleSheet, TouchableOpacity, View } from 'react-native';
import React from 'react';

import GridSVG from '@assets/pics/grid.svg';
import ListSVG from '@assets/pics/list.svg';

type ToggleProps = {
  displayType: 'grid' | 'list';
  setDisplayType: React.Dispatch<React.SetStateAction<'grid' | 'list'>>;
};

const Toggle = (props: ToggleProps) => {
  return (
    <View style={styles.toggle}>
      <TouchableOpacity
        onPress={() => props.setDisplayType('grid')}
        style={[
          styles.toggleButton,
          {
            backgroundColor:
              props.displayType === 'grid' ? '#646464' : '#2A2A2A',
          },
        ]}>
        <GridSVG width={'70%'} height={'70%'} />
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => props.setDisplayType('list')}
        style={[
          styles.toggleButton,
          {
            backgroundColor:
              props.displayType === 'list' ? '#646464' : '#2A2A2A',
          },
        ]}>
        <ListSVG width={'70%'} height={'70%'} />
      </TouchableOpacity>
    </View>
  );
};

export default Toggle;

const styles = StyleSheet.create({
  toggle: {
    marginLeft: 'auto',
    height: '100%',
    width: '20%',
    backgroundColor: '#2A2A2A',
    borderRadius: 4,
    flexDirection: 'row',
    padding: '1%',
  },
  toggleButton: {
    width: '50%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 3,
  },
});
