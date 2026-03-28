import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../../../components/container/PageContainer';
import Breadcrumb from '../../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import AddPostalRecord from '../../../../components/apps/userprofile/reception/postal-record/AddPostalRecord';

const AddPostalRecordView = () => {
  return (
    <PageContainer title="Add Postal Record" description="this is Add Postal Record page">
      <Breadcrumb title="Add Postal Record" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>{/* <PostalRecordBanner /> */}</Grid>
        <Grid size={12}>
          <AddPostalRecord />
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default AddPostalRecordView;
