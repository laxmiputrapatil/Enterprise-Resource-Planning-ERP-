import React, { useEffect, useState } from 'react';
import { Box, CardContent, Typography } from '@mui/material';
import Grid from '@mui/material/Grid2';
import { useNavigate } from 'react-router-dom';

import icon1 from '../../../assets/images/svgs/icon-connect.svg';
import icon2 from '../../../assets/images/svgs/icon-user-male.svg';
import icon3 from '../../../assets/images/svgs/icon-briefcase.svg';
import icon4 from '../../../assets/images/svgs/icon-mailbox.svg';
import icon5 from '../../../assets/images/svgs/icon-favorites.svg';
import icon6 from '../../../assets/images/svgs/icon-speech-bubble.svg';
import { Link } from 'react-router';
import { hitApi } from '../../../api/apiCall';

const topcards = [
  {
    icon: icon2,
    route: '/overall',
    title: 'Overall',
    // digits: '96',
    bgcolor: 'primary',
  },
  {
    icon: icon3,
    route: '/Classwise',
    title: 'classwise',
    // digits: '3,650',
    bgcolor: 'warning',
  },

    {
    icon: icon4,
    route: '/branchwise',
    title: 'Branchwise',
    // digits: '356',
    bgcolor: 'secondary',
  },
  {
    icon: icon4,
    route: '/studentwise',
    title: 'Studentwise',
    // digits: '356',
    bgcolor: 'secondary',
  },
  // {
  //   icon: icon5,
  //   route: '/visitor-log',
  //   title: 'Visitor Log',
  //   // digits: '696',
  //   bgcolor: 'error',
  // },
  // {
  //   icon: icon6,
  //   route: '/complaint',
  //   title: 'Complaint',
  //   // digits: '$96k',
  //   bgcolor: 'success',
  // },
];

const pageId = '2';
const OverviewTopcardCards = () => {
  const [cards, setCards] = useState([]);

  useEffect(() => {
    async function fetchSubMenu() {
      const fd = new FormData();
      fd.append('menuId', pageId);
      const res = await hitApi('permission/permission', 'getSubmenuDetails', fd);
      //
      if (res?.data) {
        // Filter where any of the permission flags is "1"
        const filtered = res.data.filter(
          (item) =>
            item.is_view === '1' &&
            (item.is_add === '1' || item.is_edit === '1' || item.is_delete === '1'),
        );
        setCards(filtered);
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

export default OverviewTopcardCards;
