import React, { useEffect, useState } from "react";
import PageContainer from "../../components/container/PageContainer";
import Breadcrumb from "../../layouts/full/shared/breadcrumb/Breadcrumb";
import {
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Typography,
    Avatar,
    Tabs,
    Tab,
    TextField,
    Chip,
    Skeleton
} from "@mui/material";
import breadcrumbImg from "src/assets/images/breadcrumb/emailSv.png";
import { axiosInstance } from "../../api/apiInstance";

const AssignReport = () => {
    const [tab, setTab] = useState(0);
    const [assignedList, setAssignedList] = useState([]);
    const [vacatedList, setVacatedList] = useState([]);

    const [hostels, setHostels] = useState([]);
    const [selectedHostel, setSelectedHostel] = useState("");
    const [availableRooms, setAvailableRooms] = useState([]);
    const [assignedHostel, setAssignedHostel] = useState("");
    const [vacatedHostel, setVacatedHostel] = useState("");
    const [assignedLoading, setAssignedLoading] = useState(false);
    const [vacatedLoading, setVacatedLoading] = useState(false);
    const [roomsLoading, setRoomsLoading] = useState(false);
    const [hostelLoading, setHostelLoading] = useState(false);

    useEffect(() => {
        fetchAssigned();
        fetchVacated();
        fetchHostels();
    }, []);

    async function fetchAssigned(hostelId = "") {
        try {
            setAssignedLoading(true);

            const fd = new FormData();
            fd.append("programType", "getStudentHostelReport");
            fd.append("authToken", localStorage.getItem("authToken") || "");
            fd.append("token", localStorage.getItem("token") || "");
            fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

            if (hostelId) fd.append("hostel_id", hostelId);

            const response = await axiosInstance.post("academic/hostel", fd);

            if (response?.data?.success) {
                setAssignedList(response.data.data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setAssignedLoading(false);
        }
    }
    async function fetchVacated(hostelId = "") {
        try {
            setVacatedLoading(true);

            const fd = new FormData();
            fd.append("programType", "getVacatedStudents");
            fd.append("authToken", localStorage.getItem("authToken") || "");
            fd.append("token", localStorage.getItem("token") || "");
            fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

            if (hostelId) fd.append("hostel_id", hostelId);

            const response = await axiosInstance.post("academic/hostel", fd);

            if (response?.data?.success) {
                setVacatedList(response.data.data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setVacatedLoading(false);
        }
    }
    async function fetchHostels() {
        try {
            setHostelLoading(true);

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
        } finally {
            setHostelLoading(false);
        }
    }

    async function fetchAvailable(hostelId) {
        try {
            setRoomsLoading(true);

            const fd = new FormData();
            fd.append("programType", "getAvailableRooms");
            fd.append("hostel_id", hostelId);
            fd.append("authToken", localStorage.getItem("authToken") || "");
            fd.append("token", localStorage.getItem("token") || "");
            fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

            const response = await axiosInstance.post("academic/hostel", fd);

            if (response?.data?.success) {
                setAvailableRooms(response.data.data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setRoomsLoading(false);
        }
    }

    const tableRowStyle = {
        "&:nth-of-type(odd)": { backgroundColor: "#fafafa" },
        "&:hover": { backgroundColor: "#f1f5ff" },
        transition: "0.2s",
    };

    const tableHeaderStyle = {
        background: "linear-gradient(90deg,#6366f1,#3b82f6)",
        "& th": {
            color: "white",
            fontWeight: 600,
        },
    };

    return (
        <PageContainer title="Hostel" description="Hostel List">
            <Breadcrumb
                title="Hostel Assign Report"
                subtitle={localStorage.getItem("currentBranchName") || ""}
            >
                <Box>
                    <img src={breadcrumbImg} alt="breadcrumb" width={"165px"} />
                </Box>
            </Breadcrumb>

            {/* Tabs */}
            <Box sx={{ mt: 2 }}>
                <Tabs
                    value={tab}
                    onChange={(e, newValue) => setTab(newValue)}
                    indicatorColor="primary"
                    textColor="primary"
                    sx={{
                        "& .MuiTab-root": {
                            textTransform: "none",
                            fontWeight: 600,
                            fontSize: 15,
                        },
                    }}
                >
                    <Tab label={`Assigned Rooms (${assignedList.length})`} />
                    <Tab label={`Vacated Students (${vacatedList.length})`} />
                    <Tab label="Available Rooms" />
                </Tabs>
            </Box>

            {/* Assigned Students */}
            {tab === 0 && (

                <>

                    <Box
                        sx={{
                            mb: 2,
                            maxWidth: 300,
                            p: 2,
                            borderRadius: 2,

                        }}
                    >
                        <TextField
                            select
                            fullWidth
                            value={assignedHostel}
                            onChange={(e) => {
                                const hostelId = e.target.value;
                                setAssignedHostel(hostelId);
                                fetchAssigned(hostelId);
                            }}
                            SelectProps={{ native: true }}
                        >
                            <option value="">All Hostels</option>

                            {hostels.map((hostel) => (
                                <option key={hostel.id} value={hostel.id}>
                                    {hostel.name}
                                </option>
                            ))}
                        </TextField>
                    </Box>

                    <TableContainer
                        component={Paper}
                        sx={{ mt: 2, borderRadius: 1, boxShadow: 3 }}
                    >


                        <Table>
                            <TableHead sx={tableHeaderStyle}>
                                <TableRow>
                                    <TableCell>#</TableCell>
                                    <TableCell>Photo</TableCell>
                                    <TableCell>Student</TableCell>
                                    <TableCell>Roll</TableCell>
                                    <TableCell>Class</TableCell>
                                    <TableCell>Section</TableCell>
                                    <TableCell>Hostel</TableCell>
                                    <TableCell>Room</TableCell>
                                    <TableCell>Bed</TableCell>
                                    <TableCell>Mobile</TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {assignedLoading ? (
                                    [...Array(6)].map((_, i) => (
                                        <TableRow key={i}>
                                            {[...Array(10)].map((_, j) => (
                                                <TableCell key={j}>
                                                    <Skeleton height={30} />
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))
                                ) : assignedList.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={10} align="center">
                                            <Typography>No Data Found</Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    assignedList.map((item, index) => (
                                        <TableRow key={item.student_id} sx={tableRowStyle}>
                                            <TableCell>{index + 1}</TableCell>

                                            <TableCell>
                                                <Avatar src={item.photo}>

                                                </Avatar>
                                            </TableCell>

                                            <TableCell>
                                                {item.first_name} {item.last_name}
                                            </TableCell>

                                            <TableCell>{item.roll}</TableCell>
                                            <TableCell>{item.class_name}</TableCell>
                                            <TableCell>{item.section_name}</TableCell>
                                            <TableCell>{item.hostel_name}</TableCell>
                                            <TableCell>{item.room_number}</TableCell>
                                            <TableCell>{item.bed_number}</TableCell>
                                            <TableCell>{item.mobileno}</TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>

                </>
            )}

            {/* Vacated Students */}
            {tab === 1 && (
                <>
                    <Box
                        sx={{
                            mb: 2,
                            maxWidth: 300,
                            p: 2,
                            borderRadius: 2,

                        }}
                    >
                        <TextField
                            select
                            fullWidth
                            value={vacatedHostel}
                            onChange={(e) => {
                                const hostelId = e.target.value;
                                setVacatedHostel(hostelId);
                                fetchVacated(hostelId);
                            }}
                            SelectProps={{ native: true }}
                        >
                            <option value="">All Hostels</option>

                            {hostels.map((hostel) => (
                                <option key={hostel.id} value={hostel.id}>
                                    {hostel.name}
                                </option>
                            ))}
                        </TextField>
                    </Box>
                    <TableContainer
                        component={Paper}
                        sx={{ mt: 2, borderRadius: 1, boxShadow: 3 }}
                    >
                        <Table>
                            <TableHead sx={tableHeaderStyle}>
                                <TableRow>
                                    <TableCell>#</TableCell>
                                    <TableCell>Photo</TableCell>
                                    <TableCell>Student</TableCell>
                                    <TableCell>Roll</TableCell>
                                    <TableCell>Class</TableCell>
                                    <TableCell>Hostel</TableCell>
                                    <TableCell>Room</TableCell>
                                    <TableCell>Bed</TableCell>
                                    <TableCell>Vacate Date</TableCell>
                                    <TableCell>Notes</TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {vacatedLoading ? (
                                    [...Array(6)].map((_, i) => (
                                        <TableRow key={i}>
                                            {[...Array(10)].map((_, j) => (
                                                <TableCell key={j}>
                                                    <Skeleton height={30} />
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))
                                ) : (
                                    vacatedList.map((item, index) => (
                                        <TableRow key={index} sx={tableRowStyle}>
                                            <TableCell>{index + 1}</TableCell>

                                            <TableCell>
                                                <Avatar src={item.photo}>

                                                </Avatar>
                                            </TableCell>

                                            <TableCell>
                                                {item.first_name} {item.last_name}
                                            </TableCell>

                                            <TableCell>{item.roll}</TableCell>
                                            <TableCell>{item.class_name}</TableCell>
                                            <TableCell>{item.hostel_name}</TableCell>
                                            <TableCell>{item.room_number}</TableCell>
                                            <TableCell>{item.bed_number}</TableCell>
                                            <TableCell>
                                                <Chip label={item.vacate_date} color="warning" size="small" />
                                            </TableCell>
                                            <TableCell>{item.notes || "-"}</TableCell>
                                        </TableRow>
                                    )))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </>
            )}

            {/* Available Rooms */}
            {tab === 2 && (
                <Box sx={{ mt: 3 }}>
                    <Box
                        sx={{
                            mb: 3,
                            maxWidth: 300,
                            p: 2,
                            borderRadius: 2,

                        }}
                    >
                        <TextField
                            select
                            fullWidth
                            value={selectedHostel}
                            onChange={(e) => {
                                const hostelId = e.target.value;
                                setSelectedHostel(hostelId);
                                fetchAvailable(hostelId);
                            }}
                            SelectProps={{ native: true }}
                        >
                            <option value="">Select Hostel</option>

                            {hostels.map((hostel) => (
                                <option key={hostel.id} value={hostel.id}>
                                    {hostel.name}
                                </option>
                            ))}
                        </TextField>
                    </Box>

                    {selectedHostel && (
                        <TableContainer
                            component={Paper}
                            sx={{ borderRadius: 3, boxShadow: 3 }}
                        >
                            <Table>
                                <TableHead sx={tableHeaderStyle}>
                                    <TableRow>
                                        <TableCell>#</TableCell>
                                        <TableCell>Hostel</TableCell>
                                        <TableCell>Room</TableCell>
                                        <TableCell>Floor</TableCell>
                                        <TableCell>Type</TableCell>
                                        <TableCell>Capacity</TableCell>
                                        <TableCell>Occupied</TableCell>
                                        <TableCell>Available Beds</TableCell>
                                        <TableCell>AC</TableCell>
                                        <TableCell>Status</TableCell>
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {roomsLoading ? (
                                        [...Array(5)].map((_, i) => (
                                            <TableRow key={i}>
                                                {[...Array(10)].map((_, j) => (
                                                    <TableCell key={j}>
                                                        <Skeleton height={30} />
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        ))
                                    ) : (
                                        availableRooms.map((room, index) => (
                                            <TableRow key={room.id} sx={tableRowStyle}>
                                                <TableCell>{index + 1}</TableCell>
                                                <TableCell>{room.hostel_name}</TableCell>
                                                <TableCell>{room.room_number}</TableCell>
                                                <TableCell>{room.floor}</TableCell>
                                                <TableCell>{room.type}</TableCell>
                                                <TableCell>{room.capacity}</TableCell>
                                                <TableCell>{room.current_occupancy}</TableCell>

                                                <TableCell>
                                                    <Typography
                                                        fontWeight={600}
                                                        color={
                                                            room.available_beds > 0
                                                                ? "success.main"
                                                                : "error.main"
                                                        }
                                                    >
                                                        {room.available_beds}
                                                    </Typography>
                                                </TableCell>

                                                <TableCell>{room.is_ac ? "Yes" : "No"}</TableCell>

                                                <TableCell>
                                                    <Chip
                                                        label={room.status}
                                                        color={
                                                            room.status === "available"
                                                                ? "success"
                                                                : "error"
                                                        }
                                                        size="small"
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        )))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </Box>
            )}
        </PageContainer>
    );
};

export default AssignReport;