import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Button } from '@/ui/Button';
import { Txt } from '@/ui/Txt';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';

export interface DevMenuProps {
  visible: boolean;
  meterOn: boolean;
  onClose(): void;
  onFillAllButFive(): void;
  onReset(): void;
  onToggleMeter(): void;
}

/** Testing tools. Hidden in production builds (see flags.ts). */
export function DevMenu({
  visible,
  meterOn,
  onClose,
  onFillAllButFive,
  onReset,
  onToggleMeter,
}: DevMenuProps) {
  const { colors } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        style={styles.scrim}
        onPress={onClose}
        accessibilityLabel="Close dev menu"
        accessibilityRole="button"
      />
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        <Txt variant="heading">Dev menu</Txt>
        <Txt variant="small" color="muted">
          Not shown in production builds.
        </Txt>
        <Button label="Fill all but the last 5 areas" onPress={onFillAllButFive} />
        <Button
          label={meterOn ? 'Hide frame meter' : 'Show frame meter'}
          kind="secondary"
          onPress={onToggleMeter}
        />
        <Button label="Reset this drawing" kind="secondary" onPress={onReset} />
        <Button label="Close" kind="text" onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.4)' },
  card: {
    position: 'absolute',
    left: 20,
    right: 20,
    top: '25%',
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
});
