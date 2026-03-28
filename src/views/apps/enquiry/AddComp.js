import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../../components/container/PageContainer';
import FollowerCard from 'src/components/apps/userprofile/followers/FollowerCard';
import AdmissionBanner from '../../../components/apps/userprofile/reception/enquiry/AdmissionBanner';
import ReferenceConfig from '../../../components/apps/userprofile/reception/enquiry/ReferenceConfig';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import AddCallLog from '../../../components/apps/userprofile/reception/callLog/AddCallLog';
import CallLogBanner from '../../../components/apps/userprofile/reception/callLog/CallLogBanner';
import ComplaintBanner from '../../../components/apps/userprofile/reception/complaint/ComplaintBanner';
import AddComplaint from '../../../components/apps/userprofile/reception/complaint/AddComplaint';

const AddComp = () => {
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
              <AddComplaint />
            </Grid>
          </Grid>
        </PageContainer>
      )
}

export default AddComp;