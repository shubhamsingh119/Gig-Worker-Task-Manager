import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '../constants/colors';
import { CustomButton } from './CustomButton';
import { toDateString, formatDisplayDate, getTodayString } from '../utils/dateUtils';

interface DatePickerModalProps {
  visible: boolean;
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (dateStr: string) => void;
  onClose: () => void;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const DAYS_OF_WEEK = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const DatePickerModal: React.FC<DatePickerModalProps> = ({
  visible,
  selectedDate,
  onSelectDate,
  onClose,
}) => {
  // Parse initial selected date or default to current date
  const parseDate = (dStr: string): Date => {
    if (!dStr) return new Date();
    const parts = dStr.split('-');
    if (parts.length === 3) {
      return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    }
    return new Date();
  };

  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(() => parseDate(selectedDate));
  const [tempDate, setTempDate] = useState<string>(selectedDate || getTodayString());

  React.useEffect(() => {
    if (visible) {
      setTempDate(selectedDate || getTodayString());
      setCurrentMonthDate(parseDate(selectedDate || getTodayString()));
    }
  }, [visible, selectedDate]);

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();

  const handlePrevMonth = () => {
    setCurrentMonthDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  // Generate calendar grid
  const generateDays = () => {
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const days = [];

    // Empty padding slots for days before 1st of the month
    for (let i = 0; i < firstDayIndex; i++) {
      days.push({ dayNumber: 0, dateString: '' });
    }

    // Days of current month
    for (let d = 1; d <= totalDays; d++) {
      const monthStr = String(month + 1).padStart(2, '0');
      const dayStr = String(d).padStart(2, '0');
      const dateStr = `${year}-${monthStr}-${dayStr}`;
      days.push({
        dayNumber: d,
        dateString: dateStr,
        isToday: dateStr === getTodayString(),
        isSelected: dateStr === tempDate,
      });
    }

    return days;
  };

  const handleConfirm = () => {
    onSelectDate(tempDate);
    onClose();
  };

  const daysGrid = generateDays();

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        {/* Background dismissal touchable */}
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={onClose}
        />

        {/* Modal Dialog Card */}
        <View style={styles.cardContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Select Due Date</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Month & Year Navigator */}
          <View style={styles.navigatorRow}>
            <TouchableOpacity
              onPress={handlePrevMonth}
              style={styles.navArrowBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-back" size={20} color={Colors.primary} />
            </TouchableOpacity>

            <Text style={styles.monthYearText}>
              {MONTH_NAMES[month]} {year}
            </Text>

            <TouchableOpacity
              onPress={handleNextMonth}
              style={styles.navArrowBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-forward" size={20} color={Colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Day of Week Header */}
          <View style={styles.dayOfWeekRow}>
            {DAYS_OF_WEEK.map((d, index) => (
              <Text
                key={`${d}-${index}`}
                style={[
                  styles.dayOfWeekText,
                  (index === 0 || index === 6) && styles.weekendText,
                ]}
              >
                {d}
              </Text>
            ))}
          </View>

          {/* Calendar Day Grid */}
          <View style={styles.gridContainer}>
            {daysGrid.map((item, idx) => {
              if (item.dayNumber === 0) {
                return <View key={`empty-${idx}`} style={styles.dayCellEmpty} />;
              }

              return (
                <TouchableOpacity
                  key={item.dateString}
                  style={[
                    styles.dayCell,
                    item.isSelected && styles.dayCellSelected,
                    item.isToday && !item.isSelected && styles.dayCellToday,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => setTempDate(item.dateString)}
                >
                  <Text
                    style={[
                      styles.dayText,
                      item.isSelected && styles.dayTextSelected,
                      item.isToday && !item.isSelected && styles.dayTextToday,
                    ]}
                  >
                    {item.dayNumber}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Selected Date Summary */}
          <View style={styles.selectedBanner}>
            <Ionicons name="calendar-outline" size={16} color={Colors.primary} />
            <Text style={styles.selectedBannerText}>
              Chosen: <Text style={{ fontWeight: '700', color: Colors.primary }}>{formatDisplayDate(tempDate)}</Text> ({tempDate})
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.footerRow}>
            <TouchableOpacity
              style={styles.todayBtn}
              onPress={() => {
                const today = getTodayString();
                setTempDate(today);
                setCurrentMonthDate(parseDate(today));
              }}
            >
              <Text style={styles.todayBtnText}>Today</Text>
            </TouchableOpacity>

            <View style={styles.actionBtnGroup}>
              <CustomButton
                title="Cancel"
                variant="outline"
                size="sm"
                onPress={onClose}
                style={{ minWidth: 80, marginRight: 8 }}
              />
              <CustomButton
                title="Set Date"
                variant="primary"
                size="sm"
                onPress={handleConfirm}
                style={{ minWidth: 100 }}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  cardContainer: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  headerTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  closeBtn: {
    padding: 4,
  },
  navigatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 6,
  },
  navArrowBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthYearText: {
    fontSize: Typography.fontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  dayOfWeekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  dayOfWeekText: {
    width: 38,
    textAlign: 'center',
    fontSize: Typography.fontSize.xs,
    fontWeight: '700',
    color: Colors.textTertiary,
  },
  weekendText: {
    color: '#FF9A3D',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    marginBottom: 16,
  },
  dayCellEmpty: {
    width: `${100 / 7}%`,
    height: 38,
  },
  dayCell: {
    width: `${100 / 7}%`,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    marginVertical: 2,
  },
  dayCellToday: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySoft,
  },
  dayCellSelected: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
    elevation: 3,
  },
  dayText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  dayTextToday: {
    color: Colors.primary,
    fontWeight: '700',
  },
  dayTextSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  selectedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FE',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 16,
    gap: 6,
  },
  selectedBannerText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F2F8',
  },
  todayBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  todayBtnText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: '700',
    color: Colors.primary,
  },
  actionBtnGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
