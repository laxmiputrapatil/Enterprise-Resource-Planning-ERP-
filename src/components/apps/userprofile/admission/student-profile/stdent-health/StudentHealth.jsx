import React, { useEffect, useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  CardContent,
  FormControl,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  Tooltip,
  IconButton,
  Modal,
  Divider,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router';
import { hitApi } from '../../../../../../api/apiCall';
import { Cancel, Delete, Lock, TransformRounded, Update, Upload } from '@mui/icons-material';
import user from '../../../../../../assets/images/profile/user-1.jpg';
import BlankCard from '../../../../../shared/BlankCard';
import { IconArrowLeft } from '@tabler/icons-react';
import toast from 'react-hot-toast';
import accessDenied from 'src/assets/access-denied.png';

const mId = 6;
const sId = 1;

const hearingStatusOptions = [
  { value: "Normal", label: "Normal" },
  { value: "Mild Loss", label: "Mild Loss" },
  { value: "Moderate Loss", label: "Moderate Loss" },
  { value: "Severe Loss", label: "Severe Loss" },
  { value: "Deaf", label: "Deaf" },
];

const vaccinationStatusOptions = [
  { value: "Up to date", label: "Up to date" },
  { value: "Pending", label: "Pending" },
  { value: "Not vaccinated", label: "Not vaccinated" },
  { value: "Unknown", label: "Unknown" },
];

const emergencyContactRelationOptions = [
  { value: "Father", label: "Father" },
  { value: "Mother", label: "Mother" },
  { value: "Guardian", label: "Guardian" },
  { value: "Brother", label: "Brother" },
  { value: "Sister", label: "Sister" },
  { value: "Other", label: "Other" },
];

const fitnessStatusOptions = [
  { value: "Fit", label: "Fit" },
  { value: "Unfit", label: "Unfit" },
  { value: "Needs Attention", label: "Needs Attention" },
  { value: "Under Observation", label: "Under Observation" },
];

const StudentHealth = () => {
  const navigate = useNavigate();
  const { sid, eid } = useParams();
  const [fetchedHealthData, setFetchedHealthData] = useState(null);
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

  async function fetchHealthDetails(stdId) {
    const fd = new FormData();
    fd.append('id', stdId);
    const res = await hitApi('admission/createAddmissionMain', 'getStudentBasicInfo', fd);
    
    if (res.success) {
      setFetchedHealthData(res.data[0]);
    } else {
      setFetchedHealthData(res.data[0]);
    }
  }

  useEffect(() => {
    fetchHealthDetails(sid);
  }, [sid]);

  async function handleUpdateHealthDetails(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.append('programType', 'updateStudentHealthDetails');
    fd.append('studentId', sid);
    
    const res = await hitApi('admission/createAddmissionMain', 'updateStudentHealthDetails', fd);
    // console.log("update", res)
    
    if (res.success) {
      fetchHealthDetails(sid);
      toast.success(res.message);
    } else {
      if (res.messages) {
        res.messages.forEach((msg) => toast.error(msg));
      } else {
        if (res.messages?.length > 0) {
          res.messages?.forEach((ele) => toast.error(ele));
        } else {
          toast.error(res.message);
        }
      }
    }
  }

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
        <form onSubmit={handleUpdateHealthDetails}>
          <Grid container spacing={3}>
            {/* Student Basic Info Header */}
            {/* <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
              <BlankCard>
                <CardContent>
                  <Box textAlign="center" display="flex" justifyContent="center">
                    <Box>
                      <Avatar
                        src={fetchedHealthData?.photo || user}
                        alt={fetchedHealthData?.photo || user}
                        sx={{ width: 120, height: 120, margin: '0 auto' }}
                      />
                      <Stack direction="row" justifyContent="center" spacing={2} my={1}>
                        <Typography variant="h6" color="primary">
                          {fetchedHealthData?.first_name} {fetchedHealthData?.last_name}
                        </Typography>
                      </Stack>
                      <Typography variant="body2" color="textSecondary">
                        Health Records
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </BlankCard>
            </Grid> */}

            {/* Health Details Form */}
            <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
              <Typography variant="h2" component={'h5'} align="center" gutterBottom>
                Health Details
              </Typography>
            </Grid>

            {/* Physical Measurements */}
            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="height_cm"
                label="Height (cm)"
                type="number"
                defaultValue={fetchedHealthData?.height_cm}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="weight_kg"
                label="Weight (kg)"
                type="number"
                defaultValue={fetchedHealthData?.weight_kg}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="bmi"
                label="BMI"
                type="number"
                step="0.1"
                defaultValue={fetchedHealthData?.bmi}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            {/* Vital Signs */}
            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="heart_rate"
                label="Heart Rate (bpm)"
                type="number"
                defaultValue={fetchedHealthData?.heart_rate}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="blood_pressure"
                label="Blood Pressure"
                placeholder="e.g., 120/80"
                defaultValue={fetchedHealthData?.blood_pressure}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="body_temperature"
                label="Body Temperature (°C)"
                type="number"
                step="0.1"
                defaultValue={fetchedHealthData?.body_temperature}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            {/* Medical Conditions */}
            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="allergies"
                label="Allergies"
                defaultValue={fetchedHealthData?.allergies}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="chronic_diseases"
                label="Chronic Diseases"
                defaultValue={fetchedHealthData?.chronic_diseases}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="disabilities"
                label="Disabilities"
                defaultValue={fetchedHealthData?.disabilities}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            {/* Vision */}
            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="vision_left"
                label="Vision Left"
                placeholder="e.g., 6/6"
                defaultValue={fetchedHealthData?.vision_left}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="vision_right"
                label="Vision Right"
                placeholder="e.g., 6/6"
                defaultValue={fetchedHealthData?.vision_right}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            {/* Hearing Status */}
            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <FormControl fullWidth margin="normal">
                <InputLabel id="hearingStatusLabel">Hearing Status</InputLabel>
                <Select
                  labelId="hearingStatusLabel"
                  label="Hearing Status"
                  defaultValue={fetchedHealthData?.hearing_status}
                  name="hearing_status"
                >
                  {hearingStatusOptions?.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Vaccination */}
            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <FormControl fullWidth margin="normal">
                <InputLabel id="vaccinationStatusLabel">Vaccination Status</InputLabel>
                <Select
                  labelId="vaccinationStatusLabel"
                  label="Vaccination Status"
                  defaultValue={fetchedHealthData?.vaccination_status}
                  name="vaccination_status"
                >
                  {vaccinationStatusOptions?.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="last_vaccination_date"
                label="Last Vaccination Date"
                type="date"
                defaultValue={fetchedHealthData?.last_vaccination_date}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            {/* Medical Information */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="medical_conditions"
                label="Medical Conditions"
                multiline
                rows={2}
                defaultValue={fetchedHealthData?.medical_conditions}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="medications"
                label="Current Medications"
                multiline
                rows={2}
                defaultValue={fetchedHealthData?.medications}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            {/* Doctor Information */}
            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="doctor_name"
                label="Doctor's Name"
                defaultValue={fetchedHealthData?.doctor_name}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="doctor_contact"
                label="Doctor's Contact"
                defaultValue={fetchedHealthData?.doctor_contact}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            {/* Emergency Contact */}
            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="emergency_contact_name"
                label="Emergency Contact Name"
                defaultValue={fetchedHealthData?.emergency_contact_name}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="emergency_contact_phone"
                label="Emergency Contact Phone"
                defaultValue={fetchedHealthData?.emergency_contact_phone}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <FormControl fullWidth margin="normal">
                <InputLabel id="emergencyRelationLabel">Emergency Contact Relation</InputLabel>
                <Select
                  labelId="emergencyRelationLabel"
                  label="Emergency Contact Relation"
                  defaultValue={fetchedHealthData?.emergency_contact_relation}
                  name="emergency_contact_relation"
                >
                  {emergencyContactRelationOptions?.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Fitness Status */}
            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <FormControl fullWidth margin="normal">
                <InputLabel id="fitnessStatusLabel">Fitness Status</InputLabel>
                <Select
                  labelId="fitnessStatusLabel"
                  label="Fitness Status"
                  defaultValue={fetchedHealthData?.fitness_status}
                  name="fitness_status"
                >
                  {fitnessStatusOptions?.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Checkup Dates */}
            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="last_checkup_date"
                label="Last Checkup Date"
                type="date"
                defaultValue={fetchedHealthData?.last_checkup_date}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            <Grid item size={{ xs: 6, md: 4, lg: 4 }}>
              <TextField
                fullWidth
                margin="normal"
                name="next_checkup_date"
                label="Next Checkup Date"
                type="date"
                defaultValue={fetchedHealthData?.next_checkup_date}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            {/* Health Notes */}
            <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
              <TextField
                fullWidth
                margin="normal"
                name="health_notes"
                label="Health Notes"
                multiline
                rows={3}
                defaultValue={fetchedHealthData?.health_notes}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            {/* Action Buttons */}
            <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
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
                  flexWrap="nowrap"
                >
                  <Button
                    sx={{
                      width: { xs: '100%', sm: 'auto' },
                    }}
                    onClick={() => {
                      navigate(-1);
                    }}
                    variant="contained"
                    color="secondary"
                    startIcon={<IconArrowLeft />}
                  >
                    Go Back
                  </Button>
                  {access?.is_edit === '1' && (
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      startIcon={<Update />}
                      sx={{
                        width: { xs: '100%', sm: 'auto' },
                      }}
                    >
                      Update
                    </Button>
                  )}
                </Stack>
              </Box>
            </Grid>
          </Grid>
        </form>
      )}
    </>
  );
};

export default StudentHealth;