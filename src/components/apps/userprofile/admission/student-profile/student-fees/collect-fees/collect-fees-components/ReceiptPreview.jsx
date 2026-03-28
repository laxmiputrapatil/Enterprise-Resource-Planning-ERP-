// components/ReceiptPreview.jsx
import React from 'react';
import { Box, Typography, Table, TableRow, TableCell, TableBody } from '@mui/material';

const ReceiptPreview = ({ receiptData }) => {
  if (!receiptData) return null;

  const { studentName, receiptNumber, fees } = receiptData;

  return (
    <Box sx={{ p: 3, width: '210mm', minHeight: '297mm', background: '#fff' }}>
      <Typography variant="h5" gutterBottom>
        Receipt #{receiptNumber}
      </Typography>
      <Typography>Name: {studentName}</Typography>

      <Table>
        <TableBody>
          {fees.map((fee, index) => (
            <TableRow key={index}>
              <TableCell>{fee.label}</TableCell>
              <TableCell>{fee.amount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
};

export default ReceiptPreview;
