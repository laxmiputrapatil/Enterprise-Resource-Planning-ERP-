import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../../components/container/PageContainer';
import FollowerCard from 'src/components/apps/userprofile/followers/FollowerCard';
import AdmissionBanner from '../../../components/apps/userprofile/reception/enquiry/AdmissionBanner';
import ReferenceConfig from '../../../components/apps/userprofile/reception/enquiry/ReferenceConfig';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import AddStudent from '../../../components/apps/userprofile/reception/enquiry/AddStudent'
import AdmissionDetails from '../../../components/apps/userprofile/reception/enquiry/AdmissionDetails';

const AdmnDetails = () => {
  return (
    <PageContainer  title="Admission Details" description="this is Admission Details page">
      <Breadcrumb title="Admission Details" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <AdmissionBanner />
        </Grid>
        <Grid size={12}>
          <AdmissionDetails />
        </Grid>
      </Grid>
    </PageContainer>
  )
}

export default AdmnDetails;