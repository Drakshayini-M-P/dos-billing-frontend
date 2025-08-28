import { useEffect } from 'react';
import { Modal, Box, Typography, TextField, Button, Stack, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { useForm, SubmitHandler } from 'react-hook-form';
import { Product, UpdateProductPayload } from '../../api/productsApi';

// Re-using the same style object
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

interface EditProductModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (productId: number, data: UpdateProductPayload) => void;
  product: Product | null; // The product to be edited
}

export default function EditProductModal({ open, onClose, onSubmit, product }: EditProductModalProps) {
  const { register, handleSubmit, formState: { errors }, reset } = useForm<UpdateProductPayload>();

  // This useEffect hook is crucial. It runs whenever the 'product' prop changes.
  // It resets the form and populates it with the new product's data.
  useEffect(() => {
    if (product) {
      reset(product);
    }
  }, [product, reset]);

  const handleFormSubmit: SubmitHandler<UpdateProductPayload> = (data) => {
    if (!product) return;
    
    // Format data to ensure numbers are sent correctly
    const formattedData = {
      ...data,
      stock: Number(data.stock),
      price: Number(data.price),
    };
    onSubmit(product.id, formattedData);
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={style}>
        <Typography variant="h6" component="h2">
          Edit Product: {product?.name}
        </Typography>
        <Box component="form" onSubmit={handleSubmit(handleFormSubmit)} sx={{ mt: 2 }}>
          <Stack spacing={2}>
            {/* We don't include all fields, only the ones you want to be editable */}
            <TextField 
              label="Product Name" 
              {...register('name', { required: "Product name is required" })}
              error={!!errors.name}
              helperText={errors.name?.message}
            />
            
            <FormControl fullWidth>
              <InputLabel id="status-select-label">Status</InputLabel>
              <Select
                labelId="status-select-label"
                label="Status"
                defaultValue={product?.status || 'Available'}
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
            <Button type="submit" variant="contained">Update Product</Button>
          </Stack>
        </Box>
      </Box>
    </Modal>
  );
}