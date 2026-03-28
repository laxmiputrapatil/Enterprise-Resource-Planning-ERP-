import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import EventEditPage from '../../components/apps/userprofile/events/event-edit/EventEditPage';
import EventEditBanner from '../../components/apps/userprofile/events/event-edit/EventEditBanner';

const EventEditView = () => {
  return (
    <PageContainer title="Edit Event" description="this is Edit Event page">
      <Breadcrumb title="Edit Event" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <EventEditBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <EventEditPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default EventEditView;
