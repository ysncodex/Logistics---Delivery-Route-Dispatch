import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Stack,
  Divider,
  IconButton,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import type { Shipment } from '../types/shipment';
import { formatMoney, fullName } from '../utils';

export default function ManifestDialog({
  shipment,
  open,
  onClose,
}: {
  shipment: Shipment | null;
  open: boolean;
  onClose: () => void;
}) {
  if (!shipment) return null;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ pr: 7 }}>
        <Stack direction="row" alignItems="center" spacing={1.2}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 2,
              bgcolor: 'primary.light',
              color: 'primary.dark',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Inventory2OutlinedIcon />
          </Box>
          <Box>
            <Typography fontWeight={800}>Parcel manifest</Typography>
            <Typography variant="caption" color="text.secondary">
              {shipment.trackingId} · {shipment.products.length} line items
            </Typography>
          </Box>
        </Stack>
        <IconButton onClick={onClose} aria-label="Close manifest" sx={{ position: 'absolute', right: 14, top: 14 }}>
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Box sx={{ p: 2, bgcolor: '#f7fafb', borderRadius: 2, mb: 2 }}>
          <Typography variant="overline" color="text.secondary" fontWeight={800}>
            RECIPIENT
          </Typography>
          <Typography fontWeight={800}>
            {fullName(shipment.recipient.firstName, shipment.recipient.lastName)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {shipment.recipient.company} · {shipment.recipient.phone}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {shipment.address.street}, {shipment.address.city}, {shipment.address.state} {shipment.address.postalCode}
          </Typography>
        </Box>
        <Stack spacing={1.5}>
          {shipment.products.map((product) => (
            <Stack key={product.id} direction="row" alignItems="center" spacing={1.5}>
              {product.thumbnail ? (
                <Box
                  component="img"
                  src={product.thumbnail}
                  alt={product.title}
                  sx={{ width: 42, height: 42, objectFit: 'cover', borderRadius: 1.5, bgcolor: '#f1f4f5' }}
                />
              ) : (
                <Box sx={{ width: 42, height: 42, borderRadius: 1.5, bgcolor: '#f1f4f5' }} />
              )}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" fontWeight={700} noWrap>
                  {product.title}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Qty {product.quantity} × {formatMoney(product.price)}
                </Typography>
              </Box>
              <Typography variant="body2" fontWeight={800}>
                {formatMoney(product.total)}
              </Typography>
            </Stack>
          ))}
        </Stack>
        <Divider sx={{ my: 2 }} />
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography color="text.secondary" fontWeight={700}>
            Cash on delivery
          </Typography>
          <Typography variant="h6" color="primary.dark">
            {formatMoney(shipment.codAmount)}
          </Typography>
        </Stack>
        {shipment.driverNote && (
          <Box sx={{ mt: 2, p: 1.5, bgcolor: '#fff8ed', borderRadius: 2 }}>
            <Typography variant="caption" fontWeight={800} color="warning.dark">
              DRIVER NOTE
            </Typography>
            <Typography variant="body2">{shipment.driverNote}</Typography>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} variant="contained">
          Done
        </Button>
      </DialogActions>
    </Dialog>
  );
}
