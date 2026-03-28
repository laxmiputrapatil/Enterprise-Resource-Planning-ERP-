import React from 'react';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box, Grid2 } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import PageContainer from '../../components/container/PageContainer';
import BookCategoryPage from '../../components/apps/userprofile/library/BookCategoryPage';
import BooksPage from '../../components/apps/userprofile/library/BooksPage';

const BooksView = () => {
  return (
    <PageContainer title="Books" description="this is Books page">
      <Grid2 container spacing={2}>
        <Grid2 size={{ xs: 12 }}>
          <Breadcrumb title="Books" subtitle={localStorage.getItem('currentBranchName') || ''}>
            <Box>
              <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
            </Box>
          </Breadcrumb>
        </Grid2>
        <Grid2 size={{ xs: 12 }}>
          <BooksPage />
        </Grid2>
      </Grid2>
    </PageContainer>
  );
};

export default BooksView;
