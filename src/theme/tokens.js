export const ACCENT_COLORS = {
  blue: '#2AABEE',
  teal: '#0088CC',
  green: '#34A853',
  purple: '#8E5BF5',
  coral: '#E55A6B',
};

export const TEXT_SCALE_OPTIONS = {
  small: { label: 'Small', scale: 0.92 },
  medium: { label: 'Medium', scale: 1 },
  large: { label: 'Large', scale: 1.14 },
};

export function createTheme({ mode = 'light', accentKey = 'blue', textSizeKey = 'medium' } = {}) {
  const isDark = mode === 'dark';
  const accent = ACCENT_COLORS[accentKey] || ACCENT_COLORS.blue;
  const textScale = (TEXT_SCALE_OPTIONS[textSizeKey] || TEXT_SCALE_OPTIONS.medium).scale;

  const palette = isDark
    ? {
        background: '#17212B',
        surface: '#232F3D',
        surfaceElevated: '#2B394A',
        textPrimary: '#FFFFFF',
        textSecondary: '#8A9BA8',
        border: '#2E3D4E',
        incomingBubble: '#182533',
        outgoingBubble: '#2B5278',
        danger: '#E55A6B',
        badgeBg: '#2AABEE',
      }
    : {
        background: '#FFFFFF',
        surface: '#F4F4F5',
        surfaceElevated: '#FFFFFF',
        textPrimary: '#111827',
        textSecondary: '#6B7280',
        border: '#E5E7EB',
        incomingBubble: '#F1F3F5',
        outgoingBubble: '#EFFDDE',
        danger: '#D93848',
        badgeBg: '#31B545',
      };

  return {
    mode,
    isDark,
    accent,
    textScale,
    colors: {
      ...palette,
      primary: accent,
    },
    spacing: {
      xs: 4,
      sm: 8,
      md: 12,
      lg: 16,
      xl: 24,
    },
    radius: {
      sm: 8,
      md: 12,
      lg: 16,
      pill: 999,
    },
    fontSize: {
      caption: Math.round(12 * textScale),
      body: Math.round(15 * textScale),
      subtitle: Math.round(16 * textScale),
      title: Math.round(19 * textScale),
      hero: Math.round(24 * textScale),
    },
  };
}
