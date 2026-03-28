import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import CallLogBanner from '../../../components/apps/userprofile/reception/callLog/CallLogBanner';
import CallLogConfig from '../../../components/apps/userprofile/reception/callLog/CallLogConfig';

const CallLgConfig = () => {
  return (
    <PageContainer  title="Call Log Config" description="this is Call Log Config page">
      <Breadcrumb title="Call Log Config" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <CallLogBanner />
        </Grid>
        <Grid size={12}>
          <CallLogConfig />
        </Grid>
      </Grid>
    </PageContainer>
  )
}

export default CallLgConfig