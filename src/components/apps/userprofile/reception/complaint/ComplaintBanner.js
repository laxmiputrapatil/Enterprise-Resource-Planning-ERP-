import React from 'react';
import BlankCard from '/src/components/shared/BlankCard';
import ComplaintTab from './ComplaintTab';

const ComplaintBanner = () => {
  return (
    <>
      <BlankCard>
        <ComplaintTab />
      </BlankCard>
    </>
  )
}

export default ComplaintBanner