import React from 'react';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import EventTopCards from '../../components/dashboards/modern/EventTopCards';
import PageContainer from '../../components/container/PageContainer';

const EventView = () => {

  return (
    <PageContainer title="Events" description="this is Events page">
      <Breadcrumb title="Events" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>

      <EventTopCards />
    </PageContainer>
  );
};

export default EventView;
