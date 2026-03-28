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
  useTheme,
} from '@mui/material';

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

function PayslipTemplate({ payslip, branch }) {
  const theme = useTheme();

  if (!payslip) return null;

  const {
    employee_name,
    department,
    designation,
    month,
    year,
    salary_details,
    attendance_details,
    deduction_details,
  } = payslip;

  // Modern color scheme
  const primaryColor = theme.palette.primary.main;
  const lightBackground = theme.palette.grey[50];
  const borderColor = theme.palette.grey[200];

  return (
    <Card
      sx={{
        maxWidth: 800,
        margin: 'auto',
        mt: 4,
        boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
        borderRadius: 2,
        overflow: 'hidden',
      }}
    >
      {/* Header with accent color */}
      <Box
        sx={{
          bgcolor: primaryColor,
          color: 'white',
          py: 2,
          textAlign: 'center',
        }}
      >
        <Typography variant="h3" fontWeight={600}>
          PAYSLIP
        </Typography>
        <Typography variant="h6" fontWeight={600}>
          {branch}
        </Typography>
        <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
          {monthNames[Number(month) - 1]} {year}
        </Typography>
      </Box>

      <CardContent sx={{ p: 3 }}>
        {/* Employee details */}
        <Grid container spacing={2} mb={3}>
          <Grid size={{ xs: 12 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              EMPLOYEE DETAILS
            </Typography>
            <Typography variant="body1" fontWeight={800} gutterBottom>
              {employee_name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {designation} • {department}
            </Typography>
          </Grid>
          {/* <Grid size={{ xs: 12, md: 6 }} sx={{ textAlign: { xs: 'left', md: 'right' } }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              STAFF INFORMATION
            </Typography>
            <Typography variant="body2" gutterBottom>
              ID: {payslip.staff_id}
            </Typography>
          </Grid> */}
        </Grid>

        <Divider sx={{ my: 2 }} />

        {/* Attendance */}
        <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ mb: 2 }}>
          Attendance Summary
        </Typography>
        <Paper
          variant="outlined"
          sx={{
            mb: 3,
            borderRadius: 1,
            borderColor: borderColor,
            overflow: 'hidden',
          }}
        >
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: lightBackground }}>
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

        {/* Salary and Deductions in two columns */}
        <Grid container spacing={3}>
          {/* Salary Details */}
          <Grid size={{ xs: 12, md: 12 }}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ mb: 2 }}>
              Earnings
            </Typography>
            <Paper
              variant="outlined"
              sx={{
                borderRadius: 1,
                borderColor: borderColor,
                overflow: 'hidden',
              }}
            >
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
                </TableBody>
              </Table>
            </Paper>
          </Grid>

          {/* Deductions */}
          <Grid size={{ xs: 12, md: 12 }}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ mb: 2 }}>
              Deductions
            </Typography>
            <Paper
              variant="outlined"
              sx={{
                borderRadius: 1,
                borderColor: borderColor,
                overflow: 'hidden',
              }}
            >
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
                    <TableCell align="right">
                      {deduction_details.professional_tax_deduction}
                    </TableCell>
                  </TableRow>
                  <TableRow sx={{ bgcolor: lightBackground }}>
                    <TableCell>
                      <strong>Total Deductions</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>{salary_details.total_deductions}</strong>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Paper>
          </Grid>
        </Grid>

        {/* Net Pay */}
        <Box
          sx={{
            mt: 4,
            p: 2,
            bgcolor: lightBackground,
            borderRadius: 1,
            textAlign: 'right',
          }}
        >
          <Typography variant="h6" fontWeight={600}>
            Net Salary: {salary_details.net_salary}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

export default PayslipTemplate;
