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
import Complaint from '../../../components/apps/userprofile/reception/complaint/Complaint';
const Comp = () => {
    return (
        <PageContainer  title="User Profile" description="this is User Profile page">
          <Breadcrumb title="Reception" subtitle={localStorage.getItem('currentBranchName') || ''}>
            <Box>
              <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
            </Box>
          </Breadcrumb>
          <Grid container spacing={3}>
            <Grid size={12}>
              <ComplaintBanner />
            </Grid>
            <Grid size={12}>
              <Complaint />
            </Grid>
          </Grid>
        </PageContainer>
      );
}

export default Comp