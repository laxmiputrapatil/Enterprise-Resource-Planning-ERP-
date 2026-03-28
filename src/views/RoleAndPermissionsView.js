import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../components/container/PageContainer';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import RoleAndPermissionBanner from '../components/apps/userprofile/settings/roles-and-permissions/RoleAndPermissionBanner';
import RoleAndPermissionPage from '../components/apps/userprofile/settings/roles-and-permissions/RoleAndPermissionPage';

const RoleAndPermissionsView = () => {
  return (
    <PageContainer title="Roles & Permission" description="this is Roles & Permission page">
      <Breadcrumb title="Roles & Permissions" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <RoleAndPermissionBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <RoleAndPermissionPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default RoleAndPermissionsView;
