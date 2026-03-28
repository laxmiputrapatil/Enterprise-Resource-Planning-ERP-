import React, { useRef, useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid2 as Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Stack,
  TableFooter,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router';
import { hitApi } from '../../../../../../../../api/apiCall';
import { numberToWord } from '../../../../../../../../utils/number-to-word/NumberToWords';
import './PrintOnly.css';

const ReceitDownload = () => {
  const { sid, pid } = useParams();
  const navigate = useNavigate();
  const pdfRef = useRef();
  const [feeData, setFeeData] = useState([]);
  const [branchData, setBranchData] = useState(null);
  const [studentData, setStudentData] = useState(null);

  useEffect(() => {
    async function fetchPaymentData(pid, sid) {
      const fd = new FormData();
      fd.append('studentId', sid);
      fd.append('receiptNumber', pid);
      const res = await hitApi('studentAccounting/collect_fees', 'printReceiptOfPayment', fd);
      //
      if (res.success) {
        setBranchData(res.branchDetails[0]);
        setFeeData(res.data);
        setStudentData(res.student[0]);
      } else {
      }
    }
    fetchPaymentData(pid, sid);
  }, [pid, sid]);

  useEffect(() => {
    // Disable right-click
    const handleContextMenu = (e) => {
      e.preventDefault();
    };
    document.addEventListener('contextmenu', handleContextMenu);

    // Disable F12, Ctrl+Shift+I, Ctrl+Shift+C, Ctrl+U
    const handleKeyDown = (e) => {
      if (
        e.keyCode === 123 || // F12
        (e.ctrlKey && e.shiftKey && (e.keyCode === 73 || e.keyCode === 74 || e.keyCode === 67)) || // Ctrl+Shift+I/J/C
        (e.ctrlKey && e.keyCode === 85) // Ctrl+U
      ) {
        e.preventDefault();
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    // Attempt to detect if DevTools is open (basic method)
    let devtoolsChecker;
    const detectDevTools = () => {
      if (
        window.outerWidth - window.innerWidth > 160 ||
        window.outerHeight - window.innerHeight > 160
      ) {
        alert('Developer tools are not allowed!');
        window.close(); // close window if devtools detected (optional)
      }
    };
    devtoolsChecker = setInterval(detectDevTools, 1000);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
      clearInterval(devtoolsChecker);
    };
  }, []);

  useEffect(() => {
    if (feeData.length && branchData && studentData) {
      const timer = setTimeout(() => {
        window.print();
      }, 500); // let it finish rendering

      window.onafterprint = () => {
        navigate(-1); // go back after print
      };

      return () => {
        clearTimeout(timer);
        window.onafterprint = null;
      };
    }
  }, [feeData, branchData, studentData, navigate]);

  if (!feeData) return <Typography>Loading...</Typography>;
  return (
    <Box>
      {/* Fee Receipt Container */}
      <Box
        ref={pdfRef}
        id="receipt-print-container" // <-- add this!
        sx={{
          fontFamily: 'Arial, sans-serif',
          fontSize: '14px',
          width: '210mm',
          margin: 'auto',
          padding: 3,
          // whiteSpace: 'pre-line', // or pre-wrap
        }}
      >
        {/* Generate two copies of the receipt */}
        {[1, 2].map((copy, index) => (
          <React.Fragment key={copy}>
            <Box
              sx={{
                // border: "2px solid black",
                padding: 2,
                borderRadius: 0,
                marginBottom: 3,
                '@media print': { border: 'none' },
              }}
            >
              {/* Header */}
              <Grid container justifyContent="space-between" alignItems="center" mb={2}>
                <Grid item>
                  <img
                    src={branchData?.printingLogo}
                    alt="School Logo"
                    style={{ width: 80, height: 80 }}
                  />
                </Grid>
                <Grid item xs textAlign="center">
                  <Typography
                    sx={{ wordSpacing: '0.2rem' }}
                    textAlign={'center'}
                    lineHeight={2}
                    variant="body2"
                    fontWeight={'bold'}
                    color="#2f3091"
                  >
                    {/* KAYAKA EDUCATION TRUST (R) */}
                    {branchData?.marksCardTagLine}
                  </Typography>
                  <Typography
                    sx={{ wordSpacing: '0.2rem' }}
                    variant="h3"
                    fontWeight="bold"
                    color="red"
                  >
                    {branchData?.marksCollageName}
                  </Typography>
                  <Typography variant="body1" sx={{ wordSpacing: '0.2rem' }}>
                    {branchData?.marksAddress}
                  </Typography>
                  <Typography sx={{ wordSpacing: '0.2rem' }} variant="body2">
                    {branchData?.address}
                  </Typography>
                </Grid>
                <Grid item textAlign="right">
                  <Typography
                    variant="h5"
                    sx={{ wordSpacing: '0.2rem' }}
                    fontWeight="bold"
                    color="red"
                  >
                    FEE RECEIPT
                  </Typography>
                  <Typography fontStyle={'italic'} variant="caption">
                    {copy === 1 ? '(Institution Copy)' : '(Student Copy)'}
                  </Typography>
                </Grid>
              </Grid>

              <Box borderBottom="3px solid red" my={1} />

              <Table container spacing={2} sx={{ my: 2 }}>
                <TableRow sx={{ p: 0 }}>
                  {/* Left Side */}
                  <TableCell sx={{ p: 0 }}>
                    <Table>
                      <TableRow sx={{ p: 0 }}>
                        <TableCell sx={{ p: 0, width: '12ch' }}>
                          <Typography variant="body1">
                            <strong>Student Name:</strong>
                          </Typography>
                        </TableCell>
                        <TableCell align="left" sx={{ p: 0 }}>
                          <Typography
                            sx={{ wordSpacing: '0.2rem' }}
                            textAlign={'left'}
                            variant="body1"
                            fontWeight={'bold'}
                          >
                            {studentData?.first_name} {studentData?.last_name}
                          </Typography>
                        </TableCell>
                      </TableRow>

                      <TableRow sx={{ p: 0 }}>
                        <TableCell sx={{ p: 0, width: '12ch' }}>
                          <Typography variant="body1">
                            <strong>Father Name:</strong>
                          </Typography>
                        </TableCell>
                        <TableCell align="left" sx={{ p: 0 }}>
                          <Typography textAlign={'left'} variant="body1" fontWeight={'bold'}>
                            {studentData?.father_name}
                          </Typography>
                        </TableCell>
                      </TableRow>

                      <TableRow sx={{ p: 0 }}>
                        <TableCell sx={{ p: 0, width: '12ch' }}>
                          <Typography variant="body1">
                            <strong>Mother Name:</strong>
                          </Typography>
                        </TableCell>
                        <TableCell align="left" sx={{ p: 0 }}>
                          <Typography
                            sx={{ wordSpacing: '0.4rem' }}
                            textAlign={'left'}
                            variant="body1"
                            fontWeight={'bold'}
                          >
                            {studentData?.mother_name}
                          </Typography>
                        </TableCell>
                      </TableRow>

                      <TableRow sx={{ p: 0 }}>
                        <TableCell sx={{ p: 0, width: '12ch' }}>
                          <Typography variant="body1">
                            <strong>Roll No:</strong>
                          </Typography>
                        </TableCell>
                        <TableCell align="left" sx={{ p: 0 }}>
                          <Typography textAlign={'left'} variant="body1" fontWeight={'bold'}>
                            {studentData?.register_no}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    </Table>
                  </TableCell>
                  {/* Right Side */}
                  <TableCell sx={{ p: 0 }}>
                    <Table sx={{ p: 0 }}>
                      <TableRow sx={{ p: 0 }}>
                        <TableCell sx={{ p: 0, width: '12ch' }}>
                          <Typography variant="body1">
                            <strong>Receipt No:</strong>
                          </Typography>
                        </TableCell>
                        <TableCell align="left" sx={{ p: 0 }}>
                          <Typography
                            sx={{ wordSpacing: '0.2rem' }}
                            textAlign={'left'}
                            variant="body1"
                            fontWeight={'bold'}
                          >
                            {feeData[0]?.receiptNumber}
                          </Typography>
                        </TableCell>
                      </TableRow>

                      <TableRow sx={{ p: 0 }}>
                        <TableCell sx={{ p: 0, width: '12ch' }}>
                          <Typography variant="body1">
                            <strong>Receipt Date:</strong>
                          </Typography>
                        </TableCell>
                        <TableCell align="left" sx={{ p: 0 }}>
                          <Typography textAlign={'left'} variant="body1" fontWeight={'bold'}>
                            {feeData[0]?.date?.split('-').reverse().join('-')}
                          </Typography>
                        </TableCell>
                      </TableRow>

                      <TableRow sx={{ p: 0 }}>
                        <TableCell sx={{ p: 0, width: '12ch' }}>
                          <Typography variant="body1">
                            <strong>Payment Mode:</strong>
                          </Typography>
                        </TableCell>
                        <TableCell align="left" sx={{ p: 0 }}>
                          <Typography textAlign={'left'} variant="body1" fontWeight={'bold'}>
                            {feeData[0]?.paymentType}
                          </Typography>
                        </TableCell>
                      </TableRow>

                      <TableRow sx={{ p: 0 }}>
                        <TableCell sx={{ p: 0, width: '12ch' }}>
                          <Typography variant="body1">
                            <strong>Class:</strong>{' '}
                          </Typography>
                        </TableCell>
                        <TableCell align="left" sx={{ p: 0 }}>
                          <Typography textAlign={'left'} variant="body1" fontWeight={'bold'}>
                            {studentData?.className} - {studentData?.sectionName}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    </Table>
                  </TableCell>
                </TableRow>
              </Table>

              {/* Fee Table */}
              <TableContainer sx={{ mt: 2 }}>
                <Table
                  sx={{
                    fontSize: '18px',
                    borderCollapse: 'collapse',
                    width: '100%',
                    border: '1px solid black',
                  }}
                >
                  <TableHead>
                    <TableRow sx={{ backgroundColor: '#faebd7' }}>
                      <TableCell
                        sx={{
                          fontWeight: 'bold',
                          p: '0.25rem',
                          border: '1px solid black',
                          width: '5rem',
                        }}
                      >
                        Sl. No.
                      </TableCell>
                      <TableCell
                        sx={{ fontWeight: 'bold', p: '0.25rem', border: '1px solid black' }}
                      >
                        Particulars
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 'bold',
                          p: '0.25rem',
                          textAlign: 'center',
                          border: '1px solid black',
                        }}
                      >
                        Amount
                      </TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {feeData?.map((ele, idx) => (
                      <TableRow key={idx}>
                        <TableCell sx={{ p: '0.25rem', border: '1px solid black' }}>
                          {idx + 1}
                        </TableCell>
                        <TableCell sx={{ p: '0.25rem', border: '1px solid black' }}>
                          {ele?.feesType}
                        </TableCell>
                        <TableCell
                          sx={{ p: '0.25rem', textAlign: 'center', border: '1px solid black' }}
                        >
                          {' '}
                          {ele?.amount.split('.')[0]}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>

                  <TableFooter>
                    <TableRow sx={{ backgroundColor: '#faebd7' }}>
                      <TableCell
                        colSpan={2}
                        sx={{
                          fontWeight: 'bold',
                          textAlign: 'right',
                          p: '0.25rem',
                          border: '1px solid black',
                        }}
                      >
                        Total Amount (
                        {numberToWord(
                          feeData?.reduce((prev, curr) => prev + Number(curr.amount), 0),
                        )}
                        )
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 'bold',
                          p: '0.25rem',
                          textAlign: 'center',
                          border: '1px solid black',
                        }}
                      >
                        {feeData?.reduce((prev, curr) => prev + Number(curr.amount), 0)}
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </TableContainer>

              {/* Footer */}

              <Grid container justifyContent="space-between" alignItems="" mt={10}>
                <Grid item>
                  <Typography variant="body1" fontWeight={'bold'}>
                    <strong>Note:</strong> Fee once paid will not be refunded or transferred.
                    <br /> Cheques subject to realization.
                  </Typography>
                </Grid>
                <Stack spacing={1} sx={{ borderTop: '1px solid #000' }} justifyContent={'start'}>
                  <Grid item>
                    <Typography variant="body1">
                      <strong>Signature of Cashier / Manager</strong>
                    </Typography>
                  </Grid>
                  <Grid item textAlign="right">
                    <Typography variant="body1" fontWeight={'bold'}>
                      <strong>Collected by:</strong> {feeData[0]?.collectedByName}
                    </Typography>
                    <Typography variant="body1" fontWeight={'bold'}>
                      <strong>Time:</strong>
                      {feeData[0]?.created_at.split(' ')[0].split('-').reverse().join('-')}{' '}
                      {feeData[0]?.created_at.split(' ')[1]}
                    </Typography>
                  </Grid>
                </Stack>
              </Grid>
            </Box>
            {index === 0 && (
              <Box
                sx={{
                  borderTop: '2px dashed #000',
                  my: 2,
                  '@media print': {
                    borderColor: '#000',
                  },
                }}
              />
            )}
          </React.Fragment>
        ))}
      </Box>
    </Box>
  );
};

export default ReceitDownload;
