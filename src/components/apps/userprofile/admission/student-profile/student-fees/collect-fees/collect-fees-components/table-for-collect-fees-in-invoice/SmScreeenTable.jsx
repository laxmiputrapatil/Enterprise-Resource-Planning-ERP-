import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  Typography,
  Paper,
  Button,
  TextField,
  Stack,
} from '@mui/material';
import { List } from '@mui/icons-material';

export default function SmScreeenTable({
  rows = [],
  errors = {},
  access,
  remarks,
  isSubmitDisabled,
  disableCollectPaymentButton,
  sizeSixOrFour,
  formatCurrency,
  handleInputChange,
  handleCollectFees,
}) {
  return (
    <TableContainer
      component={Paper}
      sx={{
        maxHeight: { xs: '65vh', md: '50vh' },
        overflowY: 'auto',
        overflowX: { xs: 'auto', md: 'hidden' },
        scrollbarWidth: 'none',
      }}
    >
      <Table
        sx={{
          position: 'relative',
          minWidth: { xs: 300, sm: 500 },
        }}
      >
        {/* Table Head */}
        <TableHead sx={{ position: 'sticky', top: 0, backgroundColor: 'white', zIndex: 2 }}>
          <TableRow>
            <TableCell sx={{ p: '0.5rem' }}>
              <Typography variant="body1" fontWeight="bold">
                Fees Details
              </Typography>
            </TableCell>
          </TableRow>
        </TableHead>

        {/* Table Body */}
        <TableBody>
          {rows?.map((ele, idx) => (
            <TableRow key={ele.uniqueId || idx}>
              <TableCell sx={{ p: '0.5rem', bgcolor: idx % 2 === 0 ? '#f8fafd' : '#fff' }}>
                {/* Fee Type */}
                <Typography mb={2} variant="body1" gutterBottom>
                  {idx + 1}. &nbsp; <strong>{ele?.fee_type_name}</strong>
                </Typography>

                {/* Discount */}
                <TextField
                  label="Enter Discount"
                  size="small"
                  error={!!errors[ele.uniqueId]}
                  helperText={errors[ele.uniqueId]}
                  value={ele?.enteredDisc}
                  onChange={(e) => handleInputChange(ele.uniqueId, 'enteredDisc', e.target.value)}
                  InputProps={{
                    readOnly: access?.is_edit === '0',
                  }}
                  InputLabelProps={{
                    sx: { fontWeight: 'bold' }, // Make label bold
                  }}
                  sx={{
                    mr: 1,
                    mb: 2,
                    '& .MuiInputBase-input.Mui-disabled, & .MuiInputBase-input[readonly]': {
                      backgroundColor: '#f5f5f5',
                      cursor: 'not-allowed',
                    },
                  }}
                  fullWidth
                />

                {/* Amount */}
                <TextField
                  label="Enter Amount"
                  size="small"
                  error={!!errors[ele.uniqueId]}
                  helperText={errors[ele.uniqueId]}
                  value={ele?.enteredAmt}
                  onChange={(e) => handleInputChange(ele.uniqueId, 'enteredAmt', e.target.value)}
                  fullWidth
                  InputLabelProps={{
                    sx: { fontWeight: 1000 }, // Make label bold
                  }}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>

        {/* Table Footer */}
        <TableFooter sx={{ position: 'sticky', bottom: 0, backgroundColor: 'white', zIndex: 2 }}>
          <TableRow>
            <TableCell sx={{ p: '0.5rem' }}>
              <Stack direction="row" justifyContent="space-between" mb={1}>
                <Typography variant="h6" fontSize="14px">
                  Total Discount:
                </Typography>
                <Typography variant="body1">
                  {formatCurrency(
                    rows?.reduce((accu, curr) => accu + Number(curr?.enteredDisc || 0), 0),
                    'INR',
                    'en-IN',
                  )}
                </Typography>
              </Stack>

              <Stack direction="row" justifyContent="space-between" mb={1}>
                <Typography variant="h6" fontSize="14px">
                  Total Amount:
                </Typography>
                <Typography variant="body1">
                  {formatCurrency(
                    rows?.reduce((accu, curr) => accu + Number(curr?.enteredAmt || 0), 0),
                    'INR',
                    'en-IN',
                  )}
                </Typography>
              </Stack>

              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h6" fontSize="14px">
                  Payable Amount:
                </Typography>
                <Button
                  disabled={
                    isSubmitDisabled ||
                    disableCollectPaymentButton ||
                    (sizeSixOrFour !== 6 && remarks === '')
                  }
                  onClick={handleCollectFees}
                  startIcon={<List />}
                  variant="contained"
                >
                  Collect Payment
                </Button>
              </Stack>
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </TableContainer>
  );
}
