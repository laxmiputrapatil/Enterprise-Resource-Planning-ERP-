import React, { useEffect, useState } from "react";
import {
    Grid2 as Grid,
    Typography,
    Paper,
    Box,
    Chip,
    Stack,
    CircularProgress,
    Avatar,
    Divider
} from "@mui/material";
import {
    AccessTime,
    Person,
    School,
    Today,
    Sensors,
    History,
    Schedule
} from "@mui/icons-material";
import { axiosInstance } from "../../../../../api/apiInstance";
import { Autocomplete, TextField } from "@mui/material";

function TeachersSchedule() {
    const [scheduleData, setScheduleData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [roles, setRoles] = useState([]);
    const [staffList, setStaffList] = useState([]);

    const [selectedRole, setSelectedRole] = useState("");
    const [selectedStaff, setSelectedStaff] = useState("");

    useEffect(() => {
        fetchRoles();
    }, []);

    async function fetchRoles() {
        const fd = new FormData();
        fd.append("programType", "getRolesDetails");
        fd.append("authToken", localStorage.getItem("authToken") || "");
        fd.append("token", localStorage.getItem("token") || "");
        fd.append("centerBranch", localStorage.getItem("currentBranchId") || "");
        fd.append("session", localStorage.getItem("sessionId") || "");

        try {
            const response = await axiosInstance.post("settings/roleCurl", fd);
            setRoles(response?.data?.data || []);
        } catch (error) {
            console.error(error);
        }
    }

    async function fetchStaff(roleId) {
        const fd = new FormData();
        fd.append("programType", "getStaffDetails");
        fd.append("authToken", localStorage.getItem("authToken") || "");
        fd.append("role", roleId);
        fd.append("token", localStorage.getItem("token") || "");
        fd.append("branch", localStorage.getItem("currentBranchId") || "");
        fd.append("session", localStorage.getItem("sessionId") || "");

        try {
            const response = await axiosInstance.post("attendance/staffAttedance", fd);
            setStaffList(response?.data?.data || []);
        } catch (error) {
            console.error(error);
        }
    }

    async function fetchData(roleId, staffId) {
        const fd = new FormData();
        fd.append("programType", "getStaffTodayPeriods");
        fd.append("authToken", localStorage.getItem("authToken") || "");
        fd.append("token", localStorage.getItem("token") || "");
        fd.append("branch_id", localStorage.getItem("currentBranchId") || "");
        fd.append("session", localStorage.getItem("sessionId") || "");

        if (staffId) {
            fd.append("staff_id", staffId);
        }

        try {
            setLoading(true);
            const response = await axiosInstance.post("timeTable/timeTable", fd);
            // console.log("Teacher schedule response", response);
            setScheduleData(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    const formatTimeTo12Hour = (time) => {
        if (!time) return "";
        const [hours, minutes] = time.split(":");
        const hour = parseInt(hours, 10);
        const ampm = hour >= 12 ? "PM" : "AM";
        const hour12 = hour % 12 || 12;
        return `${hour12}:${minutes} ${ampm}`;
    };

    const hasSchedule =
        scheduleData &&
        (scheduleData.previous ||
            scheduleData.current ||
            (scheduleData.upcoming && scheduleData.upcoming.length > 0));

    return (
        <Box sx={{ maxWidth: 1400, mx: 'auto', p: { xs: 2, md: 4 } }}>
            
           

            {/* Filter Header */}
            <Grid container spacing={2} sx={{ mb: 4 }}>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <Autocomplete
                        options={roles}
                        getOptionLabel={(option) => option.name || ""}
                        value={roles.find((r) => r.id === selectedRole) || null}
                        onChange={(event, newValue) => {
                            const roleId = newValue?.id || "";
                            setSelectedRole(roleId);
                            setSelectedStaff("");
                            setStaffList([]);
                            setScheduleData(null);

                            if (roleId) {
                                fetchStaff(roleId);
                            }
                        }}
                        renderInput={(params) => (
                            <TextField 
                                {...params} 
                                label="Select Role" 
                                size="small"
                                fullWidth
                            />
                        )}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <Autocomplete
                        options={staffList}
                        disabled={!selectedRole}
                        getOptionLabel={(option) => option.staffName || ""}
                        value={staffList.find((s) => s.staffId === selectedStaff) || null}
                        onChange={(event, newValue) => {
                            const staffId = newValue?.staffId || "";
                            setSelectedStaff(staffId);

                            if (staffId) {
                                fetchData(selectedRole, staffId);
                            }
                        }}
                        renderInput={(params) => (
                            <TextField 
                                {...params} 
                                label="Select Staff" 
                                size="small"
                                fullWidth
                            />
                        )}
                    />
                </Grid>
                {scheduleData?.today && (
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <Paper elevation={0} sx={{ p: 1.5, bgcolor: '#F8F9FA', borderRadius: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Today color="primary" fontSize="small" />
                            <Typography variant="body2" fontWeight={600}>{scheduleData.today}</Typography>
                        </Paper>
                    </Grid>
                )}
            </Grid>

            {loading ? (
                <Box sx={{ textAlign: 'center', py: 10 }}>
                    <CircularProgress />
                </Box>
            ) : scheduleData && hasSchedule ? (
                <Grid container spacing={3}>
                    {/* Main Content - Full Width Schedule */}
                    <Grid size={{ xs: 12, md: 8 }}>
                       

                        {/* Live Now Card */}
                        {scheduleData.current && (
                            <Box sx={{ mb: 3 }}>
                                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <Sensors sx={{ color: '#1976d2', fontSize: 20 }} />
                                        <Typography variant="subtitle2" fontWeight={700}>Live Now</Typography>
                                    </Stack>
                                    <Chip
                                        label="ONGOING"
                                        size="small"
                                        sx={{ bgcolor: '#FFEBEE', color: '#D32F2F', fontWeight: 700, fontSize: '0.65rem' }}
                                    />
                                </Stack>

                                <Paper elevation={0} sx={{
                                    p: 3,
                                    border: '2px solid #1976d2',
                                    borderRadius: 4,
                                    position: 'relative',
                                    bgcolor: '#F5F9FF'
                                }}>
                                    <Typography variant="overline" color="primary" fontWeight={700}>
                                        • {scheduleData.current.period_name}
                                    </Typography>
                                    <Typography variant="h4" fontWeight={800} sx={{ mb: 2 }}>
                                        {scheduleData.current.subject_name}
                                    </Typography>

                                    <Grid container spacing={2}>
                                        <Grid size={{ xs: 12, sm: 6 }}>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Avatar sx={{ bgcolor: '#E3F2FD', color: '#1976d2' }}>
                                                    <School />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary" display="block">
                                                        CLASS - SECTION
                                                    </Typography>
                                                    <Typography variant="body2" fontWeight={700}>
                                                        {scheduleData.current.class_name} - {scheduleData.current.section_name}
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                        </Grid>
                                        <Grid size={{ xs: 12, sm: 6 }}>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Avatar sx={{ bgcolor: '#E3F2FD', color: '#1976d2' }}>
                                                    <AccessTime />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary" display="block">
                                                        TIME
                                                    </Typography>
                                                    <Typography variant="body2" fontWeight={700}>
                                                        {formatTimeTo12Hour(scheduleData.current.start_time)} - {formatTimeTo12Hour(scheduleData.current.end_time)}
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                        </Grid>
                                    </Grid>
                                </Paper>
                            </Box>
                        )}

                        {/* Upcoming Periods */}
                        {scheduleData.upcoming && scheduleData.upcoming.length > 0 && (
                            <Box>
                                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                                    <Schedule sx={{ color: 'text.secondary', fontSize: 20 }} />
                                    <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
                                        Upcoming Periods ({scheduleData.upcoming.length})
                                    </Typography>
                                </Stack>

                                <Stack spacing={2}>
                                    {scheduleData.upcoming.map((period, index) => (
                                        <Paper
                                            key={period.id || index}
                                            elevation={0}
                                            sx={{
                                                p: 2,
                                                border: '1px solid #E0E0E0',
                                                borderRadius: 3,
                                                '&:hover': { borderColor: '#1976d2', boxShadow: 1 }
                                            }}
                                        >
                                            <Grid container spacing={2} alignItems="center">
                                                <Grid size={{ xs: 12, sm: 2 }}>
                                                    <Typography variant="caption" fontWeight={700} color="primary">
                                                        {formatTimeTo12Hour(period.start_time)}
                                                    </Typography>
                                                </Grid>
                                                <Grid size={{ xs: 12, sm: 3 }}>
                                                    <Typography variant="body1" fontWeight={600}>
                                                        {period.subject_name}
                                                    </Typography>
                                                </Grid>
                                                <Grid size={{ xs: 12, sm: 2 }}>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {period.period_name}
                                                    </Typography>
                                                </Grid>
                                                <Grid size={{ xs: 12, sm: 5 }}>
                                                    <Typography variant="body2" color="text.secondary" noWrap>
                                                        {period.class_name} - {period.section_name}
                                                    </Typography>
                                                </Grid>
                                            </Grid>
                                        </Paper>
                                    ))}
                                </Stack>
                            </Box>
                        )}
                    </Grid>

                    {/* Right Column - Statistics and Info */}
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Stack spacing={3}>
                            {/* Day Information Card */}
                            <Paper elevation={0} sx={{ p: 3, border: '1px solid #E8EBF2', borderRadius: 4 }}>
                                <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                                    Day Information
                                </Typography>
                                <Divider sx={{ my: 2 }} />

                                <Stack spacing={2}>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary" display="block">
                                            Today
                                        </Typography>
                                        <Typography variant="h6" fontWeight={600}>
                                            {scheduleData.today || 'N/A'}
                                        </Typography>
                                    </Box>

                                    <Box>
                                        <Typography variant="caption" color="text.secondary" display="block">
                                            Total Periods Today
                                        </Typography>
                                        <Typography variant="h6" fontWeight={600}>
                                            {scheduleData?.total_periods || 0}
                                        </Typography>
                                    </Box>

                                    <Box>
                                        <Typography variant="caption" color="text.secondary" display="block">
                                            Current Status
                                        </Typography>
                                        <Chip
                                            label={scheduleData.current ? "Class in Progress" : "No Ongoing Class"}
                                            color={scheduleData.current ? "primary" : "default"}
                                            size="small"
                                        />
                                    </Box>
                                </Stack>
                            </Paper>

                        
                        </Stack>
                    </Grid>
                </Grid>
            ) : (
                <Box sx={{ textAlign: 'center', py: 10, bgcolor: '#F8F9FA', borderRadius: 4 }}>
                    <Today sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                        No Schedule Selected
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Please select a role and teacher to view today's schedule
                    </Typography>
                </Box>
            )}
        </Box>
    );
}

export default TeachersSchedule;