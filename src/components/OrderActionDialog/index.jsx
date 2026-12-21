import { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Typography, TextField, Box, CircularProgress,
  Alert, Chip, Stack,
} from '../../shims/mui/material.jsx';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CancelOutlinedIcon      from '@mui/icons-material/CancelOutlined';
import { orderStatusAction }   from '../../Actions/OrderStatusAction';

/**
 * OrderActionDialog
 *
 * Reusable approve / reject / complete dialog for orders and shipments.
 *
 * Props:
 *   open         — boolean
 *   onClose      — fn()
 *   onSuccess    — fn(result, actionType) — called after successful API call
 *   actionType   — 'approved' | 'rejected' | 'completed'
 *   row          — the order or shipment row object
 *   statusField  — which field is the current status (default: 'status')
 *   source       — 'order' | 'shipment'
 *   title        — optional override for dialog title
 */
function OrderActionDialog({
  open,
  onClose,
  onSuccess,
  actionType = 'approved',
  row,
  statusField = 'status',
  source      = 'order',
  title,
}) {
  const [reason,  setReason]  = useState('');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const isReject = actionType === 'rejected';
  const isComplete = actionType === 'completed';

  useEffect(() => {
    if (open) { setReason(''); setError(''); }
  }, [open]);

  if (!row) return null;

  const orderId = row.order_id || row.tracking_id || row.id;
  const oldStatus = row[statusField] || row.order_status || row.shipment_status || 'pending';
  const displayId = row.order_id || row.tracking_id || row.id || orderId;

  const handleConfirm = async () => {
    if (isReject && !reason.trim()) {
      setError('Please provide a reason for rejection.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await orderStatusAction({
        id: row.id ?? null,
        orderId,
        actionType,
        reason,
        oldStatus,
        source,
      });
      onSuccess?.(result, actionType);
      onClose();
    } catch (err) {
      setError(err.message || 'Action failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const dialogTitle =
    title ||
    (isReject
      ? 'Reject Order'
      : isComplete
      ? 'Mark Order Completed'
      : 'Approve Order');

  const confirmLabel = isReject
    ? 'Reject & Cancel'
    : isComplete
    ? 'Mark Completed'
    : 'Approve Order';

  const confirmColor = isReject ? 'error' : 'success';
  const nextStatusChip = isReject
    ? 'CANCELLED / REJECTED'
    : isComplete
    ? 'COMPLETED'
    : 'ACCEPTED';

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          {isReject
            ? <CancelOutlinedIcon color="error" />
            : <CheckCircleOutlinedIcon color="success" />}
          <Box>
            <Typography variant="h6" fontWeight={700} fontSize="1rem">
              {dialogTitle}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
              {displayId}
            </Typography>
          </Box>
        </Stack>
      </DialogTitle>

      <DialogContent>
        {/* Status change preview */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Chip label={String(oldStatus).toUpperCase()} size="small" variant="outlined" />
          <Typography variant="caption" color="text.secondary">→</Typography>
          <Chip
            label={nextStatusChip}
            size="small"
            color={confirmColor}
          />
        </Box>

        {/* Confirmation message */}
        <Typography variant="body2" color="text.secondary" mb={isReject ? 2 : 0}>
          {isReject
            ? `Rejecting order ${displayId} will move it to the Cancelled card. Please provide a reason:`
            : isComplete
            ? `Confirm delivery completion for order ${displayId}? It will move to the Completed card.`
            : `Accept order ${displayId}? It will move to the Accepted card where you can print its invoice.`}
        </Typography>

        {/* Reason field — required for reject, optional for approve/complete */}
        <TextField
          fullWidth
          multiline
          rows={3}
          size="small"
          label={isReject ? 'Rejection Reason *' : 'Note (optional)'}
          placeholder={
            isReject
              ? 'e.g. Out of stock - Item damaged'
              : isComplete
              ? 'e.g. Delivered and signed by customer'
              : 'e.g. Verified payment and stock'
          }
          value={reason}
          onChange={(e) => { setReason(e.target.value); setError(''); }}
          sx={{ mt: isReject ? 0 : 2 }}
          error={!!error && isReject && !reason.trim()}
        />

        {error && (
          <Alert severity="error" sx={{ mt: 1.5 }}>{error}</Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={loading} color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          color={confirmColor}
          onClick={handleConfirm}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={15} color="inherit" /> : null}
        >
          {loading ? 'Processing…' : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default OrderActionDialog;
