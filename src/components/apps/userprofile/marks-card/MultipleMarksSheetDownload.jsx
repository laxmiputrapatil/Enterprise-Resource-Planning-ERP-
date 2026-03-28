import { createRoot } from 'react-dom/client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import PageContainer from '../../../container/PageContainer';
import Breadcrumb from '../../../../layouts/full/shared/breadcrumb/Breadcrumb';
import {
  Box,
  Button,
  CardContent,
  Grid2 as Grid,
  Modal,
  Stack,
  Typography,
  TextField,
  IconButton,
  TableContainer,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableFooter,
  CircularProgress,
} from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import { hitApi } from '../../../../api/apiCall';
import BlankCard from '../../../shared/BlankCard';
import { IconFileImport } from '@tabler/icons';
import { Add, ArrowBack, Close, Delete, Details, Download, Edit } from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router';
import toast from 'react-hot-toast';
import html2pdf from 'html2pdf.js';
import Logo from 'src/assets/Logo.png';
import './PrintStyling.css';

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

function MultipleMarksSheetDownload() {
  const { id } = useParams();
  const navigate = useNavigate();
  const allCardsRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);

  // const handleDownloadAll = () => {
  //     setIsDownloading(true);
  //     const element = allCardsRef.current;

  //     const opt = {
  //         margin: 0,
  //         filename: 'All-Marks-Cards.pdf',
  //         image: { type: 'jpeg', quality: 0.98 },
  //         html2canvas: {
  //             scale: 2,
  //             useCORS: true,
  //             scrollY: 0, // fixes blank pages in some cases
  //         },
  //         jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
  //         pagebreak: { mode: ['css', 'legacy'], avoid: ['img'] }, // You can also try 'avoid-all' if needed
  //     };

  //     setTimeout(() => {
  //         html2pdf().set(opt).from(element).save().then(() => {
  //             setIsDownloading(false);
  //         });
  //     }, 500);

  // };

  const handleDownloadAll = async () => {
    setIsDownloading(true);
    const pdf = new jsPDF('p', 'mm', 'a4');

    for (let i = 0; i < fetchedExamList.length; i++) {
      const ele = fetchedExamList[i];

      // Create container
      const tempContainer = document.createElement('div');
      document.body.appendChild(tempContainer);

      // Render the component into the container using React
      const tempRoot = document.createElement('div');
      tempContainer.appendChild(tempRoot);

      const card = (
        <Box className="a4-print" sx={{ width: '210mm', height: '297mm', p: 3 }}>
          <MarksCardStructure CardData={ele} />
        </Box>
      );

      // Render using ReactDOM (need to import ReactDOM from 'react-dom')
      // IMPORTANT: Ensure you have this import in your file
      // import ReactDOM from 'react-dom';
      const root = createRoot(tempRoot);
      root.render(card);

      // Wait a bit for rendering to settle
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Capture as canvas
      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        useCORS: true,
        scrollY: -window.scrollY,
      });

      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      if (i > 0) pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      // pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297); // exact A4 size

      // Cleanup
      document.body.removeChild(tempContainer);
    }

    pdf.save('All-Marks-Cards.pdf');
    setIsDownloading(false);
  };

  const [fetchedExamList, setFetchedExamList] = useState([
    {
      id: 20,
      examId: '1',
      slNo: '5',
      satNo: '122220008',
      enrollmentNo: '202300527890',
      rollNo: '62023622',
      studentName: 'BHAGYASHREE',
      fatherName: 'AYILREDDY',
      motherName: 'SUJATA',
      part1:
        '{"l1Code":"2","l1Name":"KANNADA","l1Theory":"49","l1Assessment":"20","l1Total":"69","l2Code":"1","l2Name":"ENGLISH","l2Theory":"41","l2Assessment":"18","l2Total":"59","total":"128"}',
      part2:
        '{"s1Code":"33","s1Name":"PHYSICS","s1Theory":"21","s1Practical":"16","s1Total":"37","s2Code":"34","s2Name":"CHEMISTRY","s2Theory":"21","s2Practical":"14","s2Total":"35","s3Code":"35","s3Name":"MATHEMATICS","s3Theory":"28","s3Practical":"18","s3Total":"46","s4Code":"36","s4Name":"BIOLOGY","s4Theory":"21","s4Practical":"20","s4Total":"41","total":"159"}',
      part3: null,
      total: '{"grandTotal":"287","percentage":"47.83333333","result":"P"}',
      created_at: '2025-04-04 14:29:00',
      examName: 'First PUC Anual Examination 2023-24',
      name: 'SARVAJNA INDEPENDENT PU COLLEGE OF SCIENCE',
      address: 'BEHIND SAI MANDIR KALABURAGI- KK0208',
    },
    {
      id: 20,
      examId: '1',
      slNo: '5',
      satNo: '122220008',
      enrollmentNo: '202300527890',
      rollNo: '62023622',
      studentName: 'BHAGYASHREE',
      fatherName: 'AYILREDDY',
      motherName: 'SUJATA',
      part1:
        '{"l1Code":"2","l1Name":"KANNADA","l1Theory":"49","l1Assessment":"20","l1Total":"69","l2Code":"1","l2Name":"ENGLISH","l2Theory":"41","l2Assessment":"18","l2Total":"59","total":"128"}',
      part2:
        '{"s1Code":"33","s1Name":"PHYSICS","s1Theory":"21","s1Practical":"16","s1Total":"37","s2Code":"34","s2Name":"CHEMISTRY","s2Theory":"21","s2Practical":"14","s2Total":"35","s3Code":"35","s3Name":"MATHEMATICS","s3Theory":"28","s3Practical":"18","s3Total":"46","s4Code":"36","s4Name":"BIOLOGY","s4Theory":"21","s4Practical":"20","s4Total":"41","total":"159"}',
      part3: null,
      total: '{"grandTotal":"287","percentage":"47.83333333","result":"P"}',
      created_at: '2025-04-04 14:29:00',
      examName: 'First PUC Anual Examination 2023-24',
      name: 'SARVAJNA INDEPENDENT PU COLLEGE OF SCIENCE',
      address: 'BEHIND SAI MANDIR KALABURAGI- KK0208',
    },
    {
      id: 20,
      examId: '1',
      slNo: '5',
      satNo: '122220008',
      enrollmentNo: '202300527890',
      rollNo: '62023622',
      studentName: 'BHAGYASHREE',
      fatherName: 'AYILREDDY',
      motherName: 'SUJATA',
      part1:
        '{"l1Code":"2","l1Name":"KANNADA","l1Theory":"49","l1Assessment":"20","l1Total":"69","l2Code":"1","l2Name":"ENGLISH","l2Theory":"41","l2Assessment":"18","l2Total":"59","total":"128"}',
      part2:
        '{"s1Code":"33","s1Name":"PHYSICS","s1Theory":"21","s1Practical":"16","s1Total":"37","s2Code":"34","s2Name":"CHEMISTRY","s2Theory":"21","s2Practical":"14","s2Total":"35","s3Code":"35","s3Name":"MATHEMATICS","s3Theory":"28","s3Practical":"18","s3Total":"46","s4Code":"36","s4Name":"BIOLOGY","s4Theory":"21","s4Practical":"20","s4Total":"41","total":"159"}',
      part3: null,
      total: '{"grandTotal":"287","percentage":"47.83333333","result":"P"}',
      created_at: '2025-04-04 14:29:00',
      examName: 'First PUC Anual Examination 2023-24',
      name: 'SARVAJNA INDEPENDENT PU COLLEGE OF SCIENCE',
      address: 'BEHIND SAI MANDIR KALABURAGI- KK0208',
    },
    {
      id: 20,
      examId: '1',
      slNo: '5',
      satNo: '122220008',
      enrollmentNo: '202300527890',
      rollNo: '62023622',
      studentName: 'BHAGYASHREE',
      fatherName: 'AYILREDDY',
      motherName: 'SUJATA',
      part1:
        '{"l1Code":"2","l1Name":"KANNADA","l1Theory":"49","l1Assessment":"20","l1Total":"69","l2Code":"1","l2Name":"ENGLISH","l2Theory":"41","l2Assessment":"18","l2Total":"59","total":"128"}',
      part2:
        '{"s1Code":"33","s1Name":"PHYSICS","s1Theory":"21","s1Practical":"16","s1Total":"37","s2Code":"34","s2Name":"CHEMISTRY","s2Theory":"21","s2Practical":"14","s2Total":"35","s3Code":"35","s3Name":"MATHEMATICS","s3Theory":"28","s3Practical":"18","s3Total":"46","s4Code":"36","s4Name":"BIOLOGY","s4Theory":"21","s4Practical":"20","s4Total":"41","total":"159"}',
      part3: null,
      total: '{"grandTotal":"287","percentage":"47.83333333","result":"P"}',
      created_at: '2025-04-04 14:29:00',
      examName: 'First PUC Anual Examination 2023-24',
      name: 'SARVAJNA INDEPENDENT PU COLLEGE OF SCIENCE',
      address: 'BEHIND SAI MANDIR KALABURAGI- KK0208',
    },
    {
      id: 20,
      examId: '1',
      slNo: '5',
      satNo: '122220008',
      enrollmentNo: '202300527890',
      rollNo: '62023622',
      studentName: 'BHAGYASHREE',
      fatherName: 'AYILREDDY',
      motherName: 'SUJATA',
      part1:
        '{"l1Code":"2","l1Name":"KANNADA","l1Theory":"49","l1Assessment":"20","l1Total":"69","l2Code":"1","l2Name":"ENGLISH","l2Theory":"41","l2Assessment":"18","l2Total":"59","total":"128"}',
      part2:
        '{"s1Code":"33","s1Name":"PHYSICS","s1Theory":"21","s1Practical":"16","s1Total":"37","s2Code":"34","s2Name":"CHEMISTRY","s2Theory":"21","s2Practical":"14","s2Total":"35","s3Code":"35","s3Name":"MATHEMATICS","s3Theory":"28","s3Practical":"18","s3Total":"46","s4Code":"36","s4Name":"BIOLOGY","s4Theory":"21","s4Practical":"20","s4Total":"41","total":"159"}',
      part3: null,
      total: '{"grandTotal":"287","percentage":"47.83333333","result":"P"}',
      created_at: '2025-04-04 14:29:00',
      examName: 'First PUC Anual Examination 2023-24',
      name: 'SARVAJNA INDEPENDENT PU COLLEGE OF SCIENCE',
      address: 'BEHIND SAI MANDIR KALABURAGI- KK0208',
    },
    {
      id: 20,
      examId: '1',
      slNo: '5',
      satNo: '122220008',
      enrollmentNo: '202300527890',
      rollNo: '62023622',
      studentName: 'BHAGYASHREE',
      fatherName: 'AYILREDDY',
      motherName: 'SUJATA',
      part1:
        '{"l1Code":"2","l1Name":"KANNADA","l1Theory":"49","l1Assessment":"20","l1Total":"69","l2Code":"1","l2Name":"ENGLISH","l2Theory":"41","l2Assessment":"18","l2Total":"59","total":"128"}',
      part2:
        '{"s1Code":"33","s1Name":"PHYSICS","s1Theory":"21","s1Practical":"16","s1Total":"37","s2Code":"34","s2Name":"CHEMISTRY","s2Theory":"21","s2Practical":"14","s2Total":"35","s3Code":"35","s3Name":"MATHEMATICS","s3Theory":"28","s3Practical":"18","s3Total":"46","s4Code":"36","s4Name":"BIOLOGY","s4Theory":"21","s4Practical":"20","s4Total":"41","total":"159"}',
      part3: null,
      total: '{"grandTotal":"287","percentage":"47.83333333","result":"P"}',
      created_at: '2025-04-04 14:29:00',
      examName: 'First PUC Anual Examination 2023-24',
      name: 'SARVAJNA INDEPENDENT PU COLLEGE OF SCIENCE',
      address: 'BEHIND SAI MANDIR KALABURAGI- KK0208',
    },
    {
      id: 20,
      examId: '1',
      slNo: '5',
      satNo: '122220008',
      enrollmentNo: '202300527890',
      rollNo: '62023622',
      studentName: 'BHAGYASHREE',
      fatherName: 'AYILREDDY',
      motherName: 'SUJATA',
      part1:
        '{"l1Code":"2","l1Name":"KANNADA","l1Theory":"49","l1Assessment":"20","l1Total":"69","l2Code":"1","l2Name":"ENGLISH","l2Theory":"41","l2Assessment":"18","l2Total":"59","total":"128"}',
      part2:
        '{"s1Code":"33","s1Name":"PHYSICS","s1Theory":"21","s1Practical":"16","s1Total":"37","s2Code":"34","s2Name":"CHEMISTRY","s2Theory":"21","s2Practical":"14","s2Total":"35","s3Code":"35","s3Name":"MATHEMATICS","s3Theory":"28","s3Practical":"18","s3Total":"46","s4Code":"36","s4Name":"BIOLOGY","s4Theory":"21","s4Practical":"20","s4Total":"41","total":"159"}',
      part3: null,
      total: '{"grandTotal":"287","percentage":"47.83333333","result":"P"}',
      created_at: '2025-04-04 14:29:00',
      examName: 'First PUC Anual Examination 2023-24',
      name: 'SARVAJNA INDEPENDENT PU COLLEGE OF SCIENCE',
      address: 'BEHIND SAI MANDIR KALABURAGI- KK0208',
    },
    {
      id: 20,
      examId: '1',
      slNo: '5',
      satNo: '122220008',
      enrollmentNo: '202300527890',
      rollNo: '62023622',
      studentName: 'BHAGYASHREE',
      fatherName: 'AYILREDDY',
      motherName: 'SUJATA',
      part1:
        '{"l1Code":"2","l1Name":"KANNADA","l1Theory":"49","l1Assessment":"20","l1Total":"69","l2Code":"1","l2Name":"ENGLISH","l2Theory":"41","l2Assessment":"18","l2Total":"59","total":"128"}',
      part2:
        '{"s1Code":"33","s1Name":"PHYSICS","s1Theory":"21","s1Practical":"16","s1Total":"37","s2Code":"34","s2Name":"CHEMISTRY","s2Theory":"21","s2Practical":"14","s2Total":"35","s3Code":"35","s3Name":"MATHEMATICS","s3Theory":"28","s3Practical":"18","s3Total":"46","s4Code":"36","s4Name":"BIOLOGY","s4Theory":"21","s4Practical":"20","s4Total":"41","total":"159"}',
      part3: null,
      total: '{"grandTotal":"287","percentage":"47.83333333","result":"P"}',
      created_at: '2025-04-04 14:29:00',
      examName: 'First PUC Anual Examination 2023-24',
      name: 'SARVAJNA INDEPENDENT PU COLLEGE OF SCIENCE',
      address: 'BEHIND SAI MANDIR KALABURAGI- KK0208',
    },
    {
      id: 20,
      examId: '1',
      slNo: '5',
      satNo: '122220008',
      enrollmentNo: '202300527890',
      rollNo: '62023622',
      studentName: 'BHAGYASHREE',
      fatherName: 'AYILREDDY',
      motherName: 'SUJATA',
      part1:
        '{"l1Code":"2","l1Name":"KANNADA","l1Theory":"49","l1Assessment":"20","l1Total":"69","l2Code":"1","l2Name":"ENGLISH","l2Theory":"41","l2Assessment":"18","l2Total":"59","total":"128"}',
      part2:
        '{"s1Code":"33","s1Name":"PHYSICS","s1Theory":"21","s1Practical":"16","s1Total":"37","s2Code":"34","s2Name":"CHEMISTRY","s2Theory":"21","s2Practical":"14","s2Total":"35","s3Code":"35","s3Name":"MATHEMATICS","s3Theory":"28","s3Practical":"18","s3Total":"46","s4Code":"36","s4Name":"BIOLOGY","s4Theory":"21","s4Practical":"20","s4Total":"41","total":"159"}',
      part3: null,
      total: '{"grandTotal":"287","percentage":"47.83333333","result":"P"}',
      created_at: '2025-04-04 14:29:00',
      examName: 'First PUC Anual Examination 2023-24',
      name: 'SARVAJNA INDEPENDENT PU COLLEGE OF SCIENCE',
      address: 'BEHIND SAI MANDIR KALABURAGI- KK0208',
    },
    {
      id: 20,
      examId: '1',
      slNo: '5',
      satNo: '122220008',
      enrollmentNo: '202300527890',
      rollNo: '62023622',
      studentName: 'BHAGYASHREE',
      fatherName: 'AYILREDDY',
      motherName: 'SUJATA',
      part1:
        '{"l1Code":"2","l1Name":"KANNADA","l1Theory":"49","l1Assessment":"20","l1Total":"69","l2Code":"1","l2Name":"ENGLISH","l2Theory":"41","l2Assessment":"18","l2Total":"59","total":"128"}',
      part2:
        '{"s1Code":"33","s1Name":"PHYSICS","s1Theory":"21","s1Practical":"16","s1Total":"37","s2Code":"34","s2Name":"CHEMISTRY","s2Theory":"21","s2Practical":"14","s2Total":"35","s3Code":"35","s3Name":"MATHEMATICS","s3Theory":"28","s3Practical":"18","s3Total":"46","s4Code":"36","s4Name":"BIOLOGY","s4Theory":"21","s4Practical":"20","s4Total":"41","total":"159"}',
      part3: null,
      total: '{"grandTotal":"287","percentage":"47.83333333","result":"P"}',
      created_at: '2025-04-04 14:29:00',
      examName: 'First PUC Anual Examination 2023-24',
      name: 'SARVAJNA INDEPENDENT PU COLLEGE OF SCIENCE',
      address: 'BEHIND SAI MANDIR KALABURAGI- KK0208',
    },
  ]);

  useEffect(() => {
    async function fetchImportedStudentsList(examId) {
      const fd = new FormData();
      fd.append('examId', examId);

      const res = await hitApi('importMarks/import', 'getImportedStudentDetails', fd);

      if (res.success) {
        setFetchedExamList(res.data);
      } else {
      }
    }
    fetchImportedStudentsList(id);
  }, [id]);

  return (
    <>
      <Stack direction={'row'} justifyContent={'space-between'} alignItems={'end'}>
        <Button
          onClick={() => {
            navigate(-1);
          }}
          color="success"
          startIcon={<ArrowBack />}
        >
          Go Back
        </Button>
        <Button
          onClick={handleDownloadAll}
          startIcon={isDownloading ? <Download /> : <CircularProgress />}
        >
          Download All
        </Button>
      </Stack>

      {/* Hidden render of all cards */}
      <Box
        ref={allCardsRef}
        // sx={{ display: 'none' }}
      >
        {fetchedExamList.map((ele, idx) => (
          <Box key={idx} className="pagebreak">
            <MarksCardStructure CardData={ele} />
          </Box>
        ))}
      </Box>
    </>
  );
}

export default MultipleMarksSheetDownload;

function MarksCardStructure({ CardData }) {
  const [partOneMarks, setPartOneMarks] = useState([]);
  const [partTwoMarks, setPartTwoMarks] = useState([]);
  const [totals, setTotals] = useState({});

  // console.log(CardData);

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
    if (CardData) {
      const parsedData1 = JSON.parse(CardData?.part1);
      const parsedData2 = JSON.parse(CardData?.part2);
      const parsedTotal = JSON.parse(CardData?.total);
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
  }, [CardData]);

  return (
    <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
      <Box
        className="a4-print"
        sx={{
          width: '210mm',
          height: '297mm',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between', // optional depending on layout
          backgroundColor: 'white', // ensure background fills the full area
          overflow: 'hidden',
          boxSizing: 'border-box',
          padding: '16mm', // adjust as needed for margins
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
            minHeight: '100%',
            zIndex: 0,
            pointerEvents: 'none',
          }}
        />
        <Box sx={{ position: 'relative', zIndex: 1, bgcolor: '#fff', p: 3 }}>
          {/* Header */}
          <Grid justifyContent={'space-between'} alignItems={'start'} container>
            <Grid item sx={{ xs: 3, sm: 3, md: 3, lg: 3, xl: 3 }}>
              <img src={CardData?.systemLogo} alt="" width={100} />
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
                {CardData?.marksCardTagLine}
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
                  {CardData?.name?.split(' ')[0]}
                </Typography>
                <Typography
                  fontFamily={'"Arvo", serif'}
                  letterSpacing={1.5}
                  lineHeight={2}
                  variant="body1"
                  fontWeight={'bold'}
                  color="#ed1c23"
                >
                  {CardData?.name?.split(' ').slice(1).join(' ')}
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
                {CardData?.examName}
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
            <Grid item sx={{ xs: 3, sm: 3, md: 3, lg: 3, xl: 3 }}>
              <img src={'/JustShivraj.jpeg'} alt="" width={70} />
              {/* <img src={Logo} alt="" width={100} /> */}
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
                          <Typography variant="body2" fontWeight="bold" color="#000000">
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
                      <Typography
                        textAlign={'left'}
                        variant="body2"
                        fontWeight="bold"
                        color="#2f3091"
                      >
                        {CardData?.studentName}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell sx={{ p: '0.25rem 0.5rem', width: '18ch' }}>
                      <Box display="flex" justifyContent={'space-between'} alignItems="center">
                        <Box>
                          <Typography variant="body2" fontWeight="bold" color="#000000">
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
                      <Typography variant="body2" fontWeight="bold" color="#2f3091">
                        {CardData?.fatherName}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell sx={{ p: '0.25rem 0.5rem', width: '15ch' }}>
                      <Box display="flex" justifyContent={'space-between'} alignItems="center">
                        <Box>
                          <Typography variant="body2" fontWeight="bold" color="#000000">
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
                      <Typography variant="body2" fontWeight="bold" color="#2f3091">
                        {CardData?.motherName}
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
                          <Typography variant="body2" fontWeight="bold" color="#000000">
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
                      <Typography variant="body2" fontWeight="bold" color="#2f3091">
                        {CardData?.enrollmentNo}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell sx={{ p: '0.25rem 0.5rem', width: '22ch' }}>
                      <Box display="flex" justifyContent={'space-between'} alignItems="center">
                        <Box>
                          <Typography variant="body" fontWeight="bold" color="#000000">
                            ಸ್ಯಾಟ್ಸ್ ಸಂಖ್ಯೆ
                          </Typography>
                          <Typography variant="body2" fontWeight="bold" color="initial">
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
                      <Typography variant="body2" fontWeight="bold" color="#2f3091">
                        {CardData?.satNo}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell sx={{ p: '0.25rem 0.5rem', width: '22ch' }}>
                      <Box display="flex" justifyContent={'space-between'} alignItems="center">
                        <Box>
                          <Typography variant="body2" fontWeight="bold" color="#000000">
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
                      <Typography variant="body2" fontWeight="bold" color="#2f3091">
                        {/* {CardData?.month} */}
                        {new Date(`${CardData?.month?.split('-')[1]}`).toLocaleString('default', {
                          month: 'long',
                        })}{' '}
                        {CardData?.month?.split('-')[0]}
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
                  <TableCell>ವಿಷಯಗಳು &nbsp;&nbsp;&nbsp; Subjects</TableCell>
                  <TableCell rowSpan={2}>
                    ಗರಿಷ್ಟ ಅಂಕಗಳು <br /> Maximum Marks
                  </TableCell>
                  <TableCell colSpan={2}>ಪಡೆದ ಅಂಕಗಳು &nbsp;&nbsp;&nbsp; Marks Obtained</TableCell>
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
                  <TableCell>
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
                    PERCENTAGE: {Number(totals.percentage)?.toFixed(2)}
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
                  <TableCell colSpan={3}>{totals?.result}</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </TableContainer>

          <Typography variant="h6" color="initial">
            CANDIDATE TYPE: REGULAR
          </Typography>

          <Table sx={{ mt: 4 }}>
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
                      {CardData?.resultDate?.split('-').reverse().join('/')}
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
  );
}
