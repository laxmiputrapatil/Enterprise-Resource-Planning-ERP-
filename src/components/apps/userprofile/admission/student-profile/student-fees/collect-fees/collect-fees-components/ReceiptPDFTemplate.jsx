import React, { useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  Grid2 as Grid,
  Stack,
} from '@mui/material';
import { formatCurrency } from 'src/utils/currency-formatter/currencyFormater';

const ReceiptPDFTemplate = React.memo(
  ({ branchData, studentData, feeData, numberToWord, refCallback }) => {
    const pdfRef = useRef();

    useEffect(() => {
      if (refCallback && pdfRef.current) {
        refCallback(pdfRef.current);
      }
    }, [refCallback]);
    const cleanDate = (date) => {
      if (!date) return "";

      // remove all weird spaces
      const cleaned = date.replace(/[\s\u00A0\u2000-\u200B]+/g, "");

      // split
      const parts = cleaned.split("-"); // ["2025","12","12"]

      if (parts.length !== 3) return cleaned;

      // ALWAYS return DD - MM - YYYY
      const [a, b, c] = parts;

      // if backend sends YYYY-MM-DD → convert to DD-MM-YYYY
      if (a.length === 4) {
        return `${c} -${b} -${a}`;
      }

      return `${a} -${b} -${c}`;
    };






    if (!feeData || !branchData || !studentData) return null;

    return (
      <Box
        ref={pdfRef}
        sx={{
          fontFamily: 'Arial, sans-serif',
          fontSize: '13px',
          width: '190mm',
          minHeight: 'auto', // exact A4 height
          margin: 'auto',
          padding: 0,
          display: 'flex',
          flexDirection: 'column',
        justifyContent: 'flex-start',

          boxSizing: 'border-box',
        }}
      >
        {[1, 2].map((copy, index) => (
          <React.Fragment key={copy}>
            <Box
              sx={{
                flex: '0 0 auto',
                height: '48%', // limit each copy to <50% of A4
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                pageBreakInside: 'avoid',
                boxSizing: 'border-box',
                padding: 0.75,
                '@media print': {
                  pageBreakAfter: 'always',
                },
              }}
            >
              {/* Header */}
              <Grid container justifyContent="space-between" alignItems="center" mb={0.75}>
                <Grid item>
                  <img
                    src={branchData?.printingLogo}
                    alt="School Logo"
                    style={{ width: 75, height: 75 }}
                  />
                </Grid>
                <Grid item xs textAlign="center">
                  <Typography
                    sx={{ wordSpacing: '0.2rem', fontSize: '12px' }}
                    textAlign={'center'}
                    lineHeight={1}
                    variant="body2"
                    fontWeight={'bold'}
                    color="#2f3091"
                  >
                    {/* KAYAKA EDUCATION TRUST (R) */}
                    {branchData?.marksCardTagLine}
                  </Typography>
                  <Typography
                    sx={{ wordSpacing: '0.2rem', fontSize: '18px' }}
                    variant="h5"
                    fontWeight="bold"
                    color="red"
                  >
                    {branchData?.marksCollageName}
                  </Typography>
                  <Typography variant="body1" fontWeight={'bold'} sx={{ wordSpacing: '0.2rem', fontSize: '12px' }}>
                    {branchData?.marksAddress}
                  </Typography>
                  <Typography sx={{ wordSpacing: '0.2rem', fontSize: '11px' }} variant="body2">
                    {branchData?.address}
                  </Typography>
                </Grid>
                <Grid item textAlign="right">
                  <Typography
                    variant="h6"
                    sx={{ wordSpacing: '0.2rem', fontSize: '15px' }}
                    fontWeight="bold"
                    color="red"
                  >
                    FEE RECEIPT
                  </Typography>
                  <Typography fontStyle={'italic'} variant="caption" sx={{ fontSize: '10px' }}>
                    {copy === 1 ? '(Institution Copy)' : '(Student Copy)'}
                  </Typography>
                </Grid>
              </Grid>

              <Box borderBottom="2.5px solid red" my={0.4} />

              <Table sx={{ mb: 0.25, width: '100%', tableLayout: 'fixed' }}>
                <TableBody>
                  <TableRow>
                    {/* Left Side */}
                    <TableCell sx={{ p: 0.75, width: '50%', borderBottom: 'none' }}>
                      <Table sx={{ width: '100%' }}>
                        <TableBody>
                          <TableRow>
                            <TableCell sx={{ p: 0, borderBottom: 'none' }}>
                              <Typography
                                variant="body1"
                                sx={{
                                  fontSize: '14px',
                                  margin: '0px',
                                  padding: '0px',
                                  fontWeight: 'bold',
                                }}
                              >
                                {/* <strong> */}
                                Student Name:{' '}
                                {/* </Typography>
                            </TableCell>
                            <TableCell sx={{ p: 0.5 }}>
                            <Typography
                                variant="body1"
                                fontWeight="bold"
                                sx={{ fontSize: '16px', wordSpacing: '0.2rem' }}
                                > */}
                                {(
                                  studentData?.first_name +
                                  ' ' +
                                  studentData?.last_name
                                )?.toUpperCase()}
                                {/* </strong> */}
                              </Typography>
                            </TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell sx={{ p: 0, borderBottom: 'none' }}>
                              <Typography
                                variant="body1"
                                sx={{ fontSize: '14px', fontWeight: 'bold' }}
                              >
                                {/* <strong> */}
                                Father Name:{' '}
                                {/* </Typography>
                            </TableCell>
                            <TableCell sx={{ p: 0.5 }}>
                              <Typography
                                variant="body1"
                                fontWeight="bold"
                                sx={{ fontSize: '16px' }}
                                > */}
                                {studentData?.father_name?.toUpperCase()}
                                {/* </strong> */}
                              </Typography>
                            </TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell sx={{ p: 0, borderBottom: 'none' }}>
                              <Typography
                                variant="body1"
                                sx={{ fontSize: '14px', fontWeight: 'bold' }}
                              >
                                {/* <strong> */}
                                Mother Name:{' '}
                                {/* </Typography>
                            </TableCell>
                            <TableCell sx={{ p: 0.5 }}>
                            <Typography
                            variant="body1"
                                fontWeight="bold"
                                sx={{ fontSize: '16px', wordSpacing: '0.4rem' }}
                              > */}
                                {studentData?.mother_name?.toUpperCase()}
                                {/* </strong> */}
                              </Typography>
                            </TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell sx={{ p: 0, borderBottom: 'none' }}>
                              <Typography
                                variant="body1"
                                sx={{ fontSize: '14px', fontWeight: 'bold' }}
                              >
                                {/* <strong> */}
                                Roll No:{' '}
                                {/* </Typography>
                            </TableCell>
                            <TableCell sx={{ p: 0.5 }}>
                              <Typography
                              variant="body1"
                                fontWeight="bold"
                                sx={{ fontSize: '16px' }}
                                > */}
                                {studentData?.register_no}
                                {/* </strong> */}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableCell>

                    {/* Right Side */}
                    <TableCell sx={{ p: 0.75, width: '50%', borderBottom: 'none' }}>
                      <Table sx={{ width: '100%' }}>
                        <TableBody>
                          <TableRow>
                            <TableCell sx={{ p: 0, borderBottom: 'none' }}>
                              <Typography
                                variant="body1"
                                sx={{ fontSize: '14px', fontWeight: 'bold' }}
                              >
                                {/* <strong> */}
                                Receipt No:{' '}
                                {/* </Typography>
                            </TableCell>
                            <TableCell sx={{ p: 0.5 }}>
                              <Typography
                                variant="body1"
                                fontWeight="bold"
                                sx={{ fontSize: '16px', wordSpacing: '0.2rem' }}
                              > */}
                                {feeData[0]?.receiptNumber}
                                {/* </strong> */}
                              </Typography>
                            </TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell sx={{ p: 0, borderBottom: 'none' }}>
                              <TableRow>
                                <TableCell sx={{ p: 0, borderBottom: "none" }}>
                                  <Typography variant="body1" sx={{ fontSize: "14px", fontWeight: "bold" }}>
                                    Receipt Date:
                                  </Typography>
                                </TableCell>

                                <TableCell sx={{ p: 0.4, borderBottom: "none" }}>
                                  <Typography variant="body1" fontWeight="bold" sx={{ fontSize: "14px" }}>
                                    {cleanDate(feeData[0]?.date)}
                                  </Typography>
                                </TableCell>
                              </TableRow>




                            </TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell sx={{ p: 0, borderBottom: 'none' }}>
                              <Typography
                                variant="body1"
                                sx={{ fontSize: '14px', fontWeight: 'bold' }}
                              >
                                {/* <strong> */}
                                Paid Via:{' '}
                                {/* </Typography>
                            </TableCell>
                            <TableCell sx={{ p: 0.5 }}>
                              <Typography
                                variant="body1"
                                fontWeight="bold"
                                sx={{ fontSize: '16px' }}
                                > */}
                                {feeData[0]?.paymentType}
                                {/* </strong> */}
                              </Typography>
                            </TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell sx={{ p: 0, borderBottom: 'none' }}>
                              <Typography
                                variant="body1"
                                sx={{ fontSize: '14px', fontWeight: 'bold' }}
                              >
                                {/* <strong> */}
                                Class:{' '}
                                {/* </Typography>
                            </TableCell>
                            <TableCell sx={{ p: 0.5 }}>
                            <Typography
                                variant="body1"
                                fontWeight="bold"
                                sx={{ fontSize: '16px' }}
                                > */}
                                {studentData?.className} - {studentData?.sectionName}
                                {/* </strong> */}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>

              {/* Fee Table */}
              <TableContainer sx={{ mt: 0.75 }}>
                <Table
                  sx={{
                    borderCollapse: 'collapse',
                    width: '100%',
                    border: '1px solid black',
                  }}
                >
                  <TableHead>
                    <TableRow sx={{ backgroundColor: '#e0e0e0' }}>
                      <TableCell
                        sx={{
                          fontWeight: 'bold',
                          p: '0.22rem',
                          border: '1px solid black',
                          width: '5rem',
                        }}
                      >
                        <Typography variant="body1" sx={{ fontSize: '14px', fontWeight: 'bold' }}>
                          Sl. No.
                        </Typography>
                      </TableCell>
                      <TableCell
                        sx={{ fontWeight: 'bold', p: '0.22rem', border: '1px solid black' }}
                      >
                        <Typography variant="body1" sx={{ fontSize: '14px', fontWeight: 'bold' }}>
                          Particulars
                        </Typography>
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 'bold',
                          p: '0.22rem',
                          textAlign: 'center',
                          border: '1px solid black',
                        }}
                      >
                        <Typography variant="body1" sx={{ fontSize: '14px', fontWeight: 'bold' }}>
                          Amount
                        </Typography>
                      </TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {feeData?.map((ele, idx) => (
                      <TableRow key={idx}>
                        <TableCell sx={{ p: '0.22rem', border: '1px solid black' }}>
                          <Typography
                            variant="body1"
                            textAlign={'center'}
                            sx={{ fontSize: '14px', fontWeight: '600' }}
                          >
                            {idx + 1}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ p: '0.22rem', border: '1px solid black' }}>
                          <Typography variant="body1" sx={{ fontSize: '14px', fontWeight: '600' }}>
                            {ele?.feesType}
                          </Typography>
                        </TableCell>
                        <TableCell
                          sx={{ p: '0.22rem', textAlign: 'center', border: '1px solid black' }}
                        >
                          <Typography variant="body1" sx={{ fontSize: '14px', fontWeight: '600' }}>
                            Rs.{ele?.amount.split('.')[0]}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>

                  <TableFooter>
                    <TableRow sx={{ backgroundColor: '#e0e0e0' }}>
                      <TableCell
                        colSpan={2}
                        sx={{
                          fontWeight: 'bold',
                          textAlign: 'right',
                          p: '0.22rem',
                          border: '1px solid black',
                        }}
                      >
                        <Typography variant="body1" sx={{ fontSize: '14px', fontWeight: 600 }}>
                          Total Amount (
                          {numberToWord(
                            feeData?.reduce((prev, curr) => prev + Number(curr.amount), 0),
                          )}
                          )
                        </Typography>
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 'bold',
                          p: '0.22rem',
                          textAlign: 'center',
                          border: '1px solid black',
                        }}
                      >
                        <Typography variant="body1" sx={{ fontSize: '14px', fontWeight: 'bold' }}>
                          Rs.{feeData?.reduce((prev, curr) => prev + Number(curr.amount), 0)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </TableContainer>

              {/* Footer */}
              <Grid container justifyContent="space-between" mt={7}>
                <Grid item>
                  <Typography variant="body1" fontWeight={'bold'} sx={{ fontSize: '12px' }}>
                    <strong>Note:</strong> Fee once paid will not be refunded or transferred.
                    <br /> Cheques subject to realization.
                  </Typography>
                </Grid>
                <Stack spacing={0.75} sx={{ borderTop: '1px solid #000' }} justifyContent={'start'}>
                  <Grid item>
                    <Typography variant="body1" sx={{ fontSize: '12px' }}>
                      <strong>Signature of Cashier / Manager</strong>
                    </Typography>
                  </Grid>
                  <Grid item textAlign="right">
                    <Typography variant="body1" fontWeight={'bold'} sx={{ fontSize: '12px' }}>
                      <strong>Collected by:</strong> {feeData[0]?.collectedByName}
                    </Typography>
                    <Typography variant="body1" fontWeight={'bold'} sx={{ fontSize: '12px' }}>
                      <strong>Time:</strong>
                     {cleanDate(feeData[0]?.created_at.split(" ")[0])}{' '}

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
                  my: 1.5, // was 4
                  '@media print': {
                    borderColor: '#000',
                  },
                }}
              />
            )}
          </React.Fragment>
        ))}
      </Box>
    );
  },
);

export default ReceiptPDFTemplate;