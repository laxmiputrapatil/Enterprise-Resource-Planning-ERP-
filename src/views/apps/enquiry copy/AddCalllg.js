import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import AddCallLog from '../../../components/apps/userprofile/reception/callLog/AddCallLog';
import CallLogBanner from '../../../components/apps/userprofile/reception/callLog/CallLogBanner';
import { useParams } from 'react-router';

const AddCalllg = () => {
  const { id } = useParams();

  return (
    <PageContainer title={id ? "Update Call Log" : "Add Call Log"} description={id ? "This is Update Call Log page" : "This is Add Call Log page"}>
      <Breadcrumb title={id ? "Update Call Log" : "Add Call Log"} subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <CallLogBanner />
        </Grid>
        <Grid size={12}>
          <AddCallLog />
        </Grid>
      </Grid>
    </PageContainer>
  )
}

export default AddCalllg