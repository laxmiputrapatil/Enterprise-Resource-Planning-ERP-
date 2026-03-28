import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import EventListBanner from '../../components/apps/userprofile/events/event-list/EventListBanner';
import EventTypePage from '../../components/apps/userprofile/events/events-type/EventTypePage';

const EventTypeView = () => {
  return (
    <PageContainer title="Events Type" description="this is Events Type page">
      <Breadcrumb title="Events Type" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <EventListBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <EventTypePage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default EventTypeView;
