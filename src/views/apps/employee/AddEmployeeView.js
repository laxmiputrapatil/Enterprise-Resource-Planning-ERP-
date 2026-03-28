import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import AddEmployee from '../../../components/apps/userprofile/employee/emp-list/AddEmployee';

const AddEmployeeView = () => {
  return (
    <PageContainer title="Add Employee" description="this is Add Employee page">
      <Breadcrumb title="Add Employee" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>{/* <PostalRecordBanner /> */}</Grid>
        <Grid size={12}>
          <AddEmployee />
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default AddEmployeeView;
