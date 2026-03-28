import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../components/container/PageContainer';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import SessionSettingsBanner from '../components/apps/userprofile/settings/session-settings/SessionSettingsBanner';
import SessionSettingsPage from '../components/apps/userprofile/settings/session-settings/SessionSettingsPage';

const SessionSettingsView = () => {
  return (
    <PageContainer title="Session Settings" description="this is Session Settings page">
      <Breadcrumb title="Session Settings" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <SessionSettingsBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <SessionSettingsPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default SessionSettingsView;
