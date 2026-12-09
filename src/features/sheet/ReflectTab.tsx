import { useEffect, useRef, type ComponentRef } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextStyle,
} from 'react-native';
import { hasAnyReflection } from '@/game/shareText';
import { useProgress } from '@/store/progress';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radii, type } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Txt } from '@/ui/Txt';
import { focusRef } from './focus';

/**
 * Observe, Apply, Pray. Free writing only: no highlighting or formatting tools. Apply and Pray
 * sit behind an "Add a line" toggle. Everything is optional and saved per passage as you type.
 */
export function ReflectTab({ passageId }: { passageId: string }) {
  const { colors } = useTheme();
  const reflection = useProgress((s) => s.byPassage[passageId]?.reflection);
  const modal = useSession((s) => s.modal);
  const shareLink = useRef<ComponentRef<typeof View>>(null);
  const prevModal = useRef(modal);

  // The share preview closes back onto the link that opened it.
  useEffect(() => {
    if (prevModal.current === 'share' && modal === 'none') {
      const t = setTimeout(() => focusRef(shareLink), 150);
      prevModal.current = modal;
      return () => clearTimeout(t);
    }
    prevModal.current = modal;
  }, [modal]);

  if (!reflection) return null;
  const set = useProgress.getState().setReflection;

  const inputStyle: StyleProp<TextStyle> = [
    styles.input,
    { color: colors.text, borderColor: colors.line, backgroundColor: colors.bg },
  ];

  return (
    <View>
      <View style={styles.titleRow}>
        <Txt variant="label" accessibilityRole="header">
          Observe
        </Txt>
        <Txt variant="small" color="muted">
          All optional
        </Txt>
      </View>
      <Txt variant="small" color="muted" style={styles.hint}>
        What do you notice? Write as much or as little as you like.
      </Txt>
      <TextInput
        accessibilityLabel="Observe"
        multiline
        textAlignVertical="top"
        value={reflection.observe}
        onChangeText={(t) => set(passageId, { observe: t })}
        placeholder="Your thoughts"
        placeholderTextColor={colors.muted}
        style={[inputStyle, styles.tall]}
      />

      <OptionalField
        title="Apply"
        placeholder="One thing for today?"
        open={reflection.applyOpen}
        value={reflection.apply}
        onToggle={() => set(passageId, { applyOpen: !reflection.applyOpen })}
        onChange={(t) => set(passageId, { apply: t })}
        inputStyle={inputStyle}
      />
      <OptionalField
        title="Pray"
        placeholder="Say it in your own words."
        open={reflection.prayOpen}
        value={reflection.pray}
        onToggle={() => set(passageId, { prayOpen: !reflection.prayOpen })}
        onChange={(t) => set(passageId, { pray: t })}
        inputStyle={inputStyle}
      />

      {hasAnyReflection(reflection) && (
        <View ref={shareLink} style={styles.share}>
          <Button
            kind="text"
            label="Share my reflection"
            onPress={() => useSession.getState().setModal('share')}
          />
        </View>
      )}
    </View>
  );
}

interface OptionalFieldProps {
  title: string;
  placeholder: string;
  open: boolean;
  value: string;
  onToggle(): void;
  onChange(text: string): void;
  inputStyle: StyleProp<TextStyle>;
}

function OptionalField({
  title,
  placeholder,
  open,
  value,
  onToggle,
  onChange,
  inputStyle,
}: OptionalFieldProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.section, { borderTopColor: colors.line }]}>
      <View style={styles.titleRow}>
        <Txt variant="label" accessibilityRole="header">
          {title}
        </Txt>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={open ? `Hide ${title} line` : `Add a line to ${title}`}
          accessibilityState={{ expanded: open }}
          onPress={onToggle}
          style={styles.toggle}
        >
          <Txt variant="label" color="text" style={styles.toggleText}>
            {open ? 'Hide' : 'Add a line'}
          </Txt>
        </Pressable>
      </View>
      {open && (
        <TextInput
          accessibilityLabel={title}
          multiline
          textAlignVertical="top"
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          style={[inputStyle, styles.short]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  hint: { marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontFamily: fonts.ui,
    fontSize: type.body,
    lineHeight: type.body * 1.4,
  },
  tall: { minHeight: 120 },
  short: { minHeight: 84 },
  section: { marginTop: 12, borderTopWidth: 1 },
  toggle: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  toggleText: { textDecorationLine: 'underline' },
  share: { marginTop: 12, alignItems: 'flex-start' },
});
