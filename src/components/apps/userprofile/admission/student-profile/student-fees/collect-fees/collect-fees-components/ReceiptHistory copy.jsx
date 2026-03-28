import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { hitApi } from '../../../../../../../../api/apiCall';
import {
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  IconButton,
  Stack,
  Tooltip,
} from '@mui/material';
import { Download, Receipt } from '@mui/icons-material';
import { downloadReceiptPDF } from '../../../../../../../../utils/pdf-utils/receiptDownLoad';

function ReceiptHistory() {
  const navigate = new useNavigate();
  const { sid, eid } = useParams();
  const [feeHistory, setFeeHistory] = useState([]);

  useEffect(() => {
    async function getFeeHistory(studId) {
      const fd = new FormData();
      fd.append('studentId', studId);
      const res = await hitApi('studentAccounting/collect_fees', 'getPaymentHistoryOfStudent', fd);
      //
      if (res.success) {
        setFeeHistory(res.data);
      } else {
        setFeeHistory([]);
      }
    }
    sid && getFeeHistory(sid);
  }, [sid]);

  return (
    <>
      <TableContainer
        component={Paper}
        sx={{ maxHeight: '85vh', overflowY: 'auto', scrollbarWidth: 'none' }}
      >
        <Table sx={{ whiteSpace: { xs: 'nowrap', md: 'unset' }, position: 'relative' }}>
          {/* Table Head */}
          <TableHead sx={{ position: 'sticky', top: 0, backgroundColor: '#5d87ff', zIndex: 2 }}>
            <TableRow>
              <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                <Typography variant="body1" fontWeight={600} color="#fff" noWrap>
                  #
                </Typography>
              </TableCell>
              <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                <Typography variant="body1" fontWeight={600} color="#fff">
                  Receipt Number
                </Typography>
              </TableCell>
              <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                <Typography variant="body1" fontWeight={600} color="#fff">
                  Amount
                </Typography>
              </TableCell>
              <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                <Typography variant="body1" fontWeight={600} color="#fff">
                  Paid Type
                </Typography>
              </TableCell>
              <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                <Typography variant="body1" fontWeight={600} color="#fff">
                  UTR No
                </Typography>
              </TableCell>
              <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                <Typography variant="body1" fontWeight={600} color="#fff">
                  Date
                </Typography>
              </TableCell>
              <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                <Typography textAlign={'center'} variant="body1" fontWeight={600} color="#fff">
                  Action
                </Typography>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {feeHistory?.map((ele, idx) => {
              return (
                <TableRow sx={{ backgroundColor: idx % 2 !== 0 ? '#ecf2ff' : 'white' }} key={idx}>
                  <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                    <Typography variant="body1" fontWeight={600} noWrap>
                      {idx + 1}{' '}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                    <Typography variant="h6" fontSize="14px">
                      {ele?.receiptNumber}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                    <Typography variant="h6" fontSize="14px">
                      {ele?.totalAmount.split('.')[0]}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                    <Typography variant="h6" fontSize="14px">
                      {ele?.paymentType}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                    <Typography variant="h6" fontSize="14px">
                      {ele?.remarks}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                    <Typography variant="h6" fontSize="14px">
                      {ele?.collatedDate?.split('-').reverse().join('-')}
                    </Typography>
                  </TableCell>
                  <TableCell align="center" sx={{ p: '0.35rem 0.5rem' }}>
                    <Stack direction={'row'} justifyContent={'center'} alignItems={'center'}>
                      <Tooltip title="Download Receipt">
                        <IconButton
                          size="small"
                          color="success"
                          onClick={(e) => {
                            e.stopPropagation();
                            downloadReceiptPDF(sid, ele?.receiptNumber);
                          }}
                        >
                          <Download />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Print Receipt">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => {
                            navigate(
                              '/admission/student-profile/download-receit/' +
                                sid +
                                '/' +
                                ele?.receiptNumber,
                            );
                          }}
                        >
                          <Receipt />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}

export default ReceiptHistory;
