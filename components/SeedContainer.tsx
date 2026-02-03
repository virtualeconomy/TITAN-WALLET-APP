import { View, Text, StyleSheet } from 'react-native';
import React from 'react';

interface IProps {
  num: number;
  word: string;
}
const SeedContainer = ({ num, word }: IProps) => {
  return (
    <View style={styles.seedBox}>
      <View style={styles.numberBox}>
        <Text style={styles.textNumber}>{num}</Text>
      </View>
      <Text style={styles.seedContent}>{word}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  seedBox: {
    flexDirection: 'row',
    borderRadius: 25,
    borderColor: '#646464',
    borderStyle: 'solid',
    borderWidth: 1,
    height: 32,
    width: 145,
    alignItems: 'center',
    marginVertical: 4,
  },
  numberBox: {
    paddingHorizontal: 13,
    borderRightWidth: 1,
    borderRightColor: '#646464',
    height: '100%',
    justifyContent: 'center',
  },
  textNumber: {
    color: '#B0B0B0',
    fontSize: 12,
  },
  seedContent: {
    color: '#FFFFFF',
    paddingLeft: 18,
  },
});

export default SeedContainer;
