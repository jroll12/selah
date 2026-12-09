import { useEffect, useRef, type ComponentRef, type ReactNode, type RefObject } from 'react';
import {
  AccessibilityInfo,
  findNodeHandle,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';
import { Icon, type IconName } from '@/ui/Icon';
import { IconButton } from '@/ui/IconButton';
import { Txt } from '@/ui/Txt';

/** Anything with an optional DOM focus method (web host elements). */
interface Focusable {
  focus?: () => void;
}

/**
 * Moves screen reader focus (native) or keyboard focus (web) to the node when the modal opens.
 * On close, the web Modal returns focus to the trigger by itself; native platforms restore it
 * to the element that opened the modal.
 */
export function useFocusOnOpen(visible: boolean): RefObject<ComponentRef<typeof View> | null> {
  const ref = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => {
      const node = ref.current;
      if (!node) return;
      if (Platform.OS === 'web') {
        (node as unknown as Focusable).focus?.();
        return;
      }
      const handle = findNodeHandle(node);
      if (handle) AccessibilityInfo.setAccessibilityFocus(handle);
    }, 120);
    return () => clearTimeout(t);
  }, [visible]);
  return ref;
}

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

/** Pill button with an icon, for Save, Print and Share. */
export function ActionButton({
  label,
  icon,
  kind = 'secondary',
  disabled,
  onPress,
  accessibilityLabel,
}: {
  label: string;
  icon: IconName;
  kind?: 'primary' | 'secondary';
  disabled?: boolean;
  onPress(): void;
  accessibilityLabel?: string;
}) {
  const { colors } = useTheme();
  const primary = kind === 'primary';
  const fg = primary ? colors.onPrimary : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        {
          backgroundColor: primary ? colors.primary : colors.surface,
          borderColor: primary ? colors.primary : colors.line,
          opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
        },
      ]}
    >
      <Icon name={icon} size={18} color={fg} />
      <Txt variant="label" style={{ color: fg }}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** Polite status text. Space stays reserved so buttons do not jump when it appears. */
export function StatusLine({ message }: { message: string }) {
  const lastRef = useRef('');
  useEffect(() => {
    // iOS ignores live regions, so announce there. Android and web use the live region below.
    if (message && message !== lastRef.current && Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibility(message);
    }
    lastRef.current = message;
  }, [message]);
  return (
    <View style={styles.status}>
      <Txt
        variant="small"
        color="muted"
        accessibilityRole="status"
        accessibilityLiveRegion="polite"
        style={styles.statusText}
      >
        {message}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { justifyContent: 'center', alignItems: 'center', padding: 20 },
  bottom: { justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(8,12,22,0.62)' },
  action: {
    minHeight: 48,
    paddingHorizontal: 18,
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flexGrow: 1,
  },
  status: { minHeight: 20, justifyContent: 'center' },
  statusText: { textAlign: 'center' },
});
