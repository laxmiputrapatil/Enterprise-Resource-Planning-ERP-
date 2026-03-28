import React, { useEffect, useState } from 'react';
import CustomTextField from '/src/components/forms/theme-elements/CustomTextField';
import {
  Box,
  Button,
  Grid2 as Grid,
  FormControl,
  TextField,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Stack,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router';
import toast from 'react-hot-toast';
import { getReceptionData } from '/src/api/reception';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { getBranchData } from '/src/api/branchData';
import { Add, ArrowBack, CreateNewFolder, PlusOneRounded } from '@mui/icons-material';
const TypeOptions = [
  { value: '0', label: 'Select' },
  { value: '1', label: 'Dispatch' },
  { value: '2', label: 'Receive' },
];

const recordType = [
  { value: '0', label: 'N/A' },
  { value: '1', label: 'Dispatch' },
  { value: '2', label: 'Receive' },
];

function AddPostalRecord() {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState();
  const [isConfidential, setIsConfidential] = useState(true);
  const [RowData, setRowData] = useState({});
  const [FetchedBranchList, setFetchedBranchList] = useState(null);
  const [DefaultBranch, setDefaultBranch] = useState(null);
  const [IsFile, setIsFile] = useState(null);
  const [activeTab, setActiveTab] = useState('postalRecordEdit');

  const img = new Image();

  img.src = IsFile && IsFile;

  useEffect(() => {
    FetchedBranchList &&
      setDefaultBranch(
        FetchedBranchList.find((ele) => {
          return RowData?.branch_id === ele?.value;
        }),
      );
    FetchedBranchList && setIsFile(RowData?.file);
  }, [RowData]);

  useEffect(() => {
    getBranchList();
    // getRowData(id);
  }, []);

  async function getBranchList() {
    setFetchedBranchList(null);
    const fd2 = new FormData();
    fd2.append('programType', 'getBranchDetailsAll');
    fd2.append('authToken', localStorage.getItem('authToken') || '');
    const res = await getBranchData(fd2);

    setFetchedBranchList(res.data);
  }

  async function handleAddPostalRecord(e) {
    e.preventDefault();
    const loadingId = toast.loading('Adding...');
    const fd = new FormData(e.target);
    const res = await getReceptionData('reception/postalRecordCurl', 'addPostalRecord', fd);

    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      navigate(-1);
    } else {
      if (res?.messages?.length > 0) {
        res?.messages.forEach((msg) => toast.error(msg));
      } else {
        toast.error(res.message);
      }
    }
  }

  return (
    <Grid>
      <form onSubmit={handleAddPostalRecord}>
        <Grid container spacing={2}>
          {/* Branch */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <FormControl fullWidth margin="normal">
              <InputLabel id="branchLabel">Branch *</InputLabel>
              <Select
                labelId="branchLabel"
                label="Branch *"
                name="branch"
                defaultValue={DefaultBranch}
                sx={{
                  '& .MuiSelect-select': {
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: 'block',
                    maxWidth: '100%',
                  },
                }}
              >
                {FetchedBranchList?.map((branch) => (
                  <MenuItem
                    key={branch.id}
                    value={branch.id}
                    sx={{
                      whiteSpace: 'normal', // allows multi-line wrap
                      wordBreak: 'break-word', // breaks long continuous words
                    }}
                  >
                    {branch.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>


          {/* Type */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <FormControl fullWidth margin="normal">
              <InputLabel id="TypeLabel">Type *</InputLabel>
              <Select
                labelId="TypeLabel"
                name="type"
                label="Type *"
                defaultValue={RowData?.type || ''}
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
              defaultValue={RowData?.reference_no}
            />
          </Grid>

          {/* Sender Title */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <TextField
              fullWidth
              margin="normal"
              name="sender_title"
              label="Sender Title *"
            // defaultValue={RowData?.sender_title}
            />
          </Grid>

          {/* Receiver Title */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <TextField
              fullWidth
              margin="normal"
              name="receiver_title"
              label="Receiver Title *"
            // defaultValue={RowData?.receiver_title}
            />
          </Grid>

          {/* Date */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <TextField
              name="date"
              fullWidth
              margin="normal"
              label="Pick a Date"
              format="DD-MM-YYYY"
              InputLabelProps={{ shrink: true }}
              type="date"
              aria-label="pick-date"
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
            // defaultValue={RowData?.address}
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
            // defaultValue={RowData?.note}
            />
          </Grid>

          {/* Document Upload */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <TextField fullWidth sx={{ width: '100%' }} name="file" type="file" />
          </Grid>

          {/* Confidential Checkbox */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <input type="hidden" name="confidential" value={isConfidential ? '1' : '0'} />
            <FormControlLabel
              label="Confidential"
              control={
                <Checkbox
                  fullWidth
                  checked={isConfidential}
                  onChange={() => setIsConfidential(!isConfidential)}
                />
              }
            />
          </Grid>

          {/* Buttons */}
          <Grid size={{ xs: 12, md: 12, lg: 12 }}>
            <Box
              sx={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                width: '100%',
                px: 3,
                py: 2,
                zIndex: 999,
                backgroundColor: 'white',
              }}
            >
              <Stack
                direction="row"
                justifyContent={{ xs: 'center', md: 'flex-end' }}
                spacing={1}
                flexWrap="nowrap" // prevent wrapping, keep side by side
              >
                <Button
                  startIcon={<ArrowBack />}
                  variant="contained"
                  color="secondary"
                  onClick={() => navigate(-1)}
                  sx={{
                    width: { xs: '100%', sm: 'auto' }, // fixed width on mobile, auto on bigger screens
                  }}
                >
                  Go Back
                </Button>
                <Button
                  startIcon={<Add />}
                  type="submit"
                  variant="contained"
                  color="primary"
                  sx={{
                    width: { xs: '100%', sm: 'auto' }, // fixed width on mobile, auto on bigger screens
                  }}
                >
                  Create
                </Button>
              </Stack>
            </Box>
          </Grid>
        </Grid>
      </form>
    </Grid>
  );
}

export default AddPostalRecord;
