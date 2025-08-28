import { useEffect, useState } from 'react';
import { getAllUsers, updateUserRole, impersonateUser, User } from '../api/adminApi';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableHead, TableRow, Select, MenuItem, FormControl, Button } from '@mui/material';
import { useAuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function AdminSettings() {
  // --- THIS IS THE MISSING LOGIC ---
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { startImpersonation } = useAuthContext();
  const navigate = useNavigate();

  const fetchUsers = () => {
    setLoading(true);
    getAllUsers()
      .then(setUsers)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = (userId: number, newRole: string) => {
    const originalUsers = [...users];
    setUsers(users.map(u => u.id === userId ? { ...u, role: newRole as User['role'] } : u));
    updateUserRole(userId, newRole)
      .catch(() => {
        alert("Error: Could not update user role.");
        setUsers(originalUsers);
      });
  };

  const handleImpersonate = (userId: number) => {
    if (window.confirm("Are you sure you want to log in as this user?")) {
      impersonateUser(userId)
        .then(response => {
          startImpersonation(response.accessToken);
          navigate('/');
        })
        .catch(err => alert("Error: Could not impersonate user."));
    }
  };
  // --- END OF MISSING LOGIC ---

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>Admin Settings</Typography>
      
      <Paper sx={{ p: 2, mb: 3, maxWidth: '400px' }}>
        <Typography variant="h6">System Statistics</Typography>
        {/* The 'users' variable is now correctly defined */}
        <Typography>Total Registered Users: {users.length}</Typography>
      </Paper>

      <Paper>
        <Typography variant="h6" sx={{ p: 2 }}>User Management</Typography>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} align="center">Loading users...</TableCell></TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.id} hover>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                      <Select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      >
                        <MenuItem value="ADMIN">Admin</MenuItem>
                        <MenuItem value="ACCOUNT">Account</MenuItem>
                        <MenuItem value="CUSTOMER">Customer</MenuItem>
                      </Select>
                    </FormControl>
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleImpersonate(user.id)}
                      disabled={user.role === 'ADMIN'}
                    >
                      Login As
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}