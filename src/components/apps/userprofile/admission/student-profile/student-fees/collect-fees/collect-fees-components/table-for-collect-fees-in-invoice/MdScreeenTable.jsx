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
} from '@mui/material';
import { List } from '@mui/icons-material';

export default function MdScreeenTable({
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
          whiteSpace: { xs: 'nowrap', md: 'unset' },
          position: 'relative',
          minWidth: { xs: 350, sm: 500 },
        }}
      >
        {/* Table Head */}
        <TableHead sx={{ position: 'sticky', top: 0, backgroundColor: 'white', zIndex: 2 }}>
          <TableRow>
            <TableCell sx={{ p: '0.25rem 0.5rem' }}>
              <Typography variant="body1">Fee Type</Typography>
            </TableCell>
            <TableCell sx={{ p: '0.25rem 0.5rem' }}>
              <Typography variant="body1">Discount</Typography>
            </TableCell>
            <TableCell sx={{ p: '0.25rem 0.5rem' }}>
              <Typography variant="body1">Amount</Typography>
            </TableCell>
          </TableRow>
        </TableHead>

        {/* Table Body */}
        <TableBody>
          {rows?.map((ele, idx) => (
            <TableRow key={ele.uniqueId || idx}>
              <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                <Typography variant="body1">
                  {idx + 1}. &nbsp; {ele?.fee_type_name}
                </Typography>
              </TableCell>

              <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                <TextField
                  size="small"
                  error={!!errors[ele.uniqueId]}
                  helperText={errors[ele.uniqueId]}
                  value={ele?.enteredDisc}
                  onChange={(e) => handleInputChange(ele.uniqueId, 'enteredDisc', e.target.value)}
                  InputProps={{
                    readOnly: access?.is_edit === '0',
                  }}
                  sx={{
                    '& .MuiInputBase-input.Mui-disabled, & .MuiInputBase-input[readonly]': {
                      backgroundColor: '#f5f5f5',
                      cursor: 'not-allowed',
                    },
                  }}
                />
              </TableCell>

              <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                <TextField
                  size="small"
                  error={!!errors[ele.uniqueId]}
                  helperText={errors[ele.uniqueId]}
                  value={ele?.enteredAmt}
                  onChange={(e) => handleInputChange(ele.uniqueId, 'enteredAmt', e.target.value)}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>

        {/* Table Footer */}
        <TableFooter sx={{ position: 'sticky', bottom: 0, backgroundColor: 'white', zIndex: 2 }}>
          {/* Row One */}
          <TableRow>
            <TableCell sx={{ p: '0.25rem 0.5rem' }}>
              <Typography textAlign={'end'} variant="h6" fontSize="14px">
                Total:
              </Typography>
            </TableCell>
            <TableCell sx={{ p: '0.25rem 0.5rem' }}>
              <Typography variant="body1">
                {formatCurrency(
                  rows?.reduce((accu, curr) => accu + Number(curr?.enteredDisc || 0), 0),
                  'INR',
                  'en-IN',
                )}
              </Typography>
            </TableCell>
            <TableCell sx={{ p: '0.25rem 0.5rem' }}>
              <Typography variant="body1">
                {formatCurrency(
                  rows?.reduce((accu, curr) => accu + Number(curr.enteredAmt || 0), 0),
                  'INR',
                  'en-IN',
                )}
              </Typography>
            </TableCell>
          </TableRow>

          {/* Row Two */}
          <TableRow>
            <TableCell>
              <Typography textAlign={'end'} variant="h6" fontSize="14px">
                Payable Amount:
              </Typography>
            </TableCell>
            <TableCell sx={{ p: '0.25rem 0.5rem' }}>
              <Typography variant="body1">
                {formatCurrency(
                  rows?.reduce((accu, curr) => accu + (Number(curr?.enteredAmt) || 0), 0) -
                    rows?.reduce((accu, curr) => accu + (Number(curr?.enteredDisc) || 0), 0),
                  'INR',
                  'en-IN',
                )}
              </Typography>
            </TableCell>
            <TableCell sx={{ p: '0.25rem 0.5rem' }}>
              <Button
                disabled={
                  isSubmitDisabled ||
                  disableCollectPaymentButton ||
                  (sizeSixOrFour !== 6 && remarks === '')
                }
                onClick={handleCollectFees}
                startIcon={<List />}
                fullWidth
              >
                Collect Payment
              </Button>
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </TableContainer>
  );
}
