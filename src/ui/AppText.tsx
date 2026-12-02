import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, typography } from './theme';

type Variant = 'body' | 'bodyLarge' | 'title' | 'headline' | 'caption' | 'numeric';

export type AppTextProps = TextProps & {
  variant?: Variant;
  muted?: boolean;
};

export function AppText({ variant = 'body', muted, style, ...rest }: AppTextProps) {
  return <Text style={[styles.base, styles[variant], muted && styles.muted, style]} {...rest} />;
}

const styles = StyleSheet.create({
  base: { color: colors.text, fontSize: typography.body },
  body: { fontSize: typography.body, lineHeight: 24 },
  bodyLarge: { fontSize: typography.bodyLarge, lineHeight: 26 },
  title: { fontSize: typography.title, fontWeight: '600', lineHeight: 28 },
  headline: { fontSize: typography.headline, fontWeight: '700', lineHeight: 34 },
  caption: { fontSize: typography.caption, lineHeight: 20 },
  numeric: { fontSize: typography.numeric, fontWeight: '700', fontVariant: ['tabular-nums'] },
  muted: { color: colors.textMuted },
});
