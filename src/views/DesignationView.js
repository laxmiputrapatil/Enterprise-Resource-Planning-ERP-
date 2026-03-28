import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../components/container/PageContainer';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import EmployeeBanner from '../components/apps/userprofile/employee/EmployeeBanner';
import DepartmentPage from '../components/apps/userprofile/employee/deptartment/DepartmentPage';
import DesignationPage from '../components/apps/userprofile/employee/designation/DesignationPage';

const DesignationView = () => {
  return (
    <PageContainer title="Designation" description="this is Designation page">
      <Breadcrumb title="Designation" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <EmployeeBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <DesignationPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default DesignationView;
