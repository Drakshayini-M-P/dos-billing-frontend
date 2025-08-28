import { useState, useEffect, useMemo } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableHead, TableRow, IconButton, Stack, Select, MenuItem, FormControl, InputLabel, TextField } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { getProducts, deleteProduct, Product } from '../api/productsApi';
import { useModalContext } from '../context/ModalContext';
import ConfirmDialog from '../components/modals/ConfirmDialog';

export default function Products() {
  // --- STATE MANAGEMENT ---
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // State for the confirmation dialog
  const [dialogOpen, setDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // Get functions to open modals from our global context
  const { openAddProductModal, openEditProductModal } = useModalContext();

  // --- DATA FETCHING & MUTATIONS ---
  const fetchProducts = () => {
    setLoading(true);
    getProducts()
      .then(setAllProducts)
      .catch(err => console.error("Failed to fetch products:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // --- DELETE LOGIC ---
  const handleDeleteClick = (product: Product) => {
    setProductToDelete(product); // Set which product we are about to delete
    setDialogOpen(true);       // Open the confirmation dialog
  };

  const handleConfirmDelete = () => {
    if (productToDelete) {
      deleteProduct(productToDelete.id)
        .then(() => {
          fetchProducts(); // Refresh the list after successful deletion
        })
        .catch(err => {
          console.error("Failed to delete product:", err);
          alert("Error: Could not delete product.");
        })
        .finally(() => {
          setDialogOpen(false);      // Close the dialog
          setProductToDelete(null); // Clear the selected product
        });
    }
  };

  // --- FILTERING LOGIC ---
  const filteredProducts = useMemo(() => {
    return allProducts.filter(product => {
      const nameMatch = product.name?.toLowerCase().includes(searchTerm.toLowerCase());
      const statusMatch = statusFilter === 'All' || product.status === statusFilter;
      return nameMatch && statusMatch;
    });
  }, [allProducts, searchTerm, statusFilter]);

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('All');
  };

  // --- RENDER ---
  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4">Products</Typography>
        <Button variant="contained" onClick={() => openAddProductModal(fetchProducts)}>
          Create Product
        </Button>
      </Stack>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
          <TextField fullWidth label="Search for Product" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select value={statusFilter} label="Status" onChange={(e) => setStatusFilter(e.target.value)}>
              <MenuItem value="All">All Statuses</MenuItem>
              <MenuItem value="Available">Available</MenuItem>
              <MenuItem value="Disabled">Disabled</MenuItem>
            </Select>
          </FormControl>
          <Button onClick={clearFilters}>Clear Filters</Button>
        </Stack>
      </Paper>

      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Stock</TableCell>
              <TableCell>Price</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} align="center">Loading products...</TableCell></TableRow>
            ) : filteredProducts.length === 0 ? (
              <TableRow><TableCell colSpan={5} align="center">No products found.</TableCell></TableRow>
            ) : (
              filteredProducts.map((product) => (
                <TableRow key={product.id} hover>
                  <TableCell>{product.name}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: product.status === 'Available' ? 'success.main' : 'error.main', mr: 1 }} />
                      {product.status}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ color: product.stock < 10 ? 'error.main' : 'inherit' }}>{product.stock}</TableCell>
                  <TableCell>${(product.price || 0).toFixed(2)}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      aria-label="edit"
                      color="primary"
                      onClick={() => openEditProductModal(product, fetchProducts)}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      aria-label="delete"
                      color="error"
                      onClick={() => handleDeleteClick(product)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>

      <ConfirmDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Product"
        message={`Are you sure you want to permanently delete "${productToDelete?.name}"? This action cannot be undone.`}
      />
    </Box>
  );
}