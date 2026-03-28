import React, { useEffect, useState } from 'react';
import { Box, CardContent, Typography } from '@mui/material';
import Grid from '@mui/material/Grid2';
import icon_dd_date from '../../../assets/images/svgs/icon-dd-date.svg';
import icon_dd_invoice from '../../../assets/images/svgs/icon-dd-invoice.svg';
import icon_dd_mobile from '../../../assets/images/svgs/icon-inbox.svg';
import icon_master_card from '../../../assets/images/svgs/icon-master-card.svg';
import { Link } from 'react-router';
import { hitApi } from '../../../api/apiCall';

const topcards = [
  {
    icon: icon_dd_invoice,
    route: '/certificates/transfer-certificate',
    title: 'Transfer',
    bgcolor: 'primary',
  },
  {
    icon: icon_dd_date,
    route: '/certificates/study-certificate',
    title: 'Study',
    bgcolor: 'warning',
  },
  {
    icon: icon_dd_mobile,
    route: '/certificates/character-certificate',
    title: 'Character',
    bgcolor: 'success',
  },
  {
    icon: icon_master_card,
    route: '/certificates/bonafide-certificate',
    title: 'Bonafide',
    bgcolor: 'warning',
  },
];

const pageId = 9;

const CertificatesTopCards = () => {
  const [cards, setCards] = useState([]);
  const [icons] = useState([icon_dd_date, icon_dd_invoice, icon_dd_mobile, icon_master_card]);

useEffect(() => {
  async function fetchSubMenu() {
    try {
      const storageKey = 'certificates_cards'; // ✅ unique key

      // ✅ Load cache first
      const cachedCards = localStorage.getItem(storageKey);

      if (cachedCards) {
        setCards(JSON.parse(cachedCards));
      }

      // ✅ Always call API in background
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
      console.log('Failed to fetch certificates submenu', err);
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

export default CertificatesTopCards;
