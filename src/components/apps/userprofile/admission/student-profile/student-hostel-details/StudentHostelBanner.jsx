import React, { useEffect } from 'react';
import { Box, styled } from '@mui/material';
import BlankCard from '../../../../../shared/BlankCard';
import StudentProfileTab from '../StudentProfileTab';

const StudentHostelBanner = () => {

  return (
    <>
      <BlankCard>
        <StudentProfileTab />
      </BlankCard>
    </>
  );
};

export default StudentHostelBanner;
