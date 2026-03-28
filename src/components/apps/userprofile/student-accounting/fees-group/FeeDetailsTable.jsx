import React, { useEffect, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Box,
  TableFooter,
} from '@mui/material';
import accessDenied from 'src/assets/access-denied.png';
import { hitApi } from '../../../../../api/apiCall';

const mId = 11;
const sId = 2;

const FeeDetailsTable = ({ data }) => {
  const [access, setAccess] = useState({});
  // console.log(access);
  useEffect(() => {
    async function getAccessDetails() {
      const fd = new FormData();
      fd.append('subMenu', sId);
      fd.append('menuId', mId);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);

      if (res.success) {
        setAccess(res.data[0]);
      } else {
        setAccess({});
      }
    }
    getAccessDetails();
  }, []);

  // Calculate totals
  const totalAmount = data.details.reduce((sum, fee) => sum + parseFloat(fee.amount), 0);

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden', boxShadow: 'none', position: 'relative' }}>
      {/* Sticky Top Section */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          background: 'white',
          zIndex: 2,
          p: 2,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
          {data.branchName}
        </Typography>
        <Typography variant="subtitle1">Fee Group: {data.groupName}</Typography>
      </Box>

      {/* Scrollable Table */}
      <TableContainer
        sx={{
          maxHeight: '20rem',
          overflowY: 'auto',
          scrollbarWidth: 'none', // Hide scrollbar (for Firefox)
          '&::-webkit-scrollbar': { display: 'none' }, // Hide scrollbar (for Chrome, Safari)
        }}
      >
        <Table stickyHeader>
          {/* Sticky Table Head */}
          <TableHead>
            <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
              <TableCell sx={{ fontWeight: 'bold' }}>Sl No.</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Fees Type</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Account Name</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Amount</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>GST</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>With GST</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Without GST</TableCell>
            </TableRow>
          </TableHead>

          {/* Scrollable Table Body */}
          <TableBody>
            {data.details.map((fee, index) => (
              <TableRow key={fee.id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{fee.feesTypeName}</TableCell>
                <TableCell>{fee.accountName}</TableCell>
                <TableCell>₹{parseFloat(fee.amount).toLocaleString()}</TableCell>
                <TableCell>{fee.gst}%</TableCell>
                <TableCell>₹{parseFloat(fee.withGst).toLocaleString()}</TableCell>
                <TableCell>₹{parseFloat(fee.withoutGst).toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Sticky Footer for Total Amounts */}
      <Box
        sx={{
          position: 'sticky',
          bottom: 0,
          background: 'white',
          zIndex: 2,
          p: 2,
          // boxShadow: "0px -2px 4px rgba(0,0,0,0.1)",
          width: '100%',
        }}
      >
        <Table sx={{ width: '100%' }}>
          <TableFooter>
            <TableRow>
              <TableCell></TableCell>
              <TableCell></TableCell>
              <TableCell colSpan={3} sx={{ fontWeight: 'bold', textAlign: 'end' }}>
                Total:
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>₹{totalAmount.toLocaleString()}</TableCell>
              {/* <TableCell sx={{ fontWeight: "bold" }}>₹{totalWithGst.toLocaleString()}</TableCell> */}
              {/* <TableCell sx={{ fontWeight: "bold" }}>₹{totalWithoutGst.toLocaleString()}</TableCell> */}
            </TableRow>
          </TableFooter>
        </Table>
      </Box>
    </Paper>
  );
};

export default FeeDetailsTable;
