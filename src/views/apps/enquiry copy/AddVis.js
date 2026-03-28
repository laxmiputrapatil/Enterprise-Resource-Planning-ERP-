import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import VisitorsLogTab from '../../../components/apps/userprofile/reception/visitor/VisitorsLogTab';
import AddVisitor from '../../../components/apps/userprofile/reception/visitor/AddVisitor';
import { useParams } from 'react-router';

const AddVis = () => {
  const { id } = useParams();

  return (
    <PageContainer title={id ? "Update Visitor Log" : "Add Visitor Log"} description={id ? "Update Visitor Log" : "Add Visitor Log"}>
      <Breadcrumb title={id ? "Update Visitor Log" : "Add Visitor Log"} subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <VisitorsLogTab />
        </Grid>
        <Grid size={12}>
          <AddVisitor />
        </Grid>
      </Grid>
    </PageContainer>
  )
}

export default AddVis