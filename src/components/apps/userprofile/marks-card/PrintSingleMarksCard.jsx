import {
  Box,
  Button,
  CircularProgress,
  Grid2 as Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import Logo from 'src/assets/Logo.png';
import './PrintStyling.css';
import html2pdf from 'html2pdf.js';
import { useParams } from 'react-router';
import { hitApi } from '../../../../api/apiCall';
import borderImg from 'src/assets/border2.png';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Print } from '@mui/icons-material';

function PrintSingleMarksCard() {
  const printRef = useRef();
  const { id } = useParams();
  const [studentMarksData, setStudentMarksData] = useState(null);
  const [partOneMarks, setPartOneMarks] = useState([]);
  const [partTwoMarks, setPartTwoMarks] = useState([]);
  const [totals, setTotals] = useState({});
  const [isPrinting, setIsPrinting] = useState(false);
  // console.log(studentMarksData);

  function convertNumberToWords(number) {
    const numWords = [
      'ZERO',
      'ONE',
      'TWO',
      'THREE',
      'FOUR',
      'FIVE',
      'SIX',
      'SEVEN',
      'EIGHT',
      'NINE',
    ];
    return number
      ?.toString()
      ?.split('')
      ?.map((digit) => numWords[parseInt(digit)])
      ?.join(' ');
  }

  useEffect(() => {
    async function fetchMarkdDetails(examId) {
      const fd = new FormData();
      fd.append('id', examId);

      const res = await hitApi('importMarks/import', 'getStudentMarksCard', fd);
      
      if (res.success) {
        setStudentMarksData(res.data[0]);
      } else {
        setStudentMarksData({});
      }
    }
    fetchMarkdDetails(id);
  }, [id]);

  useEffect(() => {
    if (studentMarksData) {
      const parsedData1 = JSON.parse(studentMarksData?.part1);
      const parsedData2 = JSON.parse(studentMarksData?.part2);
      const parsedTotal = JSON.parse(studentMarksData?.total);
      // console.log(parsedTotal);
      const marksData1 = [
        {
          subject: parsedData1.l1Name,
          maxMarks: 100,
          marks: parseInt(parsedData1.l1Total),
          marksInWords: convertNumberToWords(parsedData1.l1Total),
        },
        {
          subject: parsedData1.l2Name,
          maxMarks: 100,
          marks: parseInt(parsedData1.l2Total),
          marksInWords: convertNumberToWords(parsedData1.l2Total),
        },
      ];
      const marksData2 = ['s1', 's2', 's3', 's4'].map((s) => ({
        subject: parsedData2[`${s}Name`],
        maxMarks: 100,
        marks: parseInt(parsedData2[`${s}Total`]),
        marksInWords: convertNumberToWords(parsedData2[`${s}Total`]),
      }));
      setPartOneMarks(marksData1);
      setPartTwoMarks(marksData2);
      setTotals(parsedTotal);
    }
  }, [studentMarksData]);

  // const generatePDF = () => {
  //     const element = printRef.current;

  //     // Apply scale before rendering
  //     element.style.transform = "scale(0.95)";
  //     element.style.transformOrigin = "top center";

  //     const opt = {
  //         margin: 0,
  //         // filename: "MarksCard.pdf",
  //         filename: `${studentMarksData?.studentName}-MarksSheet`,
  //         image: { type: "jpeg", quality: 0.98 },
  //         html2canvas: {
  //             scale: 2,
  //             useCORS: true,
  //             scrollX: 0,
  //             scrollY: 0,
  //         },
  //         jsPDF: {
  //             unit: "mm",
  //             format: "a4",
  //             orientation: "portrait",
  //         },
  //     };

  //     html2pdf()
  //         .set(opt)
  //         .from(element)
  //         .save()
  //         .then(() => {
  //             // Reset scale after PDF is generated
  //             element.style.transform = "scale(1)";
  //         });
  // };

  const generatePDF = () => {
    setIsPrinting(true);
    const input = printRef.current;
    html2canvas(input, {
      scale: 2,
      useCORS: true,
      scrollY: -window.scrollY, // ensures canvas captures from top
    }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');

      // Fixed dimensions for A4
      const pdfWidth = 210;
      const pdfHeight = 297;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('marks_card.pdf');
    });
    setIsPrinting(false);
  };

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
        <Box
          ref={printRef}
          className="a4-print"
          sx={{
            position: 'relative',
            width: '210mm',
            minHeight: '297mm',
            padding: '10mm',
            backgroundColor: '#fff',
            boxSizing: 'border-box',
            // border: '40px solid transparent',
            // borderImage: `url('/border2.png') 100 round`, // <-- Important line
          }}
        >
          <Box
            component="img"
            src="/border8.png"
            alt="Border"
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              zIndex: 0,
              pointerEvents: 'none',
            }}
          />
          <Box sx={{ position: 'relative', zIndex: 1, bgcolor: '#fff', p: 3 }}>
            {/* Header */}
            <Grid justifyContent={'space-between'} alignItems={'start'} container>
              <Grid item sx={{ xs: 3, sm: 3, md: 3, lg: 3, xl: 3 }}>
                <Stack>
                  <img src={studentMarksData?.systemLogo} alt="" width={100} />
                  <small style={{ textAlign: 'center' }}>
                    <strong>
                      College Code:
                      <br />
                      {studentMarksData?.collageCode}
                    </strong>
                  </small>
                </Stack>
              </Grid>
              <Grid item sx={{ xs: 6, sm: 6, md: 6, lg: 6, xl: 6 }} spacing={2}>
                {/* Trust Name */}
                <Typography
                  textAlign={'center'}
                  lineHeight={2}
                  variant="body2"
                  fontWeight={'bold'}
                  color="#2f3091"
                >
                  {/* KAYAKA EDUCATION TRUST (R) */}
                  {studentMarksData?.marksCardTagLine}
                </Typography>
                {/* College Name */}
                <>
                  <Typography
                    fontFamily={'"Arvo", serif'}
                    lineHeight={1}
                    letterSpacing={1.5}
                    textAlign={'center'}
                    variant="h3"
                    fontWeight={'bold'}
                    color="#ed1c23"
                  >
                    {
                      // studentMarksData?.name?.split(' ')[0]
                      studentMarksData?.marksCollageName
                    }
                  </Typography>
                  <Typography
                    fontFamily={'"Arvo", serif'}
                    letterSpacing={1.5}
                    lineHeight={2}
                    variant="body1"
                    fontWeight={'bold'}
                    color="#ed1c23"
                  >
                    {
                      studentMarksData?.marksAddress
                      // studentMarksData?.name?.split(' ').slice(1).join(' ')
                    }
                  </Typography>
                </>
                {/* Exam Name */}
                <Typography
                  lineHeight={1.5}
                  textAlign={'center'}
                  variant="h6"
                  fontWeight={'bold'}
                  color="initial"
                >
                  {studentMarksData?.examName}
                </Typography>
                <Typography
                  m={'auto'}
                  mt={1}
                  textAlign={'center'}
                  fontWeight={'bold'}
                  width={'fit-content'}
                  py={0.5}
                  px={1.5}
                  variant="h6"
                  bgcolor={'#ed1c23'}
                  color="white"
                >
                  Marks Card
                </Typography>
              </Grid>
              <Grid marginTop={2} item sx={{ xs: 3, sm: 3, md: 3, lg: 3, xl: 3 }}>
                <Stack>
                  <img src={'/JustShivraj.jpeg'} alt="" width={80} />
                </Stack>
              </Grid>
            </Grid>
            {/* Student Details */}
            <Table padding="0">
              <TableRow>
                {/* Left Table */}
                <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                  <Table>
                    <TableRow>
                      <TableCell sx={{ p: '0.25rem 0.5rem', width: '18ch' }}>
                        <Box display="flex" justifyContent={'space-between'} alignItems="center">
                          <Box>
                            <Typography variant="body2" fontWeight="light">
                              ಅರ್ಜಿದಾರರ ಹೆಸರು
                            </Typography>
                            <Typography variant="body2" fontWeight="bold" color="initial">
                              Candidate's Name
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="h1" fontWeight="light" color="initial">
                              {'}'}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell align="left" sx={{ p: '0.25rem 0.5rem' }}>
                        <Typography textAlign={'left'} fontWeight="bolder" color="#2f3091">
                          {studentMarksData?.studentName}
                        </Typography>
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell sx={{ p: '0.25rem 0.5rem', width: '18ch' }}>
                        <Box display="flex" justifyContent={'space-between'} alignItems="center">
                          <Box>
                            <Typography variant="body2" fontWeight="light">
                              ತಂದೆಯ ಹೆಸರು
                            </Typography>
                            <Typography variant="body2" fontWeight="bold" color="initial">
                              Father's Name
                            </Typography>
                          </Box>
                          &nbsp;
                          <Typography variant="h1" fontWeight="light" color="initial">
                            {'}'}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="left" sx={{ p: '0.25rem 0.5rem' }}>
                        <Typography fontWeight="bolder" color="#2f3091">
                          {studentMarksData?.fatherName}
                        </Typography>
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell sx={{ p: '0.25rem 0.5rem', width: '15ch' }}>
                        <Box display="flex" justifyContent={'space-between'} alignItems="center">
                          <Box>
                            <Typography variant="body2" fontWeight="light">
                              ತಾಯಿಯ ಹೆಸರು
                            </Typography>
                            <Typography variant="body2" fontWeight="bold" color="">
                              Mother's Name
                            </Typography>
                          </Box>
                          &nbsp;
                          <Typography variant="h1" fontWeight="light" color="initial">
                            {'}'}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                        <Typography fontWeight="bolder" color="#2f3091">
                          {studentMarksData?.motherName}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  </Table>
                </TableCell>

                {/* Right Table */}
                <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                  <Table>
                    <TableRow>
                      <TableCell sx={{ p: '0.25rem 0.5rem', width: '22ch' }}>
                        <Box display="flex" justifyContent={'space-between'} alignItems="center">
                          <Box>
                            <Typography variant="body2" fontWeight="light">
                              ನೋಂದಣಿ ಸಂಖ್ಯೆ
                            </Typography>
                            <Typography variant="body2" fontWeight="bold" color="initial">
                              Enrollment Number
                            </Typography>
                          </Box>
                          &nbsp;
                          <Typography variant="h1" fontWeight="light" color="initial">
                            {'}'}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                        <Typography fontWeight="bolder" color="#2f3091">
                          {studentMarksData?.enrollmentNo}
                        </Typography>
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell sx={{ p: '0.25rem 0.5rem', width: '22ch' }}>
                        <Box display="flex" justifyContent={'space-between'} alignItems="center">
                          <Box>
                            <Typography variant="body" fontWeight="light">
                              ಸ್ಯಾಟ್ಸ್ ಸಂಖ್ಯೆ
                            </Typography>
                            <Typography fontWeight="bolder" color="initial">
                              SATS Number
                            </Typography>
                          </Box>
                          &nbsp;
                          <Typography variant="h1" fontWeight="light" color="initial">
                            {'}'}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                        <Typography fontWeight="bolder" color="#2f3091">
                          {studentMarksData?.satNo}
                        </Typography>
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell sx={{ p: '0.25rem 0.5rem', width: '22ch' }}>
                        <Box display="flex" justifyContent={'space-between'} alignItems="center">
                          <Box>
                            <Typography variant="body2" fontWeight="light">
                              ತಿಂಗಳು / ಪರೀಕ್ಷೆಯ ವರ್ಷ
                            </Typography>
                            <Typography variant="body2" fontWeight="bold" color="">
                              Month / Exam Year
                            </Typography>
                          </Box>
                          &nbsp;
                          <Typography variant="h1" fontWeight="light" color="initial">
                            {'}'}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                        <Typography fontWeight="bolder" color="#2f3091">
                          {/* {studentMarksData?.month} */}
                          {new Date(`${studentMarksData?.month.split('-')[1]}`).toLocaleString(
                            'default',
                            { month: 'long' },
                          )}{' '}
                          {studentMarksData?.month.split('-')[0]}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  </Table>
                </TableCell>
              </TableRow>
            </Table>

            {/* Marks Obtained */}
            <TableContainer sx={{ mx: 'auto', my: 4 }}>
              <Table
                sx={{
                  borderCollapse: 'collapse',
                  width: '100%',
                  tableLayout: 'fixed',
                  '& thead th, & tbody td, & tfoot td': {
                    border: '1px solid #001F5B',
                    padding: '8px',
                    wordWrap: 'break-word',
                    fontWeight: 'bold',
                    color: '#001F5B',
                  },
                  '& thead th': {
                    backgroundColor: '#fff',
                    textAlign: 'center',
                  },
                  '& tfoot td': {
                    textAlign: 'center',
                  },
                  '& tr:last-child td': {
                    borderBottom: '1px solid #001F5B',
                  },
                }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell width={250} align="center">
                      ವಿಷಯಗಳು &nbsp;&nbsp;&nbsp; Subjects
                    </TableCell>
                    <TableCell rowSpan={2}>
                      ಗರಿಷ್ಟ ಅಂಕಗಳು <br /> Maximum Marks
                    </TableCell>
                    <TableCell colSpan={2} width={250}>
                      ಪಡೆದ ಅಂಕಗಳು &nbsp;&nbsp;&nbsp; Marks Obtained
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      ಭಾಗ 1 - ಭಾಷೆಗಳು <br /> Part 1 - Languages
                    </TableCell>
                    <TableCell>
                      ಅಂಕಿಗಳಲ್ಲಿ
                      <br />
                      In figures
                    </TableCell>
                    <TableCell>
                      ಅಕ್ಷರಗಳಲ್ಲಿ <br /> In Words
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {partOneMarks.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell>{row.subject}</TableCell>
                      <TableCell align="center">100</TableCell>
                      <TableCell align="center">{row.marks}</TableCell>
                      <TableCell align="center">{row.marksInWords}</TableCell>
                    </TableRow>
                  ))}

                  <TableRow>
                    <TableCell align="center">
                      ಭಾಗ 2 - ಐಚ್ಛಿಕ ವಿಷಯಗಳು <br /> Part II - Optional Subjects
                    </TableCell>
                    <TableCell></TableCell>
                    <TableCell></TableCell>
                    <TableCell></TableCell>
                  </TableRow>

                  {partTwoMarks.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell>{row.subject}</TableCell>
                      <TableCell align="center">100</TableCell>
                      <TableCell align="center">{row.marks}</TableCell>
                      <TableCell align="center">{row.marksInWords}</TableCell>
                    </TableRow>
                  ))}

                  <TableRow>
                    <TableCell align="center">TOTAL</TableCell>
                    <TableCell align="center">600</TableCell>
                    <TableCell align="center">{totals.grandTotal}</TableCell>
                    <TableCell align="center">
                      PERCENTAGE: {Number(totals.percentage)?.toFixed(2)} %
                    </TableCell>
                  </TableRow>
                </TableBody>

                <TableFooter>
                  <TableRow>
                    <TableCell>
                      ಅಂಕಗಳನ್ನು ಅಕ್ಷರಗಳಲ್ಲಿ <br /> Marks in Words
                    </TableCell>
                    <TableCell colSpan={3}>{convertNumberToWords(totals?.grandTotal)}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>
                      ಫಲಿತಾಂಶ <br /> Result
                    </TableCell>
                    <TableCell colSpan={3}>{totals?.result?.toUpperCase()}</TableCell>
                  </TableRow>
                </TableFooter>
              </Table>
            </TableContainer>

            <Typography variant="h6" color="initial">
              CANDIDATE TYPE: REGULAR
            </Typography>

            <Table sx={{ mt: 8 }}>
              <TableRow>
                <TableCell>
                  <Box display="flex" alignItems="center">
                    <Box sx={{ mr: 2 }}>
                      <Typography variant="body2" fontWeight="light">
                        ಫಲಿತಾಂಶದ ದಿನಾಂಕ
                      </Typography>
                      <Typography variant="body2" fontWeight="bold" color="initial">
                        Date of Result
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="body1" fontWeight="light" color="initial">
                        {studentMarksData?.resultDate.split('-').reverse().join('/')}
                        {/* 30/03/2024 */}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box
                    sx={{
                      borderTop: '1px solid black',
                      borderRadius: '0',
                      pt: 0.5,
                      textAlign: 'center',
                    }}
                  >
                    <Typography variant="body2" fontWeight="light">
                      ಅಭ್ಯರ್ಥಿಯ ಸಹಿ
                    </Typography>
                    <Typography variant="body2" fontWeight="bold" color="initial">
                      Signature of the Candidate
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box
                    sx={{
                      borderTop: '1px solid black',
                      borderRadius: '0',
                      pt: 0.5,
                      textAlign: 'center',
                    }}
                  >
                    <Typography variant="body2" fontWeight="light">
                      ಪ್ರಾಂಶುಪಾಲರ ಸಹಿ ಮತ್ತು ಮೊಹರು
                    </Typography>
                    <Typography variant="body2" fontWeight="bold" color="initial">
                      Signature of the Principal and Seal
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            </Table>
          </Box>
        </Box>
      </Grid>

      <Button
        startIcon={isPrinting ? <CircularProgress /> : <Print />}
        onClick={generatePDF}
        variant="contained"
        color="primary"
      >
        Print Marks Card
      </Button>
    </Grid>
  );
}

export default PrintSingleMarksCard;
