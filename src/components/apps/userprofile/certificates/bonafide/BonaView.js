import React, { useRef, useEffect, useState } from 'react';
import { useParams, useLocation } from 'react-router';
import {
  Container,
  Grid2 as Grid,
  Box,
  Typography,
  Divider,
  Button,
  Paper,
  TextField,
} from '@mui/material';
import jsPDF from 'jspdf';
import { hitApi } from '../../../../../api/apiCall';
import logo from "../../../../../assets/Logo.png"
import html2canvas from 'html2canvas';


const BonaView = () => {
  const { id } = useParams();
  const pdfRef = useRef();
  const [tcData, setTcData] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const certificateType = location.state?.type || 'Original';

  console.log(tcData);

  useEffect(() => {
    fetchDetails();
  }, []);

  async function fetchDetails() {
    if (!id) return;
    setLoading(true);

    const fd = new FormData();
    fd.append('id', id);

    const res = await hitApi('certificate/bonofideCertificate', 'getDetailsForUpdate', fd);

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

    if (downloadButton) downloadButton.style.display = "none";

    const element = pdfRef.current;

    const canvas = await html2canvas(element, {
      scale: 3,
      useCORS: true,
      logging: false
    });

    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");

    const pageWidth = pdf.internal.pageSize.getWidth();
    const margin = 10;
    const contentWidth = pageWidth - margin * 2;

    const imgHeight = (canvas.height * contentWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", margin, margin, contentWidth, imgHeight);

    pdf.save(`${tcData?.first_name || "Student"}_Bonafide.pdf`);

    if (downloadButton) downloadButton.style.display = "block";
  };
  if (loading) return <Typography>Loading...</Typography>;

  if (!tcData || Object.keys(tcData).length === 0) {
    return <Typography>No certificate data found.</Typography>;
  }

  return (
    // <Box
    //   maxWidth="md"
    //   ref={pdfRef}
    //   elevation={3}
    //   sx={{
    //     p: 4,

    //     width: '210mm',
    //     height: '297mm',
    //     margin: 'auto',

    //     border: '2px solid black',
    //     borderRadius: '0',
    //   }}
    // >
    //   <Button
    //     id="download-btn"
    //     onClick={generatePDF}
    //     variant="contained"
    //     color="primary"
    //     sx={{ mt: 3 }}
    //   >
    //     Download PDF
    //   </Button>
    //   <Box display="flex" justifyContent="center" alignItems="center" flexDirection="column">
    //     {tcData.printingLogo && (
    //       <img
    //         src={tcData.printingLogo}
    //         alt="College Logo"
    //         style={{ width: 80, height: 80, marginBottom: 10 }}
    //       />
    //     )}
    //     <Typography variant="h4" fontWeight="bold" textAlign="center">
    //       {tcData.branchName}
    //     </Typography>
    //     <Typography variant="h4" textAlign="center">
    //       {tcData.branchAddress}
    //     </Typography>
    //   </Box>

    //   <Divider sx={{ my: 2, borderBottom: '2px solid black' }} />

    //   <Typography variant="h4" textAlign="center" fontWeight="bold" mt={8} mb={5}>
    //     BONAFIDE CERTIFICATE
    //   </Typography>

    //   <Grid container display={'flex'} justifyContent={'space-between'} spacing={2}>
    //     <Grid item xs={6}>
    //       <Typography variant="body1" sx={{fontSize: '22px', lineHeight: '2'}}>
    //         Admission No.: <strong>{tcData.admissionNo}</strong>
    //       </Typography>
    //     </Grid>
    //     <Grid item xs={6} textAlign="right">
    //       <Typography variant="body1" sx={{fontSize: '22px', lineHeight: '2'}}>
    //         Date: <strong>{tcData.date}</strong>
    //       </Typography>
    //     </Grid>
    //   </Grid>

    //   <Typography variant="body1" mt={8} sx={{fontSize: '20px', lineHeight: '2'}}>
    //     This is to certify that Kumar/Kumari <strong>{tcData.first_name}</strong>
    //     S/o D/o Shree <strong>{tcData.father_name}</strong> was studying in{' '}
    //     <strong>{tcData.className}</strong>
    //     during the year <strong>{tcData.studyingYear}</strong>.
    //   </Typography>

    //   <Typography variant="body1" mt={1} sx={{fontSize: '20px', lineHeight: '2'}}>
    //     His/Her Date of Birth is <strong>{tcData.dob}</strong>. He/She bears a good moral conduct.
    //   </Typography>

    //   <Typography variant="body1" mt={6} sx={{fontSize: '20px', lineHeight: '2'}}>
    //     <strong>Place:</strong> {tcData.place}
    //   </Typography>

    //   <Grid container justifyContent="space-between" mt={4}>
    //     <Grid item>
    //       <Typography variant="body1" sx={{fontSize: '20px', lineHeight: '2'}}>
    //         <strong>Date:</strong> {tcData.date}
    //       </Typography>
    //     </Grid>
    //     <Box textAlign="right" >
    //       <Typography  sx={{fontSize: '20px', lineHeight: '2'}} align="right">
    //       <strong>Principal</strong>
    //         <br /> ( {tcData.branchHead || 'N/A'} )
    //       </Typography>
    //     </Box>
    //   </Grid>
    // </Box>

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
          fontStyle: 'italic',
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
            
                <img
                 src={tcData?.printingLogo}
                  alt="College Logo"
                  style={{ width: 90, height: 90 }}
                />
            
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
          {/* Title */}
          <Typography
            variant="h2"
            align="center"
            fontWeight="bold"
            sx={{ textDecoration: 'underline', fontStyle: 'normal', mt: 3, mb: 15 }}
          >
            BONAFIED CERTIFICATE
          </Typography>

          {/* Date */}
          <Grid container justifyContent={'space-between'} spacing={2} sx={{ mb: 10 }}>
            <Grid item xs={6}>
              <Typography sx={{ fontStyle: 'italic', fontSize: 18 }}>
                Admission No:
                <Box component="span" sx={{ textDecoration: 'underline', fontWeight: 600 }}>
                  {tcData.admissionNo}
                </Box>
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography sx={{ fontStyle: 'italic', fontSize: 18 }}>
                Date:{' '}
                <Box component="span" sx={{ textDecoration: 'underline', fontWeight: 600 }}>
                  {tcData.date?.split('-').reverse().join('-')}
                </Box>
              </Typography>
            </Grid>
          </Grid>

          <Typography component="div" sx={{ fontSize: 18, lineHeight: 2.5 }}>
            <Box component="p">
              <Box component="span" sx={{ display: 'block', textAlign: 'center' }}>
                {/* <Typography  sx={{ fontStyle: 'italic', mb: 2 }}> */}
                This is to certify that Kumar/Kumari :
                <Box component="span" sx={{ textDecoration: 'underline', fontWeight: 600 }}>
                  {tcData.first_name}
                </Box>
                {/* </Typography> */}
              </Box>
              <Box component={'p'}>
                <Typography sx={{ fontSize: 18, lineHeight: 2.5 }}>
                  S/o D/o Shree &nbsp;
                  <Box component="span" sx={{ textDecoration: 'underline', fontWeight: 600 }}>
                    {tcData.father_name}
                  </Box>
                  &nbsp; was studying in &nbsp;
                  <Box component="span" sx={{ textDecoration: 'underline', fontWeight: 600 }}>
                    {tcData.className}
                  </Box>
                  &nbsp; during the year &nbsp;
                  <Box component="span" sx={{ textDecoration: 'underline', fontWeight: 600 }}>
                    {tcData.studyingYear}
                  </Box>
                </Typography>
              </Box>
              <Box component="span" sx={{ display: 'block', textAlign: 'left', mt: 1 }}>
                &nbsp; His/Her Date of Birth is &nbsp;
                <Box component="span" sx={{ textDecoration: 'underline', fontWeight: 600 }}>
                  {tcData.dob?.split('-').reverse().join('-')}
                </Box>
                &nbsp;He/She bears a good moral conduct.
              </Box>
            </Box>
          </Typography>

          {/* Footer */}
          <Box sx={{ mt: 15, fontSize: 18 }}>
            <Typography sx={{ mb: 1, fontSize: 18 }}>
              <strong>Place:</strong> {tcData.place}
            </Typography>
            <Grid container justifyContent="space-between">
              <Grid item>
                <Typography sx={{ fontSize: 18 }}>
                  <strong>Date:</strong> {tcData.date?.split('-').reverse().join('-')}
                </Typography>
              </Grid>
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

export default BonaView;
