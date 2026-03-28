import React, { useEffect } from 'react';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box, styled } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import SettingsTopCards from '../components/dashboards/modern/SettingsTopCards';
import PageContainer from '../components/container/PageContainer';

const Settings = () => {
  return (
    <PageContainer title="Settings" description="this is Settings page">
      <Breadcrumb title="Settings" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>

      <SettingsTopCards />
    </PageContainer>
  );
};

export default Settings;
