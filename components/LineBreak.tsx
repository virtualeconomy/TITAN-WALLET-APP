import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { fontScale, screenHeight, screenWidth } from '@assets/utils';

const LineBreak = (props: { text?: string }) => {
  return (
    <View
      style={{
        height: (screenHeight * 20) / 600,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        width: screenWidth * 0.9,
        alignSelf: 'center',
      }}>
      <View style={styles.line}></View>
      {props.text && <Text style={styles.text}>{props.text}</Text>}
      <View style={styles.line}></View>
    </View>
  );
};

const styles = StyleSheet.create({
  line: {
    width: '100%',
    borderColor: '#383838',
    borderWidth: 0.5,
    height: 0,
  },
  text: {
    color: '#717171',
    textAlign: 'center',
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Regular',
    paddingHorizontal: '2%',
  },
});

export default LineBreak;
