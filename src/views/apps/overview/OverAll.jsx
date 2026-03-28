import React, { useEffect, useState } from 'react';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box, Card, Typography } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import { hitApi } from '../../../api/apiCall';

const OverAll = () => {
  const [overallFees, setOverallFees] = useState({
    total_assigned: 0,
    total_paid: 0,
    total_pending: 0,
  });

  useEffect(() => {
    async function fetchOverAll() {
      try {
        const fd = new FormData();
        fd.append('programType', 'getOverallFeesSummary');
        fd.append('authToken', localStorage.getItem('authToken'));

        // ✅ Correct usage pattern like your working code
        const res = await hitApi('overview/student', 'getOverallFeesSummary', fd);

        if (res?.success) {
          setOverallFees({
            total_assigned: res?.type?.total_assigned || 0,
            total_paid: res?.type?.total_paid || 0,
            total_pending: res?.type?.total_pending || 0,
          });
        } else {
          console.error('API failed:', res?.message);
        }
      } catch (err) {
        console.error('Error fetching overall fees:', err);
      }
    }

    fetchOverAll();
  }, []);

  // Card data populated from API
  const cardData = [
    {
      label: 'Total Allowance',
      value: `₹${overallFees.total_assigned.toLocaleString()}`,
      boxShadow: '0 4px 16px -6px #3cc9aa44',
      bgcolor: '#E3FFF7',
      color: 'black',
    },
    {
      label: 'Total Collection',
      value: `₹${overallFees.total_paid.toLocaleString()}`,
      boxShadow: '0 4px 16px -6px #b0c8e9',
      bgcolor: '#E3ECFF',
      color: 'black',
    },
  ];

  const balance = {
    label: 'Balance',
    value: `₹${overallFees.total_pending.toLocaleString()}`,
    boxShadow: '0 4px 16px -6px #F9BB56',
    bgcolor: '#FFF6E3',
    color: 'black',
  };

  return (
    <PageContainer title="Overall Fees" description="overall Fees summary">
      <Breadcrumb
        title="Overall Fees summary"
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
        {/* Row 1: Allowance & Collection */}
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
      </Box>
    </PageContainer>
  );
};

export default OverAll;
