import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../components/container/PageContainer';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import CategoryBanner from '../components/apps/userprofile/admission/category/CategoryBanner';
import CategoryPage from '../components/apps/userprofile/admission/category/CategoryPage';

const CategoryView = () => {
  return (
    <PageContainer title="Categories" description="this is Categories page">
      <Breadcrumb title="Category" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <CategoryBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <CategoryPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default CategoryView;
