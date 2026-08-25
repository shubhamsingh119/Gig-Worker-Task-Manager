import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '../constants/colors';
import { Task, PriorityLevel, TaskCategory } from '../types/task';
import { CustomInput } from './CustomInput';
import { CustomButton } from './CustomButton';
import { DatePickerModal } from './DatePickerModal';
import { 
  getTodayString, 
  getTomorrowString, 
  formatDisplayDate 
} from '../utils/dateUtils';

interface TaskFormModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (taskData: {
    title: string;
    description: string;
    dueDate: string;
    dueTime?: string;
    priority: PriorityLevel;
    category: TaskCategory;
    tags?: string[];
    earnings?: number;
  }) => Promise<void>;
  initialTask?: Task | null;
}

const CATEGORIES: TaskCategory[] = [
  'Work',
  'Personal',
  'Gig Shift',
  'Delivery',
  'Freelance',
  'Study',
  'Habit',
  'Finance',
];

export const TaskFormModal: React.FC<TaskFormModalProps> = ({
  visible,
  onClose,
  onSubmit,
  initialTask,
}) => {
  const isEditing = Boolean(initialTask);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(getTodayString());
  const [dueTime, setDueTime] = useState('12:00');
  const [priority, setPriority] = useState<PriorityLevel>('medium');
  const [category, setCategory] = useState<TaskCategory>('Work');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [earnings, setEarnings] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ title?: string }>({});
  const [isCalendarPickerOpen, setIsCalendarPickerOpen] = useState(false);

  useEffect(() => {
    if (visible) {
      if (initialTask) {
        setTitle(initialTask.title);
        setDescription(initialTask.description || '');
        setDueDate(initialTask.dueDate || getTodayString());
        setDueTime(initialTask.dueTime || '12:00');
        setPriority(initialTask.priority);
        setCategory(initialTask.category || 'Work');
        setTags(initialTask.tags || [initialTask.category || 'Work']);
        setEarnings(initialTask.earnings ? String(initialTask.earnings) : '');
      } else {
        // Reset form for fresh creation
        setTitle('');
        setDescription('');
        setDueDate(getTodayString());
        setDueTime('14:00');
        setPriority('medium');
        setCategory('Work');
        setTags(['Work']);
        setTagInput('');
        setEarnings('');
      }
      setErrors({});
      setIsSubmitting(false);
      setIsCalendarPickerOpen(false);
    }
  }, [visible, initialTask]);

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setErrors({ title: 'Task title is required.' });
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        dueDate,
        dueTime: dueTime.trim() || undefined,
        priority,
        category,
        tags: tags.length > 0 ? tags : [category],
        earnings: earnings ? parseFloat(earnings) || 0 : undefined,
      });
      onClose();
    } catch (err: any) {
      console.error('Task save failed', {
        code: err?.code,
        message: err?.message,
        taskId: initialTask?.id,
      });
      Alert.alert('Error', 'Could not save task. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isCustomDate = dueDate !== getTodayString() && dueDate !== getTomorrowString();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        {/* Background Overlay tap to close */}
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={onClose}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardContainer}
          pointerEvents="box-none"
        >
          {/* Main Sheet Container */}
          <View style={styles.sheetContainer}>
            {/* Header */}
            <View style={styles.sheetHeader}>
              <View style={styles.dragHandle} />
              <View style={styles.titleRow}>
                <Text style={styles.sheetTitle}>
                  {isEditing ? 'Edit Task' : 'Create New Task'}
                </Text>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <Ionicons name="close" size={22} color={Colors.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Scrollable Form Body with smooth scrolling */}
            <ScrollView
              style={styles.scrollContainer}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={true}
              keyboardShouldPersistTaps="handled"
              decelerationRate="normal"
            >
              {/* Title Input */}
              <CustomInput
                label="TASK TITLE *"
                placeholder="e.g. Evening delivery shift / Client deliverable"
                value={title}
                onChangeText={(text) => {
                  setTitle(text);
                  if (errors.title) setErrors({});
                }}
                error={errors.title}
              />

              {/* Description Input */}
              <CustomInput
                label="DESCRIPTION / NOTES"
                placeholder="Add instructions, checklist, addresses or client notes..."
                value={description}
                onChangeText={setDescription}
                multiline
              />

              {/* Due Date Section with "Pick a date" Calendar integration */}
              <View style={styles.section}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionLabel}>DUE DATE</Text>
                  <TouchableOpacity
                    onPress={() => setIsCalendarPickerOpen(true)}
                    style={styles.calendarTextBtn}
                  >
                    <Ionicons name="calendar" size={14} color={Colors.primary} />
                    <Text style={styles.calendarTextBtnLabel}>Open Calendar</Text>
                  </TouchableOpacity>
                </View>

                {/* Quick Date Selectors */}
                <View style={styles.dateSelectorRow}>
                  {/* Today Chip */}
                  <TouchableOpacity
                    onPress={() => setDueDate(getTodayString())}
                    style={[
                      styles.dateChip,
                      dueDate === getTodayString() && styles.dateChipSelected,
                    ]}
                  >
                    <Ionicons
                      name="sunny-outline"
                      size={15}
                      color={dueDate === getTodayString() ? '#FFFFFF' : Colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.dateChipText,
                        dueDate === getTodayString() && styles.dateChipTextSelected,
                      ]}
                    >
                      Today
                    </Text>
                  </TouchableOpacity>

                  {/* Tomorrow Chip */}
                  <TouchableOpacity
                    onPress={() => setDueDate(getTomorrowString())}
                    style={[
                      styles.dateChip,
                      dueDate === getTomorrowString() && styles.dateChipSelected,
                    ]}
                  >
                    <Ionicons
                      name="calendar-outline"
                      size={15}
                      color={dueDate === getTomorrowString() ? '#FFFFFF' : Colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.dateChipText,
                        dueDate === getTomorrowString() && styles.dateChipTextSelected,
                      ]}
                    >
                      Tomorrow
                    </Text>
                  </TouchableOpacity>

                  {/* Pick a Date Chip (Interactive Calendar) */}
                  <TouchableOpacity
                    onPress={() => setIsCalendarPickerOpen(true)}
                    style={[
                      styles.dateChip,
                      styles.pickDateChip,
                      isCustomDate && styles.dateChipSelected,
                    ]}
                  >
                    <Ionicons
                      name="calendar"
                      size={15}
                      color={isCustomDate ? '#FFFFFF' : Colors.primary}
                    />
                    <Text
                      style={[
                        styles.dateChipText,
                        styles.pickDateChipText,
                        isCustomDate && styles.dateChipTextSelected,
                      ]}
                    >
                      {isCustomDate ? formatDisplayDate(dueDate) : 'Pick a Date'}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Active Date Banner */}
                <TouchableOpacity
                  style={styles.selectedDateBanner}
                  onPress={() => setIsCalendarPickerOpen(true)}
                  activeOpacity={0.8}
                >
                  <View style={styles.dateBannerLeft}>
                    <Ionicons name="time-outline" size={18} color={Colors.primary} />
                    <Text style={styles.selectedDateCaption}>
                      Due: <Text style={{ fontWeight: '700', color: Colors.primary }}>{formatDisplayDate(dueDate)}</Text> ({dueDate})
                    </Text>
                  </View>
                  <Text style={styles.changeDateText}>Change</Text>
                </TouchableOpacity>
              </View>

              {/* Priority Selector */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>PRIORITY LEVEL</Text>
                <View style={styles.priorityRow}>
                  {(['low', 'medium', 'high'] as PriorityLevel[]).map((p) => {
                    const isSelected = priority === p;
                    let activeColor = Colors.priorityMedium;
                    if (p === 'low') activeColor = Colors.priorityLow;
                    if (p === 'high') activeColor = Colors.priorityHigh;

                    return (
                      <TouchableOpacity
                        key={p}
                        onPress={() => setPriority(p)}
                        style={[
                          styles.priorityBtn,
                          isSelected && {
                            backgroundColor: activeColor,
                            borderColor: activeColor,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.priorityDot,
                            {
                              backgroundColor: isSelected ? '#FFFFFF' : activeColor,
                            },
                          ]}
                        />
                        <Text
                          style={[
                            styles.priorityBtnText,
                            isSelected && styles.priorityBtnTextSelected,
                          ]}
                        >
                          {p.toUpperCase()}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Category Selector */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>CATEGORY</Text>
                <View style={styles.categoryWrap}>
                  {CATEGORIES.map((cat) => {
                    const isSelected = category === cat;
                    return (
                      <TouchableOpacity
                        key={cat}
                        onPress={() => {
                          setCategory(cat);
                          if (!tags.includes(cat)) {
                            setTags([...tags, cat]);
                          }
                        }}
                        style={[
                          styles.categoryChip,
                          isSelected && styles.categoryChipSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.categoryChipText,
                            isSelected && styles.categoryChipTextSelected,
                          ]}
                        >
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Tags Management */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>TAGS (PILLS)</Text>
                <View style={styles.tagInputRow}>
                  <CustomInput
                    placeholder="Type tag e.g. App, Client, Urgent..."
                    value={tagInput}
                    onChangeText={setTagInput}
                    containerStyle={{ flex: 1, marginBottom: 0 }}
                    returnKeyType="done"
                    onSubmitEditing={handleAddTag}
                  />
                  <TouchableOpacity
                    style={styles.addTagBtn}
                    onPress={handleAddTag}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="add" size={20} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>

                <View style={styles.tagsContainer}>
                  {tags.map((t) => (
                    <View key={t} style={styles.tagBadge}>
                      <Text style={styles.tagBadgeText}>{t}</Text>
                      <TouchableOpacity
                        onPress={() => handleRemoveTag(t)}
                        style={styles.tagRemoveBtn}
                      >
                        <Ionicons name="close" size={12} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>

              {/* Gig Worker Earnings */}
              <CustomInput
                label="ESTIMATED EARNINGS / PAY (OPTIONAL $)"
                placeholder="e.g. 75"
                value={earnings}
                onChangeText={setEarnings}
                keyboardType="numeric"
              />
            </ScrollView>

            {/* Fixed Footer Actions at bottom of sheet */}
            <View style={styles.footerActions}>
              <CustomButton
                title="Cancel"
                variant="outline"
                size="md"
                onPress={onClose}
                style={{ flex: 1, marginRight: 10 }}
              />
              <CustomButton
                title={isEditing ? 'Save Changes' : 'Create Task'}
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                onPress={handleSave}
                style={{ flex: 2 }}
              />
            </View>
          </View>
        </KeyboardAvoidingView>

        {/* Interactive Calendar Date Picker Modal */}
        <DatePickerModal
          visible={isCalendarPickerOpen}
          selectedDate={dueDate}
          onSelectDate={(newDate) => setDueDate(newDate)}
          onClose={() => setIsCalendarPickerOpen(false)}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  keyboardContainer: {
    justifyContent: 'flex-end',
    maxHeight: '92%',
  },
  sheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '100%',
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 12,
  },
  sheetHeader: {
    alignItems: 'center',
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F8',
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5E2',
    marginBottom: 10,
  },
  titleRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  closeBtn: {
    padding: 4,
  },
  scrollContainer: {
    maxHeight: 480,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  section: {
    marginBottom: 18,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sectionLabel: {
    fontSize: Typography.fontSize.xs,
    fontWeight: '700',
    color: Colors.textTertiary,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  calendarTextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  calendarTextBtnLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.primary,
    fontWeight: '700',
  },
  dateSelectorRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  dateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 16,
    backgroundColor: '#F3F5FA',
    borderWidth: 1,
    borderColor: '#E8ECF5',
  },
  pickDateChip: {
    backgroundColor: Colors.primarySoft,
    borderColor: '#D8D4FD',
  },
  dateChipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  dateChipText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  pickDateChipText: {
    color: Colors.primary,
    fontWeight: '700',
  },
  dateChipTextSelected: {
    color: '#FFFFFF',
  },
  selectedDateBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8F9FE',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#EAEFF8',
  },
  dateBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  selectedDateCaption: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
  },
  changeDateText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: '700',
    color: Colors.primary,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 10,
  },
  priorityBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 16,
    backgroundColor: '#F3F5FA',
    borderWidth: 1.5,
    borderColor: '#E8ECF5',
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  priorityBtnText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  priorityBtnTextSelected: {
    color: '#FFFFFF',
  },
  categoryWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F3F5FA',
    borderWidth: 1,
    borderColor: '#E8ECF5',
  },
  categoryChipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryChipText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  categoryChipTextSelected: {
    color: '#FFFFFF',
  },
  tagInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  addTagBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
    marginRight: 4,
  },
  tagRemoveBtn: {
    padding: 2,
  },
  footerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F2F8',
  },
});
