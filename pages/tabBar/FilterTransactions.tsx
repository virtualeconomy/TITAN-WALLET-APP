import { StyleSheet, Text, View } from 'react-native';
import React, { useEffect, useState } from 'react';

import SelectButton from '@components/SelectButton';
import { typography } from '@assets/utils';
import { MainStackParamList } from '../main/Main';
import { StackScreenProps } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const filterOptions = [
  'Sent',
  'Received',
  'Lease',
  'Register Contract',
  'Execute Contract Function',
] as const;

const FilterTransactions = (
  props: StackScreenProps<MainStackParamList, 'FilterTransactions'>
) => {
  const insets = useSafeAreaInsets();
  const [filters, setFilters] = useState(props.route.params.filters);

  useEffect(() => {
    const unsubscribe = props.navigation.addListener('blur', () =>
      props.route.params.setFilters(filters)
    );
    return unsubscribe;
  }, [filters]);

  return (
    <View style={[styles.modalBody, { paddingBottom: insets.bottom }]}>
      <View style={styles.draggableIndicator} />
      <Text style={[typography.title1, { marginVertical: '5%' }]}>
        Transaction Types
      </Text>
      <Text style={typography.title2}>
        Please select what types of transactions you want to show.
      </Text>
      {filterOptions.map((filter) => (
        <SelectButton
          key={filter}
          text={filter}
          isSelected={filters.includes(filter)}
          onClick={() => {
            const size = filters.length;
            const filtersUpdated = filters.filter((type) => type !== filter);
            if (size === filtersUpdated.length)
              setFilters([...filters, filter]);
            else setFilters(filtersUpdated);
          }}
        />
      ))}
    </View>
  );
};

export default FilterTransactions;

const styles = StyleSheet.create({
  modalBody: {
    paddingHorizontal: '5%',
    paddingVertical: '3%',
  },
  draggableIndicator: {
    width: '10%',
    height: '1%',
    backgroundColor: 'gray',
    alignSelf: 'center',
  },
});
