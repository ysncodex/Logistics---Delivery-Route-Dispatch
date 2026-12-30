import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import SpeedRoundedIcon from '@mui/icons-material/SpeedRounded';
import SyncAltRoundedIcon from '@mui/icons-material/SyncAltRounded';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { setSession } from '../features/auth/authSlice';
import {
  ADMIN_DEMO_PASSWORD,
  ADMIN_EMAIL,
  DRIVER_DEMO_PASSWORD,
  DRIVER_EMAIL,
  signIn,
} from '../services/authService';
import { hasFirebaseConfig } from '../services/firebase';

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentUser = useAppSelector((state) => state.auth.user);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'admin' | 'user' | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);

  const fillDemo = (role: 'admin' | 'user') => {
    setSelectedRole(role);
    setEmail(role === 'admin' ? ADMIN_EMAIL : DRIVER_EMAIL);
    setPassword(role === 'admin' ? ADMIN_DEMO_PASSWORD : DRIVER_DEMO_PASSWORD);
    setError('');
  };

  useEffect(() => {
    const role = searchParams.get('role');
    if (role === 'admin') fillDemo('admin');
    if (role === 'user') fillDemo('user');
  }, [searchParams]);

  useEffect(() => {
    if (currentUser) navigate(currentUser.role === 'admin' ? '/admin' : '/workspace', { replace: true });
  }, [currentUser, navigate]);

  const emailInvalid = touched && (!email.trim() || !/^\S+@\S+\.\S+$/.test(email));
  const passwordInvalid = touched && password.length > 0 && password.length < 6;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    setError('');
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const user = await signIn(email, password);
      dispatch(setSession(user));
      navigate(user.role === 'admin' ? '/admin' : '/workspace', { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to sign in. Please try again.';
      setError(
        message.includes('auth/invalid-credential') || message.includes('auth/invalid-login-credentials')
          ? 'Email or password is incorrect. Use the Fill Demo Credentials buttons below.'
          : message.replace('Firebase: ', '').replace(/ \(auth\/[^)]+\)\.?/g, '.'),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', bgcolor: '#f3f7f8' }}>
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          width: '48%',
          minHeight: '100vh',
          p: { md: 5, lg: 7 },
          flexDirection: 'column',
          justifyContent: 'space-between',
          color: '#fff',
          position: 'relative',
          overflow: 'hidden',
          background:
            'radial-gradient(circle at 84% 10%, rgba(53,178,155,.25), transparent 32%), radial-gradient(circle at 12% 90%, rgba(60,117,151,.35), transparent 34%), linear-gradient(145deg,#0d2233 0%,#123a45 58%,#14564f 100%)',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            opacity: 0.13,
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.2) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'linear-gradient(130deg, black, transparent 78%)',
          }}
        />
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar variant="rounded" sx={{ width: 45, height: 45, bgcolor: 'rgba(92,217,191,.18)', color: '#75e2ca' }}>
              <LocalShippingRoundedIcon />
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontFamily: 'Manrope', fontWeight: 800, lineHeight: 1.05 }}>
                DispatchFlow
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,.55)', letterSpacing: '.14em', fontSize: 9, fontWeight: 800 }}>
                ABSS LOGISTICS CONSOLE
              </Typography>
            </Box>
          </Stack>
        </Box>
        <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 560, py: 5 }}>
          <Typography variant="overline" sx={{ color: '#79dfcb', fontWeight: 800, letterSpacing: '.16em' }}>
            LAST-MILE DELIVERY CONTROL
          </Typography>
          <Typography variant="h2" sx={{ fontSize: { md: 42, lg: 52 }, lineHeight: 1.12, mt: 1.2 }}>
            Every parcel.
            <br />
            Every route.
            <br />
            <Box component="span" sx={{ color: '#76ddc8' }}>
              In sync.
            </Box>
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,.72)', fontSize: 16, lineHeight: 1.75, mt: 2.5, maxWidth: 470 }}>
            A unified operational console for dispatch managers and delivery drivers to assign incoming parcels, sequence last-mile routes, and track COD execution in real time.
          </Typography>
          <Stack spacing={2.2} sx={{ mt: 5 }}>
            {[
              {
                icon: <SyncAltRoundedIcon />,
                title: 'Live Redux synchronization',
                copy: 'Normalized RTK Entity Adapter state persisted to localStorage with instant cross-role & cross-tab updates.',
              },
              {
                icon: <SpeedRoundedIcon />,
                title: 'Built for high-density operations',
                copy: 'Sticky-column master register, drag-and-drop dispatch lanes, expandable manifests, and COD tracking.',
              },
              {
                icon: <ShieldOutlinedIcon />,
                title: 'Strict role-based access control',
                copy: 'Dedicated guarded views for Dispatch Manager (/admin) and Delivery Driver (/workspace).',
              },
            ].map((item) => (
              <Stack key={item.title} direction="row" spacing={1.7} alignItems="flex-start">
                <Avatar sx={{ width: 38, height: 38, bgcolor: 'rgba(255,255,255,.1)', color: '#82e2ce' }}>
                  {item.icon}
                </Avatar>
                <Box>
                  <Typography fontWeight={800}>{item.title}</Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,.64)', mt: 0.25 }}>
                    {item.copy}
                  </Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        </Box>
        <Typography variant="caption" sx={{ position: 'relative', zIndex: 1, color: 'rgba(255,255,255,.42)', letterSpacing: '.09em' }}>
          ABSS FRONTEND DEVELOPER TAKE-HOME ASSESSMENT · 2026
        </Typography>
      </Box>

      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', px: { xs: 2, sm: 4 }, py: 5 }}>
        <Box sx={{ width: '100%', maxWidth: 465 }}>
          {isMobile && (
            <Stack direction="row" alignItems="center" spacing={1.2} sx={{ mb: 3, justifyContent: 'center' }}>
              <Avatar variant="rounded" sx={{ bgcolor: 'primary.main' }}>
                <LocalShippingRoundedIcon />
              </Avatar>
              <Typography variant="h6" fontWeight={800}>
                DispatchFlow
              </Typography>
            </Stack>
          )}
          <Card sx={{ border: '1px solid #e4ebee', boxShadow: '0 20px 60px rgba(22,49,64,.09)' }}>
            <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                <Typography variant="overline" color="primary.main" fontWeight={800} letterSpacing=".13em">
                  ROLE AUTHENTICATION
                </Typography>
                <Chip
                  size="small"
                  color={hasFirebaseConfig ? 'success' : 'info'}
                  variant="outlined"
                  label={hasFirebaseConfig ? 'Firebase Auth Active' : 'Local Demo Mode'}
                  sx={{ fontWeight: 700, fontSize: 11, height: 22 }}
                />
              </Stack>
              <Typography variant="h4" sx={{ fontSize: 28 }}>
                Sign in to dispatch
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.6, mb: 2.5 }}>
                Authenticate with your operational role or use the one-click demo credential helpers below.
              </Typography>

              {error && (
                <Alert severity="error" sx={{ mb: 2.2 }}>
                  {error}
                </Alert>
              )}

              <Box component="form" onSubmit={submit} noValidate>
                <Stack spacing={2}>
                  <TextField
                    fullWidth
                    label="Email address"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setSelectedRole(null);
                    }}
                    onBlur={() => setTouched(true)}
                    error={emailInvalid}
                    helperText={emailInvalid ? 'Enter a valid email address (e.g., admin@dispatch.demo)' : ' '}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailOutlinedIcon fontSize="small" color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    onBlur={() => setTouched(true)}
                    error={passwordInvalid}
                    helperText={passwordInvalid ? 'Password must contain at least 6 characters' : ' '}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlinedIcon fontSize="small" color="action" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            onClick={() => setShowPassword((prev) => !prev)}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOffOutlinedIcon fontSize="small" /> : <VisibilityOutlinedIcon fontSize="small" />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                  <Button
                    fullWidth
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={loading}
                    sx={{ py: 1.35, mt: 0.2 }}
                  >
                    {loading ? (
                      <Stack direction="row" spacing={1.2} alignItems="center">
                        <CircularProgress size={20} color="inherit" />
                        <span>Authenticating…</span>
                      </Stack>
                    ) : (
                      'Continue to workspace'
                    )}
                  </Button>
                </Stack>
              </Box>

              <Divider sx={{ my: 2.5 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>
                  ONE-CLICK DEMO CREDENTIALS
                </Typography>
              </Divider>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.2}>
                <Button
                  onClick={() => fillDemo('admin')}
                  fullWidth
                  variant={selectedRole === 'admin' ? 'contained' : 'outlined'}
                  color={selectedRole === 'admin' ? 'primary' : 'inherit'}
                  startIcon={<AdminPanelSettingsOutlinedIcon />}
                  sx={{
                    py: 1.15,
                    borderColor: selectedRole === 'admin' ? 'primary.main' : '#dfe7ea',
                    color: selectedRole === 'admin' ? '#fff' : '#263c4b',
                  }}
                >
                  Fill Admin credentials
                </Button>
                <Button
                  onClick={() => fillDemo('user')}
                  fullWidth
                  variant={selectedRole === 'user' ? 'contained' : 'outlined'}
                  color={selectedRole === 'user' ? 'primary' : 'inherit'}
                  startIcon={<RouteOutlinedIcon />}
                  sx={{
                    py: 1.15,
                    borderColor: selectedRole === 'user' ? 'primary.main' : '#dfe7ea',
                    color: selectedRole === 'user' ? '#fff' : '#263c4b',
                  }}
                >
                  Fill Driver credentials
                </Button>
              </Stack>

              <Box
                sx={{
                  mt: 2,
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: '#f7fafb',
                  border: '1px solid #e6eef2',
                  fontSize: 12,
                }}
              >
                <Stack spacing={0.6}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" fontWeight={700} color="text.primary">
                      Admin (/admin)
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                      {ADMIN_EMAIL} · {ADMIN_DEMO_PASSWORD}
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" fontWeight={700} color="text.primary">
                      Driver (/workspace)
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                      {DRIVER_EMAIL} · {DRIVER_DEMO_PASSWORD}
                    </Typography>
                  </Stack>
                </Stack>
              </Box>
            </CardContent>
          </Card>
          <Typography variant="caption" color="text.disabled" display="block" textAlign="center" sx={{ mt: 2.2 }}>
            Protected route guards automatically route Admin to /admin and Driver to /workspace
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
