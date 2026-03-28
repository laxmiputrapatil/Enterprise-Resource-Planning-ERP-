import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import VisitorLogConfig from '../../../components/apps/userprofile/reception/visitor/VisitorLogConfig';
import VisitorsLogTab from '../../../components/apps/userprofile/reception/visitor/VisitorsLogTab';

const VisLogConfig = () => {
  return (
    <PageContainer  title="Config Visitor Log" description="this is Config Visitor Log page">
    <Breadcrumb title="Config Visitor Log" subtitle={localStorage.getItem('currentBranchName') || ''}>
      <Box>
        <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
      </Box>
    </Breadcrumb>
    <Grid container spacing={3}>
      <Grid size={12}>
        <VisitorsLogTab />
      </Grid>
      <Grid size={12}>
        <VisitorLogConfig />
      </Grid>
    </Grid>
  </PageContainer>
  )
}

export default VisLogConfig