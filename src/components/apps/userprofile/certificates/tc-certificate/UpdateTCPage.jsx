import React, { useEffect, useState } from 'react';
import {
  Alert,
  AlertTitle,
  Autocomplete,
  Button,
  FormControl,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from '@mui/material';
import { IconArrowLeft } from '@tabler/icons';
import { useNavigate, useParams } from 'react-router';
import { getAcadamicData } from '../../../../../api/acadamic';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { hitApi } from '../../../../../api/apiCall';
import { getEmployeeData } from '../../../../../api/emolpyee';
import { Add, Update } from '@mui/icons-material';
import toast from 'react-hot-toast';

function UpdateTCPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [rowData, setRowData] = useState({});
  const [selectedPromtStatus] = useState([
    { name: 'Yes' },
    { name: 'No' },
    { name: 'Not Qualified' },
    { name: 'Discontinued' },
    { name: 'Shortage Of Attendance' },
  ]);
  const [selectedJoiningStd, setSelectedJoiningStd] = useState(null);
  const [selectedCompletedStd, setSelectedCompletedStd] = useState(null);
  const [fetchedClassList, setFetchedClassList] = useState([]);
  console.log(rowData);

  // Fetch class list based on branch selection
  async function getClassList(selectedBranch) {
    const fd = new FormData();
    fd.append('branch', selectedBranch);
    const res = await getAcadamicData('academic/classCurl', 'getClassDetailsOnChangeOfBranch', fd);
    setFetchedClassList(res.success ? res.data : [{ id: '', name: 'No Record Found' }]);
  }

  async function handleUpdateTC(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    // fd.forEach((v, k) => console.log(k, v));

    const res = await hitApi('certificate/transferCertificate', 'updateStudyOfStudent', fd);
    //
    if (res.success) {
      toast.success(res.message);
      navigate(-1);
    } else {
      if (res.messages) {
        res.messages.forEach((ele) => toast.error(ele));
      }
    }
  }

  useEffect(() => {
    async function getRowData(id) {
      const fd = new FormData();
      fd.append('id', id);
      const res = await hitApi('certificate/transferCertificate', 'getDetailsForUpdate', fd);
      if (res.success) {
        setRowData(res.data[0]);
      } else {
        setRowData({});
      }
    }
    id && getRowData(id);
  }, [id]);

  // Fetch class list once on component mount
  useEffect(() => {
    rowData?.branchId && getClassList(rowData?.branchId);
  }, [rowData]);

  return (
    <form onSubmit={handleUpdateTC}>
      {rowData && rowData?.promotingStandard && rowData?.currentStandard && (
        <Grid container spacing={3}>
          {/* Navigation Button */}
          <Grid size={{ xs: 12, md: 12, lg: 12 }}>
            <Stack justifyContent="end" alignItems="end">
              <Button
                type="button"
                startIcon={<IconArrowLeft />}
                variant="contained"
                color="secondary"
                onClick={() => navigate(-1)}
              >
                Go Back
              </Button>
            </Stack>
          </Grid>
          <input type="hidden" name="branch" value={rowData?.branchId} />
          <input type="hidden" name="id" value={id} />

          {/* TC Application Date *  */}
          <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
            <TextField
              type="date"
              label="TC Application Date *"
              name="tcApplicationDate"
              defaultValue={rowData?.tcApplicationDate}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* TC Issue Date *  */}
          <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
            <TextField
              type="date"
              label="TC Issue Date *"
              name="tcIssuedDate"
              defaultValue={rowData?.tcIssuedDate}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Institution Last Attendance Date *  */}
          <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
            <TextField
              type="date"
              name="institutionLastAttendanceDate"
              label="Institution Last Attendance Date *"
              defaultValue={rowData?.iLastAttendance}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Total Attendance */}
          <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
            <TextField
              inputProps={{
                style: { display: 'flex', alignItems: 'center' }, // Centers input text
              }}
              fullWidth
              defaultValue={rowData?.totalAttendance}
              inputMode="numeric"
              name="totalAttendance"
              label="Enter Total Attendance"
              InputLabelProps={{ shrink: true }}
              variant="outlined"
            />
          </Grid>

          {/* Student Attendance */}
          <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
            <TextField
              inputProps={{
                style: { display: 'flex', alignItems: 'center' }, // Centers input text
              }}
              fullWidth
              defaultValue={rowData?.studentAttendance}
              inputMode="text"
              name="studentAttendance"
              label="Enter Student Attendance"
              InputLabelProps={{ shrink: true }}
              variant="outlined"
            />
          </Grid>

          {/* Student Character */}
          <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
            <TextField
              inputProps={{
                style: { display: 'flex', alignItems: 'center' }, // Centers input text
              }}
              fullWidth
              defaultValue={rowData?.studentCharacter}
              inputMode="text"
              name="studentCharacter"
              label="Enter Student Character"
              InputLabelProps={{ shrink: true }}
              variant="outlined"
            />
          </Grid>

          {/* Promotion To Higher *  */}
          <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
            <FormControl fullWidth>
              <InputLabel id="classLabel">Promotion To Higher *</InputLabel>
              <Select
                labelId="classLabel"
                defaultValue={rowData?.promotionToHigher}
                label="Promotion To Higher *"
                onChange={(e) => setSelectedJoiningStd(e.target.value)}
                name="promotionToHigher"
              >
                {selectedPromtStatus?.map((sts) => (
                  <MenuItem key={sts.name} value={sts.name}>
                    {sts.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Current Standard *  */}
          <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
            <FormControl fullWidth>
              <InputLabel id="completedLabel">Current Standard *</InputLabel>
              <Select
                labelId="completedLabel"
                label="Current Standard *"
                onChange={(e) => setSelectedCompletedStd(e.target.value)}
                defaultValue={rowData?.currentStandard}
                name="currentStandard"
              >
                {fetchedClassList?.map((classes) => (
                  <MenuItem key={classes.id} value={classes.id}>
                    {classes.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Promoting Standard *  */}
          <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
            <FormControl fullWidth>
              <InputLabel id="completedLabel">Promoting Standard *</InputLabel>
              <Select
                labelId="completedLabel"
                label="Promoting Standard *"
                defaultValue={rowData?.promotingStandard}
                onChange={(e) => setSelectedCompletedStd(e.target.value)}
                name="promotingStandard"
              >
                {fetchedClassList?.map((classes) => (
                  <MenuItem key={classes.id} value={classes.id}>
                    {classes.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, md: 12, lg: 12 }}>
            <Stack justifyContent="end" alignItems="end">
              <Button type="submit" startIcon={<Update />} variant="contained" color="primary">
                Update
              </Button>
            </Stack>
          </Grid>
        </Grid>
      )}
    </form>
  );
}

export default UpdateTCPage;
