import { Fragment, useMemo, useState, type ReactNode } from 'react';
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
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  pointerWithin,
  rectIntersection,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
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
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import ClearRoundedIcon from '@mui/icons-material/ClearRounded';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined';
import PendingActionsOutlinedIcon from '@mui/icons-material/PendingActionsOutlined';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded';
import FilterAltOffOutlinedIcon from '@mui/icons-material/FilterAltOffOutlined';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import {
  assignShipment,
  fetchSeedShipments,
  reorderDriverRoute,
  resetSeedShipments,
  saveFailureNote,
  selectAllShipments,
  selectDriverShipments,
  selectShipmentSeedError,
  selectShipmentSeedStatus,
  selectUnassignedShipments,
  selectUniqueCities,
  unassignAllDriverShipments,
  unassignShipment,
  updateShipmentPriority,
  updateShipmentStatus,
} from '../features/shipments/shipmentsSlice';
import { DEMO_DRIVER_ID } from '../services/authService';
import type { Shipment, ShipmentPriority, ShipmentStatus } from '../types/shipment';
import { formatMoney, fullName, initials } from '../utils';
import StatusChip from '../components/StatusChip';
import PriorityChip from '../components/PriorityChip';
import ManifestDialog from '../components/ManifestDialog';
import AppShell from '../components/AppShell';

const priorities: ShipmentPriority[] = ['Standard', 'Express', 'Fragile'];
const statuses: ShipmentStatus[] = ['Unassigned', 'Out for Delivery', 'Delivered', 'Failed'];

const multiContainerCollision: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  if (pointerCollisions.length > 0) return pointerCollisions;
  const rectCollisions = rectIntersection(args);
  if (rectCollisions.length > 0) return rectCollisions;
  return closestCorners(args);
};

function SortableDispatchTile({
  shipment,
  compact = false,
  index,
  onQuickAction,
  quickActionTitle,
}: {
  shipment: Shipment;
  compact?: boolean;
  index?: number;
  onQuickAction: () => void;
  quickActionTitle: string;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: shipment.id });
  const totalUnits = shipment.products.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Paper
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.35 : 1,
      }}
      variant="outlined"
      sx={{
        p: 1.25,
        borderColor: isDragging ? 'primary.main' : '#e2eaee',
        bgcolor: isDragging ? '#effaf7' : '#fff',
        cursor: 'grab',
        '&:active': { cursor: 'grabbing' },
        '&:hover': {
          borderColor: '#b7d4cf',
          boxShadow: '0 4px 12px rgba(18, 45, 62, 0.06)',
        },
        touchAction: 'none',
        transition: 'border-color .15s ease, box-shadow .15s ease',
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1.1}>
        <Box sx={{ display: 'grid', placeItems: 'center', color: '#8fa1ad', flexShrink: 0 }}>
          <DragIndicatorRoundedIcon fontSize="small" />
        </Box>
        {compact && (
          <Avatar
            sx={{
              width: 26,
              height: 26,
              fontSize: 11,
              fontWeight: 800,
              bgcolor: shipment.status === 'Delivered' ? '#daf3e7' : '#e3f3f0',
              color: shipment.status === 'Delivered' ? '#146c47' : 'primary.dark',
              flexShrink: 0,
            }}
          >
            {index}
          </Avatar>
        )}
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" alignItems="center" spacing={0.8} sx={{ minWidth: 0 }}>
            <Typography variant="body2" fontWeight={800} color="primary.dark" noWrap>
              {shipment.trackingId}
            </Typography>
            <Typography variant="caption" color="text.primary" fontWeight={700} noWrap>
              {fullName(shipment.recipient.firstName, shipment.recipient.lastName)}
            </Typography>
            {compact && shipment.status !== 'Out for Delivery' && <StatusChip status={shipment.status} />}
          </Stack>
          <Typography variant="caption" color="text.secondary" display="block" noWrap>
            {shipment.address.street}, {shipment.address.city} · {totalUnits} units ({shipment.products.length} SKUs)
          </Typography>
        </Box>
        <Stack direction="row" alignItems="center" spacing={0.8} sx={{ flexShrink: 0 }}>
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="body2" fontWeight={800} sx={{ lineHeight: 1.2 }}>
              {formatMoney(shipment.codAmount)}
            </Typography>
            <Box sx={{ mt: 0.3 }}>
              <PriorityChip priority={shipment.priority} />
            </Box>
          </Box>
          <Tooltip title={quickActionTitle}>
            <IconButton
              size="small"
              color={compact ? 'default' : 'primary'}
              aria-label={quickActionTitle}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                onQuickAction();
              }}
              sx={{ ml: 0.2 }}
            >
              {compact ? <RemoveCircleOutlineRoundedIcon fontSize="small" /> : <AddCircleOutlineRoundedIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>
    </Paper>
  );
}

function DroppableLane({
  id,
  children,
  emptyText,
  emptySubtext,
  isEmpty,
}: {
  id: string;
  children: ReactNode;
  emptyText: string;
  emptySubtext: string;
  isEmpty: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <Box
      ref={setNodeRef}
      sx={{
        p: 1.25,
        minHeight: 240,
        maxHeight: 375,
        overflowY: 'auto',
        borderRadius: 2.2,
        border: '1.5px dashed',
        borderColor: isOver ? 'primary.main' : '#d5e0e5',
        bgcolor: isOver ? '#eef9f6' : '#f8fafb',
        transition: 'all .15s ease',
      }}
    >
      {!isEmpty ? (
        children
      ) : (
        <Box sx={{ py: 6, px: 2, textAlign: 'center', color: 'text.disabled' }}>
          <Inventory2OutlinedIcon sx={{ fontSize: 28, mb: 0.8, opacity: 0.7 }} />
          <Typography variant="body2" fontWeight={700} color="text.secondary">
            {emptyText}
          </Typography>
          <Typography variant="caption" display="block" sx={{ mt: 0.3 }}>
            {emptySubtext}
          </Typography>
        </Box>
      )}
    </Box>
  );
}

function SummaryCard({
  label,
  value,
  subvalue,
  icon,
  tone,
  iconColor,
}: {
  label: string;
  value: string;
  subvalue: string;
  icon: ReactNode;
  tone: string;
  iconColor: string;
}) {
  return (
    <Card sx={{ flex: 1, minWidth: 0 }}>
      <CardContent sx={{ p: '16px 18px !important' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.5}>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ letterSpacing: '.02em' }}>
              {label}
            </Typography>
            <Typography variant="h4" sx={{ mt: 0.3, fontSize: { xs: 22, md: 26 } }}>
              {value}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap display="block">
              {subvalue}
            </Typography>
          </Box>
          <Avatar variant="rounded" sx={{ width: 42, height: 42, bgcolor: tone, color: iconColor, flexShrink: 0 }}>
            {icon}
          </Avatar>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function AdminPage() {
  const dispatch = useAppDispatch();
  const shipments = useAppSelector(selectAllShipments);
  const unassigned = useAppSelector(selectUnassignedShipments);
  const driverQueue = useAppSelector((state) => selectDriverShipments(state, DEMO_DRIVER_ID));
  const cities = useAppSelector(selectUniqueCities);
  const seedStatus = useAppSelector(selectShipmentSeedStatus);
  const seedError = useAppSelector(selectShipmentSeedError);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [cityFilter, setCityFilter] = useState<string>('All');
  const [expandedRowIds, setExpandedRowIds] = useState<Record<string, boolean>>({});
  const [manifestShipmentId, setManifestShipmentId] = useState<string | null>(null);
  const [activeShipment, setActiveShipment] = useState<Shipment | null>(null);
  const [toastMessage, setToastMessage] = useState('');
  const [failureDialogShipment, setFailureDialogShipment] = useState<Shipment | null>(null);
  const [failureReason, setFailureReason] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const manifestShipment = useMemo(
    () => (manifestShipmentId ? shipments.find((item) => item.id === manifestShipmentId) ?? null : null),
    [manifestShipmentId, shipments],
  );

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: shipments.length,
      Unassigned: 0,
      'Out for Delivery': 0,
      Delivered: 0,
      Failed: 0,
    };
    shipments.forEach((shipment) => {
      counts[shipment.status] = (counts[shipment.status] ?? 0) + 1;
    });
    return counts;
  }, [shipments]);

  const totalCodValue = useMemo(
    () => shipments.reduce((sum, item) => sum + item.codAmount, 0),
    [shipments],
  );

  const filteredShipments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return shipments.filter((shipment) => {
      const recipientName = fullName(shipment.recipient.firstName, shipment.recipient.lastName).toLowerCase();
      const matchesQuery =
        !normalizedQuery ||
        shipment.trackingId.toLowerCase().includes(normalizedQuery) ||
        recipientName.includes(normalizedQuery) ||
        shipment.recipient.company.toLowerCase().includes(normalizedQuery) ||
        shipment.address.city.toLowerCase().includes(normalizedQuery);
      const matchesStatus = statusFilter === 'All' || shipment.status === statusFilter;
      const matchesPriority = priorityFilter === 'All' || shipment.priority === priorityFilter;
      const matchesCity = cityFilter === 'All' || shipment.address.city === cityFilter;
      return matchesQuery && matchesStatus && matchesPriority && matchesCity;
    });
  }, [shipments, query, statusFilter, priorityFilter, cityFilter]);

  const hasActiveFilters =
    Boolean(query.trim()) || statusFilter !== 'All' || priorityFilter !== 'All' || cityFilter !== 'All';

  const resetFilters = () => {
    setQuery('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setCityFilter('All');
  };

  const toggleRowExpand = (shipmentId: string) => {
    setExpandedRowIds((prev) => ({ ...prev, [shipmentId]: !prev[shipmentId] }));
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveShipment(shipments.find((shipment) => shipment.id === String(event.active.id)) ?? null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveShipment(null);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    const isInPool = unassigned.some((shipment) => shipment.id === activeId);
    const isInQueue = driverQueue.some((shipment) => shipment.id === activeId);
    const overPool = overId === 'pool-area' || unassigned.some((shipment) => shipment.id === overId);
    const overQueue = overId === 'queue-area' || driverQueue.some((shipment) => shipment.id === overId);

    if (isInPool && overQueue) {
      const targetIndex = driverQueue.findIndex((shipment) => shipment.id === overId);
      dispatch(
        assignShipment({
          shipmentId: activeId,
          driverId: DEMO_DRIVER_ID,
          targetIndex: targetIndex >= 0 ? targetIndex : undefined,
        }),
      );
      const assigned = shipments.find((item) => item.id === activeId);
      setToastMessage(
        `${assigned?.trackingId ?? 'Shipment'} assigned to Active Driver Queue${targetIndex >= 0 ? ` at stop #${targetIndex + 1}` : ''}.`,
      );
      return;
    }

    if (isInQueue && overPool) {
      dispatch(unassignShipment(activeId));
      const unassignedItem = shipments.find((item) => item.id === activeId);
      setToastMessage(`${unassignedItem?.trackingId ?? 'Shipment'} returned to Unassigned Shipments Pool.`);
      return;
    }

    if (isInQueue && overQueue && activeId !== overId) {
      const ids = driverQueue.map((shipment) => shipment.id);
      const oldIndex = ids.indexOf(activeId);
      const newIndex = ids.indexOf(overId);
      if (oldIndex >= 0 && newIndex >= 0) {
        dispatch(reorderDriverRoute(arrayMove(ids, oldIndex, newIndex)));
        setToastMessage(`Driver route order updated (Stop #${oldIndex + 1} → #${newIndex + 1}).`);
      }
    }
  };

  const onStatusChange = (shipment: Shipment, event: SelectChangeEvent) => {
    const nextStatus = event.target.value as ShipmentStatus;
    if (nextStatus === 'Failed') {
      setFailureDialogShipment(shipment);
      setFailureReason(shipment.driverNote || 'Customer unavailable at delivery address');
      return;
    }
    dispatch(updateShipmentStatus({ shipmentId: shipment.id, status: nextStatus }));
    setToastMessage(`${shipment.trackingId} status updated to "${nextStatus}".`);
  };

  const confirmAdminFailureNote = () => {
    if (!failureDialogShipment) return;
    const note = failureReason.trim() || 'Marked failed by Dispatch Manager';
    dispatch(saveFailureNote({ shipmentId: failureDialogShipment.id, note }));
    setToastMessage(`${failureDialogShipment.trackingId} marked as Failed with note.`);
    setFailureDialogShipment(null);
  };

  const onPriorityChange = (shipment: Shipment, event: SelectChangeEvent) => {
    const nextPriority = event.target.value as ShipmentPriority;
    dispatch(updateShipmentPriority({ shipmentId: shipment.id, priority: nextPriority }));
    setToastMessage(`${shipment.trackingId} priority set to ${nextPriority}.`);
  };

  if (shipments.length === 0 && seedStatus === 'loading') {
    return (
      <AppShell>
        <Box sx={{ minHeight: 380, display: 'grid', placeItems: 'center' }}>
          <Stack alignItems="center" spacing={2}>
            <CircularProgress />
            <Typography color="text.secondary">
              Fetching and merging 25 users and 20 parcel manifests from DummyJSON…
            </Typography>
          </Stack>
        </Box>
      </AppShell>
    );
  }

  if (shipments.length === 0 && seedStatus === 'failed') {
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
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ xs: 'flex-start', md: 'center' }}
          justifyContent="space-between"
          spacing={1.5}
        >
          <Box>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Inventory2OutlinedIcon color="primary" fontSize="small" />
              <Typography variant="overline" color="primary.main" fontWeight={800} letterSpacing=".12em">
                DISPATCH MANAGER CONSOLE (/ADMIN)
              </Typography>
            </Stack>
            <Typography variant="h4" sx={{ mt: 0.25 }}>
              Master Dispatch & Route Assignment
            </Typography>
            <Typography color="text.secondary" variant="body2" sx={{ mt: 0.4 }}>
              Assign incoming parcels to the driver queue via drag-and-drop, set delivery priorities, and manage live shipment statuses.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Tooltip title="Re-fetch fresh seed data from DummyJSON and reset local changes">
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                startIcon={<RestartAltRoundedIcon />}
                disabled={seedStatus === 'loading'}
                onClick={async () => {
                  await dispatch(resetSeedShipments());
                  resetFilters();
                  setToastMessage('Shipment database re-seeded from DummyJSON.');
                }}
                sx={{ borderColor: '#d5e0e5', bgcolor: '#fff' }}
              >
                Reseed DummyJSON Data
              </Button>
            </Tooltip>
          </Stack>
        </Stack>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <SummaryCard
            label="TOTAL SHIPMENTS"
            value={String(shipments.length)}
            subvalue={`${formatMoney(totalCodValue)} total COD value`}
            icon={<Inventory2OutlinedIcon />}
            tone="#e4f2f0"
            iconColor="#145a56"
          />
          <SummaryCard
            label="UNASSIGNED POOL"
            value={String(unassigned.length)}
            subvalue="Awaiting driver assignment"
            icon={<PendingActionsOutlinedIcon />}
            tone="#fff4df"
            iconColor="#9c6311"
          />
          <SummaryCard
            label="ACTIVE DRIVER QUEUE"
            value={String(driverQueue.length)}
            subvalue={`${driverQueue.filter((s) => s.status === 'Out for Delivery').length} out for delivery`}
            icon={<LocalShippingOutlinedIcon />}
            tone="#e7f1fb"
            iconColor="#1a588f"
          />
          <SummaryCard
            label="DELIVERED / FAILED"
            value={`${statusCounts.Delivered} / ${statusCounts.Failed}`}
            subvalue={`${shipments.length ? Math.round((statusCounts.Delivered / shipments.length) * 100) : 0}% completion rate`}
            icon={<AssignmentTurnedInOutlinedIcon />}
            tone="#e5f6ec"
            iconColor="#16734d"
          />
        </Stack>

        <Paper sx={{ p: { xs: 2, md: 2.5 }, border: '1px solid #e4ecee' }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={1}
            sx={{ mb: 2 }}
          >
            <Box>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="h6">Split-Screen Dispatch Board</Typography>
                <Chip
                  size="small"
                  color="primary"
                  variant="outlined"
                  icon={<DragIndicatorRoundedIcon />}
                  label="Drag & Drop Enabled"
                  sx={{ fontWeight: 700, height: 22, fontSize: 11 }}
                />
              </Stack>
              <Typography variant="body2" color="text.secondary">
                Drag shipments from the Unassigned Pool into the Active Driver Queue (or drop between stops to set exact route order).
              </Typography>
            </Box>
            {driverQueue.length > 0 && (
              <Button
                size="small"
                color="inherit"
                variant="text"
                onClick={() => {
                  dispatch(unassignAllDriverShipments(DEMO_DRIVER_ID));
                  setToastMessage('All driver stops returned to the Unassigned Pool.');
                }}
                sx={{ color: 'text.secondary', fontSize: 12 }}
              >
                Return all to pool
              </Button>
            )}
          </Stack>

          <DndContext
            sensors={sensors}
            collisionDetection={multiContainerCollision}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <Stack direction={{ xs: 'column', lg: 'row' }} spacing={2.2}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1, px: 0.5 }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography variant="subtitle2" fontWeight={800}>
                      Unassigned Shipments Pool
                    </Typography>
                    <Chip size="small" label={`${unassigned.length} available`} sx={{ fontWeight: 700, height: 22 }} />
                  </Stack>
                  <Typography variant="caption" color="text.secondary">
                    Drag right or click + to assign
                  </Typography>
                </Stack>
                <DroppableLane
                  id="pool-area"
                  emptyText="All shipments are currently assigned"
                  emptySubtext="Drag a stop back here from the driver queue to unassign it."
                  isEmpty={unassigned.length === 0}
                >
                  <SortableContext items={unassigned.map((shipment) => shipment.id)} strategy={verticalListSortingStrategy}>
                    <Stack spacing={1}>
                      {unassigned.map((shipment) => (
                        <SortableDispatchTile
                          key={shipment.id}
                          shipment={shipment}
                          quickActionTitle={`Assign ${shipment.trackingId} to driver queue`}
                          onQuickAction={() => {
                            dispatch(assignShipment({ shipmentId: shipment.id, driverId: DEMO_DRIVER_ID }));
                            setToastMessage(`${shipment.trackingId} assigned to Active Driver Queue.`);
                          }}
                        />
                      ))}
                    </Stack>
                  </SortableContext>
                </DroppableLane>
              </Box>

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1, px: 0.5 }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography variant="subtitle2" fontWeight={800}>
                      Active Driver Queue (driver@dispatch.demo)
                    </Typography>
                    <Chip
                      size="small"
                      color="success"
                      label={`${driverQueue.length} stops queued`}
                      sx={{ fontWeight: 700, height: 22 }}
                    />
                  </Stack>
                  <Typography variant="caption" color="text.secondary">
                    Drag vertically to sequence stops
                  </Typography>
                </Stack>
                <DroppableLane
                  id="queue-area"
                  emptyText="Driver queue is empty"
                  emptySubtext="Drag shipments here from the Unassigned Pool to build the driver's route."
                  isEmpty={driverQueue.length === 0}
                >
                  <SortableContext items={driverQueue.map((shipment) => shipment.id)} strategy={verticalListSortingStrategy}>
                    <Stack spacing={1}>
                      {driverQueue.map((shipment, index) => (
                        <SortableDispatchTile
                          key={shipment.id}
                          shipment={shipment}
                          compact
                          index={index + 1}
                          quickActionTitle={`Return ${shipment.trackingId} to unassigned pool`}
                          onQuickAction={() => {
                            dispatch(unassignShipment(shipment.id));
                            setToastMessage(`${shipment.trackingId} returned to Unassigned Pool.`);
                          }}
                        />
                      ))}
                    </Stack>
                  </SortableContext>
                </DroppableLane>
              </Box>
            </Stack>

            <DragOverlay>
              {activeShipment ? (
                <Paper
                  elevation={10}
                  sx={{
                    p: 1.4,
                    width: 340,
                    border: '2px solid',
                    borderColor: 'primary.main',
                    bgcolor: '#fff',
                    cursor: 'grabbing',
                  }}
                >
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={800} color="primary.dark">
                        {activeShipment.trackingId} · {fullName(activeShipment.recipient.firstName, activeShipment.recipient.lastName)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap display="block">
                        {activeShipment.address.street}, {activeShipment.address.city}
                      </Typography>
                    </Box>
                    <PriorityChip priority={activeShipment.priority} />
                  </Stack>
                </Paper>
              ) : null}
            </DragOverlay>
          </DndContext>
        </Paper>

        <Paper sx={{ overflow: 'hidden', border: '1px solid #e4ecee' }}>
          <Box sx={{ p: { xs: 2, md: 2.5 }, pb: 2 }}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              alignItems={{ xs: 'flex-start', md: 'center' }}
              justifyContent="space-between"
              spacing={1.5}
            >
              <Box>
                <Typography variant="h6">High-Density Master Shipment Table</Typography>
                <Typography variant="body2" color="text.secondary">
                  Sticky Tracking ID & Actions columns, single-line overflow discipline with Tooltips, inline Priority/Status editing, and expandable manifest rows.
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} alignItems="center">
                {hasActiveFilters && (
                  <Button
                    size="small"
                    variant="text"
                    startIcon={<FilterAltOffOutlinedIcon />}
                    onClick={resetFilters}
                  >
                    Clear filters
                  </Button>
                )}
                <Chip
                  size="small"
                  color="primary"
                  variant="outlined"
                  label={`Showing ${filteredShipments.length} of ${shipments.length} shipments`}
                  sx={{ fontWeight: 700 }}
                />
              </Stack>
            </Stack>

            <Stack
              direction="row"
              spacing={0.8}
              sx={{ mt: 2, pb: 0.5, overflowX: 'auto' }}
              alignItems="center"
            >
              {(['All', ...statuses] as const).map((statusOption) => {
                const selected = statusFilter === statusOption;
                return (
                  <Chip
                    key={statusOption}
                    size="small"
                    clickable
                    onClick={() => setStatusFilter(statusOption)}
                    color={selected ? 'primary' : 'default'}
                    variant={selected ? 'filled' : 'outlined'}
                    label={`${statusOption === 'All' ? 'All Shipments' : statusOption} (${statusCounts[statusOption] ?? 0})`}
                    sx={{ fontWeight: 700, borderRadius: 1.5 }}
                  />
                );
              })}
            </Stack>

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.2} sx={{ mt: 1.5 }}>
              <TextField
                size="small"
                placeholder="Search by Tracking ID, recipient name, company, or city…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                sx={{ flex: 1, minWidth: 240 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: query ? (
                    <InputAdornment position="end">
                      <IconButton size="small" aria-label="Clear search" onClick={() => setQuery('')}>
                        <ClearRoundedIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
              />
              <FormControl size="small" sx={{ minWidth: 165 }}>
                <InputLabel>Status Filter</InputLabel>
                <Select
                  label="Status Filter"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  <MenuItem value="All">All statuses ({shipments.length})</MenuItem>
                  {statuses.map((status) => (
                    <MenuItem key={status} value={status}>
                      {status} ({statusCounts[status] ?? 0})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 155 }}>
                <InputLabel>Priority Filter</InputLabel>
                <Select
                  label="Priority Filter"
                  value={priorityFilter}
                  onChange={(event) => setPriorityFilter(event.target.value)}
                >
                  <MenuItem value="All">All priorities</MenuItem>
                  {priorities.map((priority) => (
                    <MenuItem key={priority} value={priority}>
                      {priority}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 165 }}>
                <InputLabel>City Filter</InputLabel>
                <Select
                  label="City Filter"
                  value={cityFilter}
                  onChange={(event) => setCityFilter(event.target.value)}
                >
                  <MenuItem value="All">All cities ({cities.length})</MenuItem>
                  {cities.map((city) => (
                    <MenuItem key={city} value={city}>
                      {city}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          </Box>

          <TableContainer
            sx={{
              maxHeight: 620,
              overflowX: 'auto',
              borderTop: '1px solid #edf1f3',
              '& .MuiTable-root': {
                minWidth: 1480,
                borderCollapse: 'separate',
                borderSpacing: 0,
              },
              '& .sticky-first': {
                position: 'sticky',
                left: 0,
                zIndex: 2,
                bgcolor: '#fff',
                borderRight: '1px solid #e7eef2',
                boxShadow: '3px 0 6px rgba(15, 36, 53, 0.04)',
              },
              '& .sticky-last': {
                position: 'sticky',
                right: 0,
                zIndex: 2,
                bgcolor: '#fff',
                borderLeft: '1px solid #e7eef2',
                boxShadow: '-3px 0 6px rgba(15, 36, 53, 0.04)',
              },
              '& thead .sticky-first, & thead .sticky-last': {
                zIndex: 4,
                bgcolor: '#f7f9fa',
              },
            }}
          >
            <Table stickyHeader size="small" aria-label="Master shipment register">
              <TableHead>
                <TableRow>
                  <TableCell className="sticky-first" sx={{ width: 155, minWidth: 155 }}>
                    Tracking ID
                  </TableCell>
                  <TableCell sx={{ width: 215, minWidth: 215 }}>Recipient</TableCell>
                  <TableCell sx={{ width: 230, minWidth: 230 }}>Full Street Address</TableCell>
                  <TableCell sx={{ width: 150, minWidth: 150 }}>City / Postal Code</TableCell>
                  <TableCell sx={{ width: 250, minWidth: 250 }}>Manifest Items Summary</TableCell>
                  <TableCell align="right" sx={{ width: 115, minWidth: 115 }}>
                    COD Total
                  </TableCell>
                  <TableCell sx={{ width: 145, minWidth: 145 }}>Priority</TableCell>
                  <TableCell sx={{ width: 175, minWidth: 175 }}>Status</TableCell>
                  <TableCell className="sticky-last" align="center" sx={{ width: 155, minWidth: 155 }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredShipments.map((shipment) => {
                  const manifestSummary = shipment.products
                    .map((product) => `${product.title} (×${product.quantity})`)
                    .join(', ');
                  const fullStreetAddress = `${shipment.address.street}, ${shipment.address.city}, ${shipment.address.state} ${shipment.address.postalCode}`;
                  const recipientFullName = fullName(shipment.recipient.firstName, shipment.recipient.lastName);
                  const totalUnits = shipment.products.reduce((sum, product) => sum + product.quantity, 0);
                  const isExpanded = Boolean(expandedRowIds[shipment.id]);
                  const isAssigned = shipment.assignedDriverId === DEMO_DRIVER_ID;

                  return (
                    <Fragment key={shipment.id}>
                      <TableRow
                        hover
                        selected={isExpanded}
                        sx={{
                          '& > .MuiTableCell-root': { py: 1.1 },
                          '&:hover .sticky-first, &:hover .sticky-last': { bgcolor: '#f5faf9' },
                          ...(isExpanded && {
                            '& .sticky-first, & .sticky-last': { bgcolor: '#f1f8f7' },
                          }),
                        }}
                      >
                        <TableCell className="sticky-first">
                          <Stack direction="row" alignItems="center" spacing={0.6}>
                            <Tooltip title={isExpanded ? 'Collapse inline manifest' : 'Expand inline manifest row'}>
                              <IconButton
                                size="small"
                                onClick={() => toggleRowExpand(shipment.id)}
                                aria-label={`Expand ${shipment.trackingId}`}
                                sx={{ p: 0.35, color: isExpanded ? 'primary.main' : 'text.secondary' }}
                              >
                                {isExpanded ? (
                                  <KeyboardArrowUpRoundedIcon fontSize="small" />
                                ) : (
                                  <KeyboardArrowDownRoundedIcon fontSize="small" />
                                )}
                              </IconButton>
                            </Tooltip>
                            <Box>
                              <Typography variant="body2" fontWeight={800} color="primary.dark" sx={{ lineHeight: 1.2 }}>
                                {shipment.trackingId}
                              </Typography>
                              <Typography variant="caption" color="text.disabled" sx={{ fontSize: 10.5 }}>
                                {isAssigned ? `Stop #${shipment.routeOrder}` : `Cart #${shipment.sourceCartId}`}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>

                        <TableCell>
                          <Stack direction="row" alignItems="center" spacing={1.1} sx={{ maxWidth: 205 }}>
                            <Avatar
                              sx={{
                                width: 28,
                                height: 28,
                                fontSize: 11,
                                fontWeight: 800,
                                bgcolor: '#e5f0ee',
                                color: 'primary.dark',
                                flexShrink: 0,
                              }}
                            >
                              {initials(shipment.recipient.firstName, shipment.recipient.lastName)}
                            </Avatar>
                            <Box sx={{ minWidth: 0 }}>
                              <Tooltip title={`${recipientFullName} · ${shipment.recipient.company} · ${shipment.recipient.phone}`} placement="top-start">
                                <Typography variant="body2" fontWeight={700} noWrap sx={{ maxWidth: 165, lineHeight: 1.25 }}>
                                  {recipientFullName}
                                </Typography>
                              </Tooltip>
                              <Typography variant="caption" color="text.secondary" noWrap display="block" sx={{ maxWidth: 165 }}>
                                {shipment.recipient.company}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>

                        <TableCell>
                          <Tooltip title={fullStreetAddress} placement="top-start" arrow>
                            <Box sx={{ maxWidth: 215 }}>
                              <Typography variant="body2" noWrap sx={{ lineHeight: 1.25 }}>
                                {shipment.address.street}
                              </Typography>
                              <Typography variant="caption" color="text.disabled" noWrap display="block">
                                {shipment.recipient.phone}
                              </Typography>
                            </Box>
                          </Tooltip>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 135, lineHeight: 1.25 }}>
                            {shipment.address.city}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" noWrap display="block">
                            {shipment.address.state} {shipment.address.postalCode || '—'}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Tooltip
                            arrow
                            placement="top-start"
                            title={
                              <Box sx={{ py: 0.5 }}>
                                <Typography variant="caption" fontWeight={800} display="block" sx={{ mb: 0.4 }}>
                                  {shipment.trackingId} Manifest ({shipment.products.length} items)
                                </Typography>
                                {shipment.products.map((p) => (
                                  <Typography key={p.id} variant="caption" display="block">
                                    • {p.title} ×{p.quantity} ({formatMoney(p.total)})
                                  </Typography>
                                ))}
                              </Box>
                            }
                          >
                            <Box
                              onClick={() => toggleRowExpand(shipment.id)}
                              sx={{ maxWidth: 235, cursor: 'pointer' }}
                            >
                              <Typography variant="body2" noWrap sx={{ lineHeight: 1.25 }}>
                                {manifestSummary}
                              </Typography>
                              <Typography variant="caption" color="primary.main" fontWeight={700}>
                                {totalUnits} units · {shipment.products.length} SKUs (click to expand)
                              </Typography>
                            </Box>
                          </Tooltip>
                        </TableCell>

                        <TableCell align="right">
                          <Typography variant="body2" fontWeight={800} color="text.primary">
                            {formatMoney(shipment.codAmount)}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <FormControl size="small" fullWidth>
                            <Select
                              value={shipment.priority}
                              onChange={(event) => onPriorityChange(shipment, event)}
                              renderValue={(value) => <PriorityChip priority={value as ShipmentPriority} />}
                              inputProps={{ 'aria-label': `Priority for ${shipment.trackingId}` }}
                              sx={{
                                height: 32,
                                minWidth: 125,
                                '& .MuiSelect-select': { py: 0.3, display: 'flex', alignItems: 'center' },
                              }}
                            >
                              {priorities.map((priority) => (
                                <MenuItem key={priority} value={priority}>
                                  <PriorityChip priority={priority} />
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </TableCell>

                        <TableCell>
                          <Stack direction="row" alignItems="center" spacing={0.5}>
                            <FormControl size="small" fullWidth>
                              <Select
                                value={shipment.status}
                                onChange={(event) => onStatusChange(shipment, event)}
                                renderValue={(value) => <StatusChip status={value as ShipmentStatus} />}
                                inputProps={{ 'aria-label': `Status for ${shipment.trackingId}` }}
                                sx={{
                                  height: 32,
                                  minWidth: 150,
                                  '& .MuiSelect-select': { py: 0.3, display: 'flex', alignItems: 'center' },
                                }}
                              >
                                {statuses.map((status) => (
                                  <MenuItem key={status} value={status}>
                                    <StatusChip status={status} />
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                            {shipment.driverNote && (
                              <Tooltip title={`Driver note: "${shipment.driverNote}"`} arrow>
                                <ReportProblemOutlinedIcon color="error" fontSize="small" sx={{ cursor: 'help' }} />
                              </Tooltip>
                            )}
                          </Stack>
                        </TableCell>

                        <TableCell className="sticky-last" align="center">
                          <Stack direction="row" spacing={0.6} justifyContent="center" alignItems="center">
                            <Tooltip
                              title={
                                isAssigned
                                  ? 'Return shipment to Unassigned Pool'
                                  : 'Assign shipment to Active Driver Queue'
                              }
                            >
                              <IconButton
                                size="small"
                                color={isAssigned ? 'warning' : 'primary'}
                                aria-label={isAssigned ? `Unassign ${shipment.trackingId}` : `Assign ${shipment.trackingId}`}
                                onClick={() => {
                                  if (isAssigned) {
                                    dispatch(unassignShipment(shipment.id));
                                    setToastMessage(`${shipment.trackingId} returned to Unassigned Pool.`);
                                  } else {
                                    dispatch(assignShipment({ shipmentId: shipment.id, driverId: DEMO_DRIVER_ID }));
                                    setToastMessage(`${shipment.trackingId} assigned to Active Driver Queue.`);
                                  }
                                }}
                              >
                                {isAssigned ? (
                                  <RemoveCircleOutlineRoundedIcon fontSize="small" />
                                ) : (
                                  <AddCircleOutlineRoundedIcon fontSize="small" />
                                )}
                              </IconButton>
                            </Tooltip>
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<VisibilityOutlinedIcon />}
                              onClick={() => setManifestShipmentId(shipment.id)}
                              sx={{ minHeight: 30, px: 1.1, fontSize: 12 }}
                            >
                              Manifest
                            </Button>
                          </Stack>
                        </TableCell>
                      </TableRow>

                      <TableRow>
                        <TableCell colSpan={9} sx={{ py: 0, px: 0, borderBottom: isExpanded ? '1px solid #dfe8ec' : 0 }}>
                          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                            <Box sx={{ px: 3, py: 2, bgcolor: '#f8fbfc', borderLeft: '4px solid #176b67' }}>
                              <Stack
                                direction={{ xs: 'column', md: 'row' }}
                                justifyContent="space-between"
                                alignItems={{ xs: 'flex-start', md: 'center' }}
                                spacing={1.5}
                                sx={{ mb: 1.5 }}
                              >
                                <Box>
                                  <Typography variant="subtitle2" fontWeight={800}>
                                    Nested Parcel Manifest · {shipment.trackingId}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    Recipient: {recipientFullName} ({shipment.recipient.company}) · {fullStreetAddress} · Phone: {shipment.recipient.phone}
                                  </Typography>
                                </Box>
                                <Stack direction="row" spacing={1} alignItems="center">
                                  {shipment.driverNote && (
                                    <Chip
                                      size="small"
                                      color="error"
                                      icon={<ReportProblemOutlinedIcon />}
                                      label={`Failure note: ${shipment.driverNote}`}
                                      sx={{ fontWeight: 700 }}
                                    />
                                  )}
                                  <Chip
                                    size="small"
                                    variant="outlined"
                                    label={`COD Total: ${formatMoney(shipment.codAmount)}`}
                                    sx={{ fontWeight: 800 }}
                                  />
                                </Stack>
                              </Stack>
                              <Divider sx={{ mb: 1.2 }} />
                              <Stack direction="row" spacing={1.5} useFlexGap flexWrap="wrap">
                                {shipment.products.map((product) => (
                                  <Paper
                                    key={product.id}
                                    variant="outlined"
                                    sx={{
                                      p: 1,
                                      pr: 1.6,
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 1.2,
                                      minWidth: 240,
                                      bgcolor: '#fff',
                                    }}
                                  >
                                    {product.thumbnail ? (
                                      <Box
                                        component="img"
                                        src={product.thumbnail}
                                        alt={product.title}
                                        sx={{ width: 36, height: 36, borderRadius: 1, objectFit: 'cover', bgcolor: '#f1f4f5' }}
                                      />
                                    ) : (
                                      <Box sx={{ width: 36, height: 36, borderRadius: 1, bgcolor: '#f1f4f5' }} />
                                    )}
                                    <Box sx={{ minWidth: 0, flex: 1 }}>
                                      <Typography variant="caption" fontWeight={700} noWrap display="block">
                                        {product.title}
                                      </Typography>
                                      <Typography variant="caption" color="text.secondary">
                                        Qty {product.quantity} × {formatMoney(product.price)} ={' '}
                                        <strong>{formatMoney(product.total)}</strong>
                                      </Typography>
                                    </Box>
                                  </Paper>
                                ))}
                              </Stack>
                            </Box>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    </Fragment>
                  );
                })}
                {filteredShipments.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={9} sx={{ py: 7, textAlign: 'center' }}>
                      <Typography fontWeight={700}>No shipments match your current filters</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4, mb: 1.5 }}>
                        Try clearing one of the active filters or searching for another tracking ID or recipient.
                      </Typography>
                      <Button size="small" variant="outlined" onClick={resetFilters}>
                        Reset all filters
                      </Button>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            justifyContent="space-between"
            spacing={1}
            sx={{ px: 2.5, py: 1.4, borderTop: '1px solid #edf1f3', bgcolor: '#fafcfd' }}
          >
            <Typography variant="caption" color="text.secondary">
              Seeded 1-to-1 from DummyJSON (/users?limit=25 + /carts?limit=20) · Normalized Redux Entity Adapter + localStorage sync
            </Typography>
            <Typography variant="caption" color="text.secondary" fontWeight={700}>
              {filteredShipments.length} visible · {shipments.length} total shipments
            </Typography>
          </Stack>
        </Paper>
      </Stack>

      <ManifestDialog
        shipment={manifestShipment}
        open={Boolean(manifestShipment)}
        onClose={() => setManifestShipmentId(null)}
      />

      <Dialog
        open={Boolean(failureDialogShipment)}
        onClose={() => setFailureDialogShipment(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Record failure note</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {failureDialogShipment?.trackingId} ·{' '}
            {failureDialogShipment
              ? fullName(failureDialogShipment.recipient.firstName, failureDialogShipment.recipient.lastName)
              : ''}
          </Typography>
          <TextField
            autoFocus
            fullWidth
            multiline
            minRows={3}
            label="Failure reason / dispatch note"
            value={failureReason}
            onChange={(event) => setFailureReason(event.target.value)}
            helperText="Saved to Redux so both Admin and Driver views see the exception reason."
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setFailureDialogShipment(null)} color="inherit">
            Cancel
          </Button>
          <Button onClick={confirmAdminFailureNote} color="error" variant="contained">
            Mark as Failed
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3200}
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
