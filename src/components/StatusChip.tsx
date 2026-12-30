import { Box, Chip } from '@mui/material';
import type { ShipmentStatus } from '../types/shipment';

const styles: Record<
  ShipmentStatus,
  { bg: string; border: string; text: string; dot: string; label: string }
> = {
  Unassigned: {
    bg: '#f3f6f8',
    border: '#d6dfe6',
    text: '#4a5c6b',
    dot: '#7c8f9e',
    label: 'Unassigned',
  },
  'Out for Delivery': {
    bg: '#ebf5ff',
    border: '#b8daff',
    text: '#17568b',
    dot: '#2176bd',
    label: 'Out for Delivery',
  },
  Delivered: {
    bg: '#e9f9f1',
    border: '#a9e5c8',
    text: '#126443',
    dot: '#16845b',
    label: 'Delivered',
  },
  Failed: {
    bg: '#fff0f0',
    border: '#f4b8b8',
    text: '#9f2a2a',
    dot: '#d14343',
    label: 'Failed',
  },
};

export default function StatusChip({
  status,
  size = 'small',
}: {
  status: ShipmentStatus;
  size?: 'small' | 'medium';
}) {
  const config = styles[status];
  return (
    <Chip
      label={config.label}
      size={size}
      icon={
        <Box
          component="span"
          sx={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            bgcolor: config.dot,
            ml: '7px !important',
            mr: '-2px !important',
          }}
        />
      }
      sx={{
        fontWeight: 800,
        fontSize: size === 'small' ? '0.73rem' : '0.78rem',
        height: size === 'small' ? 24 : 28,
        borderRadius: 1.5,
        bgcolor: config.bg,
        border: `1px solid ${config.border}`,
        color: config.text,
        '& .MuiChip-label': { px: 1 },
      }}
    />
  );
}
