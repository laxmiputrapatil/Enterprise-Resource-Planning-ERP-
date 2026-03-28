import React from 'react';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import PageContainer from '../../components/container/PageContainer';
import LibraryTopCard from '../../components/dashboards/modern/LibraryTopCard';

const LibraryView = () => {
  return (
    <PageContainer title="Library" description="this is Library page">
      <Breadcrumb title="Library" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <LibraryTopCard />
    </PageContainer>
  );
};

export default LibraryView;
