import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { ModalShell } from '@/ui/ModalShell';
import { Txt } from '@/ui/Txt';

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
    <ModalShell visible={visible} onClose={onClose} align="center">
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
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
});
