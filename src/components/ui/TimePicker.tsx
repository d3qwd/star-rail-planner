import { View, Text, Pressable, StyleSheet, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '@/stores/uiStore';
import { Button } from '@/components/ui/Button';

interface TimePickerProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (hours: number, minutes: number) => void;
  initialHours?: number;
  initialMinutes?: number;
  mode?: 'time' | 'datetime';
  title?: string;
}

export function TimePicker({ visible, onClose, onConfirm, initialHours = 8, initialMinutes = 0, mode = 'time', title = '選擇時間' }: TimePickerProps) {
  const { themeColors } = useUIStore();
  const [hours, setHours] = useState(initialHours);
  const [minutes, setMinutes] = useState(initialMinutes);
  const [amPm, setAmPm] = useState<'AM' | 'PM'>('AM');

  useEffect(() => {
    if (visible) {
      setHours(initialHours);
      setMinutes(initialMinutes);
      if (initialHours >= 12) {
        setAmPm('PM');
        setHours(initialHours > 12 ? initialHours - 12 : 12);
      } else {
        setAmPm('AM');
        setHours(initialHours === 0 ? 12 : initialHours);
      }
    }
  }, [visible, initialHours, initialMinutes]);

  const handleConfirm = () => {
    let finalHours = hours;
    if (mode === 'time') {
      if (amPm === 'PM' && hours !== 12) finalHours += 12;
      if (amPm === 'AM' && hours === 12) finalHours = 0;
    }
    onConfirm(finalHours, minutes);
    onClose();
  };

  const renderNumberPicker = (label: string, value: number, max: number, onChange: (v: number) => void, min = 0) => (
    <View style={styles.pickerColumn}>
      <Text style={styles.pickerLabel}>{label}</Text>
      <View style={styles.pickerWheel}>
        <Pressable onPress={() => onChange((value - 1 + max + 1) % (max + 1))} style={styles.pickerBtn}>
          <Ionicons name="chevron-up" size={24} color={themeColors.textMuted} />
        </Pressable>
        <Text style={styles.pickerValue}>{value.toString().padStart(2, '0')}</Text>
        <Pressable onPress={() => onChange((value + 1) % (max + 1))} style={styles.pickerBtn}>
          <Ionicons name="chevron-down" size={24} color={themeColors.textMuted} />
        </Pressable>
      </View>
    </View>
  );

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <Pressable onPress={onClose} style={styles.overlay} />
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{title}</Text>
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close-outline" size={24} color={themeColors.textMuted} />
          </Pressable>
        </View>

        <View style={styles.pickerContainer}>
          {renderNumberPicker('時', hours, mode === 'time' ? 12 : 23, setHours, mode === 'time' ? 1 : 0)}
          <View style={styles.pickerSeparator}>
            <Text style={styles.separatorText}>:</Text>
          </View>
          <View style={styles.pickerColumn}>
            <Text style={styles.pickerLabel}>分</Text>
            <View style={styles.pickerWheel}>
              <Pressable onPress={() => setMinutes((minutes - 5 + 60) % 60)} style={styles.pickerBtn}>
                <Ionicons name="chevron-up" size={24} color={themeColors.textMuted} />
              </Pressable>
              <Text style={styles.pickerValue}>{minutes.toString().padStart(2, '0')}</Text>
              <Pressable onPress={() => setMinutes((minutes + 5) % 60)} style={styles.pickerBtn}>
                <Ionicons name="chevron-down" size={24} color={themeColors.textMuted} />
              </Pressable>
            </View>
          </View>
          {mode === 'time' && (
            <View style={styles.pickerColumn}>
              <Text style={styles.pickerLabel}>&nbsp;</Text>
              <View style={styles.pickerWheel}>
                <Pressable onPress={() => setAmPm('AM')} style={styles.pickerBtn}>
                  <Ionicons name="chevron-up" size={24} color={themeColors.textMuted} />
                </Pressable>
                <Text style={[styles.pickerValue, { fontSize: 16 }]}>{amPm}</Text>
                <Pressable onPress={() => setAmPm('PM')} style={styles.pickerBtn}>
                  <Ionicons name="chevron-down" size={24} color={themeColors.textMuted} />
                </Pressable>
              </View>
            </View>
          )}
        </View>

        <View style={styles.modalActions}>
          <Button variant="ghost" onPress={onClose} fullWidth style={{ marginRight: 8 }}>
            取消
          </Button>
          <Button variant="primary" onPress={handleConfirm} fullWidth>
            確定
          </Button>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#0A0E17',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderTopColor: '#2A3448',
    paddingBottom: 32,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2A3448',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'title',
  },
  closeBtn: {
    padding: 8,
  },
  pickerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  pickerColumn: {
    alignItems: 'center',
  },
  pickerLabel: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'ui',
    opacity: 0.5,
    marginBottom: 8,
  },
  pickerWheel: {
    alignItems: 'center',
    gap: 12,
  },
  pickerBtn: {
    padding: 8,
  },
  pickerValue: {
    fontSize: 32,
    fontWeight: '700',
    fontFamily: 'mono',
    fontVariant: ['tabular-nums'],
    minWidth: 50,
    textAlign: 'center',
  },
  pickerSeparator: {
    marginHorizontal: 4,
  },
  separatorText: {
    fontSize: 32,
    fontWeight: '700',
    fontFamily: 'mono',
  },
  modalActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 8,
  },
});

import { useState, useEffect } from 'react';