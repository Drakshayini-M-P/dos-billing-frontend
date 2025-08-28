import { Modal, Box, Typography, TextField, Button, Stack, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { useForm, SubmitHandler } from 'react-hook-form';
import { NewProduct } from '../../api/productsApi';

// This is the styling for the modal's content box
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

interface AddProductModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: NewProduct) => void;
}

export default function AddProductModal({ open, onClose, onSubmit }: AddProductModalProps) {
  const { register, handleSubmit, formState: { errors }, reset } = useForm<NewProduct>({
    // Set default values for the form
    defaultValues: {
      status: 'Available',
      stock: 0,
      price: 0
    }
  });

  const handleFormSubmit: SubmitHandler<NewProduct> = (data) => {
    // react-hook-form handles number conversion, so this is simpler
    onSubmit(data);
    reset(); // Clear the form
  };

  const handleClose = () => {
    reset(); // Also clear the form on close
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose}>
      <Box sx={style}>
        <Typography variant="h6" component="h2">
          Create New Product
        </Typography>
        <Box component="form" onSubmit={handleSubmit(handleFormSubmit)} sx={{ mt: 2 }}>
          <Stack spacing={2}>
            <TextField 
              label="Product Name" 
              {...register('name', { required: "Product name is required" })} 
              error={!!errors.name}
              helperText={errors.name?.message}
            />
            
            {/* --- THIS IS THE NEW STATUS DROPDOWN --- */}
            <FormControl fullWidth>
              <InputLabel id="status-select-label">Status</InputLabel>
              <Select
                labelId="status-select-label"
                label="Status"
                defaultValue="Available"
                {...register('status')}
              >
                <MenuItem value="Available">Available</MenuItem>
                <MenuItem value="Disabled">Disabled</MenuItem>
              </Select>
            </FormControl>

            <TextField 
              label="Stock" 
              type="number" 
              {...register('stock', { required: "Stock is required", valueAsNumber: true, min: 0 })} 
              error={!!errors.stock}
              helperText={errors.stock?.message}
            />
            <TextField 
              label="Price" 
              type="number" 
              inputProps={{ step: "0.01" }}
              {...register('price', { required: "Price is required", valueAsNumber: true, min: 0.01 })} 
              error={!!errors.price}
              helperText={errors.price?.message}
            />
            <Button type="submit" variant="contained">Save Product</Button>
          </Stack>
        </Box>
      </Box>
    </Modal>
  );
}