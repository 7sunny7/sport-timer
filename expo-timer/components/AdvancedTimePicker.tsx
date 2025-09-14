import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';

interface AdvancedTimePickerProps {
  totalSeconds: number;
  onTimeChange: (totalSeconds: number) => void;
  enabled: boolean;
}

const { height: screenHeight } = Dimensions.get('window');
// 更紧凑的条目高度，确保三组选择器可同屏显示
const ITEM_HEIGHT = screenHeight <= 700 ? 28 : screenHeight <= 800 ? 32 : 36;
const VISIBLE_ITEMS = 3; // 显示3个项目，中间为选中项

export default function AdvancedTimePicker({
  totalSeconds,
  onTimeChange,
  enabled,
}: AdvancedTimePickerProps) {
  const hoursRef = useRef<ScrollView>(null);
  const minutesRef = useRef<ScrollView>(null);
  const secondsRef = useRef<ScrollView>(null);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const handleHoursChange = (newHours: number) => {
    const newTotalSeconds = newHours * 3600 + minutes * 60 + seconds;
    onTimeChange(newTotalSeconds);
  };

  const handleMinutesChange = (newMinutes: number) => {
    const newTotalSeconds = hours * 3600 + newMinutes * 60 + seconds;
    onTimeChange(newTotalSeconds);
  };

  const handleSecondsChange = (newSeconds: number) => {
    const newTotalSeconds = hours * 3600 + minutes * 60 + newSeconds;
    onTimeChange(newTotalSeconds);
  };

  useEffect(() => {
    // 滚动到当前值，让选中值在中央
    if (hoursRef.current) {
      hoursRef.current.scrollTo({ y: hours * ITEM_HEIGHT, animated: false });
    }
    if (minutesRef.current) {
      minutesRef.current.scrollTo({ y: minutes * ITEM_HEIGHT, animated: false });
    }
    if (secondsRef.current) {
      secondsRef.current.scrollTo({ y: seconds * ITEM_HEIGHT, animated: false });
    }
  }, [totalSeconds]);

  const renderTimeColumn = (
    ref: React.RefObject<ScrollView | null>,
    value: number,
    maxValue: number,
    onValueChange: (value: number) => void,
    unit: string
  ) => {
    const values = Array.from({ length: maxValue + 1 }, (_, i) => i);

    return (
      <View style={styles.columnContainer}>
        <View style={styles.pickerContainer}>
          <ScrollView
            ref={ref}
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            snapToInterval={ITEM_HEIGHT}
            decelerationRate="fast"
            scrollEventThrottle={16}
            contentContainerStyle={styles.contentContainer}
            onScroll={(event) => {
              const y = event.nativeEvent.contentOffset.y;
              const index = Math.round(y / ITEM_HEIGHT);
              const newValue = values[index];
              if (newValue !== undefined && newValue !== value) {
                onValueChange(newValue);
              }
            }}
            onMomentumScrollEnd={(event) => {
              const y = event.nativeEvent.contentOffset.y;
              const index = Math.round(y / ITEM_HEIGHT);
              const newValue = values[index];
              if (newValue !== undefined) {
                onValueChange(newValue);
              }
            }}
          >
            <View style={styles.spacer} />
            {values.map((itemValue) => (
              <View key={itemValue} style={styles.itemContainer}>
                <Text style={styles.itemText}>
                  {itemValue.toString().padStart(2, '0')}
                </Text>
              </View>
            ))}
            <View style={styles.spacer} />
          </ScrollView>
          
          {/* 选中值显示层 - 不阻挡触摸事件 */}
          <View style={styles.selectionOverlay} pointerEvents="none">
            <Text style={styles.selectedValueText}>
              {value.toString().padStart(2, '0')}
            </Text>
          </View>
        </View>
        {/* <Text style={[styles.unitText, !enabled && styles.disabledText]}>
          {unit}
        </Text> */}
      </View>
    );
  };

  return (
    <View style={[styles.container, !enabled && styles.disabled]}>
      <View style={styles.timePickerRow}>
        {renderTimeColumn(
          hoursRef,
          hours,
          23,
          handleHoursChange,
          'hr'
        )}
        <Text style={styles.separator}>:</Text>
        {renderTimeColumn(
          minutesRef,
          minutes,
          59,
          handleMinutesChange,
          'min'
        )}
        <Text style={styles.separator}>:</Text>
        {renderTimeColumn(
          secondsRef,
          seconds,
          59,
          handleSecondsChange,
          'sec'
        )}
      </View>
      
      {/* 显示当前选择的总时间 */}
      {/* <Text style={[styles.totalTimeText, !enabled && styles.disabledText]}>
        Total: {hours.toString().padStart(2, '0')}:{minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
      </Text> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 2,
  },
  timePickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  columnContainer: {
    alignItems: 'center',
    marginHorizontal: 4,
  },
  pickerContainer: {
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
    width: 54,
    position: 'relative',
    backgroundColor: '#f5f5f5',
    borderRadius: 6,
    overflow: 'hidden',
  },
  selectionOverlay: {
    position: 'absolute',
    top: ITEM_HEIGHT,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    zIndex: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedValueText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 20,
    textAlign: 'center',
  },
  scrollView: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
    zIndex: 1,
  },
  contentContainer: {
    paddingVertical: 0,
  },
  itemContainer: {
    height: ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemText: {
    fontSize: 14,
    fontWeight: '500',
    color: 'transparent', // 隐藏未选中的值
  },
  selectedItemText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 18,
    textAlign: 'center',
  },
  spacer: {
    height: ITEM_HEIGHT,
  },
  separator: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 6,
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
  totalTimeText: {
    fontSize: 16,
    color: '#333',
    marginTop: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
});
