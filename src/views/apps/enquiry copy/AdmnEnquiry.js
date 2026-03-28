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
    <PageContainer  title="User Profile" description="this is User Profile page">
      <Breadcrumb title="Reception" items={BCrumb}>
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
