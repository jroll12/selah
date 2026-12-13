import { Pressable, StyleSheet, View } from 'react-native';
import { effectiveTab } from '@/game/sheet';
import type { SheetTab } from '@/store/session';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radii } from '@/theme/tokens';
import { tabKeyProps } from '@/ui/tablistKeys';
import { Txt } from '@/ui/Txt';

const TABS: { key: SheetTab; label: string }[] = [
  { key: 'latest', label: 'Latest' },
  { key: 'passage', label: 'Passage' },
  { key: 'reflect', label: 'Reflect' },
];

export interface SheetTabsProps {
  tab: SheetTab;
  complete: boolean;
  onSelect(tab: SheetTab): void;
}

/**
 * Latest, Passage and Reflect as a tablist. The selected tab is filled, bold and underlined,
 * so state never relies on color alone. Reflect is disabled until the drawing is complete and
 * a line of text says so.
 */
export function SheetTabs({ tab, complete, onSelect }: SheetTabsProps) {
  const { colors } = useTheme();
  const current = effectiveTab(tab, complete);
  const enabled = TABS.map((t) => t.key).filter((k) => k !== 'reflect' || complete);
  return (
    <View>
      <View accessibilityRole="tablist" style={styles.row}>
        {TABS.map((t) => {
          const selected = current === t.key;
          const disabled = t.key === 'reflect' && !complete;
          return (
            <Pressable
              key={t.key}
              {...(disabled ? null : tabKeyProps(enabled, t.key, selected, onSelect))}
              accessibilityRole="tab"
              accessibilityLabel={disabled ? 'Reflect, unlocks when you finish' : t.label}
              aria-selected={selected}
              aria-disabled={disabled}
              disabled={disabled}
              onPress={() => onSelect(t.key)}
              style={[
                styles.tab,
                {
                  backgroundColor: selected ? colors.primary : 'transparent',
                  borderColor: selected ? colors.primary : colors.line,
                  opacity: disabled ? 0.6 : 1,
                },
              ]}
            >
              <Txt
                variant="label"
                color={selected ? 'onPrimary' : 'text'}
                style={[selected && { fontFamily: fonts.uiBold }, selected && styles.underline]}
              >
                {t.label}
              </Txt>
            </Pressable>
          );
        })}
      </View>
      {!complete && (
        <Txt variant="small" color="muted" style={styles.note}>
          Reflect unlocks when you finish coloring.
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tab: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  underline: { textDecorationLine: 'underline' },
  note: { marginTop: 6 },
});
