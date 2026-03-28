import React, { useEffect } from 'react';
import BlankCard from '/src/components/shared/BlankCard';
import CallLogTab from './CallLogTab';

const CallLogBanner = () => {

  return (
    <>
      <BlankCard>
        <CallLogTab />
      </BlankCard>
    </>
  );
};

export default CallLogBanner;
