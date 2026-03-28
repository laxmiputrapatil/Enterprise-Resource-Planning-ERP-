import React, { useEffect } from 'react';
import { Box, styled } from '@mui/material';
import BlankCard from '../../../../../shared/BlankCard';
import StudentProfileTab from '../StudentProfileTab';

const StudentTransportDetailsBanner = () => {

  return (
    <>
      <BlankCard>
        <StudentProfileTab />
      </BlankCard>
    </>
  );
};

export default StudentTransportDetailsBanner;
