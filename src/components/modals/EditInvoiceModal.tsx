import { useEffect } from 'react';
import { Modal, Box, Typography, Button, Stack, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { useForm, SubmitHandler } from 'react-hook-form';
import { Invoice, UpdateInvoicePayload } from '../../api/invoicesApi';

// --- THIS IS THE CRITICAL FIX ---
// This style object positions the modal in the center of the screen
// and gives it a white background so its content is visible.
const style = {
  position: 'absolute' as 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  borderRadius: 2,
  boxShadow: 24,
  p: 4,
};

interface EditInvoiceModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (invoiceId: number, data: UpdateInvoicePayload) => void;
  invoice: Invoice | null;
}

export default function EditInvoiceModal({ open, onClose, onSubmit, invoice }: EditInvoiceModalProps) {
  const { register, handleSubmit, reset } = useForm<UpdateInvoicePayload>();

  // This hook ensures that when the modal opens, the form is populated
  // with the correct, current status of the invoice being edited.
  useEffect(() => {
    if (invoice) {
      reset({ paymentStatus: invoice.paymentStatus });
    }
  }, [invoice, reset]);

  const handleFormSubmit: SubmitHandler<UpdateInvoicePayload> = (data) => {
    if (!invoice) return;
    onSubmit(invoice.id, data);
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={style}> {/* <-- The corrected style object is used here */}
        <Typography variant="h6" component="h2">
          Update Status for Invoice #{invoice?.invoiceId}
        </Typography>
        <Box component="form" onSubmit={handleSubmit(handleFormSubmit)} sx={{ mt: 2 }}>
          <Stack spacing={2}>
            <FormControl fullWidth>
              <InputLabel id="status-select-label">Payment Status</InputLabel>
              <Select
                labelId="status-select-label"
                label="Payment Status"
                defaultValue={invoice?.paymentStatus || 'Due'}
                {...register('paymentStatus')}
              >
                <MenuItem value="Paid">Paid</MenuItem>
                <MenuItem value="Due">Due</MenuItem>
                <MenuItem value="Draft">Draft</MenuItem>
              </Select>
            </FormControl>
            <Button type="submit" variant="contained">Update Status</Button>
          </Stack>
        </Box>
      </Box>
    </Modal>
  );
}