import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../components/container/PageContainer';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import SessionSettingsBanner from '../components/apps/userprofile/settings/session-settings/SessionSettingsBanner';
import PayslipPage from '../components/apps/userprofile/pay-slip/PayslipPage';

const PaySlipPageView = () => {
  return (
    <PageContainer title="Payslip" description="this is Payslip Page page">
      <Breadcrumb title="Payslip" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <SessionSettingsBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <PayslipPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default PaySlipPageView;
