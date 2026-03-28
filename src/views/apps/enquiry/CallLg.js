import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import CallLog from '../../../components/apps/userprofile/reception/callLog/CallLog';
import CallLogBanner from '../../../components/apps/userprofile/reception/callLog/CallLogBanner';

const CallLg = () => {
  return (
    <PageContainer  title="Call Log" description="this is Call Log page">
      <Breadcrumb title="Call Log" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <CallLogBanner />
        </Grid>
        <Grid size={12}>
          <CallLog />
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default CallLg;
