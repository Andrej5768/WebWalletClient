import { createTheme, type CSSVariablesResolver, type MantineColorsTuple } from '@mantine/core';

// Cobalt accent: shade 6 is the light theme accent (#0D52A8), shade 5 the dark theme one (#2F6FC9).
const cobalt: MantineColorsTuple = [
  '#eaf1fb',
  '#d0e0f5',
  '#a3c2eb',
  '#73a2e0',
  '#4b87d6',
  '#2f6fc9',
  '#0d52a8',
  '#0b4689',
  '#093a70',
  '#072d57',
];

// Near-black neutrals (the owner found the Darcula grays too gray, 2026-12-31); shade 7 is the page background.
const dark: MantineColorsTuple = [
  '#e6e6e6',
  '#c9c9c9',
  '#ababab',
  '#959595',
  '#45474c',
  '#2b2d30',
  '#222326',
  '#0e0e10',
  '#0a0a0b',
  '#060607',
];

export const theme = createTheme({
  primaryColor: 'cobalt',
  primaryShade: { light: 6, dark: 5 },
  colors: { cobalt, dark },
  fontFamily: "'Fixel Text', system-ui, sans-serif",
  fontFamilyMonospace: "'IBM Plex Mono', ui-monospace, monospace",
  headings: { fontFamily: "'Fixel Display', 'Fixel Text', system-ui, sans-serif", fontWeight: '600' },
  defaultRadius: 'sm',
  radius: { xs: '4px', sm: '6px', md: '8px', lg: '10px', xl: '12px' },
  fontSizes: { xs: '12px', sm: '13px', md: '14px', lg: '16px', xl: '20px' },
  cursorType: 'pointer',
  // Drawers, modals and skeletons stay still for people who asked the system for less motion
  respectReducedMotion: true,
  components: {
    // Tags and statuses are written as the words are, not in capitals
    Badge: { styles: { label: { textTransform: 'none' } } },
  },
});

export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  // Mantine's own secondary, error and tinted-badge colours are too pale for text (3:1); these reach 4.5:1 on every
  // surface of the theme they belong to.
  light: {
    '--mantine-color-body': '#fafafa',
    '--mantine-color-default-border': '#d4d4d8',
    '--mantine-color-dimmed': 'var(--ww-muted)',
    '--mantine-color-placeholder': 'var(--ww-faint)',
    '--mantine-color-error': 'var(--ww-expense)',
    '--mantine-color-red-text': 'var(--ww-expense)',
    '--mantine-color-red-light-color': '#a61e1e',
    '--mantine-color-green-light-color': '#1b6430',
    '--mantine-color-orange-light-color': '#8a4a00',
    '--mantine-color-yellow-light-color': '#7a4e0e',
  },
  dark: {
    '--mantine-color-body': '#0e0e10',
    '--mantine-color-text': '#e6e6e6',
    '--mantine-color-default': '#18191b',
    '--mantine-color-default-border': '#45474c',
    '--mantine-color-dimmed': 'var(--ww-muted)',
    '--mantine-color-placeholder': 'var(--ww-faint)',
    '--mantine-color-error': 'var(--ww-expense)',
    '--mantine-color-red-text': 'var(--ww-expense)',
    '--mantine-color-anchor': 'var(--ww-accent-text)',
    '--mantine-color-cobalt-text': 'var(--ww-accent-text)',
    '--mantine-color-cobalt-light-color': 'var(--ww-accent-text)',
  },
});
