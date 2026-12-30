import { useMemo, useState, type ReactNode } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Collapse,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  LinearProgress,
  Paper,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded';
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
import UndoRoundedIcon from '@mui/icons-material/UndoRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import {
  fetchSeedShipments,
  markDelivered,
  reopenStop,
  reorderDriverRoute,
  saveFailureNote,
  selectAllShipments,
  selectDriverMetrics,
  selectDriverShipments,
  selectShipmentSeedError,
  selectShipmentSeedStatus,
} from '../features/shipments/shipmentsSlice';
import { DEMO_DRIVER_ID } from '../services/authService';
import type { Shipment } from '../types/shipment';
import { formatMoney, fullName } from '../utils';
import StatusChip from '../components/StatusChip';
import PriorityChip from '../components/PriorityChip';
import AppShell from '../components/AppShell';

const FAILURE_PRESETS = [
  'Customer unavailable at address',
  'Recipient requested reschedule',
  'COD cash not ready upon arrival',
  'Address or gate access restricted',
];

function RouteStop({
  shipment,
  index,
  totalStops,
  expanded,
  onExpand,
  onDeliver,
  onFail,
  onReopen,
  onMoveUp,
  onMoveDown,
}: {
  shipment: Shipment;
  index: number;
  totalStops: number;
  expanded: boolean;
  onExpand: () => void;
  onDeliver: () => void;
  onFail: () => void;
  onReopen: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: shipment.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.38 : 1,
    zIndex: isDragging ? 2 : 'auto',
  };
  const delivered = shipment.status === 'Delivered';
  const failed = shipment.status === 'Failed';
  const totalUnits = shipment.products.reduce((sum, item) => sum + item.quantity, 0);
  const fullAddress = `${shipment.address.street}, ${shipment.address.city}, ${shipment.address.state} ${shipment.address.postalCode}`;

  return (
    <Card
      ref={setNodeRef}
      style={style}
      sx={{
        overflow: 'visible',
        borderColor: delivered ? '#b7e4d0' : failed ? '#f3c2c2' : 'divider',
        bgcolor: delivered ? '#f9fefb' : failed ? '#fffafa' : '#fff',
        transition: 'border-color .15s ease, box-shadow .15s ease',
        '&:hover': {
          boxShadow: '0 6px 18px rgba(17, 43, 60, 0.06)',
        },
      }}
    >
      <Box
        {...attributes}
        {...listeners}
        sx={{
          p: { xs: 1.5, md: 2 },
          display: 'flex',
          alignItems: 'center',
          gap: { xs: 1.1, md: 1.7 },
          cursor: 'grab',
          '&:active': { cursor: 'grabbing' },
          touchAction: 'none',
        }}
      >
        <Tooltip title="Drag vertically to reorder route stop">
          <Box sx={{ display: 'grid', placeItems: 'center', color: 'text.disabled' }}>
            <DragIndicatorRoundedIcon />
          </Box>
        </Tooltip>

        <Avatar
          sx={{
            width: 36,
            height: 36,
            bgcolor: delivered ? '#d6f3e5' : failed ? '#fde2e2' : '#e1f2ef',
            color: delivered ? '#146c47' : failed ? '#9b2c2c' : 'primary.dark',
            fontWeight: 800,
            fontSize: 13,
            flexShrink: 0,
          }}
        >
          {String(index + 1).padStart(2, '0')}
        </Avatar>

        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={{ xs: 0.4, sm: 1 }}
          >
            <Typography fontWeight={800} noWrap>
              {fullName(shipment.recipient.firstName, shipment.recipient.lastName)}
            </Typography>
            <Stack direction="row" spacing={0.8} alignItems="center">
              <Chip
                size="small"
                label={shipment.trackingId}
                sx={{
                  height: 21,
                  fontSize: 11,
                  fontWeight: 800,
                  bgcolor: '#eef4f6',
                  color: 'primary.dark',
                }}
              />
              <PriorityChip priority={shipment.priority} />
            </Stack>
          </Stack>
          <Tooltip title={fullAddress} placement="bottom-start">
            <Stack direction="row" spacing={0.6} alignItems="center" sx={{ mt: 0.4, minWidth: 0 }}>
              <LocationOnOutlinedIcon sx={{ fontSize: 15, color: 'text.secondary', flexShrink: 0 }} />
              <Typography variant="body2" color="text.secondary" noWrap>
                {shipment.address.street}, {shipment.address.city}, {shipment.address.state} {shipment.address.postalCode}
              </Typography>
            </Stack>
          </Tooltip>
        </Box>

        <Box sx={{ display: { xs: 'none', md: 'block' }, textAlign: 'right', minWidth: 110 }}>
          <Typography variant="caption" color="text.secondary" display="block">
            {delivered ? 'COD Collected' : 'COD to Collect'}
          </Typography>
          <Typography fontWeight={800} color={delivered ? 'success.main' : 'text.primary'}>
            {formatMoney(shipment.codAmount)}
          </Typography>
        </Box>

        <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
          <StatusChip status={shipment.status} />
        </Box>

        <Stack
          direction="row"
          spacing={0.3}
          alignItems="center"
          onPointerDown={(event) => event.stopPropagation()}
        >
          <Tooltip title="Move stop earlier">
            <span>
              <IconButton
                size="small"
                disabled={index === 0}
                onClick={onMoveUp}
                aria-label={`Move ${shipment.trackingId} up`}
              >
                <ArrowUpwardRoundedIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="Move stop later">
            <span>
              <IconButton
                size="small"
                disabled={index === totalStops - 1}
                onClick={onMoveDown}
                aria-label={`Move ${shipment.trackingId} down`}
              >
                <ArrowDownwardRoundedIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title={expanded ? 'Hide parcel manifest' : 'Expand parcel manifest'}>
            <IconButton
              onClick={onExpand}
              size="small"
              color="primary"
              aria-label="Toggle parcel manifest"
              sx={{ bgcolor: expanded ? '#e5f3f1' : 'transparent' }}
            >
              {expanded ? <ExpandLessRoundedIcon /> : <ExpandMoreRoundedIcon />}
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>

      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <Divider />
        <Box sx={{ px: { xs: 2, md: 3 }, py: 2, bgcolor: '#f8fbfc' }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            justifyContent="space-between"
            spacing={1}
            sx={{ mb: 1.5 }}
          >
            <Stack direction="row" alignItems="center" spacing={0.8}>
              <Inventory2OutlinedIcon sx={{ fontSize: 18, color: 'primary.main' }} />
              <Typography variant="subtitle2" fontWeight={800}>
                Parcel Manifest ({shipment.products.length} line items · {totalUnits} total units)
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Typography variant="caption" color="text.secondary">
                {shipment.recipient.company}
              </Typography>
              <Stack direction="row" spacing={0.4} alignItems="center">
                <PhoneOutlinedIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                <Typography variant="caption" fontWeight={700}>
                  {shipment.recipient.phone}
                </Typography>
              </Stack>
            </Stack>
          </Stack>

          <Table size="small" aria-label={`Manifest for ${shipment.trackingId}`}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ pl: 0 }}>Item Title</TableCell>
                <TableCell align="center">Qty</TableCell>
                <TableCell align="right">Unit Price</TableCell>
                <TableCell align="right" sx={{ pr: 0 }}>
                  Subtotal
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {shipment.products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell sx={{ pl: 0, maxWidth: 260 }}>
                    <Stack direction="row" spacing={1.2} alignItems="center">
                      {product.thumbnail ? (
                        <Box
                          component="img"
                          src={product.thumbnail}
                          alt={product.title}
                          sx={{ width: 32, height: 32, borderRadius: 1, objectFit: 'cover', bgcolor: '#eef2f4', flexShrink: 0 }}
                        />
                      ) : null}
                      <Typography variant="body2" fontWeight={600} noWrap>
                        {product.title}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell align="center">
                    <Chip size="small" label={`×${product.quantity}`} sx={{ height: 20, fontWeight: 700, fontSize: 11 }} />
                  </TableCell>
                  <TableCell align="right">{formatMoney(product.price)}</TableCell>
                  <TableCell align="right" sx={{ pr: 0, fontWeight: 800 }}>
                    {formatMoney(product.total)}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={3} sx={{ pl: 0, borderBottom: 0, fontWeight: 700, color: 'text.secondary' }}>
                  Discounted COD Total to Collect
                </TableCell>
                <TableCell align="right" sx={{ pr: 0, borderBottom: 0, fontWeight: 800, color: 'primary.dark', fontSize: 14 }}>
                  {formatMoney(shipment.codAmount)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Box>
      </Collapse>

      {shipment.driverNote && (
        <Box sx={{ px: { xs: 2, md: 2.5 }, pt: 1.2 }}>
          <Alert severity="error" sx={{ py: 0.2 }}>
            <Typography variant="body2">
              <strong>Failure reason recorded:</strong> {shipment.driverNote}
            </Typography>
          </Alert>
        </Box>
      )}

      <Divider sx={{ mt: shipment.driverNote ? 1.2 : 0 }} />

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        justifyContent="space-between"
        spacing={1}
        sx={{ px: 2, py: 1.2 }}
      >
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          <Chip
            size="small"
            variant="outlined"
            onClick={onExpand}
            label={expanded ? 'Hide manifest' : `View manifest (${totalUnits} units)`}
            sx={{ fontWeight: 700, fontSize: 11.5 }}
          />
          <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'inline', md: 'none' }, fontWeight: 700 }}>
            COD: {formatMoney(shipment.codAmount)}
          </Typography>
          <Box sx={{ display: { xs: 'block', sm: 'none' } }}>
            <StatusChip status={shipment.status} />
          </Box>
        </Stack>

        <Stack direction="row" spacing={1} justifyContent="flex-end" alignItems="center">
          {(delivered || failed) && (
            <Tooltip title="Re-open stop as Out for Delivery">
              <Button
                size="small"
                color="inherit"
                variant="text"
                startIcon={<UndoRoundedIcon />}
                onClick={onReopen}
                sx={{ color: 'text.secondary', fontSize: 12 }}
              >
                Re-open
              </Button>
            </Tooltip>
          )}
          <Button
            size="small"
            variant={failed ? 'contained' : 'outlined'}
            color="error"
            startIcon={<ReportProblemOutlinedIcon />}
            onClick={onFail}
          >
            {failed ? 'Update Failure Note' : 'Failed'}
          </Button>
          <Button
            size="small"
            variant="contained"
            color="success"
            startIcon={<TaskAltRoundedIcon />}
            disabled={delivered}
            onClick={onDeliver}
          >
            {delivered ? 'Delivered' : 'Mark Delivered'}
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
}

function MetricCard({
  label,
  value,
  helper,
  icon,
  tint,
  progress,
}: {
  label: string;
  value: string;
  helper: string;
  icon: ReactNode;
  tint: string;
  progress?: number;
}) {
  return (
    <Card sx={{ flex: 1, minWidth: 0 }}>
      <CardContent sx={{ p: '18px !important' }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="body2" color="text.secondary" fontWeight={700}>
              {label}
            </Typography>
            <Typography variant="h4" sx={{ mt: 0.6, fontSize: { xs: 24, md: 28 } }}>
              {value}
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.3 }}>
              {helper}
            </Typography>
            {typeof progress === 'number' && (
              <LinearProgress
                variant="determinate"
                value={progress}
                color="success"
                sx={{ mt: 1.1, height: 6, borderRadius: 3, bgcolor: '#e5efec' }}
              />
            )}
          </Box>
          <Box
            sx={{
              width: 44,
              height: 44,
              flexShrink: 0,
              borderRadius: 2,
              bgcolor: tint,
              display: 'grid',
              placeItems: 'center',
              color: 'primary.dark',
            }}
          >
            {icon}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function DriverWorkspacePage() {
  const dispatch = useAppDispatch();
  const shipments = useAppSelector((state) => selectDriverShipments(state, DEMO_DRIVER_ID));
  const allShipments = useAppSelector(selectAllShipments);
  const metrics = useAppSelector(selectDriverMetrics);
  const seedStatus = useAppSelector(selectShipmentSeedStatus);
  const seedError = useAppSelector(selectShipmentSeedError);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [statusTab, setStatusTab] = useState<'All' | 'Out for Delivery' | 'Delivered' | 'Failed'>('All');
  const [failureShipment, setFailureShipment] = useState<Shipment | null>(null);
  const [failureNote, setFailureNote] = useState('');
  const [dialogError, setDialogError] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const shipmentIds = useMemo(() => shipments.map((shipment) => shipment.id), [shipments]);
  const visibleShipments = useMemo(
    () => (statusTab === 'All' ? shipments : shipments.filter((item) => item.status === statusTab)),
    [shipments, statusTab],
  );
  const activeShipment = useMemo(
    () => (activeId ? shipments.find((item) => item.id === activeId) ?? null : null),
    [activeId, shipments],
  );

  const onDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (!over || active.id === over.id) return;
    const oldIndex = shipmentIds.indexOf(String(active.id));
    const newIndex = shipmentIds.indexOf(String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;
    dispatch(reorderDriverRoute(arrayMove(shipmentIds, oldIndex, newIndex)));
    setToastMessage(`Stop sequence updated (#${oldIndex + 1} → #${newIndex + 1}).`);
  };

  const moveStopByOffset = (shipmentId: string, offset: -1 | 1) => {
    const oldIndex = shipmentIds.indexOf(shipmentId);
    const newIndex = oldIndex + offset;
    if (oldIndex < 0 || newIndex < 0 || newIndex >= shipmentIds.length) return;
    dispatch(reorderDriverRoute(arrayMove(shipmentIds, oldIndex, newIndex)));
    setToastMessage(`Stop moved to position #${newIndex + 1}.`);
  };

  const openFailureDialog = (shipment: Shipment) => {
    setFailureShipment(shipment);
    setFailureNote(shipment.driverNote || '');
    setDialogError('');
  };

  const saveFailure = () => {
    if (!failureShipment) return;
    if (failureNote.trim().length < 4) {
      setDialogError('Please enter a brief reason (at least 4 characters).');
      return;
    }
    dispatch(saveFailureNote({ shipmentId: failureShipment.id, note: failureNote }));
    setToastMessage(`${failureShipment.trackingId} marked as Failed with note.`);
    setFailureShipment(null);
  };

  const completionPct =
    metrics.assignedStops > 0 ? Math.round((metrics.completedDeliveries / metrics.assignedStops) * 100) : 0;

  if (allShipments.length === 0 && seedStatus === 'loading') {
    return (
      <AppShell>
        <Box sx={{ minHeight: 360, display: 'grid', placeItems: 'center' }}>
          <Stack alignItems="center" spacing={2}>
            <CircularProgress />
            <Typography color="text.secondary">Loading assigned shipment data from DummyJSON…</Typography>
          </Stack>
        </Box>
      </AppShell>
    );
  }

  if (allShipments.length === 0 && seedStatus === 'failed') {
    return (
      <AppShell>
        <Alert
          severity="error"
          action={
            <Button color="inherit" onClick={() => dispatch(fetchSeedShipments())}>
              Retry
            </Button>
          }
        >
          Could not load shipment data: {seedError}
        </Alert>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Stack spacing={3}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
          spacing={1.5}
        >
          <Box>
            <Stack direction="row" alignItems="center" spacing={1}>
              <RouteOutlinedIcon color="primary" fontSize="small" />
              <Typography variant="overline" color="primary.main" fontWeight={800} letterSpacing=".12em">
                DELIVERY DRIVER WORKSPACE (/WORKSPACE)
              </Typography>
            </Stack>
            <Typography variant="h4" sx={{ mt: 0.25 }}>
              My Assigned Delivery Route
            </Typography>
            <Typography color="text.secondary" variant="body2" sx={{ mt: 0.4 }}>
              Drag stops vertically to sequence your route, expand parcel manifests, and record delivery or failure outcomes.
            </Typography>
          </Box>
          <Chip
            icon={<LocalShippingOutlinedIcon />}
            label="Live Route · Synced with Admin"
            color="success"
            variant="outlined"
            sx={{ fontWeight: 700, bgcolor: '#f4fcf8' }}
          />
        </Stack>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <MetricCard
            label="Assigned Stops Count"
            value={String(metrics.assignedStops)}
            helper={`${metrics.pendingStops} pending · ${metrics.failedStops} failed`}
            icon={<LocalShippingOutlinedIcon />}
            tint="#e3f2f0"
          />
          <MetricCard
            label="Completed Deliveries"
            value={`${metrics.completedDeliveries} / ${metrics.assignedStops}`}
            helper={`${completionPct}% of assigned route completed`}
            icon={<CheckCircleRoundedIcon />}
            tint="#e6f6ed"
            progress={completionPct}
          />
          <MetricCard
            label="Remaining COD Cash to Collect"
            value={formatMoney(metrics.remainingCod)}
            helper={`${formatMoney(metrics.collectedCod)} already collected`}
            icon={<PaymentsOutlinedIcon />}
            tint="#fff4df"
          />
        </Stack>

        <Box>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            justifyContent="space-between"
            spacing={1.2}
            sx={{ mb: 1.8 }}
          >
            <Box>
              <Typography variant="h6">Interactive Route Sequence</Typography>
              <Typography variant="body2" color="text.secondary">
                {shipments.length} assigned stops · Reordering updates <code>routeOrder</code> in Redux immediately
              </Typography>
            </Box>

            <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap>
              {(['All', 'Out for Delivery', 'Delivered', 'Failed'] as const).map((tab) => (
                <Chip
                  key={tab}
                  size="small"
                  clickable
                  onClick={() => setStatusTab(tab)}
                  color={statusTab === tab ? 'primary' : 'default'}
                  variant={statusTab === tab ? 'filled' : 'outlined'}
                  label={tab === 'All' ? `All Stops (${shipments.length})` : tab}
                  sx={{ fontWeight: 700 }}
                />
              ))}
            </Stack>
          </Stack>

          {shipments.length === 0 ? (
            <Paper sx={{ p: { xs: 3, md: 5 }, textAlign: 'center', border: '1.5px dashed #cbd8dd', bgcolor: '#fbfdfd' }}>
              <Avatar sx={{ width: 60, height: 60, mx: 'auto', mb: 1.5, bgcolor: '#e3f2f0', color: 'primary.dark' }}>
                <LocalShippingOutlinedIcon fontSize="large" />
              </Avatar>
              <Typography variant="h6">No stops are currently assigned to your route</Typography>
              <Typography color="text.secondary" sx={{ maxWidth: 480, mx: 'auto', mt: 0.7 }}>
                Switch to the Dispatch Manager console (/admin) and drag shipments from the Unassigned Pool into the Active Driver Queue.
              </Typography>
            </Paper>
          ) : visibleShipments.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <Typography fontWeight={700}>No stops with status "{statusTab}"</Typography>
              <Button size="small" sx={{ mt: 1 }} onClick={() => setStatusTab('All')}>
                Show all assigned stops
              </Button>
            </Paper>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
            >
              <SortableContext items={shipmentIds} strategy={verticalListSortingStrategy}>
                <Stack spacing={1.5}>
                  {visibleShipments.map((shipment) => {
                    const routeIdx = shipments.findIndex((item) => item.id === shipment.id);
                    return (
                      <RouteStop
                        key={shipment.id}
                        shipment={shipment}
                        index={routeIdx}
                        totalStops={shipments.length}
                        expanded={expandedId === shipment.id}
                        onExpand={() => setExpandedId((current) => (current === shipment.id ? null : shipment.id))}
                        onDeliver={() => {
                          dispatch(markDelivered(shipment.id));
                          setToastMessage(`${shipment.trackingId} marked as Delivered.`);
                        }}
                        onFail={() => openFailureDialog(shipment)}
                        onReopen={() => {
                          dispatch(reopenStop(shipment.id));
                          setToastMessage(`${shipment.trackingId} reopened as Out for Delivery.`);
                        }}
                        onMoveUp={() => moveStopByOffset(shipment.id, -1)}
                        onMoveDown={() => moveStopByOffset(shipment.id, 1)}
                      />
                    );
                  })}
                </Stack>
              </SortableContext>

              <DragOverlay>
                {activeShipment ? (
                  <Card
                    elevation={10}
                    sx={{
                      p: 2,
                      border: '2px solid',
                      borderColor: 'primary.main',
                      bgcolor: '#fff',
                    }}
                  >
                    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
                      <Box>
                        <Typography fontWeight={800}>
                          {activeShipment.trackingId} ·{' '}
                          {fullName(activeShipment.recipient.firstName, activeShipment.recipient.lastName)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {activeShipment.address.street}, {activeShipment.address.city}
                        </Typography>
                      </Box>
                      <Typography fontWeight={800} color="primary.dark">
                        {formatMoney(activeShipment.codAmount)}
                      </Typography>
                    </Stack>
                  </Card>
                ) : null}
              </DragOverlay>
            </DndContext>
          )}
        </Box>
      </Stack>

      <Dialog
        open={Boolean(failureShipment)}
        onClose={() => setFailureShipment(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Report failed delivery</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            {failureShipment?.trackingId} ·{' '}
            {failureShipment
              ? fullName(failureShipment.recipient.firstName, failureShipment.recipient.lastName)
              : ''}
          </Typography>
          <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" sx={{ mb: 0.8 }}>
            Quick reasons:
          </Typography>
          <Stack direction="row" spacing={0.7} useFlexGap flexWrap="wrap" sx={{ mb: 2 }}>
            {FAILURE_PRESETS.map((preset) => (
              <Chip
                key={preset}
                label={preset}
                size="small"
                clickable
                onClick={() => {
                  setFailureNote(preset);
                  setDialogError('');
                }}
                variant={failureNote === preset ? 'filled' : 'outlined'}
                color={failureNote === preset ? 'error' : 'default'}
                sx={{ fontSize: 11 }}
              />
            ))}
          </Stack>
          <TextField
            autoFocus
            fullWidth
            multiline
            minRows={3}
            label="Failure reason / driver note"
            placeholder="e.g. Customer unavailable at delivery address"
            value={failureNote}
            onChange={(event) => {
              setFailureNote(event.target.value);
              setDialogError('');
            }}
            error={Boolean(dialogError)}
            helperText={dialogError || 'A brief note is required and will be saved to Redux for the Dispatch Manager.'}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setFailureShipment(null)} color="inherit">
            Cancel
          </Button>
          <Button onClick={saveFailure} color="error" variant="contained">
            Save Failure Note
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3000}
        onClose={() => setToastMessage('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setToastMessage('')}
          severity="success"
          variant="filled"
          sx={{ width: '100%', fontWeight: 700 }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </AppShell>
  );
}
