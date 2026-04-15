export const palette = {
  slate600: '#57626F',
  white: '#FFFFFF',
  rose050: '#FFEAF1',
  cloud050: '#EFF2F7',
  black: '#000000',
  violet700: '#4E11A4',
  violet600: '#6115CD',
  violet500: '#9747FF',
  cloud300: '#B6BEC8',
  violet200: '#D5C9FF',
  slate800: '#323A43',
  slate700: '#404954',
  sky200: '#ACC0D7',
  gray300: '#DDDDDD',
  ink900: '#111416',
  violet800: '#3A0D7B',
  violet400: '#8A38F5',
  gray350: '#D4D4D4',
  gray400: '#DCDCDD',
  cloud100: '#E6E9EF',
  pink500: '#FF2B75',
  gray500: '#A4AAB0',
  pink700: '#BD1D55',
  violet300: '#C0A1EB',
  gray450: '#C3CAD1',
  pink650: '#D82463',
  pink600: '#DE2465',
  violet100: '#DFD0F5',
  cloud075: '#E8ECEF',
  pink550: '#EA276B',
  gray050: '#F3F3F3',
  pink200: '#FF9ABD',
  pink150: '#FFBAD2',
  white10: 'rgba(255, 255, 255, 0.1)',
} as const;

export const colors = {
  background: palette.cloud050,
  surface: palette.white,
  surfaceMuted: palette.gray050,
  surfaceSoft: palette.cloud075,
  textPrimary: palette.ink900,
  textSecondary: palette.slate600,
  textMuted: palette.gray500,
  icon: palette.slate600,
  iconMuted: palette.gray500,
  border: palette.cloud100,
  borderStrong: palette.gray400,
  primary: palette.violet600,
  primaryHover: palette.violet700,
  primaryPressed: palette.violet800,
  primaryMuted: palette.violet200,
  primarySoft: palette.violet100,
  primaryAccent: palette.violet500,
  like: palette.pink500,
  likeHover: palette.pink550,
  likePressed: palette.pink700,
  likeSoft: palette.rose050,
  likeMuted: palette.pink150,
  actionHover: palette.cloud100,
  actionPressed: palette.gray400,
  actionDisabled: palette.cloud075,
  actionDisabledText: palette.gray450,
  skeleton: palette.cloud075,
  overlay: 'rgba(17, 20, 22, 0.58)',
  shadow: palette.slate800,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const radius = {
  md: 14,
  lg: 18,
  xl: 24,
  full: 999,
} as const;

export const fontFamilies = {
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semiBold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
} as const;

export const typography = {
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 18,
    lineHeight: 26,
  },
  subtitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 18,
    lineHeight: 24,
  },
  body: {
    fontFamily: fontFamilies.medium,
    fontSize: 15,
    lineHeight: 20,
  },
  bodyStrong: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    lineHeight: 22,
  },
  caption: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
  },
  button: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 20,
  },
} as const;

export const shadows = {
  card: {
    elevation: 3,
    shadowColor: colors.shadow,
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.08,
    shadowRadius: 18,
  },
} as const;
