import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import EventCreatePage from '../../components/apps/userprofile/events/event-create/EventCreatePage';
import EventCreateBanner from '../../components/apps/userprofile/events/event-create/EventCreateBanner';

const EventCreateView = () => {
  return (
    <PageContainer title="Create Event" description="this is Create Event page">
      <Breadcrumb title="Create Event" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <EventCreateBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <EventCreatePage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default EventCreateView;
