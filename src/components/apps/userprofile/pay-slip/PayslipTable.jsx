import React from 'react';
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
  Button,
  IconButton,
} from '@mui/material';
import { downloadPayslip } from './downloadPayslip';
import { Download } from '@mui/icons-material';

// Month name helper
const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function PayslipTable({ data, branch }) {
  return (
    <Box>
      {/* <Typography variant="h6" gutterBottom>
        Employee Payslips
      </Typography> */}
      <TableContainer component={Paper} sx={{ maxHeight: 500 }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  bgcolor: '#5D87FF',
                  color: '#fff',
                  fontWeight: 800,
                  top: 0,
                  zIndex: 1, // ensures header stays on top
                }}
              >
                <Typography variant="body2" color="inherit" fontWeight={1000}>
                  #
                </Typography>
              </TableCell>
              <TableCell
                sx={{
                  bgcolor: '#5D87FF',
                  color: '#fff',
                  fontWeight: 800,
                  top: 0,
                  zIndex: 1, // ensures header stays on top
                }}
              >
                <Typography variant="body2" color="inherit" fontWeight={1000}>
                  Employee Details
                </Typography>
              </TableCell>
              <TableCell
                sx={{
                  bgcolor: '#5D87FF',
                  color: '#fff',
                  fontWeight: 800,
                  top: 0,
                  zIndex: 1, // ensures header stays on top
                }}
              >
                <Typography variant="body2" color="inherit" fontWeight={1000}>
                  Month
                </Typography>
              </TableCell>
              {/* <TableCell
                sx={{
                  bgcolor: '#5D87FF',
                  color: '#fff',
                  fontWeight: 800,
                  top: 0,
                  zIndex: 1, // ensures header stays on top
                }}
              >
                <Typography variant="body2" color="inherit" fontWeight={1000}>
                  Year
                </Typography>
              </TableCell> */}
              <TableCell
                align="right"
                sx={{
                  bgcolor: '#5D87FF',
                  color: '#fff',
                  fontWeight: 800,
                  top: 0,
                  zIndex: 1, // ensures header stays on top
                }}
              >
                <Typography variant="body2" color="inherit" fontWeight={1000}>
                  Gross Salary
                </Typography>
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  bgcolor: '#5D87FF',
                  color: '#fff',
                  fontWeight: 800,
                  top: 0,
                  zIndex: 1, // ensures header stays on top
                }}
              >
                <Typography variant="body2" color="inherit" fontWeight={1000}>
                  Net Salary
                </Typography>
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  bgcolor: '#5D87FF',
                  color: '#fff',
                  fontWeight: 800,
                  top: 0,
                  zIndex: 1, // ensures header stays on top
                }}
              >
                <Typography variant="body2" color="inherit" fontWeight={1000}>
                  Total Deductions
                </Typography>
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  bgcolor: '#5D87FF',
                  color: '#fff',
                  fontWeight: 800,
                  top: 0,
                  zIndex: 1, // ensures header stays on top
                }}
              >
                <Typography variant="body2" color="inherit" fontWeight={1000}>
                  Payment Type
                </Typography>
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  bgcolor: '#5D87FF',
                  color: '#fff',
                  fontWeight: 800,
                  top: 0,
                  zIndex: 1, // ensures header stays on top
                }}
              >
                <Typography variant="body2" color="inherit" fontWeight={1000}>
                  Working Days
                </Typography>
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  bgcolor: '#5D87FF',
                  color: '#fff',
                  fontWeight: 800,
                  top: 0,
                  zIndex: 1, // ensures header stays on top
                }}
              >
                <Typography variant="body2" color="inherit" fontWeight={1000}>
                  Effective Paid Days
                </Typography>
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  bgcolor: '#5D87FF',
                  color: '#fff',
                  fontWeight: 800,
                  top: 0,
                  zIndex: 1, // ensures header stays on top
                }}
              >
                <Typography variant="body2" color="inherit" fontWeight={1000}>
                  Download Payslip
                </Typography>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((row, index) => (
              <TableRow
                key={row.id}
                hover
                sx={{
                  bgcolor: index % 2 !== 0 ? '#ECF2FF' : '#fff',
                  color: '#fff',
                  fontWeight: 800,
                  top: 0,
                  zIndex: 1, // ensures header stays on top
                }}
              >
                <TableCell>
                  <Typography variant="body2" color="initial">
                    {index + 1}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={1000} color="initial">
                    {row.employee_name}
                  </Typography>
                  <Typography variant="body2" color="initial">
                    Dept.: {row.department}
                  </Typography>
                  <Typography variant="body2" fontStyle={'italic'} color="initial">
                    Desig.: {row.designation}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color="initial">
                    {monthNames[Number(row.month) - 1]}
                  </Typography>
                  {/* </TableCell>
                <TableCell> */}
                  <Typography variant="body2" color="initial">
                    {row.year}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography variant="body2" color="initial">
                    ₹ {row.salary_details.gross_salary}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography variant="body2" color="initial">
                    ₹ {row.salary_details.net_salary}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography variant="body2" color="initial">
                    ₹ {row.salary_details.total_deductions}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography variant="body2" fontWeight={1000} color="initial">
                    {row.salary_details.paymentType}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography variant="body2" color="initial">
                    {row.attendance_details.working_days}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography variant="body2" color="initial">
                    {row.attendance_details.effective_paid_days}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <IconButton
                    onClick={() => {
                      downloadPayslip(row, branch);
                    }}
                  >
                    <Download />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default PayslipTable;
