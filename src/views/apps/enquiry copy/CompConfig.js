import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../../components/container/PageContainer';
import FollowerCard from 'src/components/apps/userprofile/followers/FollowerCard';
import AdmissionBanner from '../../../components/apps/userprofile/reception/enquiry/AdmissionBanner';
import ReferenceConfig from '../../../components/apps/userprofile/reception/enquiry/ReferenceConfig';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import AdmissionEnquiry from '../../../components/apps/userprofile/reception/enquiry/AdmissionEnquiry';
import ComplaintBanner from '../../../components/apps/userprofile/reception/complaint/ComplaintBanner';
import ComplaintConfig from '../../../components/apps/userprofile/reception/complaint/ComplaintConfig';

const CompConfig = () => {
  return (
    <PageContainer  title="Complaint Config" description="this is Complaint Config page">
    <Breadcrumb title="Complaint Config" subtitle={localStorage.getItem('currentBranchName') || ''}>
      <Box>
        <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
      </Box>
    </Breadcrumb>
    <Grid container spacing={3}>
      <Grid size={12}>
        <ComplaintBanner />
      </Grid>
      <Grid size={12}>
        <ComplaintConfig />
      </Grid>
    </Grid>
  </PageContainer>
  )
}

export default CompConfig