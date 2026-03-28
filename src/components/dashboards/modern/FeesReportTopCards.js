import React, { useEffect, useState } from 'react';
import { Box, CardContent, Typography } from '@mui/material';
import Grid from '@mui/material/Grid2';
import icon_tasks from '../../../assets/images/svgs/icon-tasks.svg';
import icon_pie from '../../../assets/images/svgs/icon-pie.svg';
import office from '../../../assets/images/svgs/icon-office-bag-2.svg';
import master from '../../../assets/images/svgs/icon-master-card-2.svg';
import master2 from '../../../assets/images/svgs/icon-master-card.svg';
import { Link } from 'react-router';
import { hitApi } from '../../../api/apiCall';

const pageId = 14;

const topcards = [
  {
    icon: icon_pie,
    route: '/reports/fees-reports/fee-report',
    title: 'Allocation',
    // digits: '96',
    bgcolor: 'primary',
  },
  {
    icon: icon_tasks,
    route: '/reports/fees-reports/receit-report',
    title: 'Collection Wise',
    // digits: '3,650',
    bgcolor: 'secondary',
  },
  {
    icon: office,
    route: '/reports/fees-reports/due-report',
    title: 'Due Fees',
    // digits: '3,650',
    bgcolor: 'warning',
  },
  {
    icon: master,
    route: '/reports/fees-reports/gap-report',
    title: 'Gap Report',
    // digits: '3,650',
    bgcolor: 'error',
  },
];

const FeesReportTopCards = () => {
  const [cards, setCards] = useState([]);
  const [icons] = useState([icon_tasks, icon_pie, office, master, master2]);

 useEffect(() => {
  async function fetchSubMenu() {
    try {
      const storageKey = 'fees_report_cards'; // ✅ unique key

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
      console.log('Failed to fetch fees report submenu', err);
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

export default FeesReportTopCards;
