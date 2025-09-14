import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';

interface TimePickerProps {
  value: number;
  onValueChange: (value: number) => void;
  minValue: number;
  maxValue: number;
  unit: string;
  enabled: boolean;
}

const { height } = Dimensions.get('window');
const ITEM_HEIGHT = 50;
const VISIBLE_ITEMS = 5;

export default function TimePicker({
  value,
  onValueChange,
  minValue,
  maxValue,
  unit,
  enabled,
}: TimePickerProps) {
  const values = Array.from(
    { length: maxValue - minValue + 1 },
    (_, i) => minValue + i
  );

  const handleScroll = (event: any) => {
    const y = event.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);
    const newValue = values[index];
    if (newValue !== undefined && newValue !== value) {
      onValueChange(newValue);
    }
  };

  const scrollToValue = (targetValue: number) => {
    const index = values.indexOf(targetValue);
    if (index !== -1) {
      const y = index * ITEM_HEIGHT;
      // 这里需要 ref 来滚动，暂时用 onScroll 处理
    }
  };

  return (
    <View style={[styles.container, !enabled && styles.disabled]}>
      <View style={styles.pickerContainer}>
        <View style={styles.selectionIndicator} />
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          snapToInterval={ITEM_HEIGHT}
          decelerationRate="fast"
          onScroll={handleScroll}
          scrollEventThrottle={16}
          contentContainerStyle={styles.contentContainer}
        >
          {/* 顶部空白 */}
          <View style={styles.spacer} />
          
          {/* 时间选项 */}
          {values.map((itemValue) => (
            <View key={itemValue} style={styles.itemContainer}>
              {itemValue === value && (
                <Text style={styles.selectedItemText}>
                  {itemValue.toString().padStart(2, '0')}
                </Text>
              )}
            </View>
          ))}
          
          {/* 底部空白 */}
          <View style={styles.spacer} />
        </ScrollView>
      </View>
      
      {/* 单位标签 */}
      <Text style={[styles.unitText, !enabled && styles.disabledText]}>
        {unit}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginHorizontal: 10,
  },
  pickerContainer: {
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
    width: 60,
    position: 'relative',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    overflow: 'hidden',
  },
  selectionIndicator: {
    position: 'absolute',
    top: ITEM_HEIGHT * 2,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    zIndex: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingVertical: ITEM_HEIGHT * 2,
  },
  itemContainer: {
    height: ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemText: {
    fontSize: 20,
    fontWeight: '500',
    color: '#999',
  },
  selectedItemText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 24,
    textAlign: 'center',
  },
  spacer: {
    height: ITEM_HEIGHT * 2,
  },
  unitText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    fontWeight: '500',
  },
  disabled: {
    opacity: 0.5,
  },
  disabledText: {
    color: '#999',
  },
});
