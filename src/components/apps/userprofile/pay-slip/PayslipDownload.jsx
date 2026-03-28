// PayslipDownload.jsx
import React from 'react';
import { Button, Card, CardContent, Typography, Divider, Grid2 as Grid } from '@mui/material';
import { downloadPayslip } from './downloadPayslip';
import PayslipTemplate from './PayslipTemplate';
import { Downloading } from '@mui/icons-material';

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

function PayslipDownload({ payslip, branch }) {
  // const handleDownload = () => {
  //   downloadPayslip(payslip, branch);
  // };

  return (
    <>
      <PayslipTemplate payslip={payslip} branch={branch} />
      {/* <Grid size={{ xs: 12 }} mt={5}>
        <Button fullWidth variant="contained" startIcon={<Downloading />} onClick={handleDownload}>
          Download PDF
        </Button>
      </Grid> */}
    </>
  );
}

export default PayslipDownload;
