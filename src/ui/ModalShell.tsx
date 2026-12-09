import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon } from './Icon';
import { IconButton } from './IconButton';

/** Transparent modal with a dim scrim. No entrance animation under reduced motion. */
export function ModalShell({
  visible,
  onClose,
  align,
  children,
}: {
  visible: boolean;
  onClose(): void;
  align: 'center' | 'bottom';
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduced ? 'none' : 'fade'}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={[styles.root, align === 'bottom' ? styles.bottom : styles.center]}>
        {/* Tapping the scrim closes. The Close button is the accessible way to do the same. */}
        <Pressable
          style={styles.scrim}
          onPress={onClose}
          accessible={false}
          importantForAccessibility="no"
        />
        {children}
      </View>
    </Modal>
  );
}

/** The X in the corner of a modal. */
export function CloseButton({ onPress, style }: { onPress(): void; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return (
    <IconButton accessibilityLabel="Close" onPress={onPress} style={style as ViewStyle}>
      <Icon name="close" color={colors.text} />
    </IconButton>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { justifyContent: 'center', alignItems: 'center', padding: 20 },
  bottom: { justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(8,12,22,0.62)' },
});
