import React, { useRef, useEffect, useState } from 'react';
import { useParams, useLocation } from 'react-router';
import { Container, Box, Typography, Divider, Button, Grid2 as Grid } from '@mui/material';
import jsPDF from 'jspdf';
import { hitApi } from '/src/api/apiCall';
import html2canvas from 'html2canvas';


const CharacterView = () => {
  const { id } = useParams();
  const pdfRef = useRef();
  const [tcData, setTcData] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const certificateType = location.state?.type || 'Original';

  // console.log(tcData);

  useEffect(() => {
    fetchDetails();
  }, []);

  async function fetchDetails() {
    if (!id) return;
    setLoading(true);

    const fd = new FormData();
    fd.append('id', id);

    const res = await hitApi('certificate/characterCertificate', 'getDetailsForUpdate', fd);

    console.log('res', res);

    if (res.success && res.data.length > 0) {
      setTcData(res.data[0]);
    } else {
      setTcData({});
    }

    setLoading(false);
  }

const generatePDF = async () => {
  const downloadButton = document.getElementById("download-btn");

  if (downloadButton) {
    downloadButton.style.display = "none";
  }

  const element = pdfRef.current;

  const canvas = await html2canvas(element, {
    scale: 3, // high quality
    useCORS: true,
    logging: false,
  });

  const imgData = canvas.toDataURL("image/png");

  const pdf = new jsPDF("p", "mm", "a4");

  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 10;

  const contentWidth = pageWidth - margin * 2;

  const imgHeight = (canvas.height * contentWidth) / canvas.width;

  pdf.addImage(imgData, "PNG", margin, margin, contentWidth, imgHeight);

  pdf.save(`${tcData?.first_name || "Student"}_Character.pdf`);

  if (downloadButton) {
    downloadButton.style.display = "block";
  }
};

  if (loading) return <Typography>Loading...</Typography>;

  if (!tcData || Object.keys(tcData).length === 0) {
    return <Typography>No certificate data found.</Typography>;
  }

  return (
    <>
      <Button
        id="download-btn"
        onClick={generatePDF}
        variant="contained"
        color="primary"
        sx={{ mt: 3 }}
      >
        Download PDF
      </Button>
      <Box
        ref={pdfRef} // ← ADD THIS LINE
        sx={{
          padding: 3,
          position: 'relative',
          width: '8.27in', // A4 width in inches
          height: '11.69in', // A4 height in inches
          border: '1px solid black',
          margin: 'auto',
          backgroundColor: '#fff',
          // fontStyle: 'italic',
          // fontFamily: 'serif',
          fontFamily: 'Arial, sans-serif',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '3px', // Adjust for inner border position
            left: '3px', // Adjust for inner border position
            right: '3px', // Adjust for inner border position
            bottom: '3px', // Adjust for inner border position
            border: '4px solid black', // Inner border
            pointerEvents: 'none',
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            top: '10px', // Adjust for another inner border
            left: '10px', // Adjust for another inner border
            right: '10px', // Adjust for another inner border
            bottom: '10px', // Adjust for another inner border
            border: '1px solid black', //Another inner border
            pointerEvents: 'none',
          },
        }}
      >
        {/* Header */}
        <Box sx={{ fontFamily: '"Times New Roman", serif' }}>
          <Box
            sx={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Logo on Left */}
            <Box sx={{ position: 'absolute', left: 0, width: '90px', height: 'auto' }}>
              {tcData.printingLogo && (
                <img
                  src={tcData.printingLogo}
                  alt="College Logo"
                  style={{ width: 80, height: 80 }}
                />
              )}
              {/* <img src={Logo} alt="College Logo" width="100%" /> */}
            </Box>

            {/* Centered Text */}
            <Box sx={{ fontStyle: 'normal', textAlign: 'center', flex: 1, marginLeft: '-2rem' }}>
              <Typography
                variant="body2"
                sx={{
                  textTransform: 'uppercase',
                  fontWeight: 600,
                }}
              >
                {tcData?.marksCardTagLine}
              </Typography>

              <Typography
                sx={{
                  fontSize: 40,
                  align: 'center',
                  fontWeight: 'bold',
                  fontFamily: '"Courier Bold", serif',
                  textTransform: 'uppercase',
                  letterSpacing: 1.1,
                }}
                variant="h1"
              >
                {tcData?.marksCollageName}
              </Typography>

              <Typography
                sx={{
                  fontWeight: 'bolder',
                  fontFamily: '"Courier Bold", serif',
                  textTransform: 'uppercase',
                  letterSpacing: 1.1,
                }}
              >
                {tcData?.marksAddress}
              </Typography>
            </Box>
          </Box>

          {/* Footer line below header */}
          <Typography
            sx={{
              fontStyle: 'normal',
              fontWeight: 600,
              textAlign: 'center',
              marginLeft: '-2.3rem',
              // marginTop: '4px',
            }}
          >
            {/* College Code: KK208 &nbsp; Behind Sai Mandir, High Court Ring Road, Kalaburagi - 585 102 &nbsp;
          &#9742;: 08472259476 */}
            {tcData?.branchAddress}
          </Typography>
        </Box>

        <Box>
          {/* Top Thin Line */}
          <Box sx={{ borderBottom: '1px solid black', mb: '1px' }} />
          {/* Thick Center Line */}
          <Box sx={{ borderBottom: '3px solid black', mb: '1px' }} />
          {/* Bottom Thin Line */}
          <Box sx={{ borderBottom: '1px solid black' }} />
        </Box>

        {/* Main Body */}
        <Box padding={6}>
          {/* Date */}
          <Grid container alignItems={'end'} justifyContent={'end'} spacing={2} sx={{ mb: 10 }}>
            <Grid item xs={6}>
              <Typography sx={{ fontSize: 18 }}>
                Date:{' '}
                <Box component="span" sx={{ textDecoration: 'underline', fontWeight: 600 }}>
                  {tcData.date?.split('-').reverse().join('-')}
                </Box>
              </Typography>
            </Grid>
          </Grid>

          {/* Title */}
          <Typography
            variant="h2"
            align="center"
            fontWeight="bold"
            sx={{
              textDecoration: 'underline',
              fontStyle: 'normal',
              mt: 3,
              mb: 10,
              wordSpacing: '0.4rem',
            }}
          >
            CHARACTER CERTIFICATE
          </Typography>

          <Typography component="div" sx={{ fontSize: 18, lineHeight: 2, whiteSpace: 'pre-line' }}>
            <Box component="p" sx={{ textAlign: 'justify', my: 0 }}>
              This is to certify that Kumar/Kumari
              <Box
                component="span"
                sx={{
                  display: 'inline-block',
                  borderBottom: '1px dotted black',
                  borderRadius: '0',
                  minWidth: 200,
                  mx: 1,
                  textAlign: 'center',
                  fontWeight: 'bold',
                  letterSpacing: '0.15rem',
                }}
              >
                {tcData.first_name}
                &nbsp;
                {tcData.last_name && tcData.last_name !== '.' && tcData.last_name}
              </Box>
              .
            </Box>

            <Box
              component="p"
              sx={{ textAlign: 'justify', lineHeight: 2, whiteSpace: 'pre-line', my: 0 }}
            >
              S/o D/o
              <Box
                component="span"
                sx={{
                  display: 'inline-block',
                  borderBottom: '1px dotted black',
                  borderRadius: '0',
                  minWidth: 280,
                  mx: 1,
                  textAlign: 'center',
                  fontWeight: 'bold',
                  letterSpacing: '0.15rem',
                }}
              >
                {tcData.father_name}
              </Box>
              was a bonafide student of this College studying/studied in
              <Box
                component="span"
                sx={{
                  display: 'inline-block',
                  borderBottom: '1px dotted black',
                  borderRadius: '0',
                  minWidth: 300,
                  mx: 1,
                  textAlign: 'center',
                  fontWeight: 'bold',
                }}
              >
                {tcData.className}
              </Box>
              during the year(s)
              <Box
                component="span"
                sx={{
                  display: 'inline-block',
                  borderBottom: '1px dotted black',
                  borderRadius: '0',
                  minWidth: 200,
                  mx: 1,
                  textAlign: 'center',
                  fontWeight: 'bold',
                }}
              >
                {tcData.passingYear}
              </Box>
              .
            </Box>

            <Box
              // mt={3}
              component="p"
              sx={{ textAlign: 'justify' }}
            >
              {/* &nbsp;&nbsp;&nbsp;&nbsp; */}
              <Box component={'span'} sx={{ display: 'inline-block' }} textAlign={'right'}>
                <Typography sx={{ fontSize: 18, float: 'right' }}>
                  His / Her character and conduct were found satisfactory during
                </Typography>
              </Box>
              <br />
              his/her stay in this Institution. As per this College Records his/her date of Birth is
              <Box
                component="span"
                sx={{
                  display: 'inline-block',
                  borderBottom: '1px dotted black',
                  borderRadius: '0',
                  minWidth: 180,
                  textAlign: 'center',
                  fontWeight: 'bold',
                }}
              >
                {tcData.birthday?.split('-').reverse().join('-')}
              </Box>
              .
            </Box>
          </Typography>

          {/* Footer */}
          <Box sx={{ mt: 18, fontSize: 18 }}>
            {/* <Typography sx={{ mb: 1, fontSize: 18 }}><strong>Place:</strong> {tcData.place}</Typography> */}
            <Grid container justifyContent="end">
              {/* <Grid item>
                <Typography sx={{ fontSize: 18 }}><strong>Date:</strong> {tcData.date}</Typography>
              </Grid> */}
              <Grid item>
                <Typography sx={{ fontSize: 18 }}>Principal</Typography>
              </Grid>
            </Grid>
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default CharacterView;
