import React, { useEffect, useState } from 'react';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import {
  Box,
  Card,
  Typography,
  TextField,
  Button,
  Stack,
  CircularProgress,
} from '@mui/material';
import { Search } from '@mui/icons-material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import { hitApi } from '../../../api/apiCall';

const StudentWise = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [studentData, setStudentData] = useState(null);

  // Default card layout
  const defaultCards = [
    {
      label: 'Total Allowance',
      value: '₹0',
      bgcolor: '#E3F2FD',
      color: '#1565C0',
      boxShadow: '0 4px 16px rgba(21, 101, 192, 0.2)',
    },
    {
      label: 'Total Paid',
      value: '₹0',
      bgcolor: '#E8F5E9',
      color: '#2E7D32',
      boxShadow: '0 4px 16px rgba(46, 125, 50, 0.2)',
    },
  ];

  const [cardData, setCardData] = useState(defaultCards);
  const [balance, setBalance] = useState({
    label: 'Balance',
    value: '₹0',
    bgcolor: '#FFF3E0',
    color: '#EF6C00',
    boxShadow: '0 4px 16px rgba(239, 108, 0, 0.2)',
  });

  // 🔍 Fetch student fees summary API
  const fetchStudentFeesSummary = async (rollNo) => {
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('programType', 'getStudentFeesSummary');
      fd.append('roll', rollNo); // ✅ Changed from studentId → rollNo
      fd.append('authToken', localStorage.getItem('authToken'));

      const res = await hitApi('overview/student', 'getStudentFeesSummary', fd);

      console.log('student summary:', res);

      if (res?.success && res?.type) {
        const total = res.type.total_assigned || 0;
        const paid = res.type.total_paid || 0;
        const pending = total - paid;

        setCardData([
          {
            label: 'Total Allowance',
            value: `₹${total.toLocaleString()}`,
            bgcolor: '#E3F2FD',
            color: '#1565C0',
            boxShadow: '0 4px 16px rgba(21, 101, 192, 0.2)',
          },
          {
            label: 'Total Paid',
            value: `₹${paid.toLocaleString()}`,
            bgcolor: '#E8F5E9',
            color: '#2E7D32',
            boxShadow: '0 4px 16px rgba(46, 125, 50, 0.2)',
          },
        ]);

        setBalance({
          label: 'Balance',
          value: `₹${pending.toLocaleString()}`,
          bgcolor: '#FFF3E0',
          color: '#EF6C00',
          boxShadow: '0 4px 16px rgba(239, 108, 0, 0.2)',
        });

        setStudentData(res.type);
      } else {
        setCardData(defaultCards);
        setBalance((prev) => ({ ...prev, value: '₹0' }));
        setStudentData(null);
      }
    } catch (error) {
      console.error('Error fetching student fee summary:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle search button click
  const handleSearch = () => {
    if (searchQuery.trim() === '') {
      alert('Please enter a student ID to search');
      return;
    }
    fetchStudentFeesSummary(searchQuery.trim());
  };

  return (
    <PageContainer title="Student Fees Summary" description="Student wise fees summary">
      <Breadcrumb
        title="Student Fees Summary"
        subtitle={localStorage.getItem('currentBranchName') || ''}
      >
        <Box>
          <img src={breadcrumbImg} alt="Breadcrumb" width={'165px'} />
        </Box>
      </Breadcrumb>

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
          px: { xs: 2, md: 6 },
          py: 4,
          alignItems: 'center',
        }}
      >
        {/* 🔍 Search Bar */}
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            borderBottom: '1px solid lightgrey',
            pb: 2,
          }}
        >
          <Stack direction="row" spacing={2} sx={{ width: '100%' }}>
            <TextField
              size="small"
              fullWidth
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter Student Roll no"
            />
            <Button
              variant="contained"
              color="primary"
              startIcon={<Search />}
              onClick={handleSearch}
              sx={{ whiteSpace: 'nowrap' }}
            >
              Search
            </Button>
          </Stack>
        </Box>

        {loading ? (
          <CircularProgress color="primary" sx={{ mt: 4 }} />
        ) : (
          <>
            {/* Row 1: Allowance & Paid */}
            <Box
              sx={{
                display: 'flex',
                gap: 3,
                width: '100%',
                flexWrap: 'wrap',
                justifyContent: 'center',
              }}
            >
              {cardData.map((card) => (
                <Card
                  key={card.label}
                  sx={{
                    flex: '1 1 330px',
                    minWidth: '240px',
                    maxWidth: '100%',
                    px: 4,
                    py: 3,
                    textAlign: 'center',
                    bgcolor: card.bgcolor,
                    boxShadow: card.boxShadow,
                    borderRadius: 2,
                    transition: 'box-shadow 0.2s',
                    '&:hover': {
                      boxShadow: card.boxShadow.replace('16px', '24px'),
                    },
                  }}
                >
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: card.color }}>
                    {card.label}
                  </Typography>
                  <Typography variant="h5" sx={{ color: card.color, fontWeight: 700 }}>
                    {card.value}
                  </Typography>
                </Card>
              ))}
            </Box>

            {/* Row 2: Balance Card */}
            <Box sx={{ width: '100%', mt: 2 }}>
              <Card
                sx={{
                  width: '100%',
                  px: 4,
                  py: 3,
                  textAlign: 'center',
                  bgcolor: balance.bgcolor,
                  boxShadow: balance.boxShadow,
                  borderRadius: 4,
                  transition: 'box-shadow 0.2s',
                  '&:hover': {
                    boxShadow: balance.boxShadow.replace('16px', '24px'),
                  },
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: balance.color }}>
                  {balance.label}
                </Typography>
                <Typography variant="h5" sx={{ color: balance.color, fontWeight: 700 }}>
                  {balance.value}
                </Typography>
              </Card>
            </Box>
          </>
        )}
      </Box>
    </PageContainer>
  );
};

export default StudentWise;
