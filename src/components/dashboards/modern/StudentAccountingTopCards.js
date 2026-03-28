import React, { useEffect, useState } from 'react';
import { Box, CardContent, Typography } from '@mui/material';
import Grid from '@mui/material/Grid2';
import icon1 from '../../../assets/images/svgs/icon-connect.svg';
import icon2 from '../../../assets/images/svgs/icon-user-male.svg';
import icon3 from '../../../assets/images/svgs/icon-briefcase.svg';
import icon4 from '../../../assets/images/svgs/icon-dd-date.svg';
import icon5 from '../../../assets/images/svgs/icon-dd-invoice.svg';
import { Link } from 'react-router';
import { hitApi } from '../../../api/apiCall';

const pageId = 11;
const topcards = [
  {
    icon: icon2,
    route: '/student-accounting/fees-type',
    title: 'Fees Type',
    // digits: '96',
    bgcolor: 'primary',
  },
  {
    icon: icon3,
    route: '/student-accounting/fees-group',
    title: 'Fees Group',
    // digits: '3,650',
    bgcolor: 'warning',
  },
  {
    icon: icon1,
    route: '/student-accounting/fees-allocation',
    title: 'Fee Allocation',
    // digits: '3,650',
    bgcolor: 'success',
  },
  {
    icon: icon4,
    route: '/student-accounting/custom-fees-allocation',
    title: 'Custom Fee',
    // digits: '3,650',
    bgcolor: 'info',
  },
  {
    icon: icon5,
    route: '/student-accounting/allocated-fees-list',
    title: 'Collect Fees',
    // digits: '3,650',
    bgcolor: 'primary',
  },
];

const StudentAccountingTopCards = () => {
  const [cards, setCards] = useState([]);
  const [icons] = useState([icon1, icon2, icon3, icon4, icon5]);

useEffect(() => {
  async function fetchSubMenu() {
    try {
      const storageKey = 'student_accounting_cards'; // ✅ unique key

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
      console.log('Failed to fetch student accounting submenu', err);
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

export default StudentAccountingTopCards;
