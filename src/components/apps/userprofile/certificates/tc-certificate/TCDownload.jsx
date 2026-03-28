import React, { useRef, useEffect, useState } from 'react';
import { useParams, useLocation } from 'react-router';
import {
  Box,
  Button,
  Container,
  Grid2 as Grid,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Paper,
  Avatar,
} from '@mui/material';
import jsPDF from 'jspdf';
import { hitApi } from '../../../../../api/apiCall';
import { dateToWords } from '../../../../../utils/date-to-words/dateToYears';
import html2canvas from 'html2canvas';

const combinationsName = [
  { fullName: 'PHYSICS, CHEMISTRY, MATHEMATICS, BIOLOGY', name: 'PCMB' },
  { fullName: 'PHYSICS, CHEMISTRY, MATHEMATICS, ELECTRONICS', name: 'PCME' },
  { fullName: 'PHYSICS, CHEMISTRY, MATHEMATICS, COMPUTER SCIENCE', name: 'PCMCS' },
];
const TCDownload = () => {
  const { id } = useParams();
  const pdfRef = useRef();
  const [tcData, setTcData] = useState({});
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

    const res = await hitApi('certificate/transferCertificate', 'getDetailsForUpdate', fd);

    console.log('res', res);

    if (res.success) {
      setTcData(res.data[0]);
    } else {
      setTcData({});
    }

    setLoading(false);
  }

const generatePDF = async () => {
  const downloadButton = document.getElementById('download-btn');
  if (downloadButton) downloadButton.style.display = 'none';

  const input = pdfRef.current;

  try {
    // Temporarily adjust the container for PDF generation
    const originalWidth = input.style.width;
    const originalTransform = input.style.transform;
    
    // Set a fixed width to match old code's windowWidth
    input.style.width = '1150px';
    input.style.transform = 'scale(1)';
    input.style.transformOrigin = 'top left';

    const canvas = await html2canvas(input, {
      scale: 2, // Reduced scale to match old code better
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      allowTaint: false,
      windowWidth: 1150, // Match old code's windowWidth
    });

    // Restore original styles
    input.style.width = originalWidth;
    input.style.transform = originalTransform;

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a4',
    });

    const imgWidth = 210; // A4 Width in mm
    const pageHeight = 297; // A4 Height in mm
    
    // Calculate height to maintain aspect ratio
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    // Add image with y offset to match old code's y:60
    pdf.addImage(imgData, 'PNG', 0, 60, imgWidth, imgHeight);
    
    // If content goes beyond one page, add more pages
    let heightLeft = imgHeight - pageHeight + 60;
    let position = 60;
    
    while (heightLeft > 0) {
      position = -pageHeight + 60;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(`${tcData?.studentName || 'Student'}_TC.pdf`);
  } catch (error) {
    console.error('PDF Error:', error);
  } finally {
    if (downloadButton) downloadButton.style.display = 'block';
  }
};

  if (loading) return <Typography>Loading...</Typography>;

  return (
    <Box
      p={3}
      ref={pdfRef}
      sx={{ fontFamily: 'Arial, sans-serif', backgroundColor: '#fff', padding: '10px' }}
    >
      {/* Download Button */}
      <Button
        id="download-btn"
        onClick={generatePDF}
        variant="contained"
        color="primary"
        sx={{ mt: 3 }}
      >
        Download PDF
      </Button>

      {/* Styled Table */}
      <Container sx={{ mt: '197' }}>
        <Grid container spacing={2}>
          <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
            <Box textAlign="center" mb={2}>
              <Typography variant="h4" fontWeight={'bold'} color="black" textTransform="uppercase">
                {certificateType}
              </Typography>
              <Typography textAlign={'left'} variant="h4" fontWeight={'bold'} color="black">
             TC No: {tcData?.tc_year}-{String(tcData?.tcNumber || '').padStart(3, '0')}
              </Typography>
            </Box>

            <TableContainer>
              <Table
                sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                size="small"
              >
                <TableBody>
                  <TableRow>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        width: '50%',
                        border: '1px solid black',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        1. Name of the College
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        width: '50%',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.school_name}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        2. Admission No. and Date
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.register_no} /{' '}
                        {tcData?.admission_date.split('-').reverse().join('-')}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        3. Name of the student in full
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.first_name} {tcData?.last_name}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        4. Place of Birth
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.placeOfBirth}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        width: '25%',
                        border: '1px solid black',
                        color: 'black',
                      }}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        5. Birth Taluka
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        width: '25%',
                        border: '1px solid black',
                        color: 'black',
                        textTransform: 'uppercase',
                      }}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.placeOfBirth}
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        width: '25%',
                        border: '1px solid black',
                        color: 'black',
                      }}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        6. Birth District
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        width: '25%',
                        border: '1px solid black',
                        color: 'black',
                        textTransform: 'uppercase',
                      }}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.district}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        width: '25%',
                        border: '1px solid black',
                        color: 'black',
                      }}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        7. Birth State
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        width: '25%',
                        border: '1px solid black',
                        color: 'black',
                        textTransform: 'uppercase',
                      }}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.state}
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        width: '25%',
                        border: '1px solid black',
                        color: 'black',
                      }}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        8. Gender
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        width: '25%',
                        border: '1px solid black',
                        color: 'black',
                        textTransform: 'uppercase',
                      }}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.gender}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        9. Nationality
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        INDIAN
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        10. Religion
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.religion}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        11. Caste
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.caste}
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        12. Sub Caste
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.subCast}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        13. Name of the Father
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.father_name}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        14. Name of the Mother
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.mother_name}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        15. Standard in which the student was studying at the time of leaving the
                        College (in words)
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.currentStandardName}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        16. Whether qualified for promotion to the next standard
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.promotionToHigher}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        17. Date of Birth (in figures and words)
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.birthday?.split('-').reverse().join('-')} &nbsp;
                        <small>
                          ({dateToWords(tcData?.birthday?.split('-').reverse().join('-'))})
                        </small>
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        18. Whether the Student belongs to Scheduled Caste or Scheduled Tribe
                      </Typography>
                    </TableCell>

                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.categoryName?.toUpperCase() === 'SC' ||
                        tcData?.categoryName?.toUpperCase() === 'ST'
                          ? `YES (${tcData?.categoryName})`
                          : 'NO (--)'}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        19. Details of subjects studied in I/II PUC
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        <table>
                          <tr>
                            <td style={{ width: '10ch', wordWrap: 'break-word' }}>PART I -</td>
                            <td>ENGLISH & {tcData?.optionalLanguage}</td>
                          </tr>
                          <tr>
                            <td style={{ width: '10ch', wordWrap: 'break-word' }}>PART II -</td>
                            <td>
                              {
                                combinationsName?.find(
                                  (opts) => opts.name === tcData?.selectCombination,
                                )?.fullName
                              }
                            </td>
                          </tr>
                        </table>
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        20. Medium of Instruction
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        English
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        21. Whether all Balance of fees paid or not
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        PAID
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        22. Fee concessions, if any (nature and period to be specified)
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      --
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        23. Scholarship if any (nature & period to be specified)
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      --
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        24. Date of Student's last attendance at College
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.iLastAttendance.split('-').reverse().join('-')}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        25. Number of College days up to the date of leaving
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.studentAttendance}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        26. Date on which the application for the Transfer Certificate was received
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.tcApplicationDate?.split('-').reverse().join('-')}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        27. Total number of days the student attended leaving
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      {tcData?.totalAttendance}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        28. Date of issue of the Transfer Certificate
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.tcIssuedDate?.split('-').reverse().join('-')}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      sx={{ fontWeight: 'bold', border: '1px solid black', color: 'black' }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        29. Character and Conduct
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 'bold',
                        border: '1px solid black',
                        textTransform: 'uppercase',
                        color: 'black',
                      }}
                      colSpan={2}
                    >
                      <Typography
                        fontSize={18}
                        fontWeight={'bold'}
                        color="black"
                        sx={{ whiteSpace: 'normal', fontFamily: 'Arial, sans-serif' }}
                      >
                        {tcData?.studentCharacter}
                      </Typography>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>

            {/* Footer with Student Photo and Principal */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mt={8}>
              <Avatar
                src={tcData?.profilePhoto}
                sx={{ width: 100, height: 120, border: '1px solid black', borderRadius: 0.5 }}
              />
              <Typography variant="h4" fontWeight={'bold'} mt={2} align="right">
                PRINCIPAL &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default TCDownload;
