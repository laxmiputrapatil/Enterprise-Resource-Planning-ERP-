import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Grid2 as Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  FormControlLabel,
  Checkbox,
  Stack,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router';
import toast from 'react-hot-toast';
import { getReceptionData } from '/src/api/reception';
import { getBranchData } from '/src/api/branchData';
import { ArrowBack, Edit } from '@mui/icons-material';

const TypeOptions = [
  { value: '0', label: 'Select' },
  { value: '1', label: 'Dispatch' },
  { value: '2', label: 'Receive' },
];

function EditPostalRecord() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [RowData, setRowData] = useState({});
  const [FetchedBranchList, setFetchedBranchList] = useState([]);
  const [isConfidential, setIsConfidential] = useState(true);
  const [selectedDate, setSelectedDate] = useState('');

  useEffect(() => {
    getBranchList();
    if (id) {
      getRowData(id);
    }
  }, []);

  async function getRowData(id) {
    const loadingId = toast.loading('Loading...');
    const fd = new FormData();
    fd.append('id', id);
    const res = await getReceptionData('reception/postalRecordCurl', 'getDetailsForUpdate', fd);
    setRowData(res.data[0]);
    setIsConfidential(res.data[0]?.confidential === '1');
    setSelectedDate(new Date(res.data[0]?.date).toISOString().split('T')[0]);
    toast.success('Data loaded successfully');
    toast.dismiss(loadingId);
  }

  async function getBranchList() {
    const fd2 = new FormData();
    fd2.append('programType', 'getBranchDetailsAll');
    fd2.append('authToken', localStorage.getItem('authToken') || '');
    const res = await getBranchData(fd2);
    setFetchedBranchList(res.data);
  }

  async function handleEditPostalRecord(e) {
    e.preventDefault();
    const loadingId = toast.loading('Adding...');
    const fd = new FormData(e.target);
    fd.forEach((v, k) => console.log(k, v));
    const res = await getReceptionData('reception/postalRecordCurl', 'updatePostalRecords', fd);

    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      navigate(-1);
    } else {
      if (res?.messages?.length > 0) {
        res?.messages.forEach((msg) => toast.error(msg));
      } else {
        toast.error(res.data.message);
      }
    }
  }

  return (
    <Grid container spacing={2}>
      <form onSubmit={handleEditPostalRecord}>
        <Grid container spacing={2}>
          <input type="hidden" name="id" value={id} />
          {/* Branch */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <FormControl fullWidth margin="normal">
              <InputLabel id="branchLabel">Branch *</InputLabel>
              <Select
                labelId="branchLabel"
                label="Branch *"
                name="branch"
                value={RowData?.branch_id || ''}
                onChange={(e) => setRowData({ ...RowData, branch_id: e.target.value })}
              >
                {FetchedBranchList?.map((branch) => (
                  <MenuItem key={branch.id} value={branch.id}>
                    {branch.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Type */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <FormControl fullWidth margin="normal">
              <InputLabel id="typeLabel">Type *</InputLabel>
              <Select
                label="Type *"
                labelId="typeLabel"
                name="type"
                value={RowData?.type || ''}
                onChange={(e) => setRowData({ ...RowData, type: e.target.value })}
              >
                {TypeOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Reference No */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <TextField
              fullWidth
              margin="normal"
              name="reference_no"
              label="Reference No *"
              value={RowData?.reference_no || ''}
              onChange={(e) => setRowData({ ...RowData, reference_no: e.target.value })}
              variant="outlined"
              InputLabelProps={{ shrink: !!RowData?.reference_no }}
            />
          </Grid>

          {/* Sender Title */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <TextField
              fullWidth
              margin="normal"
              name="sender_title"
              label="Sender Title *"
              value={RowData?.sender_title || ''}
              onChange={(e) => setRowData({ ...RowData, sender_title: e.target.value })}
              InputLabelProps={{ shrink: !!RowData?.sender_title }}
            />
          </Grid>

          {/* Receiver Title */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <TextField
              fullWidth
              margin="normal"
              name="receiver_title"
              label="Receiver Title *"
              value={RowData?.receiver_title || ''}
              onChange={(e) => setRowData({ ...RowData, receiver_title: e.target.value })}
              InputLabelProps={{ shrink: !!RowData?.receiver_title }}
            />
          </Grid>

          {/* Date */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <TextField
              name="date"
              fullWidth
              margin="normal"
              label="Pick a Date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Address */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <TextField
              fullWidth
              margin="normal"
              name="address"
              label="Address *"
              multiline
              rows={1}
              value={RowData?.address || ''}
              onChange={(e) => setRowData({ ...RowData, address: e.target.value })}
              InputLabelProps={{ shrink: !!RowData?.address }}
            />
          </Grid>

          {/* Note */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <TextField
              fullWidth
              margin="normal"
              name="note"
              label="Note"
              multiline
              rows={1}
              value={RowData?.note || ''}
              onChange={(e) => setRowData({ ...RowData, note: e.target.value })}
              InputLabelProps={{ shrink: !!RowData?.note }}
            />
          </Grid>

          {/* File */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <TextField fullWidth name="file" type="file" />
          </Grid>

          <input type="hidden" name="confidential" value={isConfidential ? 1 : 0} />
          {/* Confidential */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <FormControlLabel
              label="Confidential"
              control={
                <Checkbox
                  checked={isConfidential}
                  onChange={() => setIsConfidential(!isConfidential)}
                />
              }
            />
          </Grid>

          <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
            <Stack justifyContent={'end'} direction={'row'} spacing={2}>
              <Button
                startIcon={<ArrowBack />}
                variant="text"
                color="secondary"
                onClick={() => navigate(-1)}
              >
                Go Back
              </Button>
              <Button startIcon={<Edit />} type="submit" variant="text" color="primary">
                Update
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </form>
    </Grid>
  );
}

export default EditPostalRecord;
