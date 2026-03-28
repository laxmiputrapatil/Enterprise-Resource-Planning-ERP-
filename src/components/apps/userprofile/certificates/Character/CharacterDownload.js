import React, { forwardRef } from 'react';
import { Container, Box, Typography, Divider } from '@mui/material';

const CharacterDownload = forwardRef(({ certificate }, ref) => {
  return (
    <Container ref={ref} maxWidth="md" sx={{ border: '2px solid black', padding: 3, mt: 2 }}>
      {/* Header with Logo */}
      <Box display="flex" justifyContent="center" alignItems="center" flexDirection="column">
        {certificate.printingLogo && (
          <img
            src={certificate.printingLogo}
            alt="College Logo"
            style={{ width: 80, height: 80, marginBottom: 10 }}
          />
        )}
        <Typography variant="h5" fontWeight="bold" textAlign="center">
          {certificate.branchName}
        </Typography>
        <Typography variant="subtitle1" textAlign="center">
          {certificate.branchAddress}
        </Typography>
      </Box>

      <Divider sx={{ my: 2, borderBottom: '2px solid black' }} />

      {/* Title */}
      <Typography
        variant="h6"
        fontWeight="bold"
        textAlign="center"
        sx={{ textDecoration: 'underline' }}
      >
        CHARACTER CERTIFICATE
      </Typography>

      {/* Date */}
      <Box textAlign="right" sx={{ mb: 2 }}>
        <Typography variant="body1">
          Date: <strong>{certificate.date}</strong>
        </Typography>
      </Box>

      {/* Certificate Body */}
      <Typography variant="body1" sx={{ mb: 2 }}>
        This is to certify that{' '}
        <strong>
          Kumar/Kumari {certificate.first_name} {certificate.last_name}
        </strong>
        , S/o/D/o <strong>{certificate.father_name}</strong>, was a bonafide student of this
        college, studying in
        <strong> {certificate.className}</strong>, Section: <strong>{certificate.section}</strong>{' '}
        during the academic year <strong>{certificate.passingYear}</strong>.
      </Typography>

      <Typography variant="body1" sx={{ mb: 2 }}>
        His/Her character and conduct were found satisfactory during his/her stay in this
        institution. As per this College's records, his/her date of birth is{' '}
        <strong>_________</strong>.
      </Typography>

      {/* Signature */}
      <Box textAlign="right" sx={{ mt: 5 }}>
        <Typography variant="body1" fontWeight="bold">
          Principal
        </Typography>
      </Box>
    </Container>
  );
});

export default CharacterDownload;
