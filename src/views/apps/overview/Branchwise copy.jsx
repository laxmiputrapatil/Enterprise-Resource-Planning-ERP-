import React, { useState, useEffect } from 'react';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import {
  Box,
  Grid,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Button,
} from '@mui/material';
import { FilterAlt } from '@mui/icons-material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';

const Branchwise = () => {
  // Dummy branch data (replace with API later)
  const [branchList, setBranchList] = useState([
    { id: 1, name: 'Sarvijna College' },
    { id: 2, name: 'Sarvijna School' },
    { id: 3, name: 'Sarvijna English Medium School' },
  ]);

  const [selectedBranch, setSelectedBranch] = useState('');

  useEffect(() => {
    // Future API call can go here
  }, []);

  return (
    <PageContainer title="Branchwise Fees" description="Branch Fees summary">
      {/* Breadcrumb */}
      <Breadcrumb
        title="Branch Fees Summary"
        subtitle={localStorage.getItem('currentBranchName') || ''}
      >
        <Box>
          <img src={breadcrumbImg} alt="Breadcrumb" width={'165px'} />
        </Box>
      </Breadcrumb>

      {/* Main Content */}
      <Grid container spacing={2} mt={2} alignItems="center">
        {/* Branch Selection */}
        <Grid item xs={12} md={6} lg={4}>
          <FormControl fullWidth size="small">
            <InputLabel id="branchLabel">Select Branch</InputLabel>
            <Select
              labelId="branchLabel"
              label="Select Branch"
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              sx={{
                '& .MuiOutlinedInput-notchedOutline': { borderColor: 'black' },
                '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'black' },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'black' },
              }}
            >
              <MenuItem value="">
                <em>Select Branch</em>
              </MenuItem>
              {branchList.map((branch) => (
                <MenuItem key={branch.id} value={branch.id}>
                  {branch.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Filter Button beside Branch */}
        <Grid item xs={12} md="auto" lg="auto">
          <Button
            variant="contained"
            startIcon={<FilterAlt />}
            sx={{
              height: '40px',
              backgroundColor: '#5d87ff',
              textTransform: 'none',
              '&:hover': { backgroundColor: '#466ee6' },
            }}
          >
            Filter
          </Button>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default Branchwise;
