import React, { forwardRef } from 'react';
import { Container, Box, Typography, Divider } from '@mui/material';
import sarLogo from 'src/assets/images/logos/Untitled (Logo).png';
import './DirectPrinting.css';
import Logo from '../../../../../assets/Logo.png';

const GeneralStudyCertificate = forwardRef(({ certificate }, ref) => {
  console.log(certificate, 'certificate in general study certificate');

  return (
    <Container
      ref={ref}
      sx={{
        width: '210mm',
        height: '297mm',
        border: '4px solid #ed1c23',
        padding: '20px',
        mt: 4,
        backgroundColor: 'white',
      }}
    >
      {/* Header Section */}
      <Box
        display={'flex'}
        justifyContent={'center'}
        alignItems={'center'}
        position={'relative'}
        textAlign="center"
        mb={3}
      >
        <Box position={'absolute'} left={0}>
          <img
            src={certificate?.printingLogo}

            alt="Institution Logo"
            width={95}
            // style={{ height: "80px" }}
          />
        </Box>
        <Box>
          {/* Trust Name */}
          {/* // color="#2f3091" */}
          {/* KAYAKA EDUCATION TRUST (R) */}
          {/* <Typography textAlign={'center'} lineHeight={2} variant="body2" fontWeight={'bold'} >
            {
              certificate?.marksCardTagLine
            }
          </Typography> */}
          <Typography
            textAlign={'center'}
            lineHeight={2}
            fontSize={15}
            variant="body2"
            fontWeight={'bold'}
            color="#2f3091"
            style={{ wordSpacing: '0.3rem', whiteSpace: 'pre-wrap' }}
          >
            {/* KAYAKA EDUCATION TRUST (R) */}
            {certificate?.marksCardTagLine}
          </Typography>

          <h1
            style={{
              margin: 0,
              letterSpacing: '1.2',
              textAlign: 'center',
              color: '#ed1c23',
              fontFamily: '"Arvo", serif',
            }}
          >
            {certificate?.marksCollageName}
          </h1>

          <h4
            style={{
              margin: 0,
              letterSpacing: '1.2',
              textAlign: 'center',
              lineHeight: 2,
              color: '#ed1c23',
              fontFamily: '"Arvo", serif',
            }}
          >
            {certificate?.marksAddress}
          </h4>
          {/* <Typography variant="h5" fontWeight="bold" color="#ed1c23" sx={{ wordSpacing: '0.4em' }}>
            {certificate.branchName?.replace(/ /g, " ")}
          </Typography> */}
          {/* <Typography mt={1} fontWeight={'bold'}>
            BEHIND SAI MANDIR KALABURAGI - KK0208
          </Typography> */}
        </Box>
      </Box>

      {/* Border */}
      <Divider sx={{ borderColor: '#ed1c23', borderBottomWidth: '5px' }} />
      <Divider sx={{ borderColor: '#f6cdd1', borderBottomWidth: '4px', mt: 0.5 }} />

      {/* Date */}
      <Box textAlign="right" my={2.5}>
        <Typography fontSize={18} lineHeight={1.5} fontWeight="bold">
          Date:{' '}
          {new Date().toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          })}
        </Typography>
      </Box>

      {/* Title */}
      <Box textAlign="center" mb={4}>
        <Typography
          variant="h6"
          fontWeight="bold"
          sx={{
            backgroundColor: 'red',
            color: '#ffffff',
            py: 1,
            px: 4,
            display: 'inline-block',
            border: '2px solid #000',
          }}
        >
          STUDY CERTIFICATE
        </Typography>
      </Box>

      {/* Certificate Content */}
      <Typography fontSize={18} lineHeight={1.5}>
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; This is to certify that Kumar/Kumari &nbsp;
        <strong style={{ wordSpacing: '0.3rem', whiteSpace: 'pre-wrap' }}>
          {certificate.studentName?.replace(/ /g, ' ') || 'N/A'}
        </strong>
        &nbsp; &nbsp;(S/o) &nbsp;/ &nbsp;(D/o) &nbsp;
        <strong style={{ wordSpacing: '0.3rem', whiteSpace: 'pre-wrap' }}>
          {certificate.fatherName || 'N/A'}
        </strong>{' '}
        &nbsp; &nbsp;is/has studying/studied from &nbsp;{' '}
        <strong>{certificate.joiningStandardName || 'N/A'} </strong>
        &nbsp; Standard to &nbsp; <strong>{certificate.completedStandardName || 'N/A'}</strong>
        &nbsp; Standard in our institution from &nbsp;{' '}
        <strong>{certificate.joiningDate || 'N/A'}</strong>
        &nbsp; to &nbsp; <strong>{certificate.completionDate || 'N/A'}</strong>
        &nbsp;Academic years.
      </Typography>
      <Typography fontSize={18} lineHeight={1.5} mt={2}>
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; The mother tongue of the candidate is{' '}
        <strong> {certificate.motherTongueName || 'N/A'} </strong> as per the admission registers of
        the institution. The above details are true and correct to the best of my knowledge.
      </Typography>

      {/* Footer */}
      <Box display="flex" justifyContent="space-between" mt={10}>
        <Typography fontSize={16} lineHeight={1.5} fontWeight="bold">
          Institution seal
        </Typography>
        <Box textAlign="center">
          <Typography fontSize={16} lineHeight={1.5} testAling={'center'} fontWeight="bold">
            Signature of
          </Typography>
          <Typography fontSize={16} lineHeight={1.5} fontWeight="bold">
            Head of the institution
          </Typography>
        </Box>
      </Box>

      <Box textAlign="center" sx={{ mt: 10 }}>
        <Typography textAlign={'right'} fontWeight={'bold'} fontSize={16} lineHeight={1.5}>
          ({certificate.branchHead})
        </Typography>
        <Divider sx={{ borderColor: '#ed1c23', borderBottomWidth: '4px', mt: 1, mb: 5 }} />
        {/* <Typography fontWeight="bold" mb={4}>
          COUNTER SIGNED BY ME
        </Typography>
        <Typography>
          Address, Seal & Office Telephone Number of
          <br />
          the Block Educational Officer/DDPU
        </Typography> */}
      </Box>
    </Container>
  );
});

export default GeneralStudyCertificate;
