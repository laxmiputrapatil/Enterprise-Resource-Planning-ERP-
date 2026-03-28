import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Divider,
  Grid2 as Grid,
  Typography,
  Table,
  TableBody,
  TableRow,
  TableCell,
  TableHead,
  Paper,
} from '@mui/material';

function PayslipTemplate({ payslip }) {
  if (!payslip) return null;

  const {
    employee_name,
    department,
    designation,
    month_year,
    salary_details,
    attendance_details,
    deduction_details,
  } = payslip;

  return (
    <Card sx={{ maxWidth: 900, margin: 'auto', mt: 4, boxShadow: 4 }}>
      <CardContent>
        {/* Header */}
        <Box textAlign="center" mb={2}>
          <Typography variant="h5" fontWeight="bold">
            PAYSLIP
          </Typography>
          <Typography variant="subtitle2">{month_year}</Typography>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {/* Employee details */}
        <Grid container spacing={2} mb={2}>
          <Grid size={{ xs: 6 }}>
            <Typography variant="body2">
              <strong>Name:</strong> {employee_name}
            </Typography>
          </Grid>
          <Grid size={{ xs: 6 }}>
            <Typography variant="body2">
              <strong>Designation:</strong> {designation}
            </Typography>
          </Grid>
          <Grid size={{ xs: 6 }}>
            <Typography variant="body2">
              <strong>Department:</strong> {department}
            </Typography>
          </Grid>
          <Grid size={{ xs: 6 }}>
            <Typography variant="body2">
              <strong>Staff ID:</strong> {payslip.staff_id}
            </Typography>
          </Grid>
        </Grid>

        {/* Attendance */}
        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
          Attendance Summary
        </Typography>
        <Paper variant="outlined" sx={{ mb: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Working Days</TableCell>
                <TableCell>Present</TableCell>
                <TableCell>Absent</TableCell>
                <TableCell>Leaves</TableCell>
                <TableCell>Effective Paid Days</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell>{attendance_details.working_days}</TableCell>
                <TableCell>{attendance_details.present_days}</TableCell>
                <TableCell>{attendance_details.absent_days}</TableCell>
                <TableCell>{attendance_details.leave_days}</TableCell>
                <TableCell>{attendance_details.effective_paid_days}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Paper>

        {/* Salary Details */}
        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
          Salary Details
        </Typography>
        <Paper variant="outlined" sx={{ mb: 2 }}>
          <Table size="small">
            <TableBody>
              <TableRow>
                <TableCell>Gross Salary</TableCell>
                <TableCell align="right">{salary_details.gross_salary}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Per Day Salary</TableCell>
                <TableCell align="right">{payslip.per_day_salary}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Total Deductions</TableCell>
                <TableCell align="right">{salary_details.total_deductions}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Paper>

        {/* Deductions */}
        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
          Deductions
        </Typography>
        <Paper variant="outlined" sx={{ mb: 2 }}>
          <Table size="small">
            <TableBody>
              <TableRow>
                <TableCell>Leave Deduction</TableCell>
                <TableCell align="right">{deduction_details.leave_deduction}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>PF Deduction</TableCell>
                <TableCell align="right">{deduction_details.pf_deduction}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>ESI Deduction</TableCell>
                <TableCell align="right">{deduction_details.esi_deduction}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Income Tax</TableCell>
                <TableCell align="right">{deduction_details.income_tax_deduction}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Professional Tax</TableCell>
                <TableCell align="right">{deduction_details.professional_tax_deduction}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Paper>

        {/* Net Pay */}
        <Box textAlign="right" mt={3}>
          <Typography variant="h6">
            Net Salary: <strong>{salary_details.net_salary}</strong>
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

export default PayslipTemplate;
