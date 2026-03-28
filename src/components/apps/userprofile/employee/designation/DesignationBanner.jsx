import React, { useEffect } from 'react';
import { Box, styled } from '@mui/material';
import BlankCard from '../../../../shared/BlankCard';
import DesignationTab from './DesignationTab';

const DesignationBanner = () => {
  const ProfileImage = styled(Box)(() => ({
    backgroundImage: 'linear-gradient(#50b2fc,#f44c66)',
    borderRadius: '50%',
    width: '110px',
    height: '110px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto',
  }));
  const [isLoading, setLoading] = React.useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);
  return (
    <>
      <BlankCard>
        {/* {isLoading ? (
        <>
          <Skeleton variant="square" animation="wave" width="100%" height={330}></Skeleton>
        </>
      ) : (
        <CardMedia component="img" image={profilecover} alt={profilecover} width="100%" />
      )} */}

        {/**TabbingPart**/}
        <DesignationTab />
      </BlankCard>
    </>
  );
};

export default DesignationBanner;
