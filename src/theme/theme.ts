import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#176b67', dark: '#0d4947', light: '#e3f4f1', contrastText: '#ffffff' },
    secondary: { main: '#315c87' },
    success: { main: '#16845b' },
    warning: { main: '#b7791f' },
    error: { main: '#c44747' },
    background: { default: '#f4f7f9', paper: '#ffffff' },
    text: { primary: '#1b2b3a', secondary: '#617181' },
    divider: '#e5ebef',
  },
  typography: {
    fontFamily: 'DM Sans, sans-serif',
    h1: { fontFamily: 'Manrope, sans-serif', fontWeight: 800, letterSpacing: '-0.045em' },
    h2: { fontFamily: 'Manrope, sans-serif', fontWeight: 800, letterSpacing: '-0.04em' },
    h3: { fontFamily: 'Manrope, sans-serif', fontWeight: 800, letterSpacing: '-0.035em' },
    h4: { fontFamily: 'Manrope, sans-serif', fontWeight: 800, letterSpacing: '-0.03em' },
    h5: { fontFamily: 'Manrope, sans-serif', fontWeight: 800, letterSpacing: '-0.025em' },
    h6: { fontFamily: 'Manrope, sans-serif', fontWeight: 800, letterSpacing: '-0.02em' },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 9, boxShadow: 'none', minHeight: 38 },
        contained: { boxShadow: 'none', '&:hover': { boxShadow: 'none' } },
      },
    },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: 14 } } },
    MuiCard: { styleOverrides: { root: { border: '1px solid #e7edf0', boxShadow: '0 3px 12px rgba(23,43,58,0.035)' } } },
    MuiTableCell: { styleOverrides: { head: { fontWeight: 800, color: '#506272', backgroundColor: '#f7f9fa', fontSize: '0.72rem', letterSpacing: '0.04em', textTransform: 'uppercase' }, body: { borderColor: '#edf1f3' } } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 9 } } },
  },
});
