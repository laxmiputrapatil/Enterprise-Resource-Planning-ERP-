import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { hitApi } from '../../../../../../../../api/apiCall';
import {
  Backdrop,
  Box,
  Button,
  Fade,
  Modal,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  TextField,
  IconButton,
  CircularProgress,
} from '@mui/material';
import { Close, KeyboardReturn, Receipt, Repeat } from '@mui/icons-material';
import toast from 'react-hot-toast';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  // width: 'fit-content',
  width: 'fit-content',
  bgcolor: 'background.paper',
  // border: '2px solid #000',
  boxShadow: 24,
  p: 2,
};

const mId = 11;
const sId = 5;

function RevertPayment() {
  const { sid } = useParams();
  const [feeHistory, setFeeHistory] = useState([]);
  const [selectedFee, setSelectedFee] = useState([]);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [reload, setReload] = useState(false);
  const [msgForRevert, setMsgForRevert] = useState('');
  const [isDisabled, setIsDisabled] = useState(false);
  const [access, setAccess] = useState({});
  useEffect(() => {
    async function getAccessDetails() {
      const fd = new FormData();
      fd.append('subMenu', sId);
      fd.append('menuId', mId);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);
      if (res.success) {
        setAccess(res.data[0]);
      } else {
        setAccess({});
      }
    }
    getAccessDetails();
  }, []);

  useEffect(() => {
    async function getFeeHistory(studId) {
      const fd = new FormData();
      fd.append('studentId', studId);
      const res = await hitApi('studentAccounting/collect_fees', 'getPaymentDetailsForRevert', fd);
      //
      if (res.success) {
        setFeeHistory(res.data);
      } else {
        setFeeHistory([]);
      }
    }
    sid && getFeeHistory(sid);
  }, [sid, reload]);

  async function handleRevert() {
    setIsDisabled(true);
    const fd = new FormData();
    fd.append('paymentId', selectedFee);
    fd.append('message', msgForRevert);
    const res = await hitApi('studentAccounting/collect_fees', 'revertPayment', fd);
    //
    if (res.success) {
      setReload((prev) => !prev);
      toast.success(res.message);
      setShowConfirmModal(false);
      setSelectedFee(null);
      setMsgForRevert('');
      setIsDisabled(false);
    } else {
      setReload((prev) => !prev);
      toast.error(res.message);
      setShowConfirmModal(false);
      setSelectedFee(null);
      setMsgForRevert('');
      setIsDisabled(false);
    }
  }

  return (
    <Box sx={{ overflowX: 'auto', width: '100%' }}>
      {/* ✅ Horizontal scroll container */}
      <TableContainer
        component={Paper}
        sx={{ maxHeight: '85vh', overflowY: 'auto', scrollbarWidth: 'none' }}
      >
        <Table sx={{ minWidth: '1200px', position: 'relative' }}>
          {' '}
          {/* ✅ Prevent column shrinking */}
          {/* Table Head */}
          <TableHead sx={{ position: 'sticky', top: 0, backgroundColor: '#5d87ff', zIndex: 2 }}>
            <TableRow>
              {/* <TableCell padding="checkbox"><CustomCheckbox onChange={handleSelectAll} checked={selectedRows.length === feeHistory.length} /></TableCell> */}
              <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                <Typography variant="body1" fontWeight={600} color="#fff" noWrap>
                  #
                </Typography>
              </TableCell>
              <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                <Typography
                  variant="body1"
                  textAlign={'center'}
                  fontWeight={600}
                  color="#fff"
                  noWrap
                >
                  Revert
                </Typography>
              </TableCell>
              <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                <Typography variant="body1" fontWeight={600} color="#fff" noWrap>
                  Fees Type
                </Typography>
              </TableCell>
              <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                <Typography variant="body1" fontWeight={600} color="#fff" noWrap>
                  Receipt Number
                </Typography>
              </TableCell>
              <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                <Typography variant="body1" fontWeight={600} color="#fff" noWrap>
                  Collected By
                </Typography>
              </TableCell>
              <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                <Typography variant="body1" fontWeight={600} color="#fff" noWrap>
                  Method
                </Typography>
              </TableCell>
              <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                <Typography variant="body1" fontWeight={600} color="#fff" noWrap>
                  Amount
                </Typography>
              </TableCell>
              <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                <Typography variant="body1" fontWeight={600} color="#fff" noWrap>
                  Discount
                </Typography>
              </TableCell>
              {/* <TableCell sx={{ p: '0.35rem 0.5rem' }}><Typography variant="body1" fontWeight={600} color='#fff' noWrap>Paid</Typography></TableCell> */}
              <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                <Typography variant="body1" fontWeight={600} color="#fff" noWrap>
                  UTR Details
                </Typography>
              </TableCell>
              <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                <Typography variant="body1" fontWeight={600} color="#fff" noWrap>
                  Date
                </Typography>
              </TableCell>
            </TableRow>
          </TableHead>
          {/* Table Body */}
          <TableBody>
            {feeHistory?.map((ele, idx) => (
              <TableRow
                sx={{
                  backgroundColor: idx % 2 !== 0 ? '#ecf2ff' : 'white', // Light gray for even rows
                }}
                key={idx}
              >
                <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                  <Typography variant="body1" fontWeight={600} noWrap>
                    {idx + 1}
                  </Typography>
                </TableCell>
                <TableCell align="center" sx={{ p: '0.25rem 0.5rem' }}>
                  {access?.is_delete === '1' && (
                    <IconButton
                      sx={{ margin: 'auto' }}
                      color="error"
                      size="small"
                      onClick={() => {
                        setSelectedFee(ele?.paymentId);
                        setShowConfirmModal(true);
                      }}
                    >
                      {/* {isDisabled ? <CircularProgress /> : <Repeat />} */}
                      <Repeat />
                    </IconButton>
                  )}
                </TableCell>
                <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                  <Typography variant="body1" fontWeight={600} noWrap>
                    {ele?.feesTypeName}
                  </Typography>
                </TableCell>
                <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                  <Typography variant="body1" fontWeight={600} noWrap>
                    {ele?.receiptNumber}
                  </Typography>
                </TableCell>
                <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                  <Typography variant="body1" fontWeight={600} noWrap>
                    {ele?.collectedBy}
                  </Typography>
                </TableCell>
                <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                  <Typography variant="body1" fontWeight={600} noWrap>
                    {ele?.paymentBy}
                  </Typography>
                </TableCell>
                <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                  <Typography variant="body1" fontWeight={600} noWrap>
                    {ele?.amount?.split('.')[0]}
                  </Typography>
                </TableCell>
                <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                  <Typography variant="body1" fontWeight={600} noWrap>
                    {ele?.discount?.split('.')[0]}
                  </Typography>
                </TableCell>
                {/* <TableCell sx={{ p: '0.25rem 0.5rem' }}><Typography variant="body1" fontWeight={600} noWrap>{ele?.paid}</Typography></TableCell> */}
                <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                  <Typography variant="body1" fontWeight={600} noWrap>
                    {ele?.remarks}
                  </Typography>
                </TableCell>
                <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                  <Typography variant="body1" fontWeight={600} noWrap>
                    {ele?.date.split('-').reverse().join('-')}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {/* Rvert Paymnt Modal */}
      <Modal
        aria-labelledby="confirm-revert-modal-title"
        aria-describedby="confirm-revert-modal-description"
        open={showConfirmModal}
        onClose={(event, reason) => {
          if (reason !== 'backdropClick' && reason !== 'escapeKeyDown') {
            setMsgForRevert('');
            setShowConfirmModal(false);
            setSelectedFee(null);
          }
        }}
        closeAfterTransition
        slots={{ backdrop: Backdrop }}
        slotProps={{
          backdrop: {
            timeout: 500,
          },
        }}
      >
        <Fade in={showConfirmModal}>
          <Box sx={style}>
            <Typography
              color="error"
              mb={1}
              id="confirm-revert-modal-title"
              variant="h6"
              component="h6"
            >
              Confirm Revert?
            </Typography>
            <Typography variant="body1" color="error">
              Do you want to revert the payment of
              <br />
              <strong>
                {feeHistory?.find((ele) => ele?.paymentId === selectedFee)?.receiptNumber}
              </strong>
              ?
            </Typography>
            <TextField
              value={msgForRevert}
              margin="normal"
              label="Message"
              onChange={(e) => setMsgForRevert(e.target.value)}
              fullWidth
            />

            <Stack direction={'row'} spacing={1} justifyContent="flex-end" mt={2}>
              <Button
                disabled={isDisabled}
                onClick={() => {
                  setShowConfirmModal(false);
                  setSelectedFee(null);
                }}
                variant="outlined"
                startIcon={<Close />}
              >
                Cancel
              </Button>
              <Button
                disabled={msgForRevert === '' || isDisabled}
                onClick={handleRevert}
                variant="outlined"
                color="error"
                startIcon={isDisabled ? <CircularProgress size={16} /> : <Repeat />}
              >
                {isDisabled ? 'Reverting...' : 'Revert'}
              </Button>
            </Stack>
          </Box>
        </Fade>
      </Modal>
    </Box>
  );
}

export default RevertPayment;
