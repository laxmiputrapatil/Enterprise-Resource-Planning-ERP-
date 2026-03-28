import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import EditEmployee from '../../../components/apps/userprofile/employee/emp-list/EditEmployee';

const EditEmployeeView = () => {
  return (
    <PageContainer title="Edit Employee" description="this is Edit Employee page">
      <Breadcrumb title="Edit Employee" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>{/* <PostalRecordBanner /> */}</Grid>
        <Grid size={12}>
          <EditEmployee />
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default EditEmployeeView;
