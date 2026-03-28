import React, { useEffect, useState } from 'react';
import { Box, CardContent, Typography } from '@mui/material';
import Grid from '@mui/material/Grid2';
import icon1 from '../../../assets/images/svgs/icon-connect.svg';
import icon2 from '../../../assets/images/svgs/icon-user-male.svg';
import icon3 from '../../../assets/images/svgs/icon-briefcase.svg';
import { Link } from 'react-router';
import { hitApi } from '../../../api/apiCall';

const topcards = [
  {
    icon: icon2,
    route: '/add-exam',
    title: 'Add Exam',
    // digits: '96',
    bgcolor: 'primary',
  },
  {
    icon: icon3,
    route: '/exam-list',
    title: 'Exams List',
    // digits: '3,650',
    bgcolor: 'warning',
  },
  {
    icon: icon1,
    route: '/create-exam',
    title: 'Create Exam',
    bgcolor: 'info',
  },
];

const pageId = 5;

const TopCardsExam = () => {
  const [cards, setCards] = useState([]);
  const [icons] = useState([icon1, icon2, icon3]);
  console.log(cards);

useEffect(() => {
  async function fetchSubMenu() {
    try {
      const storageKey = 'exam_cards';

      // ✅ Load cached data instantly
      const cachedCards = localStorage.getItem(storageKey);

      if (cachedCards) {
        setCards(JSON.parse(cachedCards));
      }

      // ✅ Always refresh from API (permissions can change)
      const fd = new FormData();
      fd.append('menuId', pageId);

      const res = await hitApi('permission/permission', 'getSubmenuDetails', fd);

      if (res?.data) {
        const filtered = res.data.filter((item) => item.is_view === '1');

        setCards(filtered);

        localStorage.setItem(
          storageKey,
          JSON.stringify(filtered)
        );
      }
    } catch (err) {
      console.log('Failed to fetch exam submenu', err);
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
      {cards?.slice(1).map((topcard, i) => (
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

export default TopCardsExam;
