import React, { useEffect, useState } from 'react';
import { Box, CardContent, Typography } from '@mui/material';
import Grid from '@mui/material/Grid2';
import icon1 from '../../../assets/images/svgs/school-bus.png';
import icon2 from '../../../assets/images/svgs/taxi-driver.png';
import icon3 from '../../../assets/images/svgs/pie-chart (1).png';
import icon4 from '../../../assets/images/svgs/gas-pump.png';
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
  },{
    icon: icon4,
    route: '/create-exam2',
    title: 'Create Exam2',
    bgcolor: 'info2',
  },
];

const pageId = 20;

const TopCardsTransport = () => {
  const [cards, setCards] = useState([]);
  const [icons] = useState([icon1, icon2, icon3, icon4]);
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
      {cards?.map((topcard, i) => (
        <Grid size={{ xs: 12, sm: 4, lg: 2 }} key={i}>
          <Link to={topcard.link}>
            <Box bgcolor={topcard.bgcolor + '.light'} textAlign="center">
              <CardContent className="hoverCard">
                <img src={icons[i % icons.length]} alt="" width="50" />
                <Typography
                  color={topcard.bgcolor + '.main'}
                  mt={1}
                  variant="subtitle1"
                  fontWeight={600}
                >
                  {topcard.subMenuName}
                </Typography>
              </CardContent>
            </Box>
          </Link>
        </Grid>
      ))}
    </Grid>
  );
};

export default TopCardsTransport;
