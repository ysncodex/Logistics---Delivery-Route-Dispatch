import { Box, Chip } from '@mui/material';
import type { ShipmentPriority } from '../types/shipment';

const config: Record<
  ShipmentPriority,
  { bg: string; border: string; text: string; dot: string }
> = {
  Standard: { bg: '#f4f7f9', border: '#d8e1e8', text: '#3e5263', dot: '#718096' },
  Express: { bg: '#fff8eb', border: '#f5d491', text: '#975a16', dot: '#d69e2e' },
  Fragile: { bg: '#fff2f2', border: '#f5bcbc', text: '#9b2c2c', dot: '#e53e3e' },
};

export default function PriorityChip({ priority }: { priority: ShipmentPriority }) {
  const style = config[priority];
  return (
    <Chip
      size="small"
      variant="outlined"
      icon={
        <Box
          component="span"
          sx={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            bgcolor: style.dot,
            ml: '6px !important',
            mr: '-2px !important',
          }}
        />
      }
      label={priority}
      sx={{
        fontWeight: 700,
        fontSize: '0.73rem',
        height: 24,
        borderRadius: 1.5,
        bgcolor: style.bg,
        borderColor: style.border,
        color: style.text,
      }}
    />
  );
}
