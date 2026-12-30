import { useState, type ReactNode } from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  Button,
  Avatar,
  Stack,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
} from '@mui/material';
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { setSession } from '../features/auth/authSlice';
import { selectDriverMetrics } from '../features/shipments/shipmentsSlice';
import { signOutCurrentUser } from '../services/authService';

export default function AppShell({ children }: { children: ReactNode }) {
  const user = useAppSelector((state) => state.auth.user);
  const metrics = useAppSelector(selectDriverMetrics);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const isAdmin = user?.role === 'admin';

  const logout = async () => {
    setAnchorEl(null);
    await signOutCurrentUser();
    dispatch(setSession(null));
    navigate('/login', { replace: true });
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', flexDirection: 'column' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: '#0f2435',
          color: '#fff',
          borderBottom: '1px solid rgba(255,255,255,.09)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <Toolbar sx={{ minHeight: '68px !important', px: { xs: 2, md: 4 }, gap: 1.5 }}>
          <Stack direction="row" alignItems="center" spacing={1.4} sx={{ flex: 1, minWidth: 0 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2.2,
                display: 'grid',
                placeItems: 'center',
                bgcolor: 'rgba(65,196,172,.18)',
                color: '#63d7bf',
                border: '1px solid rgba(99,215,191,.24)',
                flexShrink: 0,
              }}
            >
              <LocalShippingRoundedIcon />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography
                  sx={{
                    fontFamily: 'Manrope',
                    fontWeight: 800,
                    lineHeight: 1.1,
                    letterSpacing: '-.03em',
                    fontSize: '1.05rem',
                  }}
                >
                  DispatchFlow
                </Typography>
                <Chip
                  size="small"
                  label={`${metrics.assignedStops} queued`}
                  sx={{
                    display: { xs: 'none', md: 'inline-flex' },
                    height: 20,
                    fontSize: 10,
                    fontWeight: 800,
                    bgcolor: 'rgba(255,255,255,.08)',
                    color: 'rgba(255,255,255,.78)',
                  }}
                />
              </Stack>
              <Typography
                variant="caption"
                sx={{
                  color: 'rgba(255,255,255,.55)',
                  letterSpacing: '.08em',
                  fontSize: 9.5,
                  fontWeight: 700,
                  display: 'block',
                }}
              >
                ABSS LOGISTICS & ROUTE CONSOLE
              </Typography>
            </Box>
          </Stack>

          {user && (
            <Stack direction="row" alignItems="center" spacing={{ xs: 0.8, sm: 1.4 }}>
              <Chip
                icon={isAdmin ? <AdminPanelSettingsOutlinedIcon /> : <RouteOutlinedIcon />}
                label={isAdmin ? 'Admin · Dispatch Manager' : 'Driver · Route Workspace'}
                size="small"
                sx={{
                  display: { xs: 'none', sm: 'flex' },
                  color: '#c9eee7',
                  bgcolor: 'rgba(57,174,152,.16)',
                  border: '1px solid rgba(117,220,198,.22)',
                  fontWeight: 700,
                  '& .MuiChip-icon': { color: '#83d7c5' },
                }}
              />

              <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{
                  pl: { sm: 1.2 },
                  borderLeft: { sm: '1px solid rgba(255,255,255,.12)' },
                }}
              >
                <Avatar
                  sx={{
                    width: 34,
                    height: 34,
                    bgcolor: isAdmin ? '#d0e9e4' : '#d8e8f8',
                    color: isAdmin ? '#14534f' : '#1b4b7a',
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                >
                  {isAdmin ? 'DM' : 'DR'}
                </Avatar>
                <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                  <Typography variant="body2" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                    {user.displayName}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,.55)', display: 'block', lineHeight: 1.1 }}>
                    {user.email}
                  </Typography>
                </Box>
                <Tooltip title="Account options">
                  <IconButton
                    onClick={(event) => setAnchorEl(event.currentTarget)}
                    size="small"
                    aria-label="Account menu"
                    sx={{ color: '#d9e8ed', display: { xs: 'inline-flex', sm: 'none' } }}
                  >
                    <KeyboardArrowDownRoundedIcon />
                  </IconButton>
                </Tooltip>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={() => setAnchorEl(null)}
                  transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                  anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                >
                  <MenuItem onClick={logout} sx={{ color: 'error.main', fontWeight: 700 }}>
                    <LogoutRoundedIcon fontSize="small" sx={{ mr: 1.2 }} />
                    Logout
                  </MenuItem>
                </Menu>
                <Button
                  color="inherit"
                  variant="outlined"
                  size="small"
                  startIcon={<LogoutRoundedIcon />}
                  onClick={logout}
                  sx={{
                    borderColor: 'rgba(255,255,255,.22)',
                    ml: 0.5,
                    '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,.08)' },
                  }}
                >
                  Logout
                </Button>
              </Stack>
            </Stack>
          )}
        </Toolbar>
      </AppBar>
      <Box component="main" sx={{ flex: 1, width: '100%', maxWidth: 1600, mx: 'auto', px: { xs: 2, sm: 3, lg: 4 }, py: { xs: 2.5, md: 3.5 } }}>
        {children}
      </Box>
      <Box
        component="footer"
        sx={{
          width: '100%',
          maxWidth: 1600,
          mx: 'auto',
          px: { xs: 2, sm: 4 },
          pb: 3,
          pt: 1,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 1,
          justifyContent: 'space-between',
          color: 'text.disabled',
          fontSize: 11,
        }}
      >
        <span>DISPATCHFLOW · LAST-MILE OPERATIONS CONSOLE</span>
        <span>React + MUI + Redux Toolkit + Firebase Auth + DummyJSON</span>
      </Box>
    </Box>
  );
}
