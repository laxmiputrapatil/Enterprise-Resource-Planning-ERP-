import React, { useEffect, useState } from 'react';
import { Box, CardContent, Typography } from '@mui/material';
import Grid from '@mui/material/Grid2';
import icon_tasks from '../../../assets/images/svgs/icon-tasks.svg';
import icon_pie from '../../../assets/images/svgs/icon-pie.svg';
import { Link } from 'react-router';
import { hitApi } from '../../../api/apiCall';

const pageId = 16;

const topcards = [
  {
    icon: icon_pie,
    route: '/reports/attendance-reports/overall-report',
    title: 'Overall',
    // digits: '96',
    bgcolor: 'primary',
  },
  {
    icon: icon_tasks,
    route: '/reports/attendance-reports/day-wise-report',
    title: 'Day Wise',
    // digits: '3,650',
    bgcolor: 'success',
  },
  {
    icon: icon_tasks,
    route: '/reports/attendance-reports/month-and-day-wise-report',
    title: 'Month & Day Wise',
    // digits: '3,650',
    bgcolor: 'success',
  },
  {
    icon: icon_tasks,
    route: '/reports/attendance-reports/visitor-log-report',
    title: 'Visitor Log',
    // digits: '3,650',
    bgcolor: 'success',
  },
];

const AttendanceReportTopCards = () => {
  const [cards, setCards] = useState([]);
  const [icons] = useState([icon_pie, icon_tasks, icon_pie, icon_tasks, icon_pie]);

  console.log(cards);

useEffect(() => {
  async function fetchSubMenu() {
    try {
      const storageKey = 'attendance_report_cards'; // ✅ unique key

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
      console.log('Failed to fetch attendance report submenu', err);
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
              <CardContent
                className="hoverCard"
                sx={{
                  minHeight: 150, // adjust to your UI
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >

                <img src={icons[i]} alt={icons[i]} width="50" />
                <Typography
                  color={topcard.bgcolor + '.main'}
                  mt={1}
                  variant="subtitle1"
                  fontWeight={600}
                  sx={{
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    width: '100%',
                  }}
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

export default AttendanceReportTopCards;
