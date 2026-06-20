import { createTheme } from '@mui/material/styles';

const sharedTypography = {
  fontFamily: '"Inter", "Roboto", "Helvetica Neue", "Arial", sans-serif',
  h1: { fontWeight: 800, letterSpacing: '-0.02em' },
  h2: { fontWeight: 700, letterSpacing: '-0.01em' },
  h3: { fontWeight: 700 },
  h4: { fontWeight: 600 },
  h5: { fontWeight: 600 },
  h6: { fontWeight: 600 },
  button: { fontWeight: 600, textTransform: 'none' },
};

const sharedComponents = {
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: '12px',
        padding: '12px 28px',
        fontSize: '1rem',
        textTransform: 'none',
        fontWeight: 600,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  MuiPaper: {
    styleOverrides: {
      root: {
        borderRadius: '16px',
        backgroundImage: 'none',
      },
    },
  },
  MuiTextField: {
    styleOverrides: {
      root: {
        '& .MuiOutlinedInput-root': {
          borderRadius: '14px',
          height: '56px',
          fontSize: '1rem',
          fontWeight: 500,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '& .MuiOutlinedInput-notchedOutline': {
            borderWidth: '1.5px',
            borderColor: 'rgba(0, 0, 0, 0.08)',
          },
          '&:hover': {
            boxShadow: '0 4px 12px rgba(99, 102, 241, 0.05)',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(99, 102, 241, 0.35)',
          },
          '&.Mui-focused': {
            boxShadow: '0 0 0 4px rgba(99, 102, 241, 0.12)',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#6366f1',
            borderWidth: '2px',
          },
        },
      },
    },
  },
  MuiAlert: {
    styleOverrides: {
      root: {
        borderRadius: '12px',
      },
    },
  },
};

export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#6366f1',
      light: '#818cf8',
      dark: '#4f46e5',
    },
    secondary: {
      main: '#8b5cf6',
      light: '#a78bfa',
      dark: '#7c3aed',
    },
    background: {
      default: '#f1f5f9',
      paper: '#ffffff',
    },
    text: {
      primary: '#1e293b',
      secondary: '#64748b',
    },
    success: { main: '#10b981', light: '#34d399' },
    warning: { main: '#f59e0b', light: '#fbbf24' },
    error: { main: '#ef4444', light: '#f87171' },
    info: { main: '#3b82f6', light: '#60a5fa' },
    divider: 'rgba(0,0,0,0.08)',
  },
  typography: sharedTypography,
  shape: { borderRadius: 12 },
  components: {
    ...sharedComponents,
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: '14px',
            height: '56px',
            fontSize: '1rem',
            fontWeight: 500,
            backgroundColor: '#f8fafc',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            '& .MuiOutlinedInput-notchedOutline': {
              borderWidth: '1.5px',
              borderColor: 'rgba(0, 0, 0, 0.06)',
            },
            '&:hover': {
              backgroundColor: '#ffffff',
              boxShadow: '0 4px 12px rgba(99, 102, 241, 0.06)',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: 'rgba(99, 102, 241, 0.3)',
            },
            '&.Mui-focused': {
              backgroundColor: '#ffffff',
              boxShadow: '0 0 0 4px rgba(99, 102, 241, 0.15)',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: '#6366f1',
              borderWidth: '2px',
            },
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: '16px',
          backgroundImage: 'none',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        },
      },
    },
  },
});

export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#818cf8',
      light: '#a5b4fc',
      dark: '#6366f1',
    },
    secondary: {
      main: '#a78bfa',
      light: '#c4b5fd',
      dark: '#8b5cf6',
    },
    background: {
      default: '#0f172a',
      paper: '#1e293b',
    },
    text: {
      primary: '#f1f5f9',
      secondary: '#94a3b8',
    },
    success: { main: '#34d399', light: '#6ee7b7' },
    warning: { main: '#fbbf24', light: '#fde68a' },
    error: { main: '#f87171', light: '#fca5a5' },
    info: { main: '#60a5fa', light: '#93c5fd' },
    divider: 'rgba(255,255,255,0.06)',
  },
  typography: sharedTypography,
  shape: { borderRadius: 12 },
  components: {
    ...sharedComponents,
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: '14px',
            height: '56px',
            fontSize: '1rem',
            fontWeight: 500,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            '& .MuiOutlinedInput-notchedOutline': {
              borderWidth: '1.5px',
              borderColor: 'rgba(255, 255, 255, 0.06)',
            },
            '&:hover': {
              backgroundColor: 'rgba(30, 41, 59, 0.8)',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.25)',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: 'rgba(129, 140, 248, 0.35)',
            },
            '&.Mui-focused': {
              backgroundColor: 'rgba(30, 41, 59, 0.95)',
              boxShadow: '0 0 0 4px rgba(129, 140, 248, 0.2)',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: '#818cf8',
              borderWidth: '2px',
            },
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: '16px',
          backgroundImage: 'none',
          backgroundColor: 'rgba(30, 41, 59, 0.7)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        },
      },
    },
  },
});

// Activity colors for ELD logs - used across components
export const ACTIVITY_COLORS = {
  DRIVING: { main: '#10b981', label: 'Driving', emoji: '🟢' },
  ON_DUTY: { main: '#f59e0b', label: 'On Duty', emoji: '🟡' },
  OFF_DUTY: { main: '#ef4444', label: 'Off Duty', emoji: '🔴' },
  SLEEPER: { main: '#3b82f6', label: 'Sleeper Berth', emoji: '🔵' },
};
