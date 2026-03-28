import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../../components/container/PageContainer';
import AdmissionBanner from '../../../components/apps/userprofile/reception/enquiry/AdmissionBanner';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import AdmissionEnquiry from '../../../components/apps/userprofile/reception/enquiry/AdmissionEnquiry';

const BCrumb = [
  {
    to: '/',
    title: 'Home',
  },
  {
    title: 'Admission',
  },
];

const AdmnEnquiry = () => {
  return (
    <PageContainer  title="Admission Enquiry" description="this is Admission Enquiry page">
      {/* <Breadcrumb title="Reception" items={BCrumb}> */}
      <Breadcrumb title="Admission Enquiry" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <AdmissionBanner />
        </Grid>
        <Grid size={12}>
          <AdmissionEnquiry />
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default AdmnEnquiry;
