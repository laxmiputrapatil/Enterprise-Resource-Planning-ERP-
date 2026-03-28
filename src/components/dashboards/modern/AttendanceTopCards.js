import React, { useEffect, useState } from 'react';
import { Box, CardContent, Typography } from '@mui/material';
import Grid from '@mui/material/Grid2';
import icon_inbox from '../../../assets/images/svgs/icon-inbox.svg';
import icon_office_bag from '../../../assets/images/svgs/icon-office-bag-2.svg';
import { Link } from 'react-router';
import { hitApi } from '../../../api/apiCall';

const pageId = 13;

const topcards = [
  {
    icon: icon_office_bag,
    route: '/attendance/student-attendance',
    title: 'Student',
    // digits: '96',
    bgcolor: 'primary',
  },
  {
    icon: icon_inbox,
    route: '/attendance/teacher-attendance',
    title: 'Teacher',
    // digits: '3,650',
    bgcolor: 'secondary',
  },
];

const AttendanceTopCards = () => {
  const [cards, setCards] = useState([]);
  const [icons] = useState([icon_inbox, icon_office_bag]);

useEffect(() => {
  async function fetchSubMenu() {
    try {
      const storageKey = 'attendance_cards'; // ✅ unique key

      // ✅ Load cache first
      const cachedCards = localStorage.getItem(storageKey);

      if (cachedCards) {
        setCards(JSON.parse(cachedCards));
      }

      // ✅ Always refresh from API
      const fd = new FormData();
      fd.append('menuId', pageId);

      const res = await hitApi(
        'permission/permission',
        'getSubmenuDetails',
        fd
      );

      if (res?.data) {
        const filtered = res.data.filter(
          (item) => item.is_view === '1'
        );

        setCards(filtered);

        // ✅ Update cache
        localStorage.setItem(
          storageKey,
          JSON.stringify(filtered)
        );
      }
    } catch (err) {
      console.log('Failed to fetch attendance submenu', err);
    }
  }

  fetchSubMenu();
}, []);


  return (
    <Grid
      container
      spacing={3}
      alignItems={'center'}
      justifyContent={'center'}
      sx={{ marginTop: '20px' }}
    >
      {/* {topcards.map((topcard, i) => (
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
      ))} */}
      {cards?.map((topcard, i) => (
        <Grid size={{ xs: 12, sm: 4, lg: 2 }} key={i}>
          <Link to={topcard.link}>
            <Box bgcolor={topcard.bgcolor + '.light'} textAlign="center">
              <CardContent className="hoverCard">
                <img src={icons[i]} alt={icons[i]} width="50" />
                <Typography
                  color={topcard.bgcolor + '.main'}
                  mt={1}
                  variant="subtitle1"
                  fontWeight={600}
                >
                  {topcard.subMenuName}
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

export default AttendanceTopCards;
