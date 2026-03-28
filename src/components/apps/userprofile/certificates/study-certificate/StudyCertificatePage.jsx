import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  Box,
  Button,
  CardContent,
  Grid2 as Grid,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Add, Download, Edit } from '@mui/icons-material';
import { useNavigate } from 'react-router';
import StudyCertificateDownload from './StudyCertificateDownload';
import jsPDF from 'jspdf';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';
import './PrintStudyCertificate.css';
import './DirectPrinting.css';
import GeneralStudyCertificate from './GeneralStudyCertificate';
import { hitApi } from '../../../../../api/apiCall';
import BlankCard from '../../../../shared/BlankCard';
import toast from 'react-hot-toast';
import html2canvas from 'html2canvas';



const mId = 9;
const sId = 2;

function StudyCertificatePage() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(5);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGeneral, setSelectedGeneral] = useState(null);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const pdfRef = useRef(null);
  const printRef = useRef();
  const originalRef = useRef(null);
  const generalRef = useRef(null);

  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [hasMore, setHasMore] = useState(true); // Track if more data is available
  const [printableData, setPrintableData] = useState(null);

  const [access, setAccess] = useState({});
  // console.log(access);
  useEffect(() => {
    async function getAccessDetails() {
      const fd = new FormData();
      fd.append('subMenu', sId);
      fd.append('menuId', mId);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);
      //
      if (res.success) {
        setAccess(res.data[0]);
      } else {
        setAccess({});
      }
    }
    getAccessDetails();
  }, []);

  const lastSubjectRef = useCallback(
    (node) => {
      if (loading || !hasMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          setCurrentPage((prevPage) => prevPage + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

async function handleOriginal(item) {
  setLoading(true);

  const fd = new FormData();
  fd.append('studentId', item.studentId); // adjust field name if needed
  fd.append('studyId', item.id); // row id

  console.log('studyId', item.id)
  console.log('studentId', item.studentId)

  try {
    const response = await hitApi(
      'certificate/studyCertificate',
      'getOriginalStudy',
      fd
    );

    // console.log("original", response);

    // ✅ Only proceed if success
    if (response?.success) {
      handleDownload(item); // 👉 Continue existing flow
    }else{
      toast.error(response.data.message)
    }

  } catch (error) {
    console.error('Error fetching original certificate:', error);
  } finally {
    setLoading(false);
  }
}


  async function fetchStudyCertificateData(page = 1, query) {
    if (loading || !hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    // console.log('Triggered');

    try {
      const response = await hitApi('certificate/studyCertificate', 'getStudyIssuedDetails', fd);
      // console.log("issued", response);
      if (response.data && Array.isArray(response.data)) {
        setData((prev) => (page === 1 ? response.data : [...prev, ...response.data]));
        setHasMore(response.data.length === itemsPerPage);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStudyCertificateData(currentPage, searchQuery);
  }, [currentPage, searchQuery]);

  function formatDate(date = '') {
    return date.split('-').reverse().join('-');
  }

const generatePDF = async (ref, studentName, fileName = "") => {
  if (!ref.current) return;

  const element = ref.current;

  const canvas = await html2canvas(element, {
    scale: 3,
    useCORS: true,
  });

  const imgData = canvas.toDataURL("image/png");

  const pdf = new jsPDF("p", "mm", "a4");

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const margin = 10; // same margin as before

  const contentWidth = pageWidth - margin * 2;

  const imgHeight = (canvas.height * contentWidth) / canvas.width;

  pdf.addImage(imgData, "PNG", margin, margin, contentWidth, imgHeight);

  const finalName =
    fileName || `Study_Certificate_${studentName || "Unknown"}.pdf`;

  pdf.save(finalName);
};

  const handleDownload = (certificate) => {
    setSelectedCertificate(certificate);
    setTimeout(() => generatePDF(originalRef, certificate?.studentName), 500); // default name is fine here
  };

  const handleGeneral = (certificate) => {
    setSelectedGeneral(certificate);
    setTimeout(
      () =>
        generatePDF(
          generalRef,
          certificate?.studentName,
          `General_Study_Certificate_${certificate?.studentName || 'Unknown'}.pdf`,
        ),
      500,
    );
  };

  const handleDownload2 = async (studentData) => {
    // render hidden component
    setPrintableData(studentData); // set state
    setTimeout(async () => {
      if (printRef.current) {
        await generateMarksCardPDF(
          printRef.current,
          `${studentData.studentName}-StudyCertificate.pdf`,
        );
      }
    }, 100); // short delay to let the DOM update
  };
  const buttonStyle = {
    textTransform: 'none',
    color: 'text.primary',
    fontWeight: 500,
    px: 1.5,
    padding: 0,
    borderRadius: 0,
    minWidth: '80px',
    backgroundColor: 'transparent',
    '&:hover': {
      backgroundColor: 'transparent',
      color: 'primary.main',
    },
    '&:focus, &:active': {
      backgroundColor: 'transparent',
      color: 'primary.main',
    },
  };

  return (
    <>
      {/* No Permission */}
      {access?.is_view === '0' && (
        <Grid size={{ xs: 12, md: 12, lg: 12 }}>
          <Stack alignItems={'center'} justifyContent={'center'}>
            <img src={accessDenied} alt="" />
            <Typography variant="h1" color="error">
              Access Denied
            </Typography>
          </Stack>
        </Grid>
      )}
      {access?.is_view === '1' && (
        <>
          <Grid
            container
            spacing={1}
            alignItems="center"
            sx={{ display: 'flex', justifyContent: 'space-between' }}
          >
            <TextField
              onChange={(e) => {
                setData([]);
                setHasMore(true);
                setCurrentPage(1);
                setSearchQuery(e.target.value);
              }}
              placeholder="Search"
              aria-label="Favorites"
            />

            <Box display="flex" justifyContent="flex-end">
              {access?.is_add === '1' && (
                <Button
                  startIcon={<Add />}
                  variant="contained"
                  color="primary"
                  onClick={() => navigate('/certificates/add-study-certificate')}
                  sx={{ backgroundColor: 'black', color: 'white', height: '100%' }}
                >
                  Add
                </Button>
              )}
            </Box>
          </Grid>

          {/* No Data Message */}
          {data.length === 0 && !loading && (
            <Grid size={{ xs: 12, md: 12, lg: 12 }}>
              <Stack alignItems={'center'} justifyContent={'center'}>
                <img src={NoData} alt="" width={200} />
                <Typography variant="h3" color="initial">
                  No Record Found.
                </Typography>
              </Stack>
            </Grid>
          )}

          {loading ? (
            <Grid mt={2} size={{ xs: 12, md: 12, lg: 12 }}>
              <Typography align="center">Loading...</Typography>
            </Grid>
          ) : (
            <Grid container spacing={2} mt={2}>
              {data.map((item, index) => (
                <Grid
                  item
                  size={{ xs: 12, md: 12, lg: 12 }}
                  key={item.id || index}
                  sx={{
                    '&:hover': {
                      cursor: 'pointer',
                      transform: 'scale(1.02)',
                      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
                    },
                    transition: 'all 0.2s ease',
                  }}
                >
                  <BlankCard>
                    <Stack
                      sx={{ backgroundColor: index % 2 !== 0 ? '#ecf2ff' : 'white' }}
                      direction={{ xs: 'column', sm: 'row' }}
                      gap={1}
                      alignItems="center"
                      p={1.5}
                      justifyContent="space-between"

                      // sx={{
                      //   overflowX: { xs: 'auto', sm: 'visible' },
                      // }}
                    >
                      <Box
                        sx={{
                          minWidth: { xs: '300px', sm: 'auto' }, // ensures table doesn't squeeze too much
                          overflowX: { xs: 'auto', sm: 'visible' },
                        }}
                      >
                        {/* Student Info */}
                        <Stack direction="column">
                          <Typography variant="h6">
                            {index + 1}. {item.studentName}
                          </Typography>
                          <Typography mt={1} variant="body2">
                            Certificate: <strong>{item.certificateName}</strong> (
                            {item.certificateType})
                          </Typography>
                          <Typography variant="body2">Roll No.: {item.rollNo}</Typography>
                          <Typography variant="body2">
                            Completion Date: <strong>{formatDate(item.completionDate)}</strong>
                          </Typography>
                        </Stack>
                      </Box>

                      {/* Divider for mobile view */}
                      <Box
                        sx={{
                          width: '100%',
                          height: '1px',
                          backgroundColor: 'rgba(0, 0, 0, 0.12)',
                          display: { xs: 'block', sm: 'none' },
                          mb: -3,
                        }}
                      />

                      {/* Buttons */}
                      <Stack
                        direction="row"
                        gap={1}
                        alignItems="center"
                        justifyContent="center"
                        sx={{
                          width: { xs: '100%', sm: 'auto' },
                          marginLeft: { xs: 5, sm: 'auto' },
                          mt: { xs: 0, sm: 0 },
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            width: { xs: '100%', sm: 'auto' },
                            justifyContent: { xs: 'space-between', sm: 'unset' },
                            alignItems: 'center',
                            flexDirection: 'row',
                            mt: { xs: 2, sm: 1 },
                            marginBottom: -1,
                          }}
                        >
                          <Box
                            sx={{
                              width: { xs: '50%', sm: 'auto' },
                              display: 'flex',
                              justifyContent: { xs: 'center', sm: 'flex-end' },
                            }}
                          >
                            <Button
                              sx={buttonStyle}
                              fullWidth={true}
                              startIcon={<Download />}
                           onClick={() => handleOriginal(item)}

                            >
                              Original
                            </Button>
                          </Box>

                          <Box
                            sx={{
                              width: '1px',
                              height: '24px',
                              bgcolor: 'rgba(0, 0, 0, 0.12)',
                              alignSelf: 'center',
                              mx: { xs: 2, sm: 3 },
                            }}
                          />

                          <Box
                            sx={{
                              width: { xs: '50%', sm: 'auto' },
                              display: 'flex',
                              justifyContent: { xs: 'center', sm: 'flex-end' },
                            }}
                          >
                            <Button
                              startIcon={<Download />}
                              sx={buttonStyle}
                              onClick={() => handleGeneral(item)}
                            >
                              General
                            </Button>
                          </Box>

                          <>
                            <Box
                              sx={{
                                width: '1px',
                                height: '24px',
                                bgcolor: 'rgba(0, 0, 0, 0.12)',
                                alignSelf: 'center',
                                mx: { xs: 2, sm: 2 },
                              }}
                            />
                            <Box
                              sx={{
                                width: { xs: '100%', sm: 'auto' },
                                display: 'flex',
                                justifyContent: 'center',
                              }}
                            >
                              <IconButton
                                sx={buttonStyle}
                                fullWidth
                                color="secondary"
                                onClick={() =>
                                  navigate(`/certificates/edit-study-certificate/${item.id}`)
                                }
                              >
                                <Edit />
                              </IconButton>
                            </Box>
                          </>
                        </Box>
                      </Stack>
                    </Stack>
                  </BlankCard>
                </Grid>
              ))}
            </Grid>
          )}
          {/* Render Certificate for PDF Generation */}
          {selectedCertificate && (
            <div
              id="print-section"
              style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}
            >
              <div ref={originalRef}>
                <StudyCertificateDownload certificate={selectedCertificate} />
              </div>
            </div>
          )}
          <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
            {printableData && (
              <div ref={printRef} style={{ padding: '2rem' }}>
                <StudyCertificateDownload certificate={selectedCertificate} />
              </div>
            )}
          </div>

          {selectedGeneral && (
            <div
              id="print-section"
              style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}
            >
              <div ref={generalRef}>
                <GeneralStudyCertificate certificate={selectedGeneral} />
              </div>
            </div>
          )}
          <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
            {printableData && (
              <div ref={printRef} style={{ padding: '2rem' }}>
                <GeneralStudyCertificate certificate={selectedGeneral} />
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}

export default StudyCertificatePage;
