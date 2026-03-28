import React, { useEffect, useState } from 'react';
import {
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
import { hitApi } from '../../../../../api/apiCall';
import { getEmployeeData } from '../../../../../api/emolpyee';
import { Update } from '@mui/icons-material';
import toast from 'react-hot-toast';

function UpdateStudyCertificatePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedLanguage, setSelectedLanguage] = useState([]);
  const [selectedJoiningStd, setSelectedJoiningStd] = useState(null);
  const [selectedCompletedStd, setSelectedCompletedStd] = useState(null);
  const [fetchedLangList, setFetchedLangList] = useState([]);
  const [fetchedClassList, setFetchedClassList] = useState([]);
  const [rowData, setRowData] = useState({});

  useEffect(() => {
    async function getRowData(id) {
      const fd = new FormData();
      fd.append('id', id);
      const res = await hitApi('certificate/studyCertificate', 'getDetailsForUpdate', fd);
      //
      if (res.success) {
        setRowData(res.data[0]);
      } else {
        setRowData({});
      }
    }
    id && getRowData(id);
  }, [id]);

  // Fetch class list based on branch selection
  async function getClassList(selectedBranch) {
    const fd = new FormData();
    fd.append('branch', selectedBranch);
    const res = await getAcadamicData('academic/classCurl', 'getClassDetailsOnChangeOfBranch', fd);
    setFetchedClassList(res.success ? res.data : [{ id: '', name: 'No Record Found' }]);
  }

  async function fetchMotherTongue() {
    const fd = new FormData();
    fd.append('authToken', localStorage.getItem('authToken') || '');
    try {
      const result = await getEmployeeData('others/motherTongue', 'getDetails', fd);
      // console.log(result);
      setFetchedLangList(result.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  }

  async function handleUpdateStudyCertificate(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    // fd.forEach((v, k) => console.log(k, v));

    const res = await hitApi('certificate/studyCertificate', 'updateStudyOfStudent', fd);

    if (res.success) {
      toast.success(res.message);
      navigate(-1);
    } else {
      toast.error(res.message);
    }
  }

  useEffect(() => {
    fetchMotherTongue();
  }, []);

  // Fetch class list once on component mount
  useEffect(() => {
    rowData?.branchId && getClassList(rowData?.branchId);
  }, [rowData?.branchId]);

  return (
    <form onSubmit={handleUpdateStudyCertificate}>
      {rowData && rowData?.motherTongue && (
        <Grid container spacing={3}>
          {/* Navigation Button */}
          <Grid size={{ xs: 12, md: 12, lg: 12 }}>
            <Stack justifyContent="end" alignItems="end">
              <Button
                startIcon={<IconArrowLeft />}
                variant="contained"
                color="primary"
                onClick={() => navigate(-1)}
              >
                Go Back
              </Button>
            </Stack>
          </Grid>

          <input type="hidden" name="branch" value={rowData?.branchId} />
          <input type="hidden" name="id" value={rowData?.id} />
          {/* Joining Standard *  */}
          <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
            <FormControl fullWidth>
              <InputLabel id="classLabel">Joining Standard *</InputLabel>
              <Select
                labelId="classLabel"
                label="Joining Standard *"
                onChange={(e) => setSelectedJoiningStd(e.target.value)}
                defaultValue={rowData?.joiningStandard}
                name="joiningStandard"
              >
                {fetchedClassList?.map((classes) => (
                  <MenuItem key={classes.id} value={classes.id}>
                    {classes.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Completed Standard *  */}
          <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
            <FormControl fullWidth>
              <InputLabel id="completedLabel">Completed Standard *</InputLabel>
              <Select
                labelId="completedLabel"
                label="Completed Standard *"
                onChange={(e) => setSelectedCompletedStd(e.target.value)}
                defaultValue={rowData?.completedStandard}
                name="completedStandard"
              >
                {fetchedClassList?.map((classes) => (
                  <MenuItem key={classes.id} value={classes.id}>
                    {classes.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Joining Year *  */}
          <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
            <TextField
              type="month"
              label="Joining Year *"
              name="joiningYear"
              defaultValue={rowData?.joiningDate}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Completion Year *  */}
          <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
            <TextField
              type="month"
              label="Completion Year *"
              fullWidth
              defaultValue={rowData?.completionDate}
              name="completionYear"
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Certificate Issued Date *  */}
          <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
            <TextField
              type="date"
              name="certificateIssuedDate"
              label="Certificate Issued Date *"
              defaultValue={rowData?.issueDate}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Mother Tongue * */}
          <Grid size={{ xs: 6, md: 6, lg: 6 }}>
            <FormControl fullWidth>
              <InputLabel id="LangLabel">Mother Tongue *</InputLabel>
              <Select
                labelId="LangLabel"
                label="Mother Tongue *"
                defaultValue={rowData?.motherTongue}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                name="motherTongue"
              >
                {fetchedLangList?.map((classes) => (
                  <MenuItem key={classes.key} value={classes.key}>
                    {classes.label}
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

export default UpdateStudyCertificatePage;
