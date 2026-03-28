import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../../../components/container/PageContainer';
import Breadcrumb from '../../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import PostalRecord from '../../../../components/apps/userprofile/reception/postal-record/PostalRecord';

const PostalRecordView = () => {
  return (
    <PageContainer title="Postal Record" description="this is Postal Record page">
      <Breadcrumb title="Postal Record" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>{/* <AdmissionBanner /> */}</Grid>
        <Grid size={12}>
          <PostalRecord />
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default PostalRecordView;
