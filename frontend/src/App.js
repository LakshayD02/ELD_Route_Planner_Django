import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Skeleton from '@mui/material/Skeleton';
import Tooltip from '@mui/material/Tooltip';
import Autocomplete from '@mui/material/Autocomplete';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Divider from '@mui/material/Divider';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import RouteIcon from '@mui/icons-material/Route';
import SpeedIcon from '@mui/icons-material/Speed';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CloseIcon from '@mui/icons-material/Close';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import FlagIcon from '@mui/icons-material/Flag';
import PublicIcon from '@mui/icons-material/Public';
import axios from 'axios';
import MapComponent from './MapComponent';
import EldLogs from './EldLogs';
import { lightTheme, darkTheme } from './theme';

/* ─────────────────────────────────────────────
   Animated Counter Component
   ───────────────────────────────────────────── */
function AnimatedValue({ value, suffix = '', decimals = 0 }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const target = Number(value);
    if (isNaN(target)) return;
    const duration = 800;
    const steps = 30;
    const increment = target / steps;
    let current = 0;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      current += increment;
      if (step >= steps) {
        setDisplay(target);
        clearInterval(timer);
      } else {
        setDisplay(current);
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <span style={{ animation: 'countUp 0.5s ease-out' }}>
      {display.toFixed(decimals)}{suffix}
    </span>
  );
}

/* ─────────────────────────────────────────────
   Loading Skeleton
   ───────────────────────────────────────────── */
function ResultsSkeleton() {
  return (
    <Grid container spacing={3} sx={{ mt: 2 }}>
      {[1, 2, 3, 4].map((i) => (
        <Grid item xs={6} sm={3} key={i}>
          <Skeleton variant="rounded" height={160} sx={{ borderRadius: '16px' }} />
        </Grid>
      ))}
      <Grid item xs={12}>
        <Skeleton variant="rounded" height={420} sx={{ borderRadius: '16px' }} />
      </Grid>
      <Grid item xs={12}>
        <Skeleton variant="rounded" height={240} sx={{ borderRadius: '16px' }} />
      </Grid>
    </Grid>
  );
}

/* ─────────────────────────────────────────────
   Stat Card — equal sizing, consistent padding
   ───────────────────────────────────────────── */
function StatCard({ icon, label, value, suffix, decimals, color, delay }) {
  return (
    <Paper
      className={`stat-card animate-fade-in-up delay-${delay}`}
      sx={{
        p: 3,
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        minHeight: 150,
        position: 'relative',
        overflow: 'hidden',
        border: '1px solid',
        borderColor: 'divider',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-5px)',
          boxShadow: (theme) => theme.palette.mode === 'dark'
            ? '0 12px 30px rgba(0,0,0,0.4)'
            : '0 12px 30px rgba(99, 102, 241, 0.08)',
          borderColor: `${color}55`,
        },
      }}
      role="figure"
      aria-label={`${label}: ${value}${suffix || ''}`}
    >
      {/* Soft background glow */}
      <Box sx={{
        position: 'absolute',
        top: -20,
        right: -20,
        width: 80,
        height: 80,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${color}15 0%, transparent 70%)`,
        zIndex: 0,
      }} />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', zIndex: 1, mb: 2 }}>
        <Typography
          variant="body2"
          color="text.secondary"
          fontWeight={700}
          sx={{ fontSize: '0.75rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}
        >
          {label}
        </Typography>
        <Box sx={{
          width: 38,
          height: 38,
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: `linear-gradient(135deg, ${color}15, ${color}25)`,
          border: '1px solid',
          borderColor: `${color}25`,
          flexShrink: 0,
        }}>
          {React.cloneElement(icon, { sx: { fontSize: 20, color } })}
        </Box>
      </Box>

      <Box sx={{ zIndex: 1, mt: 'auto' }}>
        <Typography
          variant="h3"
          fontWeight="900"
          sx={{
            color: 'text.primary',
            fontSize: { xs: '1.75rem', sm: '2rem' },
            lineHeight: 1.1,
            letterSpacing: '-0.02em',
          }}
        >
          <AnimatedValue value={value} suffix={suffix} decimals={decimals} />
        </Typography>
      </Box>
    </Paper>
  );
}

/* ─────────────────────────────────────────────
   Location Autocomplete Field (Live Geocoding)
   Uses OpenStreetMap Nominatim — free, no API key,
   works for any city/place worldwide.
   ───────────────────────────────────────────── */
function LocationField({ label, placeholder, value, onSelect, icon, id, mode }) {
  const [inputValue, setInputValue] = useState(value || '');
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);

  // Keep input in sync if parent value changes
  useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  const fetchCities = useCallback((query) => {
    if (!query || query.trim().length < 2) {
      setOptions([]);
      return;
    }
    setLoading(true);
    fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=6&dedupe=1&accept-language=en`,
      { headers: { 'Accept': 'application/json' } }
    )
      .then((res) => res.json())
      .then((data) => {
        const results = data
          .filter((item) => item.address)
          .map((item) => {
            const a = item.address;
            const city = a.city || a.town || a.village || a.hamlet || a.county || '';
            const state = a.state || '';
            const country = a.country || '';
            const parts = [city, state, country].filter(Boolean);
            return parts.join(', ');
          })
          .filter((v, i, arr) => v && arr.indexOf(v) === i); // deduplicate
        setOptions(results);
      })
      .catch(() => setOptions([]))
      .finally(() => setLoading(false));
  }, []);

  const handleInputChange = (e, val, reason) => {
    setInputValue(val);
    if (reason === 'input') {
      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => fetchCities(val), 350);
    }
  };

  const handleChange = (e, val) => {
    onSelect(val || '');
  };

  useEffect(() => {
    return () => clearTimeout(debounceRef.current);
  }, []);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: '100%' }}>
      <Typography
        component="label"
        htmlFor={id}
        variant="body2"
        sx={{
          fontWeight: 600,
          color: 'text.secondary',
          fontSize: '0.85rem',
          letterSpacing: '0.01em',
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
        }}
      >
        {label}
        <Box component="span" sx={{ color: 'error.main', ml: 0.25 }}>*</Box>
      </Typography>
      <Autocomplete
        fullWidth
        freeSolo
        options={options}
        value={value}
        inputValue={inputValue}
        onChange={handleChange}
        onInputChange={handleInputChange}
        loading={loading}
        filterOptions={(x) => x}
        getOptionLabel={(opt) => (typeof opt === 'string' ? opt : '')}
        noOptionsText={inputValue.length < 2 ? 'Type to search cities…' : 'No results found'}
        componentsProps={{
          paper: {
            sx: {
              mt: 1,
              borderRadius: '14px',
              boxShadow: mode === 'dark'
                ? '0 16px 48px rgba(0,0,0,0.55)'
                : '0 16px 48px rgba(0,0,0,0.12)',
              border: mode === 'dark'
                ? '1px solid rgba(255,255,255,0.08)'
                : '1px solid rgba(0,0,0,0.06)',
              backdropFilter: 'blur(16px)',
              background: mode === 'dark'
                ? 'rgba(30, 41, 59, 0.95)'
                : 'rgba(255,255,255,0.98)',
              '& .MuiAutocomplete-option': {
                py: 1.25,
                px: 2,
                fontSize: '0.92rem',
                borderRadius: '10px',
                mx: 0.5,
                my: 0.3,
                transition: 'all 0.15s ease',
                '&:hover': {
                  background: mode === 'dark'
                    ? 'rgba(99, 102, 241, 0.15)'
                    : 'rgba(99, 102, 241, 0.07)',
                },
                '&[aria-selected="true"]': {
                  background: mode === 'dark'
                    ? 'rgba(99, 102, 241, 0.25) !important'
                    : 'rgba(99, 102, 241, 0.12) !important',
                  fontWeight: 600,
                },
              },
              '& .MuiAutocomplete-listbox': {
                py: 0.75,
                maxHeight: 300,
              },
              '& .MuiAutocomplete-loading': {
                py: 2,
                color: 'text.secondary',
              },
            },
          },
        }}
        renderOption={(props, option) => (
          <li {...props}>
            <Box display="flex" alignItems="center" gap={1.5}>
              <PublicIcon sx={{ fontSize: 17, color: '#818cf8', opacity: 0.7 }} />
              <Typography variant="body2" sx={{ fontWeight: 500 }}>{option}</Typography>
            </Box>
          </li>
        )}
        renderInput={(params) => (
          <TextField
            {...params}
            fullWidth
            required
            placeholder={placeholder}
            id={id}
            InputProps={{
              ...params.InputProps,
              startAdornment: icon ? (
                <>
                  <InputAdornment position="start" sx={{ ml: 1, mr: 0.5 }}>
                    {icon}
                  </InputAdornment>
                  {params.InputProps?.startAdornment}
                </>
              ) : params.InputProps?.startAdornment,
              endAdornment: (
                <>
                  {loading ? <CircularProgress color="inherit" size={18} sx={{ mr: 1 }} /> : null}
                  {params.InputProps?.endAdornment}
                </>
              ),
            }}
          />
        )}
      />
    </Box>
  );
}

/* ─────────────────────────────────────────────
   Info Dialog
   ───────────────────────────────────────────── */
function InfoDialog({ open, onClose, mode }) {
  const features = [
    'FMCSA HOS-compliant route calculation (70hr/8-day cycle)',
    'Automatic rest stop scheduling per federal regulations',
    'Real-time route mapping with turn-by-turn visualization',
    'DOT-ready daily ELD log generation for each trip day',
    'Fuel stop estimation based on 1,000-mile intervals',
    'Proper 30-minute break enforcement after 8 hours driving',
    '10-hour off-duty / sleeper berth period planning',
  ];

  const steps = [
    { num: '1', title: 'Enter Locations', desc: 'Provide your current, pickup, and dropoff cities along with current cycle hours used.' },
    { num: '2', title: 'Route Calculation', desc: 'The system computes the optimal driving route and total distance via mapping APIs.' },
    { num: '3', title: 'HOS Compliance', desc: 'Daily driving schedules are generated respecting the 11-hr drive / 14-hr window / 70-hr cycle limits.' },
    { num: '4', title: 'ELD Logs', desc: 'View DOT-ready daily log charts showing driving, on-duty, off-duty, and sleeper berth periods.' },
  ];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '20px',
          background: mode === 'dark'
            ? 'linear-gradient(145deg, rgba(30, 41, 59, 0.97), rgba(15, 23, 42, 0.97))'
            : 'linear-gradient(145deg, #ffffff, #f8fafc)',
          backdropFilter: 'blur(20px)',
          border: mode === 'dark'
            ? '1px solid rgba(99, 102, 241, 0.2)'
            : '1px solid rgba(0,0,0,0.08)',
          overflow: 'hidden',
        },
      }}
    >
      {/* Decorative gradient bar */}
      <Box sx={{
        height: 4,
        background: 'linear-gradient(90deg, #6366f1, #8b5cf6, #a855f7, #ec4899)',
      }} />

      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1, pt: 2.5 }}>
        <Box display="flex" alignItems="center" gap={1.5}>
          <Box sx={{
            width: 42,
            height: 42,
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <LocalShippingIcon sx={{ color: '#fff', fontSize: 22 }} />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={800} sx={{
              background: 'linear-gradient(135deg, #6366f1, #a855f7)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontSize: '1.15rem',
            }}>
              TripPlanner ELD
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem', letterSpacing: '0.04em' }}>
              FMCSA Compliant Trip Planner
            </Typography>
          </Box>
        </Box>
        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            borderRadius: '10px',
            width: 36,
            height: 36,
            background: mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 1, px: 3 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.8, fontSize: '0.9rem' }}>
          TripPlanner ELD helps property-carrying truck drivers plan FMCSA-compliant routes
          with automatically generated Electronic Logging Device (ELD) records. Simply enter
          your current location, pickup, and dropoff — the system calculates the optimal route
          while enforcing all Hours of Service (HOS) regulations.
        </Typography>

        {/* How it works */}
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, color: 'primary.main', letterSpacing: '0.02em', textTransform: 'uppercase', fontSize: '0.75rem' }}>
          How It Works
        </Typography>
        <Box sx={{ mb: 3 }}>
          {steps.map((item) => (
            <Box key={item.num} sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'flex-start' }}>
              <Box sx={{
                minWidth: 32,
                height: 32,
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #6366f122, #8b5cf644)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '0.85rem',
                color: '#818cf8',
                flexShrink: 0,
              }}>
                {item.num}
              </Box>
              <Box>
                <Typography variant="body2" fontWeight={700} sx={{ mb: 0.25 }}>{item.title}</Typography>
                <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.6 }}>{item.desc}</Typography>
              </Box>
            </Box>
          ))}
        </Box>

        {/* Key Features */}
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, color: 'primary.main', letterSpacing: '0.02em', textTransform: 'uppercase', fontSize: '0.75rem' }}>
          Key Features
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {features.map((text, i) => (
            <Box key={i} display="flex" alignItems="flex-start" gap={1.25}>
              <CheckCircleOutlinedIcon sx={{ fontSize: 18, color: '#10b981', mt: 0.2, flexShrink: 0 }} />
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.5 }}>{text}</Typography>
            </Box>
          ))}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, pt: 1 }}>
        <Button
          onClick={onClose}
          variant="contained"
          className="gradient-btn"
          sx={{ borderRadius: '12px', px: 5, py: 1.2 }}
        >
          Got It
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/* ═════════════════════════════════════════════
   Main App Component
   ═════════════════════════════════════════════ */
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

function App() {
  const [mode, setMode] = useState(() => {
    const saved = localStorage.getItem('tripplanner-theme');
    return saved || 'dark';
  });

  const theme = useMemo(() => (mode === 'dark' ? darkTheme : lightTheme), [mode]);

  const toggleTheme = useCallback(() => {
    setMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('tripplanner-theme', next);
      return next;
    });
  }, []);

  useEffect(() => {
    document.body.classList.remove('theme-light', 'theme-dark');
    document.body.classList.add(`theme-${mode}`);
  }, [mode]);

  const [form, setForm] = useState({
    current_location: '',
    pickup_location: '',
    dropoff_location: '',
    cycle_used: 0,
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [infoOpen, setInfoOpen] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/calculate/`, form);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please check your inputs and try again.');
    }
    setLoading(false);
  };

  const handleReset = () => {
    setForm({
      current_location: '',
      pickup_location: '',
      dropoff_location: '',
      cycle_used: 0,
    });
    setResult(null);
    setError('');
  };

  const fuelStops = result
    ? Math.max(0, Math.ceil(result.total_distance_miles / 1000) - 1)
    : 0;

  /* ─── Header icon button shared style ─── */
  const headerBtnSx = {
    width: 42,
    height: 42,
    borderRadius: '12px',
    background: mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
    transition: 'all 0.3s ease',
    '&:hover': {
      background: mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
    },
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      {/* ─── Fixed Header ─── */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          background: mode === 'dark'
            ? 'rgba(15, 23, 42, 0.8)'
            : 'rgba(241, 245, 249, 0.85)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
          zIndex: 1200,
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', maxWidth: 'lg', width: '100%', mx: 'auto', px: { xs: 2, sm: 3 } }}>
          {/* Logo group */}
          <Box display="flex" alignItems="center" gap={1.5}>
            <Box sx={{
              width: 38,
              height: 38,
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}>
              <LocalShippingIcon sx={{ color: '#fff', fontSize: 20 }} />
            </Box>
            <Typography
              variant="h6"
              component="span"
              fontWeight="800"
              noWrap
              sx={{
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.01em',
                fontSize: { xs: '1.05rem', sm: '1.25rem' },
                lineHeight: '38px',
              }}
            >
              TripPlanner ELD
            </Typography>
            <Chip
              label="FMCSA"
              size="small"
              sx={{
                fontWeight: 700,
                fontSize: '0.6rem',
                height: 22,
                display: { xs: 'none', sm: 'flex' },
                background: mode === 'dark' ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.1)',
                color: '#818cf8',
                border: '1px solid rgba(99,102,241,0.2)',
              }}
            />
          </Box>

          {/* Action buttons */}
          <Box display="flex" alignItems="center" gap={1.5}>
            <Tooltip title="About TripPlanner ELD">
              <IconButton
                onClick={() => setInfoOpen(true)}
                aria-label="About this app"
                id="btn-info"
                sx={headerBtnSx}
              >
                <InfoOutlinedIcon sx={{ color: mode === 'dark' ? '#818cf8' : '#6366f1', fontSize: 22 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title={mode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
              <IconButton
                onClick={toggleTheme}
                aria-label="Toggle theme"
                sx={{
                  ...headerBtnSx,
                  '&:hover': { ...headerBtnSx['&:hover'], transform: 'rotate(15deg)' },
                }}
              >
                {mode === 'dark'
                  ? <LightModeIcon sx={{ color: '#fbbf24', fontSize: 22 }} />
                  : <DarkModeIcon sx={{ color: '#6366f1', fontSize: 22 }} />
                }
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Spacer */}
      <Toolbar />

      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>

        {/* ─── Hero Section ─── */}
        <Box
          className="animate-fade-in-up"
          sx={{ textAlign: 'center', mb: { xs: 5, md: 8 }, pt: { xs: 2, md: 4 } }}
        >
          <Typography
            variant="h2"
            component="h1"
            sx={{
              fontWeight: 900,
              fontSize: { xs: '2rem', sm: '2.5rem', md: '3.25rem' },
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 40%, #a855f7 70%, #ec4899 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 2,
              lineHeight: 1.2,
            }}
          >
            Plan Your Route,{' '}
            <Box component="span" sx={{ display: { xs: 'block', sm: 'inline' } }}>
              Generate ELD Logs
            </Box>
          </Typography>
          <Typography
            variant="h6"
            color="text.secondary"
            sx={{
              maxWidth: 600,
              mx: 'auto',
              fontWeight: 400,
              lineHeight: 1.6,
              fontSize: { xs: '0.95rem', md: '1.15rem' },
            }}
          >
            FMCSA-compliant trip planning for property-carrying drivers.
            Enter your route details and get DOT-ready daily logs instantly.
          </Typography>
        </Box>

        {/* ─── Input Form Card ─── */}
        <Paper
          className="animate-fade-in-up delay-1"
          elevation={0}
          sx={{
            mb: 6,
            position: 'relative',
            overflow: 'hidden',
            borderRadius: '20px',
            maxWidth: '850px',
            mx: 'auto',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'linear-gradient(90deg, #6366f1, #8b5cf6, #a855f7, #ec4899)',
            },
          }}
        >
          <form onSubmit={handleSubmit} noValidate>
            {/* ── Section: Route Locations ── */}
            <Box sx={{ p: { xs: 3, sm: 4, md: 5 }, pb: { xs: 2, sm: 3 } }}>
              <Box display="flex" alignItems="center" gap={1.5} sx={{ mb: 4 }}>
                <Box sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #6366f122, #6366f144)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <RouteIcon sx={{ fontSize: 20, color: '#818cf8' }} />
                </Box>
                <Box>
                  <Typography variant="h6" fontWeight="700" sx={{ lineHeight: 1.2, fontSize: '1.1rem' }}>
                    Route Locations
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Enter origin, pickup, and delivery points
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5, position: 'relative', pl: { xs: 0, sm: 2 }, pr: { xs: 0, sm: 2 } }}>
                {/* Vertical line indicator */}
                <Box
                  sx={{
                    position: 'absolute',
                    left: { xs: '15px', sm: '31px' },
                    top: '40px',
                    bottom: '40px',
                    width: '2px',
                    borderLeft: '2px dashed',
                    borderColor: 'primary.light',
                    opacity: 0.35,
                    zIndex: 0,
                  }}
                />

                {/* Current Location Row */}
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: { xs: 2, sm: 3 }, position: 'relative', zIndex: 1 }}>
                  <Box sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: (theme) => theme.palette.background.paper,
                    border: '2.5px solid #6366f1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mt: '38px',
                    flexShrink: 0,
                    boxShadow: '0 0 10px rgba(99, 102, 241, 0.15)',
                  }}>
                    <MyLocationIcon sx={{ color: '#6366f1', fontSize: 15 }} />
                  </Box>
                  <Box sx={{ flexGrow: 1 }}>
                    <LocationField
                      label="Current Location"
                      placeholder="Search any city…"
                      value={form.current_location}
                      onSelect={(val) => setForm(prev => ({ ...prev, current_location: val }))}
                      id="field-current-location"
                      mode={mode}
                    />
                  </Box>
                </Box>

                {/* Pickup Location Row */}
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: { xs: 2, sm: 3 }, position: 'relative', zIndex: 1 }}>
                  <Box sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: (theme) => theme.palette.background.paper,
                    border: '2.5px solid #10b981',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mt: '38px',
                    flexShrink: 0,
                    boxShadow: '0 0 10px rgba(16, 185, 129, 0.15)',
                  }}>
                    <LocationOnIcon sx={{ color: '#10b981', fontSize: 15 }} />
                  </Box>
                  <Box sx={{ flexGrow: 1 }}>
                    <LocationField
                      label="Pickup Location"
                      placeholder="Search any city…"
                      value={form.pickup_location}
                      onSelect={(val) => setForm(prev => ({ ...prev, pickup_location: val }))}
                      id="field-pickup-location"
                      mode={mode}
                    />
                  </Box>
                </Box>

                {/* Dropoff Location Row */}
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: { xs: 2, sm: 3 }, position: 'relative', zIndex: 1 }}>
                  <Box sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: (theme) => theme.palette.background.paper,
                    border: '2.5px solid #ef4444',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mt: '38px',
                    flexShrink: 0,
                    boxShadow: '0 0 10px rgba(239, 68, 68, 0.15)',
                  }}>
                    <FlagIcon sx={{ color: '#ef4444', fontSize: 15 }} />
                  </Box>
                  <Box sx={{ flexGrow: 1 }}>
                    <LocationField
                      label="Dropoff Location"
                      placeholder="Search any city…"
                      value={form.dropoff_location}
                      onSelect={(val) => setForm(prev => ({ ...prev, dropoff_location: val }))}
                      id="field-dropoff-location"
                      mode={mode}
                    />
                  </Box>
                </Box>
              </Box>
            </Box>

            <Divider sx={{ opacity: 0.6 }} />

            {/* ── Section: Trip Configuration ── */}
            <Box sx={{ p: { xs: 3, sm: 4, md: 5 }, pt: { xs: 2, sm: 3 } }}>
              <Box display="flex" alignItems="center" gap={1.5} sx={{ mb: 3 }}>
                <Box sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #f59e0b22, #f59e0b44)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <AccessTimeIcon sx={{ fontSize: 20, color: '#f59e0b' }} />
                </Box>
                <Box>
                  <Typography variant="h6" fontWeight="700" sx={{ lineHeight: 1.2, fontSize: '1.1rem' }}>
                    Trip Configuration
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Set your current HOS cycle hours
                  </Typography>
                </Box>
              </Box>

              <Grid container spacing={3} alignItems="flex-start">
                <Grid item xs={12} sm={6} md={4}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: '100%' }}>
                    <Typography
                      component="label"
                      htmlFor="field-cycle-used"
                      variant="body2"
                      sx={{
                        fontWeight: 600,
                        color: 'text.secondary',
                        fontSize: '0.85rem',
                        letterSpacing: '0.01em',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                      }}
                    >
                      Current Cycle Used (hrs)
                      <Box component="span" sx={{ color: 'error.main', ml: 0.25 }}>*</Box>
                    </Typography>
                    <TextField
                      fullWidth
                      type="number"
                      name="cycle_used"
                      value={form.cycle_used}
                      onChange={handleChange}
                      inputProps={{ min: 0, max: 70, step: 0.5 }}
                      required
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start" sx={{ ml: 0.5 }}>
                            <AccessTimeIcon sx={{ color: '#f59e0b' }} />
                          </InputAdornment>
                        ),
                      }}
                      helperText="Hours used in current 70hr/8-day cycle (0–70)"
                      aria-label="Current cycle hours used"
                      id="field-cycle-used"
                    />
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={8} sx={{ display: 'flex', alignItems: 'flex-start', pt: { sm: '28px !important' }, gap: 2 }}>
                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
                    disabled={loading}
                    className="gradient-btn"
                    aria-label="Generate trip plan"
                    id="btn-generate-trip"
                    sx={{
                      py: 1.9,
                      fontSize: '1.05rem',
                      fontWeight: 700,
                      borderRadius: '14px',
                      height: 56,
                      flexGrow: 2,
                    }}
                  >
                    {loading ? (
                      <Box display="flex" alignItems="center" gap={2}>
                        <CircularProgress size={22} color="inherit" />
                        <span>Calculating Route…</span>
                      </Box>
                    ) : (
                      <Box display="flex" alignItems="center" gap={1}>
                        <RouteIcon />
                        <span>Generate Trip Plan</span>
                      </Box>
                    )}
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={handleReset}
                    aria-label="Reset form fields"
                    id="btn-reset-form"
                    sx={{
                      height: 56,
                      borderRadius: '14px',
                      borderColor: mode === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)',
                      color: 'text.primary',
                      fontWeight: 600,
                      px: 4,
                      whiteSpace: 'nowrap',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        borderColor: 'primary.main',
                        backgroundColor: mode === 'dark' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(99, 102, 241, 0.05)',
                      }
                    }}
                  >
                    Reset
                  </Button>
                </Grid>
              </Grid>
            </Box>
          </form>

          {error && (
            <Box sx={{ px: { xs: 3, sm: 4, md: 5 }, pb: 3 }}>
              <Alert severity="error" sx={{ borderRadius: '12px' }} aria-live="polite">
                {error}
              </Alert>
            </Box>
          )}
        </Paper>

        {/* ─── Loading Skeleton ─── */}
        {loading && <ResultsSkeleton />}

        {/* ─── Results Section ─── */}
        {result && !loading && (
          <Box>
            {/* Stat Cards — equal-width grid */}
            <Grid container spacing={3} sx={{ mb: 5 }}>
              {[
                { icon: <RouteIcon />, label: 'Total Distance', value: result.total_distance_miles.toFixed(0), suffix: ' mi', decimals: 0, color: '#6366f1', delay: 1 },
                { icon: <SpeedIcon />, label: 'Driving Time', value: result.total_driving_hours.toFixed(1), suffix: ' hrs', decimals: 1, color: '#10b981', delay: 2 },
                { icon: <LocalGasStationIcon />, label: 'Fuel Stops', value: fuelStops, suffix: '', decimals: 0, color: '#f59e0b', delay: 3 },
                { icon: <CalendarMonthIcon />, label: 'Days Required', value: result.daily_logs.length, suffix: '', decimals: 0, color: '#ec4899', delay: 4 },
              ].map((stat) => (
                <Grid item xs={6} sm={6} md={3} key={stat.label} sx={{ display: 'flex' }}>
                  <StatCard {...stat} />
                </Grid>
              ))}
            </Grid>

            {/* Route Map */}
            <Box className="animate-fade-in-up delay-3" sx={{ mb: 5 }}>
              <Typography variant="h5" fontWeight="700" gutterBottom sx={{ mb: 3 }}>
                <RouteIcon sx={{ mr: 1, verticalAlign: 'middle', color: 'primary.main' }} />
                Route Overview
              </Typography>
              <Paper
                elevation={0}
                sx={{
                  overflow: 'hidden',
                  p: 0,
                  height: { xs: 350, md: 480 },
                }}
              >
                <MapComponent route={result.route} stops={result.stops} isDark={mode === 'dark'} />
              </Paper>
            </Box>

            {/* ELD Logs */}
            <Box className="animate-fade-in-up delay-4">
              <EldLogs logs={result.daily_logs} isDark={mode === 'dark'} />
            </Box>
          </Box>
        )}
      </Container>

      {/* ─── Info Dialog ─── */}
      <InfoDialog open={infoOpen} onClose={() => setInfoOpen(false)} mode={mode} />

      {/* ─── Footer ─── */}
      <Box
        component="footer"
        sx={{
          textAlign: 'center',
          py: 4,
          mt: 8,
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Typography variant="body2" color="text.secondary">
          TripPlanner ELD — FMCSA Compliant • 70hr/8-Day Cycle • Property-Carrying Driver
        </Typography>
      </Box>
    </ThemeProvider>
  );
}

export default App;