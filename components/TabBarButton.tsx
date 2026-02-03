import { TouchableWithoutFeedback, View } from 'react-native';
import React from 'react';
import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';

const TabBarButton = (props: BottomTabBarButtonProps) => {
  return (
    <TouchableWithoutFeedback {...props}>
      <View style={props.style}>{props.children}</View>
    </TouchableWithoutFeedback>
  );
};

export default TabBarButton;
