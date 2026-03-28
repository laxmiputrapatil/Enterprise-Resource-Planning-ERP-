import React from 'react';
import { Box, CardContent, Typography } from '@mui/material';
import Grid from '@mui/material/Grid2';
import icon_tasks from '../../../assets/images/svgs/icon-tasks.svg';
import icon_pie from '../../../assets/images/svgs/icon-pie.svg';
import { Link } from 'react-router';

const topcards = [
  {
    icon: icon_pie,
    route: '/reports/fees-reports',
    title: 'Fees',
    // digits: '96',
    bgcolor: 'primary',
  },
  {
    icon: icon_tasks,
    route: '/reports/attendance-reports',
    title: 'Attendance',
    // digits: '3,650',
    bgcolor: 'secondary',
  },
];

const ReportsTopCards = () => {
  return (
    <Grid
      container
      spacing={3}
      alignItems={'center'}
      justifyContent={'center'}
      sx={{ marginTop: '20px' }}
    >
      {topcards.map((topcard, i) => (
        <Grid size={{ xs: 12, sm: 4, lg: 2 }} key={i}>
          <Link to={topcard.route}>
            <Box bgcolor={topcard.bgcolor + '.light'} textAlign="center">
              <CardContent className="hoverCard">
                <img src={topcard.icon} alt={topcard.icon} width="50" />
                <Typography
                  color={topcard.bgcolor + '.main'}
                  mt={1}
                  variant="subtitle1"
                  fontWeight={600}
                >
                  {topcard.title}
                </Typography>
                <Typography color={topcard.bgcolor + '.main'} variant="h4" fontWeight={600}>
                  {topcard.digits}
                </Typography>
              </CardContent>
            </Box>
          </Link>
        </Grid>
      ))}
    </Grid>
  );
};

export default ReportsTopCards;
