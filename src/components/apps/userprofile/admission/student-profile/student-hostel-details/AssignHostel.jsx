import React, { useEffect, useState } from 'react';
import {
    Grid2 as Grid,
    Stack,
    Typography,
    Card,
    CardContent,
    Button,
    Box,
    TextField,
    Stepper,
    Step,
    StepLabel,
    Paper,
    Divider,
    ToggleButton,
    ToggleButtonGroup,
    IconButton,
    Tooltip,
    Alert,
    Avatar
} from '@mui/material';
import {
    ArrowBack,
    Hotel,
    MeetingRoom,
    Domain,
    CheckCircle,
    EventAvailable,
    Info
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router';
import { axiosInstance } from '../../../../../../api/apiInstance';
import { CircularProgress, Skeleton } from '@mui/material';
import toast from 'react-hot-toast';

function AssignHostel() {
    const { sid, eid } = useParams();

    // console.log("Received Params - Student ID:", sid, "Enrollment ID:", eid);
    const navigate = useNavigate();

    const [activeStep, setActiveStep] = useState(0);
    const [hostels, setHostels] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [beds, setBeds] = useState([]);
    const [loading, setLoading] = useState(false);

    // Selection States
    const [selectedHostel, setSelectedHostel] = useState("");
    const [selectedRoom, setSelectedRoom] = useState("");
    const [selectedBed, setSelectedBed] = useState("");
    const [assignDate, setAssignDate] = useState(new Date().toISOString().split('T')[0]);

    const steps = ['Select Hostel', 'Choose Room', 'Pick a Bed', 'Confirm'];

    // Helper to get common Form Data fields
    const getBaseFormData = (programType) => {
        const fd = new FormData();
        fd.append("programType", programType);
        fd.append("authToken", localStorage.getItem("authToken") || "");
        fd.append("token", localStorage.getItem("token") || "");
        fd.append("branch_id", localStorage.getItem("currentBranchId") || "");
        return fd;
    };

    useEffect(() => {
        fetchHostels();
    }, []);

    const fetchHostels = async () => {
        try {
            setLoading(true);

            const fd = getBaseFormData("getHostelList");
            const res = await axiosInstance.post("academic/hostel", fd);

            if (res?.data?.success) setHostels(res.data.data);
        } catch (e) {
            console.error("Error fetching hostels:", e);
        } finally {
            setLoading(false);
        }
    };

    const fetchRooms = async (hostelId) => {
        try {
            setLoading(true);
            const fd = getBaseFormData("getRoomList");
            fd.append("hostel_id", hostelId);
            const res = await axiosInstance.post("academic/hostel", fd);
            if (res?.data?.success) setRooms(res.data.data);
        } catch (e) { console.error("Error fetching rooms:", e); }
        finally { setLoading(false); }
    };

    const fetchBeds = async (roomId) => {
        try {
            setLoading(true);
            const fd = getBaseFormData("getBedList");
            fd.append("room_id", roomId);
            const res = await axiosInstance.post("academic/hostel", fd);

            // console.log("Beds Response:", res); // Debug log for bed fetching
            if (res?.data?.success) setBeds(res.data.data);
        } catch (e) { console.error("Error fetching beds:", e); }
        finally { setLoading(false); }
    };

    const handleFinalSubmit = async () => {

        try {
            const fd = new FormData();
            fd.append("programType", "assignStudentToHostel");
            fd.append("enroll_id", eid);
            fd.append("student_id", sid);
            fd.append("hostel_id", selectedHostel);
            fd.append("room_id", selectedRoom);
            fd.append("bed_number", selectedBed); // Note: verify if your API needs bed ID or bed number
            fd.append("assign_date", assignDate);
            fd.append("authToken", localStorage.getItem("authToken") || "");
            fd.append("token", localStorage.getItem("token") || "");
            fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

            fd.entries().forEach(([key, value]) => console.log(key, value)); // Debug: log form data

            const res = await axiosInstance.post("academic/hostel", fd);
            console.log(res);
            if (res?.data?.success) {
                toast.success(res.data.message || "Hostel assigned successfully!");
                navigate(-1);
            }
            else {
                toast.error(res?.data?.message || "Failed to assign hostel. Please try again.");
            }
        } catch (e) { console.error("Error submitting assignment:", e); }
    };

    const handleNext = () => setActiveStep((prev) => prev + 1);
    const handleBack = () => setActiveStep((prev) => prev - 1);

    return (
        <Box sx={{ p: { xs: 2, md: 4 }, margin: 'auto' }}>
            {/* Header */}
            <Stack direction="row" alignItems="center" spacing={2} mb={4}>
                <IconButton onClick={() => navigate(-1)} sx={{ border: '1px solid #eee' }}><ArrowBack /></IconButton>
                <Box>
                    <Typography variant="h5" fontWeight={800}>Assign New Hostel</Typography>
                    <Typography variant="body2" color="text.secondary">Student ID: {sid} | Enrollment: {eid}</Typography>
                </Box>
            </Stack>

            <Stepper activeStep={activeStep} sx={{ mb: 5, '& .MuiStepLabel-label': { fontWeight: 600 } }}>
                {steps.map((label) => (
                    <Step key={label}><StepLabel>{label}</StepLabel></Step>
                ))}
            </Stepper>

            <Grid container spacing={4}>
                {/* Left Side: Layout Selection */}
                <Grid size={{ xs: 12, md: 8 }}>
                    <Paper sx={{ p: 4, borderRadius: 4, minHeight: 450, boxShadow: '0px 10px 30px rgba(0,0,0,0.05)' }} elevation={0}>

                        {/* STEP 0: Hostel Selection */}
                        {activeStep === 0 && (
                            <Box>
                                <Typography variant="h6" fontWeight={700} mb={3}>Select a Building</Typography>
                                <Grid container spacing={2}>
                                    {loading ? (
                                        <Stack alignItems="center" width="100%" py={4}>
                                            <CircularProgress />
                                        </Stack>
                                    ) : hostels.length === 0 ? (
                                        <Stack
                                            alignItems="center"
                                            justifyContent="center"
                                            width="100%"

                                        >
                                            <Typography color="text.secondary" variant="h6">
                                                Hostel Not Available
                                            </Typography>
                                        </Stack>
                                    ) : (
                                        hostels.map((h) => (
                                            <Grid size={{ xs: 12, sm: 6 }} key={h.id}>
                                                <Card
                                                    variant="outlined"
                                                    onClick={() => {
                                                        setSelectedHostel(h.id);
                                                        fetchRooms(h.id);
                                                        handleNext();
                                                    }}
                                                    sx={{
                                                        cursor: 'pointer',
                                                        transition: '0.3s',
                                                        '&:hover': { borderColor: 'primary.main', bgcolor: 'rgba(25, 118, 210, 0.04)' },
                                                        borderWidth: selectedHostel === h.id ? 2 : 1,
                                                        borderColor: selectedHostel === h.id ? 'primary.main' : '#eee'
                                                    }}
                                                >
                                                    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                        <Avatar sx={{ bgcolor: 'primary.main' }}><Domain /></Avatar>
                                                        <Box>
                                                            <Typography fontWeight={700}>{h.name}</Typography>
                                                            <Typography variant="caption" color="text.secondary">Available for assignment</Typography>
                                                        </Box>
                                                    </CardContent>
                                                </Card>
                                            </Grid>
                                        )))}
                                </Grid>
                            </Box>
                        )}

                        {/* STEP 1: Room Grid (Like Bus Deck) */}
                        {activeStep === 1 && (
                            <Box>
                                <Typography variant="h6" fontWeight={700} mb={3}>Room Selection</Typography>
                                <Grid container spacing={2}>
                                    {loading ? (
                                        <Stack alignItems="center" width="100%" py={4}>
                                            <CircularProgress />
                                        </Stack>
                                    ) : rooms.length === 0 ? (
                                        <Stack
                                            alignItems="center"
                                            justifyContent="center"
                                            width="100%"

                                        >
                                            <Typography color="text.secondary" variant="h6">
                                                Room Not Available
                                            </Typography>
                                        </Stack>
                                    ) : (
                                        rooms.map((room) => (
                                            <Grid size={{ xs: 6, sm: 4, md: 3 }} key={room.id}>
                                                <Button
                                                    variant={selectedRoom === room.id ? "contained" : "outlined"}
                                                    fullWidth
                                                    disabled={room.room_status === "occupied"}
                                                    onClick={() => {
                                                        setSelectedRoom(room.id);
                                                        fetchBeds(room.id);
                                                        handleNext();
                                                    }}
                                                    sx={{
                                                        height: 80,
                                                        flexDirection: 'column',
                                                        borderRadius: 2,
                                                        textTransform: 'none'
                                                    }}
                                                >
                                                    <Typography fontWeight={700}>#{room.room_number}</Typography>
                                                    <Typography variant="caption">{room.current_occupancy}/{room.capacity} Full</Typography>
                                                </Button>
                                            </Grid>
                                        )))}
                                </Grid>
                            </Box>
                        )}

                        {/* STEP 2: Bed Seat Map */}
                        {activeStep === 2 && (
                            <Box>
                                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
                                    <Typography variant="h6" fontWeight={700}>Select a Bed</Typography>
                                    <Stack direction="row" spacing={2}>
                                        <Legend color="#e0e0e0" label="Vacant" />
                                        <Legend color="#ef5350" label="Booked" />
                                        <Legend color="#4caf50" label="Selected" />
                                    </Stack>
                                </Stack>

                                <Box sx={{
                                    p: 4, bgcolor: '#fafafa', borderRadius: 4,
                                    display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: 3
                                }}>
                                    {loading ? (
                                        <Stack alignItems="center" width="100%" py={4}>
                                            <CircularProgress />
                                        </Stack>
                                    ) : beds.length === 0 ? (
                                        <Stack
                                            alignItems="center"
                                            justifyContent="center"
                                            spacing={1}
                                            sx={{
                                                gridColumn: "1 / -1",   // ⭐ makes it span the whole grid

                                                textAlign: "center"
                                            }}
                                        >
                                            <Hotel sx={{ fontSize: 40, color: "#ccc" }} />
                                            <Typography color="text.secondary" variant="h6">
                                                Beds Not Available
                                            </Typography>
                                        </Stack>
                                    ) : (
                                        beds.map((bed) => (
                                            <Tooltip title={bed.status_text === "occupied" ? "Not Available" : `Bed ${bed.bed_number}`} key={bed.id}>
                                                <Box
                                                    onClick={() => bed.status_text !== "occupied" && setSelectedBed(bed.id)}
                                                    sx={{
                                                        width: 80,
                                                        height: 100,
                                                        borderRadius: 2,
                                                        display: "flex",
                                                        flexDirection: "column",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        cursor: bed.status_text === "occupied" ? "not-allowed" : "pointer",
                                                        bgcolor:
                                                            bed.status_text === "occupied"
                                                                ? "#ef5350"
                                                                : selectedBed === bed.id
                                                                    ? "#4caf50"
                                                                    : "#fff",
                                                        color:
                                                            bed.status_text === "occupied" || selectedBed === bed.id
                                                                ? "#fff"
                                                                : "#555",
                                                        boxShadow: selectedBed === bed.id ? 4 : 1,
                                                        border: "1px solid #ddd",
                                                        textAlign: "center",
                                                        px: 0.5,
                                                        transition: "all 0.2s ease-in-out",
                                                        "&:hover": {
                                                            transform: bed.status_text !== "occupied" ? "scale(1.05)" : "none"
                                                        }
                                                    }}
                                                >
                                                    <Hotel fontSize="small" />

                                                    {/* Bed Number */}
                                                    <Typography variant="caption" fontWeight={700}>
                                                        Bed {bed.bed_number}
                                                    </Typography>

                                                    {/* Student Name if Occupied */}
                                                    {bed.status_text === "occupied" && bed.student_name && (
                                                        <Typography
                                                            variant="caption"
                                                            sx={{
                                                                fontSize: "10px",
                                                                opacity: 0.9,
                                                                lineHeight: 1.2
                                                            }}
                                                        >
                                                            {bed.student_name}
                                                        </Typography>
                                                    )}
                                                </Box>
                                            </Tooltip>
                                        )))}
                                </Box>
                            </Box>
                        )}

                        {/* STEP 3: Confirm Details */}
                        {activeStep === 3 && (
                            <Box py={2}>
                                <Alert icon={<Info fontSize="inherit" />} severity="info" sx={{ mb: 4, borderRadius: 2 }}>
                                    Please confirm the assignment date before finalizing.
                                </Alert>
                                <TextField
                                    type="date"
                                    label="Assignment Effective From"
                                    fullWidth
                                    value={assignDate}
                                    onChange={(e) => setAssignDate(e.target.value)}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Box>
                        )}

                        {/* Footer Navigation */}
                        <Stack direction="row" spacing={2} mt={6} justifyContent="space-between">
                            <Button disabled={activeStep === 0} onClick={handleBack} variant="text" color="inherit">Back</Button>
                            {activeStep < steps.length - 1 ? (
                                <Button variant="contained" onClick={handleNext} disabled={!isNextEnabled()}>Continue</Button>
                            ) : (
                                <Button variant="contained" color="success" onClick={handleFinalSubmit} size="large" sx={{ px: 4 }}>Assign Bed Now</Button>
                            )}
                        </Stack>
                    </Paper>
                </Grid>

                {/* Right Side: Booking Summary Card */}
                <Grid size={{ xs: 12, md: 4 }}>
                    <Card sx={{ borderRadius: 4, bgcolor: '#f5f9ff', color: '#000', position: 'sticky', top: 24 }}>
                        <CardContent sx={{ p: 3 }}>
                            <Typography variant="h6" fontWeight={700} mb={3}>Current Selection</Typography>
                            <Stack spacing={3}>
                                <SelectionTile icon={<Domain />} label="Hostel" value={hostels.find(h => h.id === selectedHostel)?.name} />
                                <SelectionTile icon={<MeetingRoom />} label="Room Number" value={rooms.find(r => r.id === selectedRoom)?.room_number} />
                                <SelectionTile icon={<Hotel />} label="Bed Number" value={beds.find(b => b.id === selectedBed)?.bed_number} />
                                <SelectionTile icon={<EventAvailable />} label="Start Date" value={assignDate} />
                            </Stack>
                            <Divider sx={{ my: 3, bgcolor: 'rgba(255,255,255,0.1)' }} />
                            <Typography variant="caption" sx={{ opacity: 0.7 }}>
                                * Selecting a bed reserves it for the current student immediately upon confirmation.
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );

    function isNextEnabled() {
        if (activeStep === 0) return !!selectedHostel;
        if (activeStep === 1) return !!selectedRoom;
        if (activeStep === 2) return !!selectedBed;
        return true;
    }
}

// Internal Styled Components
const Legend = ({ color, label }) => (
    <Stack direction="row" alignItems="center" spacing={0.5}>
        <Box sx={{ width: 12, height: 12, borderRadius: '2px', bgcolor: color }} />
        <Typography variant="caption" fontWeight={600}>{label}</Typography>
    </Stack>
);

const SelectionTile = ({ icon, label, value }) => (
    <Stack direction="row" spacing={2} alignItems="center">
        <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.1)', color: '#000', width: 40, height: 40 }}>{icon}</Avatar>
        <Box>
            <Typography variant="caption" sx={{ opacity: 0.8, display: 'block' }}>{label}</Typography>
            <Typography variant="body1" fontWeight={700}>{value || '---'}</Typography>
        </Box>
    </Stack>
);

export default AssignHostel;