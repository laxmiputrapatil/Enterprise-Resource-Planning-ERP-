import React, { useEffect, useState } from 'react'
import {
    Grid2 as Grid, Typography, FormControl, InputLabel, Select, MenuItem,
    Paper, Box, Chip, Stack, CircularProgress, IconButton, Avatar, Divider
} from '@mui/material'
import {
    AccessTime, Person, Today, School,
    Sensors, ArrowForward, ChevronRight, BookOutlined,
    History, Schedule, CheckCircle, ArrowBack
} from '@mui/icons-material'
import { axiosInstance } from '../../../../../api/apiInstance'

function ClassSchedule() {
    const [classes, setClasses] = useState([])
    const [sections, setSections] = useState([])
    const [scheduleData, setScheduleData] = useState(null)
    const [selectedClass, setSelectedClass] = useState('')
    const [selectedSection, setSelectedSection] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => { fetchClasses() }, [])

    useEffect(() => {
        if (selectedClass && selectedSection) fetchData()
    }, [selectedClass, selectedSection])

    async function fetchClasses() {
        const fd = new FormData()
        fd.append('programType', 'getClassDetailsOnChangeOfBranch')
        fd.append('authToken', localStorage.getItem('authToken') || '')
        fd.append('token', localStorage.getItem('token') || '')
        fd.append('branch', localStorage.getItem('currentBranchId') || '')
        fd.append('session', localStorage.getItem('sessionId') || '')
        try {
            const response = await axiosInstance.post('academic/classCurl', fd)
            if (response.data.success) setClasses(response.data.data)
        } catch (error) { console.error(error) }
    }

    async function fetchSection(classId) {
        const fd = new FormData()
        fd.append('programType', 'getMultipleSectionDetailsOnChangeOfBranch')
        fd.append('class[]', classId)
        fd.append('authToken', localStorage.getItem('authToken') || '')
        fd.append('token', localStorage.getItem('token') || '')
        fd.append('branch[]', localStorage.getItem('currentBranchId') || '')
        fd.append('session', localStorage.getItem('sessionId') || '')
        try {
            const response = await axiosInstance.post('multiple/getMultipleDetails', fd)
            if (response.data.success) setSections(response.data.data)
        } catch (error) { console.error(error) }
    }

    async function fetchData() {
        const fd = new FormData()
        fd.append('programType', 'getClassTodayPeriods')
        fd.append('authToken', localStorage.getItem('authToken') || '')
        fd.append('token', localStorage.getItem('token') || '')
        fd.append('branch_id', localStorage.getItem('currentBranchId') || '')
        fd.append('class_id', selectedClass)
        fd.append('section_id', selectedSection)
        fd.append('session', localStorage.getItem('sessionId') || '')
        try {
            setLoading(true)
            const response = await axiosInstance.post('timeTable/timeTable', fd)
            console.log('Class Schedule API response', response);
            setScheduleData(response.data)
        } catch (error) { console.error(error) } finally { setLoading(false) }
    }

    const formatTimeTo12Hour = (time) => {
        if (!time) return "";
        const [hours, minutes] = time.split(":");
        const hour = parseInt(hours, 10);
        const ampm = hour >= 12 ? "PM" : "AM";
        const hour12 = hour % 12 || 12;
        return `${hour12}:${minutes} ${ampm}`;
    }



    const handleClassChange = (e) => {
        setSelectedClass(e.target.value);
        setSelectedSection('');
        setScheduleData(null);
        fetchSection(e.target.value);
    }

    // Get all periods for display
    const getAllPeriods = () => {
        const periods = [];

        if (scheduleData?.previous) {
            periods.push({ ...scheduleData.previous, status: 'completed' });
        }

        if (scheduleData?.current) {
            periods.push({ ...scheduleData.current, status: 'ongoing' });
        }

        if (scheduleData?.upcoming && scheduleData.upcoming.length > 0) {
            scheduleData.upcoming.forEach(period => {
                periods.push({ ...period, status: 'upcoming' });
            });
        }

        return periods;
    }

    const hasSchedule =
        scheduleData &&
        (scheduleData.previous ||
            scheduleData.current ||
            (scheduleData.upcoming && scheduleData.upcoming.length > 0));

    return (
        <Box sx={{ maxWidth: 1400, mx: 'auto', p: { xs: 2, md: 4 } }}>

            <Box sx={{ mb: 3 }}>
                <Typography variant="h4" fontWeight={700}>
                    Class Schedule
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    View today's timetable for the selected class and section
                </Typography>
            </Box>

            {/* Filter Header */}
            <Grid container spacing={2} sx={{ mb: 4 }}>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <FormControl fullWidth size="small">
                        <InputLabel>Class</InputLabel>
                        <Select value={selectedClass} label="Class" onChange={handleClassChange}>
                            {classes.map(cls => <MenuItem key={cls.id} value={cls.id}>{cls.name}</MenuItem>)}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <FormControl fullWidth size="small" disabled={!selectedClass}>
                        <InputLabel>Section</InputLabel>
                        <Select value={selectedSection} label="Section" onChange={(e) => setSelectedSection(e.target.value)}>
                            {sections.map(sec => <MenuItem key={sec.key} value={sec.key}>{sec.label}</MenuItem>)}
                        </Select>
                    </FormControl>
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
                <Box sx={{ textAlign: 'center', py: 10 }}><CircularProgress /></Box>
            ) : scheduleData && hasSchedule ? (
                <Grid container spacing={3}>
                    {/* Main Content - Full Width Schedule */}
                    <Grid size={{ xs: 12, md: 8 }}>
                        {/* Previous Period (if exists) */}
                        {scheduleData.previous && (
                            <Box sx={{ mb: 3 }}>
                                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                                    <History sx={{ color: '#9E9E9E', fontSize: 20 }} />
                                    <Typography variant="subtitle2" fontWeight={700} color="text.secondary">Previous Period</Typography>
                                </Stack>

                                <Paper elevation={0} sx={{
                                    p: 2.5,
                                    border: '1px solid #E0E0E0',
                                    borderRadius: 3,
                                    bgcolor: '#FAFAFA',
                                    opacity: 0.9
                                }}>
                                    <Grid container spacing={2} alignItems="center">
                                        <Grid size={{ xs: 12, sm: 3 }}>
                                            <Chip
                                                label="COMPLETED"
                                                size="small"
                                                sx={{ bgcolor: '#E8F5E9', color: '#2E7D32', fontWeight: 600 }}
                                            />
                                        </Grid>
                                        <Grid size={{ xs: 12, sm: 9 }}>
                                            <Typography variant="h6" fontWeight={700}>{scheduleData.previous.subject_name}</Typography>
                                        </Grid>
                                        <Grid size={{ xs: 12, sm: 4 }}>
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <School fontSize="small" color="action" />
                                                <Typography variant="body2">{scheduleData.previous.period_name}</Typography>
                                            </Stack>
                                        </Grid>
                                        <Grid size={{ xs: 12, sm: 4 }}>
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <AccessTime fontSize="small" color="action" />
                                                <Typography variant="body2">
                                                    {formatTimeTo12Hour(scheduleData.previous.start_time)} - {formatTimeTo12Hour(scheduleData.previous.end_time)}
                                                </Typography>
                                            </Stack>
                                        </Grid>
                                        <Grid size={{ xs: 12, sm: 4 }}>
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <Person fontSize="small" color="action" />
                                                <Typography variant="body2" noWrap>{scheduleData.previous.teacher_name}</Typography>
                                            </Stack>
                                        </Grid>
                                    </Grid>
                                </Paper>
                            </Box>
                        )}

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
                                                    <Person />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary" display="block">
                                                        TEACHER
                                                    </Typography>
                                                    <Typography variant="body2" fontWeight={700}>
                                                        {scheduleData.current.teacher_name}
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
                                                <Grid size={{ xs: 12, sm: 4 }}>
                                                    <Typography variant="body2" color="text.secondary" noWrap>
                                                        {period.teacher_name}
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

                            {/* Progress Card */}
                            <Paper elevation={0} sx={{ p: 3, border: '1px solid #E8EBF2', borderRadius: 4 }}>
                                <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                                    Today's Progress
                                </Typography>
                                <Box sx={{ position: 'relative', display: 'inline-flex', my: 3, mx: 'auto', width: '100%', justifyContent: 'center' }}>
                                    <CircularProgress
                                        variant="determinate"
                                        value={scheduleData?.completion_percentage || 0}
                                        size={120}
                                        thickness={4}
                                        sx={{ color: '#1976d2' }}
                                    />
                                    <Box sx={{
                                        top: 0, left: 0, bottom: 0, right: 0,
                                        position: 'absolute',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexDirection: 'column'
                                    }}>
                                        <Typography variant="h4" fontWeight={800}>
                                           {scheduleData?.completion_percentage || 0}%
                                        </Typography>
                                    </Box>
                                </Box>

                                <Stack direction="row" justifyContent="space-between" sx={{ mt: 2 }}>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary" display="block">
                                            Completed
                                        </Typography>
                                        <Typography variant="h6" fontWeight={600}>
                                      {scheduleData?.completion_periods || 0}
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary" display="block">
                                            Ongoing
                                        </Typography>
                                        <Typography variant="h6" fontWeight={600}>
                                            {scheduleData.current ? 1 : 0}
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary" display="block">
                                            Remaining
                                        </Typography>
                                        <Typography variant="h6" fontWeight={600}>
                                          {(scheduleData?.total_periods || 0) - (scheduleData?.completion_periods || 0)}
                                        </Typography>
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
                        Please select a class and section to view today's schedule
                    </Typography>
                </Box>
            )}
        </Box>
    )
}

export default ClassSchedule