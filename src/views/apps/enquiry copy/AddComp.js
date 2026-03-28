import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import ComplaintBanner from '../../../components/apps/userprofile/reception/complaint/ComplaintBanner';
import AddComplaint from '../../../components/apps/userprofile/reception/complaint/AddComplaint';
import { useParams } from 'react-router';

const AddComp = () => {
  const { id } = useParams();

  return (
    <PageContainer title={id ? "Update Complaint" : "Add Complaint"} description={id ? "Update Complaint" : "Add Complaint"}>
      <Breadcrumb title={id ? "Update Complaint" : "Add Complaint"} subtitle={localStorage.getItem('currentBranchName') || ''}>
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