import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../components/container/PageContainer';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import UserBasedPermission from '../components/apps/userprofile/employee/user-permission/UserBasedPermission';
import EmployeeBanner from '../components/apps/userprofile/employee/EmployeeBanner';

const UserBasedPermissionView = () => {
  return (
    <PageContainer title="User Based Permission" description="this is User Based Permission page">
      <Breadcrumb title="User Based Permissions" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <UserBasedPermission />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default UserBasedPermissionView;
