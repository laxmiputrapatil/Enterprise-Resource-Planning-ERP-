import React, { useEffect, useState } from 'react';
import {
  Grid2 as Grid,
  Stack,
  Typography,
  Card,
  CardContent,
  Avatar,
  Chip,
  Divider,
  Skeleton,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem
} from '@mui/material';
import { hitApi } from '../../../../../../api/apiCall';
import accessDenied from 'src/assets/access-denied.png';
import { useParams } from 'react-router';
import { axiosInstance } from '../../../../../../api/apiInstance';
import { Button } from "@mui/material";
import { useNavigate } from "react-router";

const mId = 6;
const sId = 1;

function StudentHostelDetailsPage() {
  const [access, setAccess] = useState({});
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const { sid, eid } = useParams();
  const navigate = useNavigate();

  const [openAssignModal, setOpenAssignModal] = useState(false);

  const [hostels, setHostels] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [beds, setBeds] = useState([]);

  const [selectedHostel, setSelectedHostel] = useState("");
  const [selectedRoom, setSelectedRoom] = useState("");
  const [selectedBed, setSelectedBed] = useState("");
  const [assignDate, setAssignDate] = useState("");

  const [openVacateModal, setOpenVacateModal] = useState(false);
const [vacateDate, setVacateDate] = useState("");
const [vacateNotes, setVacateNotes] = useState("");
const [vacateLoading, setVacateLoading] = useState(false);

  // Permission
  useEffect(() => {
    async function getAccessDetails() {
      const fd = new FormData();
      fd.append('subMenu', sId);
      fd.append('menuId', mId);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);

      if (res.success) {
        setAccess(res.data[0]);
      }
    }
    getAccessDetails();
  }, []);

  // Fetch Hostel Details
  useEffect(() => {
    fetchHostelDetails();
  }, [eid]);

  async function fetchHostelDetails() {
    try {
      setLoading(true);

      const fd = new FormData();
      fd.append("programType", "getStudentHostelReport");
      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("enroll_id", eid);
      fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

      fd.entries().forEach(([key, value]) => {
        console.log(`${key}: ${value}`);
      });

      const response = await axiosInstance.post("academic/hostel", fd);
      // console.log("Student Hostel Details Response:", response);

      if (response?.data?.success) {
        setData(response.data.data[0] || null);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchHostel();
    fetchRooms();
    fetchBeds();
  }, []);

  async function fetchHostel() {
    try {
      const fd = new FormData();
      fd.append("programType", "getHostelList");
      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

      const response = await axiosInstance.post("academic/hostel", fd);

      if (response?.data?.success) {
        setHostels(response.data.data);
      }

    } catch (error) {
      console.error(error);
    }
  }

  async function fetchRooms(hostelId) {
    try {

      const fd = new FormData();
      fd.append("programType", "getRoomList");
      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("hostel_id", hostelId);
      fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

      const response = await axiosInstance.post("academic/hostel", fd);
      // console.log("rooms", response)

      if (response?.data?.success) {
        setRooms(response.data.data);
      }

    } catch (error) {
      console.error(error);
    }
  }
  async function fetchBeds(roomId) {
    try {

      const fd = new FormData();
      fd.append("programType", "getBedList");
      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("room_id", roomId);
      fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

      const response = await axiosInstance.post("academic/hostel", fd);

      // console.log("beds", response)

      if (response?.data?.success) {
        setBeds(response.data.data);
      }

    } catch (error) {
      console.error(error);
    }
  }

  async function handleSubmit() {
    try {

      const fd = new FormData();
      fd.append("programType", "assignStudentToHostel");
      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("enroll_id", eid);
      fd.append("student_id", sid);

      fd.append("hostel_id", selectedHostel);
      fd.append("room_id", selectedRoom);
      fd.append("bed_number", selectedBed);
      fd.append("assign_date", assignDate);

      fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

      fd.entries().forEach(([key, value]) => {
        console.log(`${key}: ${value}`);
      });

      const response = await axiosInstance.post("academic/hostel", fd);

      // console.log("submit", response);

      if (response?.data?.success) {
        setOpenAssignModal(false);
        fetchHostelDetails(); // refresh data
      }

    } catch (error) {
      console.error(error);
    }
  }

 async function handleVacateStudent() {
  try {
    setVacateLoading(true);

    const fd = new FormData();
    fd.append("programType", "vacateStudent");
    fd.append("authToken", localStorage.getItem("authToken") || "");
    fd.append("token", localStorage.getItem("token") || "");

    fd.append("assignment_id", data.assignment_id);
    fd.append("vacate_date", vacateDate);
    fd.append("notes", vacateNotes);

    fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

    const response = await axiosInstance.post("academic/hostel", fd);

    // console.log("vacate response", response);

    if (response?.data?.success) {
      setOpenVacateModal(false);
      setVacateDate("");
      setVacateNotes("");

      fetchHostelDetails(); // refresh
    }

  } catch (error) {
    console.error(error);
  } finally {
    setVacateLoading(false);
  }
}

  return (
    <Grid container spacing={3}>

      {/* Access Denied */}
      {access?.is_view === '0' && (
        <Grid size={{ xs: 12 }}>
          <Stack alignItems="center" justifyContent="center">
            <img src={accessDenied} alt="" />
            <Typography variant="h4" color="error">
              Access Denied
            </Typography>
          </Stack>
        </Grid>
      )}

      {/* Hostel Details */}
      {access?.is_view === '1' && (
        <Grid size={{ xs: 12 }}>

          {loading && (
            <Card>
              <CardContent>
                <Skeleton variant="text" width={200} height={30} />
                <Skeleton variant="text" width={300} />
                <Skeleton variant="rectangular" height={120} sx={{ mt: 2 }} />
              </CardContent>
            </Card>
          )}

          {!loading && data && (
            <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
              <CardContent>

                {/* Student Profile Section */}
                <Stack direction={{ xs: "column", sm: "row" }} spacing={3} alignItems="center">
                  <Avatar
                    src={data.photo}
                    sx={{ width: 100, height: 100 }}
                  />

                  <Box>
                    <Typography variant="h5" fontWeight={600}>
                      {data.first_name} {data.last_name}
                    </Typography>

                    <Typography color="text.secondary">
                      Register No: {data.register_no}
                    </Typography>

                    <Typography color="text.secondary">
                      Class: {data.class_name} - {data.section_name}
                    </Typography>

                    <Chip
                      label={data.status}
                      color={data.status === "active" ? "success" : "error"}
                      sx={{ mt: 1 }}
                    />
                  </Box>
                </Stack>

                <Divider sx={{ my: 3 }} />

                {/* Hostel Information */}
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="subtitle1" fontWeight={600}>
                      Hostel Details
                    </Typography>

                    <Typography variant="body2">
                      Hostel Name: {data.hostel_name}
                    </Typography>

                    <Typography variant="body2">
                      Hostel Code: {data.hostel_code}
                    </Typography>

                    <Typography variant="body2">
                      Floor: {data.floor}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="subtitle1" fontWeight={600}>
                      Room & Bed
                    </Typography>

                    <Typography variant="body2">
                      Room Number: {data.room_number}
                    </Typography>

                    <Typography variant="body2">
                      Bed Number: {data.bed_number}
                    </Typography>

                    <Typography variant="body2">
                      Assigned Date: {data.assign_date}
                    </Typography>
                  </Grid>
                </Grid>

                <Divider sx={{ my: 3 }} />

                {/* Additional Info */}
                <Typography variant="subtitle1" fontWeight={600}>
                  Additional Information
                </Typography>

                <Grid container spacing={2} mt={1}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="body2">
                      Admission Date: {data.admission_date}
                    </Typography>
                    <Typography variant="body2">
                      Gender: {data.gender}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="body2">
                      Father Name: {data.father_name}
                    </Typography>
                    <Typography variant="body2">
                      Mobile No: {data.mobileno}
                    </Typography>
                  </Grid>
                </Grid>

              </CardContent>
              <Box mt={3} display="flex" justifyContent="flex-end">
  <Button
    variant="contained"
    color="error"
    onClick={() => setOpenVacateModal(true)}
  >
    Vacate Hostel
  </Button>
</Box>
            </Card>
          )}

          {!loading && !data && (
            <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
              <CardContent>
                <Stack
                  spacing={3}
                  alignItems="center"
                  justifyContent="center"
                  sx={{ py: 4 }}
                >
                  <Typography variant="h6" color="text.secondary">
                    No Hostel Assigned Yet
                  </Typography>

<Button
  variant="contained"
  size="large"
  onClick={() => navigate(`/student-hostel-assign/${sid}/${eid}`)}
  sx={{
    background: `linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)`,
    boxShadow: '0 3px 5px 2px rgba(33, 203, 243, .3)',
    borderRadius: 2,
    px: 4,
    py: 1.5
  }}
>
  Assign Hostel
</Button>
                </Stack>
              </CardContent>
            </Card>
          )}
        </Grid>
      )}

      <Dialog
        open={openAssignModal}
        onClose={() => setOpenAssignModal(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Assign Hostel</DialogTitle>

        <DialogContent>

          {/* Select Hostel */}
          <TextField
            select
            label="Select Hostel"
            fullWidth
            margin="normal"
            value={selectedHostel}
            onChange={(e) => {
              setSelectedHostel(e.target.value);
              fetchRooms(e.target.value);
            }}
          >
            {hostels.map((hostel) => (
              <MenuItem key={hostel.id} value={hostel.id}>
                {hostel.name}
              </MenuItem>
            ))}
          </TextField>

          {/* Select Room */}
          <TextField
            select
            label="Select Room"
            fullWidth
            margin="normal"
            value={selectedRoom}
            onChange={(e) => {
              setSelectedRoom(e.target.value);
              fetchBeds(e.target.value);
            }}
          >
            {rooms.map((room) => (
              <MenuItem
                key={room.id}
                value={room.id}
                disabled={room.room_status === "occupied"}
                sx={{
                  color: room.room_status === "occupied" ? "error.main" : "inherit"
                }}
              >
                Room {room.room_number} |
                {room.is_ac ? " AC" : " Non-AC"} |
                Floor {room.floor} |
                {room.type} |
                ({room.current_occupancy}/{room.capacity})
                {room.room_status === "occupied" ? " - Occupied" : ""}
              </MenuItem>
            ))}
          </TextField>

          {/* Select Bed */}
          <TextField
            select
            label="Select Bed"
            fullWidth
            margin="normal"
            value={selectedBed}
            onChange={(e) => setSelectedBed(e.target.value)}
          >
            {beds.map((bed) => (
              <MenuItem
                key={bed.id}
                value={bed.id}
                disabled={bed.status === "occupied"}
              >
                Bed {bed.bed_number} {bed.status === "occupied" ? "(Occupied)" : ""}
              </MenuItem>
            ))}
          </TextField>

          {/* Assign Date */}
          <TextField
            type="date"
            label="Assign Date"
            fullWidth
            margin="normal"
            InputLabelProps={{ shrink: true }}
            value={assignDate}
            onChange={(e) => setAssignDate(e.target.value)}
          />

        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenAssignModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>
            Assign
          </Button>
        </DialogActions>

      </Dialog>

      <Dialog
  open={openVacateModal}
  onClose={() => setOpenVacateModal(false)}
  maxWidth="sm"
  fullWidth
>
  <DialogTitle>Vacate Hostel</DialogTitle>

  <DialogContent>

    <Typography mb={2}>
      Are you sure you want to vacate this student from the hostel?
    </Typography>

    <TextField
      type="date"
      label="Vacate Date"
      fullWidth
      margin="normal"
      InputLabelProps={{ shrink: true }}
      value={vacateDate}
      onChange={(e) => setVacateDate(e.target.value)}
    />

    <TextField
      label="Notes"
      fullWidth
      multiline
      rows={3}
      margin="normal"
      value={vacateNotes}
      onChange={(e) => setVacateNotes(e.target.value)}
    />

  </DialogContent>

  <DialogActions>
    <Button onClick={() => setOpenVacateModal(false)}>
      Cancel
    </Button>

    <Button
      variant="contained"
      color="error"
      onClick={handleVacateStudent}
      disabled={vacateLoading}
    >
      {vacateLoading ? "Please wait..." : "Vacate"}
    </Button>
  </DialogActions>
</Dialog>
    </Grid>
  );
}

export default StudentHostelDetailsPage;