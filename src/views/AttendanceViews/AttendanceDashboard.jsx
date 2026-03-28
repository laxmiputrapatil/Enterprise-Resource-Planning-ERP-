import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    Paper,
    useTheme,
    Stack,
    Divider,
    LinearProgress,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Chip,
    Tab,
    Tabs,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Fade,
    Zoom,
    Grow,
    Avatar,
    IconButton,
    Tooltip,
    Button,
    Badge,
    alpha,
    Dialog,
    DialogContent
} from '@mui/material';
import {
    PeopleAlt,
    CheckCircle,
    Cancel,
    Schedule,
    WatchLater,
    ErrorOutline,
    TrendingUp,
    TrendingDown,
    CalendarToday,
    Class,
    AccountBalance,
    Payment,
    PendingActions,
    AttachMoney,
    PieChart as PieChartIcon,
    CurrencyRupee,
    Group,
    Female,
    Male,
    Transgender,
    Refresh,
    Download,
    MoreVert,
    Visibility,
    School,
    Assessment,
    Timeline,

    Star,
    LocalAtm,
    AccountBalanceWallet,
    MoneyOff,
    HowToReg,
    RemoveCircle,
    Timeline as TimelineIcon
} from '@mui/icons-material';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    Legend,
    ResponsiveContainer,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    AreaChart,
    Area,
    RadarChart,
    Radar,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { axiosInstance } from '../../api/apiInstance';
import { IconPercentage } from '@tabler/icons';
import { TextField } from '@mui/material';
import { useNavigate } from 'react-router';
import { hitApi } from '../../api/apiCall';
import accessDenied from "src/assets/access-denied.png";

// Animation variants
const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1,
        transition: {
            type: "spring",
            stiffness: 100
        }
    }
};

const cardVariants = {
    hover: {
        scale: 1.02,
        transition: {
            type: "spring",
            stiffness: 400,
            damping: 10
        }
    }
};

function TabPanel(props) {
    const { children, value, index, ...other } = props;

    return (
        <Fade in={value === index} timeout={500}>
            <div
                role="tabpanel"
                hidden={value !== index}
                id={`dashboard-tabpanel-${index}`}
                aria-labelledby={`dashboard-tab-${index}`}
                {...other}
            >
                {value === index && (
                    <Box sx={{ pt: 3 }}>
                        {children}
                    </Box>
                )}
            </div>
        </Fade>
    );
}

TabPanel.propTypes = {
    children: PropTypes.node,
    index: PropTypes.number.isRequired,
    value: PropTypes.number.isRequired,
};

function a11yProps(index) {
    return {
        id: `dashboard-tab-${index}`,
        'aria-controls': `dashboard-tabpanel-${index}`,
    };
}

const AttendanceDashboard = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const [tabValue, setTabValue] = useState(0);
    const [refreshing, setRefreshing] = useState(false);

    // Attendance state
    const [overview, setOverview] = useState(null);
    const [weeklyData, setWeeklyData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [classList, setClassList] = useState([]);
    const [selectedClass, setSelectedClass] = useState('');
    const [fetchingData, setFetchingData] = useState(false);

    // Fees state
    const [feesOverview, setFeesOverview] = useState(null);
    const [loadingFees, setLoadingFees] = useState(false);

    // Student count state
    const [studentCountData, setStudentCountData] = useState([]);
    const [loadingStudents, setLoadingStudents] = useState(false);

    const [expiringDocs, setExpiringDocs] = useState([]);
    const [loadingDocs, setLoadingDocs] = useState(false);

    const [docTab, setDocTab] = useState(0);
    const [driverDocs, setDriverDocs] = useState([]);

    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewFile, setPreviewFile] = useState('');
    const [vehicleDocs, setVehicleDocs] = useState([]);
    const [access, setAccess] = useState({});

    const [selectedDate, setSelectedDate] = useState(
        new Date().toISOString().split('T')[0]
    );

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };
    const mId = 22;
    const sId = 1;

    useEffect(() => {
        async function getAccessDetails() {
            const fd = new FormData();
            fd.append('subMenu', sId);
            fd.append('menuId', mId);

            const res = await hitApi('permission/permission', 'getAccessDetails', fd);
            // console.log("access details", res);

            if (res.success) {
                setAccess(res.data[0]);
            } else {
                setAccess({});
            }
        }
        getAccessDetails();
    }, []);


    async function fetchStudentCount() {
        setLoadingStudents(true);
        const authToken = localStorage.getItem('authToken');
        const branch = localStorage.getItem('currentBranchId');

        const fd = new FormData();
        fd.append('programType', 'classWiseStudentCounts');
        fd.append('branch', branch);
        fd.append('authToken', authToken);

        try {
            const response = await axiosInstance.post('/reports/otherOverviews', fd);
            setStudentCountData(response.data.data || []);
        } catch (error) {
            console.error('Error fetching student count:', error);
        } finally {
            setLoadingStudents(false);
        }
    }

    async function fetchFeesOverview() {
        setLoadingFees(true);
        const authToken = localStorage.getItem('authToken');
        const branch = localStorage.getItem('currentBranchId');

        const fd = new FormData();
        fd.append('programType', 'feeOverviewBySession');
        fd.append('branch', branch);
        fd.append('authToken', authToken);

        try {
            const response = await axiosInstance.post('/studentAccounting/feeAllocation', fd);
            setFeesOverview(response.data.data);
        } catch (error) {
            console.error('Error fetching fees:', error);
        } finally {
            setLoadingFees(false);
        }
    }

    useEffect(() => {
        getClassList();
        fetchFeesOverview();
        fetchStudentCount();
        fetchSchoolExpiringDocuments();
        fetchDriverExpiringDocuments();
        fetchVehicleExpiringDocuments();
    }, []);

    useEffect(() => {
        if (classList.length > 0) {
            if (!selectedClass && classList.length > 0) {
                setSelectedClass(classList[0].id);
            } else if (selectedClass) {
                loadAttendanceData();
            }
        }
    }, [selectedClass, classList, selectedDate]);

    async function loadAttendanceData() {
        if (!selectedClass) return;
        setFetchingData(true);
        try {
            const overviewRes = await fetchOverview(true);
            await fetchLastWeekAttendance(overviewRes);
        } catch (err) {
            console.error(err);
        } finally {
            setFetchingData(false);
            setLoading(false);
        }
    }

    async function fetchOverview(returnData = false) {
        if (!selectedClass) return;
        const authToken = localStorage.getItem('authToken');
        const branch = localStorage.getItem('currentBranchId');

        const fd = new FormData();
        fd.append('programType', 'attendanceOverview');
        fd.append('authToken', authToken);
        fd.append('branch', branch);
        fd.append('classId', selectedClass);
        fd.append('date', selectedDate);

        try {
            const response = await axiosInstance.post('/attendance/attendance', fd);
            setOverview(response.data.data);
            if (returnData) {
                return response.data.data;
            }
        } catch (error) {
            console.error('Error fetching overview:', error);
        }
    }

    async function getClassList() {
        const authToken = localStorage.getItem('authToken');
        const branch = localStorage.getItem('currentBranchId');

        const fd = new FormData();
        fd.append('programType', 'getClassDetailsOnChangeOfBranch');
        fd.append('branch', branch);
        fd.append('authToken', authToken);

        try {
            const response = await axiosInstance.post('/academic/classCurl', fd);
            setClassList(response.data.data || []);
        } catch (error) {
            console.error('Error fetching class list:', error);
        }
    }

    async function fetchLastWeekAttendance(overviewData) {
        if (!selectedClass) return;
        const authToken = localStorage.getItem('authToken');
        const branch = localStorage.getItem('currentBranchId');

        const fd = new FormData();
        fd.append('programType', 'attendanceOverviewLast7Days');
        fd.append('authToken', authToken);
        fd.append('branch', branch);
        fd.append('classId', selectedClass);

        try {
            const response = await axiosInstance.post('/attendance/attendance', fd);
            const formattedData = response.data.data.map(item => {
                const totalStudents = parseInt(item.total_students) || overviewData?.total_students || 0;
                const attendanceRate = totalStudents > 0
                    ? (((parseInt(item.present) || 0) + (parseInt(item.half_day) || 0) * 0.5) / totalStudents) * 100
                    : 0;

                return {
                    date: new Date(item.date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric'
                    }),
                    fullDate: item.date,
                    present: parseInt(item.present) || 0,
                    absent: parseInt(item.absent) || 0,
                    half_day: parseInt(item.half_day) || 0,
                    late: parseInt(item.late) || 0,
                    attendanceRate: Number(attendanceRate.toFixed(1))
                };
            });
            setWeeklyData(formattedData);
        } catch (error) {
            console.error('Error fetching weekly data:', error);
        }
    }

    const handleClassChange = (event) => {
        setSelectedClass(event.target.value);
    };

    const StatCard = ({ title, value, icon, color, subtitle, trend, delay = 0, onClick }) => (
        <Grow in timeout={500} style={{ transformOrigin: '0 0 0' }}>
            <motion.div
                variants={cardVariants}
                whileHover="hover"
                style={{ height: '100%' }}
            >
                <Card
                    elevation={0}
                    onClick={onClick}
                    sx={{
                        height: '100%',
                        borderRadius: 3,
                        border: '1px solid',
                        borderColor: alpha(color, 0.2),
                        background: `linear-gradient(135deg, ${alpha(color, 0.05)} 0%, ${alpha(color, 0.02)} 100%)`,
                        backdropFilter: 'blur(10px)',
                        transition: 'all 0.3s',
                        cursor: 'pointer',
                        position: 'relative',
                        overflow: 'hidden',
                        '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            height: '4px',
                            background: `linear-gradient(90deg, ${color}, ${alpha(color, 0.5)})`,
                        },
                        '&:hover': {
                            borderColor: color,
                            boxShadow: `0 12px 24px ${alpha(color, 0.2)}`,
                        }
                    }}
                >
                    <CardContent sx={{ p: 2.5 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                            <Stack spacing={1}>
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{
                                        letterSpacing: 0.5,
                                        fontSize: '0.7rem',
                                        fontWeight: 600,
                                        textTransform: 'uppercase'
                                    }}
                                >
                                    {title}
                                </Typography>
                                <Typography variant="h4" fontWeight="800" color={color}>
                                    {typeof value === 'number' ? value.toLocaleString() : value}
                                </Typography>
                                {subtitle && (
                                    <Stack direction="row" alignItems="center" spacing={0.5}>
                                        {trend && (
                                            <Avatar
                                                sx={{
                                                    width: 20,
                                                    height: 20,
                                                    bgcolor: trend > 0 ? alpha(theme.palette.success.main, 0.1) : alpha(theme.palette.error.main, 0.1),
                                                    color: trend > 0 ? theme.palette.success.main : theme.palette.error.main
                                                }}
                                            >
                                                {trend > 0 ?
                                                    <TrendingUp sx={{ fontSize: 14 }} /> :
                                                    <TrendingDown sx={{ fontSize: 14 }} />
                                                }
                                            </Avatar>
                                        )}
                                        <Typography variant="caption" color="text.secondary" fontWeight="500">
                                            {subtitle}
                                        </Typography>
                                    </Stack>
                                )}
                            </Stack>
                            <Avatar
                                sx={{
                                    bgcolor: alpha(color, 0.1),
                                    color: color,
                                    width: 56,
                                    height: 56,
                                    borderRadius: 2
                                }}
                            >
                                {React.cloneElement(icon, { sx: { fontSize: 30 } })}
                            </Avatar>
                        </Stack>
                    </CardContent>
                </Card>
            </motion.div>
        </Grow>
    );

    StatCard.propTypes = {
        title: PropTypes.string.isRequired,
        value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
        icon: PropTypes.element.isRequired,
        color: PropTypes.string.isRequired,
        subtitle: PropTypes.string,
        trend: PropTypes.number,
        delay: PropTypes.number
    };

    const FeeStatCard = ({ title, value, icon, color, delay = 0, onClick }) => (
        <Grow in timeout={500} style={{ transformOrigin: '0 0 0' }}>
            <motion.div
                variants={cardVariants}
                whileHover="hover"
                style={{ height: '100%' }}
            >
                <Card
                    onClick={onClick}
                    elevation={0}
                    sx={{
                        height: '100%',
                        borderRadius: 3,
                        border: '1px solid',
                        borderColor: alpha(color, 0.2),
                        background: `linear-gradient(135deg, ${alpha(color, 0.05)} 0%, ${alpha(color, 0.02)} 100%)`,
                        backdropFilter: 'blur(10px)',
                        transition: 'all 0.3s',
                        cursor: 'pointer',
                        position: 'relative',
                        overflow: 'hidden',
                        '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            height: '4px',
                            background: `linear-gradient(90deg, ${color}, ${alpha(color, 0.5)})`,
                        },
                        '&:hover': {
                            borderColor: color,
                            boxShadow: `0 12px 24px ${alpha(color, 0.2)}`,
                        }
                    }}
                >
                    <CardContent sx={{ p: 2.5 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                            <Stack spacing={1}>
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{
                                        letterSpacing: 0.5,
                                        fontSize: '0.7rem',
                                        fontWeight: 600,
                                        textTransform: 'uppercase'
                                    }}
                                >
                                    {title}
                                </Typography>
                                <Typography variant="h4" fontWeight="800" color={color}>
                                    ₹ {parseFloat(value).toLocaleString('en-IN')}
                                </Typography>
                            </Stack>
                            <Avatar
                                sx={{
                                    bgcolor: alpha(color, 0.1),
                                    color: color,
                                    width: 56,
                                    height: 56,
                                    borderRadius: 2
                                }}
                            >
                                {React.cloneElement(icon, { sx: { fontSize: 30 } })}
                            </Avatar>
                        </Stack>
                    </CardContent>
                </Card>
            </motion.div>
        </Grow>
    );

    FeeStatCard.propTypes = {
        title: PropTypes.string.isRequired,
        value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
        icon: PropTypes.element.isRequired,
        color: PropTypes.string.isRequired,
        delay: PropTypes.number
    };

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <Paper
                    elevation={6}
                    sx={{
                        p: 2.5,
                        backgroundColor: 'rgba(255, 255, 255, 0.98)',
                        borderRadius: 3,
                        border: '1px solid',
                        borderColor: 'grey.200',
                        backdropFilter: 'blur(10px)',
                        boxShadow: theme.shadows[10]
                    }}
                >
                    <Typography variant="subtitle2" fontWeight="700" gutterBottom>
                        {label}
                    </Typography>
                    <Divider sx={{ my: 1.5 }} />
                    {payload.map((entry, index) => (
                        <Stack key={index} direction="row" alignItems="center" spacing={1.5} sx={{ mt: 1 }}>
                            <Box
                                sx={{
                                    width: 12,
                                    height: 12,
                                    backgroundColor: entry.color,
                                    borderRadius: '4px',
                                    boxShadow: `0 2px 4px ${alpha(entry.color, 0.3)}`
                                }}
                            />
                            <Typography variant="body2" color="text.secondary" fontWeight="500">
                                {entry.name}:
                            </Typography>
                            <Typography variant="body2" fontWeight="700">
                                {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
                            </Typography>
                        </Stack>
                    ))}
                </Paper>
            );
        }
        return null;
    };

    CustomTooltip.propTypes = {
        active: PropTypes.bool,
        payload: PropTypes.array,
        label: PropTypes.string
    };

    const CustomPieTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            return (
                <Paper
                    elevation={6}
                    sx={{
                        p: 2.5,
                        backgroundColor: 'rgba(255, 255, 255, 0.98)',
                        borderRadius: 3,
                        border: '1px solid',
                        borderColor: 'grey.200',
                        backdropFilter: 'blur(10px)'
                    }}
                >
                    <Typography variant="subtitle2" fontWeight="700" gutterBottom>
                        {payload[0].name}
                    </Typography>
                    <Divider sx={{ my: 1.5 }} />
                    <Typography variant="h6" fontWeight="800" color={payload[0].color}>
                        ₹ {parseFloat(payload[0].value).toLocaleString('en-IN')}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" fontWeight="500">
                        {((parseFloat(payload[0].value) / parseFloat(feesOverview?.total_allocated || 1)) * 100).toFixed(1)}% of total
                    </Typography>
                </Paper>
            );
        }
        return null;
    };

    CustomPieTooltip.propTypes = {
        active: PropTypes.bool,
        payload: PropTypes.array
    };

    const CustomBarShape = (props) => {
        const { x, y, width, height, fill } = props;
        return (
            <rect
                x={x}
                y={y}
                width={width}
                height={height}
                fill={fill}
                rx={8}
                ry={8}
                filter={`drop-shadow(0 4px 6px ${alpha(fill, 0.3)})`}
            />
        );
    };

    CustomBarShape.propTypes = {
        x: PropTypes.number,
        y: PropTypes.number,
        width: PropTypes.number,
        height: PropTypes.number,
        fill: PropTypes.string
    };

    const getSelectedClassName = () => {
        const selected = classList.find(c => c.id === selectedClass);
        return selected ? selected.name : '';
    };

    const avgAttendance = weeklyData.length > 0
        ? weeklyData.reduce((acc, day) => acc + parseFloat(day.attendanceRate), 0) / weeklyData.length
        : 0;

    const chartColors = {
        present: theme.palette.success.main,
        absent: theme.palette.error.main,
        late: theme.palette.warning.main,
        half_day: theme.palette.info.main
    };

    const feeChartColors = {
        paid: theme.palette.success.main,
        pending: theme.palette.error.main,
        discount: theme.palette.info.main
    };

    const getFeePieData = () => {
        if (!feesOverview) return [];
        return [
            { name: 'Paid', value: parseFloat(feesOverview.total_paid || 0), color: feeChartColors.paid },
            { name: 'Pending', value: parseFloat(feesOverview.total_pending || 0), color: feeChartColors.pending },
            { name: 'Discount', value: parseFloat(feesOverview.total_discount || 0), color: feeChartColors.discount }
        ].filter(item => item.value > 0);
    };

    const totalStudentsAllClasses = studentCountData.reduce((sum, item) => sum + parseInt(item.total_students || 0), 0);
    const totalMaleStudents = studentCountData.reduce((sum, item) => sum + parseInt(item.male_students || 0), 0);
    const totalFemaleStudents = studentCountData.reduce((sum, item) => sum + parseInt(item.female_students || 0), 0);
    const totalOtherGender = studentCountData.reduce((sum, item) => sum + parseInt(item.other_gender || 0), 0);
    const totalActiveStudents = studentCountData.reduce((sum, item) => sum + parseInt(item.active_students || 0), 0);

    if (!overview && loading && tabValue === 0) {
        return (
            <Box sx={{ width: '100%', p: 4 }}>
                <LinearProgress sx={{ height: 8, borderRadius: 4 }} />
                <Typography sx={{ mt: 2, textAlign: 'center' }} color="text.secondary">
                    Loading dashboard...
                </Typography>
            </Box>
        );
    }

    async function fetchSchoolExpiringDocuments() {
        setLoadingDocs(true);

        const authToken = localStorage.getItem('authToken');
        const branch = localStorage.getItem('currentBranchId');

        const fd = new FormData();
        fd.append('programType', 'getExpiryAlerts');
        fd.append('branch', branch);
        fd.append('authToken', authToken);

        try {
            const response = await axiosInstance.post('/officeAccounting/documents', fd);

            if (response?.data?.success) {
                setExpiringDocs(response.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching expiry alerts:', error);
        } finally {
            setLoadingDocs(false);
        }
    }

    async function fetchDriverExpiringDocuments() {

        const authToken = localStorage.getItem('authToken');
        const branch = localStorage.getItem('currentBranchId');

        const fd = new FormData();
        fd.append('programType', 'getDriverExpiryAlerts');
        fd.append('branch', branch);
        fd.append('authToken', authToken);

        try {
            const response = await axiosInstance.post('/transport/details', fd);

            if (response?.data?.success) {
                setDriverDocs(response.data.data || []);
            }

        } catch (error) {
            console.error('Error fetching driver expiry alerts:', error);
        }
    }

    async function fetchVehicleExpiringDocuments() {

        const authToken = localStorage.getItem('authToken');
        const branch = localStorage.getItem('currentBranchId');

        const fd = new FormData();
        fd.append('programType', 'getVehicleExpiryAlerts');
        fd.append('branch', branch);
        fd.append('authToken', authToken);

        try {
            const response = await axiosInstance.post('/transport/details', fd);

            if (response?.data?.success) {
                setVehicleDocs(response.data.data || []);
            }

        } catch (error) {
            console.error('Error fetching vehicle expiry alerts:', error);
        }
    }

    const handlePreview = (file) => {
        const baseUrl = `${axiosInstance.defaults.baseURL}`
        setPreviewFile(baseUrl + "/" + file);
        setPreviewOpen(true);
    };

    return (
        <>
            {access?.is_view === '0' && (
                <Grid container justifyContent="center" alignItems="center">
                    <Stack alignItems="center" justifyContent="center">
                        <img src={accessDenied} alt="Access Denied" width={200} />
                        <Typography variant="h4" color="error">
                            Access Denied
                        </Typography>
                    </Stack>
                </Grid>
            )}

            {access?.is_view === '1' && (
                <Box sx={{ flexGrow: 1, p: 3, minHeight: '100vh', bgcolor: '#f8fafc' }}>
                    {/* Header with Title and Actions */}
                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        sx={{ mb: 3 }}
                    >
                        <Stack direction="row" alignItems="center" spacing={2}>
                            <Avatar
                                sx={{
                                    bgcolor: theme.palette.primary.main,
                                    width: 48,
                                    height: 48,
                                    borderRadius: 2
                                }}
                            >
                                <Assessment />
                            </Avatar>
                            <Box>
                                <Typography variant="h4" fontWeight="700" color="text.primary">
                                    Dashboard
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Welcome back! Here's what's happening with your institution today.
                                </Typography>
                            </Box>
                        </Stack>

                    </Stack>

                    {/* Tabs with enhanced styling */}
                    <Paper
                        elevation={0}
                        sx={{
                            borderRadius: 3,
                            bgcolor: 'white',
                            p: 1,
                            mb: 3,
                            boxShadow: theme.shadows[2]
                        }}
                    >
                        <Tabs
                            value={tabValue}
                            onChange={handleTabChange}
                            aria-label="dashboard tabs"
                            sx={{
                                '& .MuiTab-root': {
                                    fontWeight: 600,
                                    fontSize: '1rem',
                                    textTransform: 'none',
                                    minWidth: 140,
                                    borderRadius: 2,
                                    transition: 'all 0.3s',
                                    '&.Mui-selected': {
                                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                                        color: theme.palette.primary.main
                                    }
                                },
                                '& .MuiTabs-indicator': {
                                    height: 0,
                                }
                            }}
                        >
                            <Tab
                                label="Attendance"
                                icon={<PeopleAlt sx={{ fontSize: 20 }} />}
                                iconPosition="start"
                                {...a11yProps(0)}
                            />
                            <Tab
                                label="Fees"
                                icon={<AccountBalance sx={{ fontSize: 20 }} />}
                                iconPosition="start"
                                {...a11yProps(1)}
                            />
                            <Tab
                                label="Students"
                                icon={<Group sx={{ fontSize: 20 }} />}
                                iconPosition="start"
                                {...a11yProps(2)}
                            />

                            <Tab
                                label="Expiring Documents"
                                icon={<ErrorOutline sx={{ fontSize: 20 }} />}
                                iconPosition="start"
                                {...a11yProps(3)}
                            />
                        </Tabs>
                    </Paper>

                    {/* Attendance Tab */}
                    <TabPanel value={tabValue} index={0}>
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                        >
                            {/* Header with Class Selector */}
                            <Stack
                                direction={{ xs: 'column', md: 'row' }}
                                justifyContent="space-between"
                                alignItems={{ xs: 'flex-start', md: 'center' }}
                                spacing={2}
                                sx={{ mb: 4 }}
                            >
                                <motion.div variants={itemVariants}>
                                    <Stack direction="row" alignItems="center" spacing={2}>
                                        <Avatar sx={{ bgcolor: theme.palette.primary.main, borderRadius: 2 }}>
                                            <TimelineIcon />
                                        </Avatar>
                                        <Box>
                                            <Typography variant="h5" fontWeight="700" color="text.primary">
                                                Attendance Overview
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Track daily attendance patterns and trends
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </motion.div>

                                <motion.div variants={itemVariants}>
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <TextField
                                            type="date"
                                            size="small"
                                            label="Select Date"
                                            value={selectedDate}
                                            onChange={(e) => setSelectedDate(e.target.value)}
                                            InputLabelProps={{ shrink: true }}
                                            sx={{
                                                bgcolor: 'white',
                                                borderRadius: 2,
                                                '& .MuiOutlinedInput-root': {
                                                    borderRadius: 2
                                                }
                                            }}
                                        />

                                        <FormControl
                                            sx={{
                                                minWidth: 280,
                                                bgcolor: 'white',
                                                borderRadius: 2
                                            }}
                                            size="small"
                                        >
                                            <InputLabel id="class-select-label">Select Class</InputLabel>
                                            <Select
                                                labelId="class-select-label"
                                                value={selectedClass}
                                                label="Select Class"
                                                onChange={handleClassChange}
                                                sx={{ borderRadius: 2 }}
                                            >
                                                {classList.map((classItem) => (
                                                    <MenuItem key={classItem.id} value={classItem.id}>
                                                        <Stack direction="row" alignItems="center" spacing={1}>
                                                            <Avatar sx={{ width: 24, height: 24, bgcolor: alpha(theme.palette.primary.main, 0.1) }}>
                                                                <Class sx={{ fontSize: 14, color: theme.palette.primary.main }} />
                                                            </Avatar>
                                                            <Typography variant="body2">{classItem.name}</Typography>
                                                        </Stack>
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </Stack>
                                </motion.div>
                            </Stack>



                            {/* Attendance Overview Cards */}
                            <Grid container spacing={2} sx={{ mb: 4 }}>
                                <Grid item xs={12} sm={6} md={2}>
                                    <StatCard
                                        title="TOTAL STUDENTS"
                                        value={overview?.total_students || 0}
                                        icon={<PeopleAlt />}
                                        color={theme.palette.primary.main}
                                        onClick={() => navigate('/reports/attendance-reports/day-wise-report')}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6} md={2}>
                                    <StatCard
                                        title="PRESENT TODAY"
                                        value={overview?.present || 0}
                                        icon={<CheckCircle />}
                                        color={theme.palette.success.main}
                                        subtitle={overview ? `${((overview.present / overview.total_students) * 100).toFixed(1)}%` : '0%'}
                                        onClick={() => navigate('/reports/attendance-reports/day-wise-report')}

                                    />
                                </Grid>
                                <Grid item xs={12} sm={6} md={2}>
                                    <StatCard
                                        title="ABSENT TODAY"
                                        value={overview?.absent || 0}
                                        icon={<Cancel />}
                                        color={theme.palette.error.main}
                                        subtitle={overview ? `${((overview.absent / overview.total_students) * 100).toFixed(1)}%` : '0%'}
                                        onClick={() => navigate('/reports/attendance-reports/day-wise-report')}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6} md={2}>
                                    <StatCard
                                        title="LATE TODAY"
                                        value={overview?.late || 0}
                                        icon={<WatchLater />}
                                        color={theme.palette.warning.main}
                                        onClick={() => navigate('/reports/attendance-reports/day-wise-report')}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6} md={2}>
                                    <StatCard
                                        title="HALF DAY"
                                        value={overview?.half_day || 0}
                                        icon={<Schedule />}
                                        color={theme.palette.info.main}
                                        onClick={() => navigate('/reports/attendance-reports/day-wise-report')}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6} md={2}>
                                    <StatCard
                                        title="NOT MARKED"
                                        value={overview?.not_marked || 0}
                                        icon={<ErrorOutline />}
                                        color={theme.palette.grey[600]}
                                        subtitle={overview ? `${((overview.not_marked / overview.total_students) * 100).toFixed(1)}%` : '0%'}
                                        onClick={() => navigate('/reports/attendance-reports/day-wise-report')}
                                    />
                                </Grid>
                            </Grid>

                            {/* Attendance Charts Section */}
                            <Grid container spacing={3}>
                                {/* Daily Attendance Breakdown */}
                                <Grid item xs={12}>
                                    <motion.div variants={itemVariants}>
                                        <Card
                                            elevation={0}
                                            sx={{
                                                borderRadius: 4,
                                                bgcolor: 'white',
                                                boxShadow: theme.shadows[3],
                                                overflow: 'hidden'
                                            }}
                                        >
                                            <CardContent sx={{ p: 3 }}>
                                                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
                                                    <Stack direction="row" alignItems="center" spacing={2}>
                                                        <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main }}>
                                                            <BarChart />
                                                        </Avatar>
                                                        <Box>
                                                            <Typography variant="h6" fontWeight="700">
                                                                Daily Attendance Breakdown
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary">
                                                                Last 7 days attendance statistics
                                                            </Typography>
                                                        </Box>
                                                    </Stack>
                                                    {selectedClass && (
                                                        <Chip
                                                            label={getSelectedClassName()}
                                                            color="primary"
                                                            sx={{
                                                                borderRadius: 2,
                                                                fontWeight: 600,
                                                                px: 1
                                                            }}
                                                        />
                                                    )}
                                                </Stack>
                                                <Box sx={{ width: '100%', height: 450 }}>
                                                    <ResponsiveContainer>
                                                        <BarChart
                                                            data={weeklyData}
                                                            margin={{ top: 20, right: 40, left: 20, bottom: 30 }}
                                                            barSize={36}
                                                        >
                                                            <CartesianGrid
                                                                strokeDasharray="3 3"
                                                                stroke={alpha(theme.palette.grey[400], 0.2)}
                                                                vertical={false}
                                                            />
                                                            <XAxis
                                                                dataKey="date"
                                                                axisLine={false}
                                                                tickLine={false}
                                                                tick={{ fontSize: 12, fill: theme.palette.text.secondary, fontWeight: 500 }}
                                                                dy={10}
                                                            />
                                                            <YAxis
                                                                axisLine={false}
                                                                tickLine={false}
                                                                tick={{ fontSize: 12, fill: theme.palette.text.secondary, fontWeight: 500 }}
                                                                dx={-10}
                                                            />
                                                            <RechartsTooltip content={<CustomTooltip />} />
                                                            <Legend
                                                                verticalAlign="top"
                                                                height={50}
                                                                iconType="circle"
                                                                iconSize={10}
                                                                wrapperStyle={{
                                                                    paddingBottom: 20,
                                                                    fontSize: 12,
                                                                    fontWeight: 500
                                                                }}
                                                            />
                                                            <Bar
                                                                dataKey="present"
                                                                name="Present"
                                                                fill={chartColors.present}
                                                                radius={[8, 8, 0, 0]}
                                                                shape={<CustomBarShape />}
                                                            />
                                                            <Bar
                                                                dataKey="absent"
                                                                name="Absent"
                                                                fill={chartColors.absent}
                                                                radius={[8, 8, 0, 0]}
                                                                shape={<CustomBarShape />}
                                                            />
                                                            <Bar
                                                                dataKey="late"
                                                                name="Late"
                                                                fill={chartColors.late}
                                                                radius={[8, 8, 0, 0]}
                                                                shape={<CustomBarShape />}
                                                            />
                                                            <Bar
                                                                dataKey="half_day"
                                                                name="Half Day"
                                                                fill={chartColors.half_day}
                                                                radius={[8, 8, 0, 0]}
                                                                shape={<CustomBarShape />}
                                                            />
                                                        </BarChart>
                                                    </ResponsiveContainer>
                                                </Box>
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                </Grid>

                                {/* Secondary Charts Row */}
                                <Grid item xs={12} md={6}>
                                    <motion.div variants={itemVariants}>
                                        <Card
                                            elevation={0}
                                            sx={{
                                                borderRadius: 4,
                                                bgcolor: 'white',
                                                boxShadow: theme.shadows[3],
                                                height: '100%'
                                            }}
                                        >
                                            <CardContent sx={{ p: 3 }}>
                                                <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
                                                    <Avatar sx={{ bgcolor: alpha(theme.palette.info.main, 0.1), color: theme.palette.info.main }}>
                                                        <Timeline />
                                                    </Avatar>
                                                    <Box>
                                                        <Typography variant="h6" fontWeight="700">
                                                            Attendance Rate Trend
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary">
                                                            Daily attendance percentage
                                                        </Typography>
                                                    </Box>
                                                </Stack>
                                                <Box sx={{ width: '100%', height: 350 }}>
                                                    <ResponsiveContainer>
                                                        <AreaChart
                                                            data={weeklyData}
                                                            margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                                                        >
                                                            <defs>
                                                                <linearGradient id="attendanceGradient" x1="0" y1="0" x2="0" y2="1">
                                                                    <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.3} />
                                                                    <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0} />
                                                                </linearGradient>
                                                            </defs>
                                                            <CartesianGrid
                                                                strokeDasharray="3 3"
                                                                stroke={alpha(theme.palette.grey[400], 0.2)}
                                                                vertical={false}
                                                            />
                                                            <XAxis
                                                                dataKey="date"
                                                                axisLine={false}
                                                                tickLine={false}
                                                                tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
                                                            />
                                                            <YAxis
                                                                axisLine={false}
                                                                tickLine={false}
                                                                tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
                                                                domain={[0, 100]}
                                                                unit="%"
                                                            />
                                                            <RechartsTooltip content={<CustomTooltip />} />
                                                            <Area
                                                                type="monotone"
                                                                dataKey="attendanceRate"
                                                                name="Attendance Rate"
                                                                stroke={theme.palette.primary.main}
                                                                strokeWidth={3}
                                                                fill="url(#attendanceGradient)"
                                                                dot={{ r: 6, fill: theme.palette.primary.main, strokeWidth: 2, stroke: 'white' }}
                                                                activeDot={{ r: 8, fill: theme.palette.primary.main, strokeWidth: 2, stroke: 'white' }}
                                                            />
                                                        </AreaChart>
                                                    </ResponsiveContainer>
                                                </Box>
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <motion.div variants={itemVariants}>
                                        <Card
                                            elevation={0}
                                            sx={{
                                                borderRadius: 4,
                                                bgcolor: 'white',
                                                boxShadow: theme.shadows[3],
                                                height: '100%'
                                            }}
                                        >
                                            <CardContent sx={{ p: 3 }}>
                                                <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
                                                    <Avatar sx={{ bgcolor: alpha(theme.palette.warning.main, 0.1), color: theme.palette.warning.main }}>
                                                        <WatchLater />
                                                    </Avatar>
                                                    <Box>
                                                        <Typography variant="h6" fontWeight="700">
                                                            Late & Half Day Summary
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary">
                                                            Daily late arrivals and half days
                                                        </Typography>
                                                    </Box>
                                                </Stack>
                                                <Box sx={{ width: '100%', height: 350 }}>
                                                    <ResponsiveContainer>
                                                        <BarChart
                                                            data={weeklyData}
                                                            margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                                                            barSize={36}
                                                        >
                                                            <CartesianGrid
                                                                strokeDasharray="3 3"
                                                                stroke={alpha(theme.palette.grey[400], 0.2)}
                                                                vertical={false}
                                                            />
                                                            <XAxis
                                                                dataKey="date"
                                                                axisLine={false}
                                                                tickLine={false}
                                                                tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
                                                            />
                                                            <YAxis
                                                                axisLine={false}
                                                                tickLine={false}
                                                                tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
                                                            />
                                                            <RechartsTooltip content={<CustomTooltip />} />
                                                            <Legend
                                                                verticalAlign="top"
                                                                height={50}
                                                                iconType="circle"
                                                                iconSize={10}
                                                                wrapperStyle={{
                                                                    paddingBottom: 20,
                                                                    fontSize: 12
                                                                }}
                                                            />
                                                            <Bar
                                                                dataKey="late"
                                                                name="Late"
                                                                fill={chartColors.late}
                                                                radius={[8, 8, 0, 0]}
                                                                shape={<CustomBarShape />}
                                                            />
                                                            <Bar
                                                                dataKey="half_day"
                                                                name="Half Day"
                                                                fill={chartColors.half_day}
                                                                radius={[8, 8, 0, 0]}
                                                                shape={<CustomBarShape />}
                                                            />
                                                        </BarChart>
                                                    </ResponsiveContainer>
                                                </Box>
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                </Grid>
                            </Grid>
                        </motion.div>
                    </TabPanel>

                    {/* Fees Tab */}
                    <TabPanel value={tabValue} index={1}>
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                        >
                            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 4 }}>
                                <Avatar sx={{ bgcolor: theme.palette.success.main, borderRadius: 2 }}>
                                    <LocalAtm />
                                </Avatar>
                                <Box>
                                    <Typography variant="h5" fontWeight="700" color="text.primary">
                                        Fee Overview
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Session-wise fee collection summary and analysis
                                    </Typography>
                                </Box>
                            </Stack>

                            {loadingFees ? (
                                <Box sx={{ width: '100%', p: 4 }}>
                                    <LinearProgress sx={{ height: 8, borderRadius: 4 }} />
                                    <Typography sx={{ mt: 2, textAlign: 'center' }} color="text.secondary">
                                        Loading fee data...
                                    </Typography>
                                </Box>
                            ) : feesOverview ? (
                                <>
                                    {/* Fee Overview Cards */}
                                    <Grid container spacing={2} sx={{ mb: 4 }}>
                                        <Grid item xs={12} sm={6} md={3} >
                                            <FeeStatCard
                                                title="TOTAL ALLOCATED"
                                                value={feesOverview.total_allocated}
                                                icon={<AccountBalanceWallet />}
                                                color={theme.palette.primary.main}
                                                delay={0}
                                                onClick={() => navigate('/reports/fees-reports/fee-report')}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={6} md={3}>
                                            <FeeStatCard
                                                title="TOTAL PAID"
                                                value={feesOverview.total_paid}
                                                icon={<Payment />}
                                                color={theme.palette.success.main}
                                                delay={0.1}
                                                onClick={() => navigate('/reports/fees-reports/receit-report')}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={6} md={3}>
                                            <FeeStatCard
                                                title="TOTAL PENDING"
                                                value={feesOverview.total_pending}
                                                icon={<PendingActions />}
                                                color={theme.palette.error.main}
                                                delay={0.2}
                                                onClick={() => navigate('/reports/fees-reports/due-report')}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={6} md={3}>
                                            <FeeStatCard
                                                title="TOTAL DISCOUNT"
                                                value={feesOverview.total_discount}
                                                icon={<IconPercentage />}
                                                color={theme.palette.info.main}
                                                delay={0.3}
                                            />
                                        </Grid>
                                    </Grid>

                                    {/* Fee Charts Section */}
                                    <Grid container spacing={3}>
                                        {/* Fee Distribution Pie Chart */}
                                        <Grid item xs={12} md={6}>
                                            <motion.div variants={itemVariants}>
                                                <Card
                                                    elevation={0}
                                                    sx={{
                                                        borderRadius: 4,
                                                        bgcolor: 'white',
                                                        boxShadow: theme.shadows[3],
                                                        height: '100%'
                                                    }}
                                                >
                                                    <CardContent sx={{ p: 3 }}>
                                                        <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
                                                            <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main }}>
                                                                <PieChartIcon />
                                                            </Avatar>
                                                            <Box>
                                                                <Typography variant="h6" fontWeight="700">
                                                                    Fee Distribution
                                                                </Typography>
                                                                <Typography variant="caption" color="text.secondary">
                                                                    Breakdown by payment status
                                                                </Typography>
                                                            </Box>
                                                        </Stack>
                                                        <Box sx={{ width: '100%', height: 400, display: 'flex', justifyContent: 'center' }}>
                                                            <ResponsiveContainer>
                                                                <PieChart>
                                                                    <Pie
                                                                        data={getFeePieData()}
                                                                        cx="50%"
                                                                        cy="50%"
                                                                        innerRadius={80}
                                                                        outerRadius={140}
                                                                        paddingAngle={2}
                                                                        dataKey="value"
                                                                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                                                                        labelLine={{ stroke: theme.palette.grey[400], strokeWidth: 1.5 }}
                                                                    >
                                                                        {getFeePieData().map((entry, index) => (
                                                                            <Cell
                                                                                key={`cell-${index}`}
                                                                                fill={entry.color}
                                                                                stroke={alpha(entry.color, 0.5)}
                                                                                strokeWidth={2}
                                                                            />
                                                                        ))}
                                                                    </Pie>
                                                                    <RechartsTooltip content={<CustomPieTooltip />} />
                                                                </PieChart>
                                                            </ResponsiveContainer>
                                                        </Box>
                                                        <Stack direction="row" spacing={3} justifyContent="center" sx={{ mt: 3 }}>
                                                            {getFeePieData().map((item, index) => (
                                                                <Stack key={index} direction="row" alignItems="center" spacing={1}>
                                                                    <Box
                                                                        sx={{
                                                                            width: 16,
                                                                            height: 16,
                                                                            bgcolor: item.color,
                                                                            borderRadius: '4px',
                                                                            boxShadow: `0 2px 4px ${alpha(item.color, 0.3)}`
                                                                        }}
                                                                    />
                                                                    <Typography variant="caption" color="text.secondary" fontWeight="500">
                                                                        {item.name}
                                                                    </Typography>
                                                                </Stack>
                                                            ))}
                                                        </Stack>
                                                    </CardContent>
                                                </Card>
                                            </motion.div>
                                        </Grid>

                                        {/* Collection Rate Card */}
                                        <Grid item xs={12} md={6}>
                                            <motion.div variants={itemVariants}>
                                                <Card
                                                    elevation={0}
                                                    sx={{
                                                        borderRadius: 4,
                                                        bgcolor: 'white',
                                                        boxShadow: theme.shadows[3],
                                                        height: '100%'
                                                    }}
                                                >
                                                    <CardContent sx={{ p: 3 }}>
                                                        <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
                                                            <Avatar sx={{ bgcolor: alpha(theme.palette.success.main, 0.1), color: theme.palette.success.main }}>
                                                                <HowToReg />
                                                            </Avatar>
                                                            <Box>
                                                                <Typography variant="h6" fontWeight="700">
                                                                    Collection Rate
                                                                </Typography>
                                                                <Typography variant="caption" color="text.secondary">
                                                                    Overall fee collection progress
                                                                </Typography>
                                                            </Box>
                                                        </Stack>
                                                        <Stack direction={{ xs: 'column', md: 'row' }} spacing={4} alignItems="center">
                                                            <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                                                                <Box
                                                                    sx={{
                                                                        width: 160,
                                                                        height: 160,
                                                                        borderRadius: '50%',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        background: `conic-gradient(${theme.palette.success.main} ${(parseFloat(feesOverview.total_paid) / parseFloat(feesOverview.total_allocated) * 360)}deg, 
                                                                ${alpha(theme.palette.grey[300], 0.5)} 0deg)`,
                                                                        position: 'relative',
                                                                        '&::before': {
                                                                            content: '""',
                                                                            position: 'absolute',
                                                                            width: '120px',
                                                                            height: '120px',
                                                                            borderRadius: '50%',
                                                                            bgcolor: 'white',
                                                                        }
                                                                    }}
                                                                >
                                                                    <Typography variant="h3" fontWeight="800" color={theme.palette.success.main} sx={{ position: 'relative', zIndex: 1 }}>
                                                                        {((parseFloat(feesOverview.total_paid) / parseFloat(feesOverview.total_allocated)) * 100).toFixed(1)}%
                                                                    </Typography>
                                                                </Box>
                                                            </Box>
                                                            <Box sx={{ flex: 1 }}>
                                                                <Stack spacing={3}>
                                                                    <Box>
                                                                        <Typography variant="body2" color="text.secondary" gutterBottom fontWeight="500">
                                                                            Total Collection
                                                                        </Typography>
                                                                        <Typography variant="h5" fontWeight="700" color={theme.palette.success.main}>
                                                                            ₹ {parseFloat(feesOverview.total_paid).toLocaleString('en-IN')}
                                                                        </Typography>
                                                                        <LinearProgress
                                                                            variant="determinate"
                                                                            value={(parseFloat(feesOverview.total_paid) / parseFloat(feesOverview.total_allocated)) * 100}
                                                                            sx={{
                                                                                mt: 1,
                                                                                height: 8,
                                                                                borderRadius: 4,
                                                                                bgcolor: alpha(theme.palette.grey[300], 0.5),
                                                                                '& .MuiLinearProgress-bar': {
                                                                                    bgcolor: theme.palette.success.main,
                                                                                    borderRadius: 4
                                                                                }
                                                                            }}
                                                                        />
                                                                    </Box>
                                                                    <Stack direction="row" spacing={2}>
                                                                        <Box sx={{ flex: 1 }}>
                                                                            <Typography variant="caption" color="text.secondary" display="block">
                                                                                Collected
                                                                            </Typography>
                                                                            <Typography variant="body1" fontWeight="600" color={theme.palette.success.main}>
                                                                                ₹ {parseFloat(feesOverview.total_paid).toLocaleString('en-IN')}
                                                                            </Typography>
                                                                        </Box>
                                                                        <Box sx={{ flex: 1 }}>
                                                                            <Typography variant="caption" color="text.secondary" display="block">
                                                                                Outstanding
                                                                            </Typography>
                                                                            <Typography variant="body1" fontWeight="600" color={theme.palette.error.main}>
                                                                                ₹ {parseFloat(feesOverview.total_pending).toLocaleString('en-IN')}
                                                                            </Typography>
                                                                        </Box>
                                                                    </Stack>
                                                                </Stack>
                                                            </Box>
                                                        </Stack>
                                                    </CardContent>
                                                </Card>
                                            </motion.div>
                                        </Grid>
                                    </Grid>
                                </>
                            ) : (
                                <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 4 }}>
                                    <Avatar sx={{ width: 60, height: 60, mx: 'auto', mb: 2, bgcolor: alpha(theme.palette.grey[500], 0.1) }}>
                                        <MoneyOff />
                                    </Avatar>
                                    <Typography color="text.secondary">
                                        No fee data available
                                    </Typography>
                                </Paper>
                            )}
                        </motion.div>
                    </TabPanel>

                    {/* Students Tab */}
                    <TabPanel value={tabValue} index={2}>
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                        >
                            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 4 }}>
                                <Avatar sx={{ bgcolor: theme.palette.info.main, borderRadius: 2 }}>
                                    <Group />
                                </Avatar>
                                <Box>
                                    <Typography variant="h5" fontWeight="700" color="text.primary">
                                        Class-wise Student Summary
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Student distribution by class and gender
                                    </Typography>
                                </Box>
                            </Stack>

                            {loadingStudents ? (
                                <Box sx={{ width: '100%', p: 4 }}>
                                    <LinearProgress sx={{ height: 8, borderRadius: 4 }} />
                                    <Typography sx={{ mt: 2, textAlign: 'center' }} color="text.secondary">
                                        Loading student data...
                                    </Typography>
                                </Box>
                            ) : studentCountData.length > 0 ? (
                                <motion.div variants={itemVariants}>
                                    <Card
                                        elevation={0}
                                        sx={{
                                            borderRadius: 4,
                                            bgcolor: 'white',
                                            boxShadow: theme.shadows[3],
                                            overflow: 'hidden'
                                        }}
                                    >
                                        <TableContainer
                                            sx={{
                                                maxHeight: 420,
                                                overflowY: 'auto',
                                                borderRadius: 2
                                            }}
                                        >
                                            <Table stickyHeader>
                                                <TableHead>
                                                    <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.95rem', py: 2.5 }}>Class Name</TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.95rem', py: 2.5 }}>Total Students</TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.95rem', py: 2.5 }}>Male</TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.95rem', py: 2.5 }}>Female</TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.95rem', py: 2.5 }}>Other</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {studentCountData.map((row, index) => (
                                                        <TableRow
                                                            key={row.class_id}
                                                            sx={{
                                                                '&:last-child td, &:last-child th': { border: 0 },
                                                                '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.02) },
                                                                transition: 'all 0.3s'
                                                            }}
                                                        >
                                                            <TableCell
                                                                component="th"
                                                                scope="row"
                                                                sx={{
                                                                    fontWeight: 600,
                                                                    fontSize: '0.95rem',
                                                                    py: 2
                                                                }}
                                                            >
                                                                <Stack direction="row" alignItems="center" spacing={1.5}>
                                                                    <Avatar sx={{ width: 32, height: 32, bgcolor: alpha(theme.palette.primary.main, 0.1) }}>
                                                                        <School sx={{ fontSize: 16, color: theme.palette.primary.main }} />
                                                                    </Avatar>
                                                                    <Typography variant="body1" fontWeight="600">
                                                                        {row.class_name}
                                                                    </Typography>
                                                                </Stack>
                                                            </TableCell>
                                                            <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.95rem', py: 2 }}>
                                                                <Chip
                                                                    label={parseInt(row.total_students).toLocaleString()}
                                                                    color="primary"
                                                                    size="small"
                                                                    sx={{ fontWeight: 600 }}
                                                                />
                                                            </TableCell>
                                                            <TableCell
                                                                align="right"
                                                                sx={{
                                                                    color: theme.palette.info.main,
                                                                    fontWeight: 600,
                                                                    fontSize: '0.95rem',
                                                                    py: 2
                                                                }}
                                                            >
                                                                <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={1}>
                                                                    <Male sx={{ fontSize: 16 }} />
                                                                    <span>{parseInt(row.male_students).toLocaleString()}</span>
                                                                </Stack>
                                                            </TableCell>
                                                            <TableCell
                                                                align="right"
                                                                sx={{
                                                                    color: theme.palette.success.main,
                                                                    fontWeight: 600,
                                                                    fontSize: '0.95rem',
                                                                    py: 2
                                                                }}
                                                            >
                                                                <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={1}>
                                                                    <Female sx={{ fontSize: 16 }} />
                                                                    <span>{parseInt(row.female_students).toLocaleString()}</span>
                                                                </Stack>
                                                            </TableCell>
                                                            <TableCell
                                                                align="right"
                                                                sx={{
                                                                    color: theme.palette.warning.main,
                                                                    fontWeight: 600,
                                                                    fontSize: '0.95rem',
                                                                    py: 2
                                                                }}
                                                            >
                                                                <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={1}>
                                                                    <Transgender sx={{ fontSize: 16 }} />
                                                                    <span>{parseInt(row.other_gender).toLocaleString()}</span>
                                                                </Stack>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                    {/* Total Row */}
                                                    <TableRow sx={{
                                                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                                                        borderTop: `2px solid ${theme.palette.divider}`,
                                                        '& td': { py: 2.5 }
                                                    }}>
                                                        <TableCell sx={{ fontWeight: 800, fontSize: '1rem' }}>Total</TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 800, fontSize: '1rem' }}>
                                                            {totalStudentsAllClasses.toLocaleString()}
                                                        </TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 800, fontSize: '1rem', color: theme.palette.info.main }}>
                                                            {totalMaleStudents.toLocaleString()}
                                                        </TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 800, fontSize: '1rem', color: theme.palette.success.main }}>
                                                            {totalFemaleStudents.toLocaleString()}
                                                        </TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 800, fontSize: '1rem', color: theme.palette.warning.main }}>
                                                            {totalOtherGender.toLocaleString()}
                                                        </TableCell>
                                                    </TableRow>
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                    </Card>
                                </motion.div>
                            ) : (
                                <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 4 }}>
                                    <Avatar sx={{ width: 60, height: 60, mx: 'auto', mb: 2, bgcolor: alpha(theme.palette.grey[500], 0.1) }}>
                                        <RemoveCircle />
                                    </Avatar>
                                    <Typography color="text.secondary">
                                        No student data available
                                    </Typography>
                                </Paper>
                            )}
                        </motion.div>
                    </TabPanel>

                    <TabPanel value={tabValue} index={3}>

                        <Card elevation={0} sx={{ borderRadius: 4, boxShadow: theme.shadows[3] }}>
                            <CardContent>

                                {/* INNER TABS */}

                                <Tabs
                                    value={docTab}
                                    onChange={(e, v) => setDocTab(v)}
                                    sx={{ mb: 3 }}
                                >

                                    <Tab label="School Documents" />
                                    <Tab label="Driver Documents" />
                                    <Tab label="Vehicle Documents" />

                                </Tabs>

                                {/* SCHOOL DOCUMENTS */}

                                {docTab === 0 && (

                                    <TableContainer
                                        sx={{
                                            maxHeight: 420,
                                            overflowY: 'auto',
                                            borderRadius: 2
                                        }}
                                    >
                                        <Table stickyHeader>

                                            <TableHead>
                                                <TableRow sx={{ bgcolor: alpha(theme.palette.error.main, 0.05) }}>

                                                    <TableCell>#</TableCell>
                                                    <TableCell>Document</TableCell>
                                                    <TableCell>Type</TableCell>
                                                    <TableCell>Upload</TableCell>
                                                    <TableCell>Expiry</TableCell>
                                                    <TableCell>Days Left</TableCell>
                                                    <TableCell>Preview</TableCell>

                                                </TableRow>
                                            </TableHead>

                                            <TableBody>

                                                {expiringDocs.map((doc, index) => (

                                                    <TableRow key={doc.id}>

                                                        <TableCell>{index + 1}</TableCell>

                                                        <TableCell>{doc.document_name}</TableCell>

                                                        <TableCell>{doc.document_type}</TableCell>

                                                        <TableCell>{doc.upload_date}</TableCell>

                                                        <TableCell>{doc.expiry_date}</TableCell>

                                                        <TableCell>

                                                            <Chip
                                                                label={`${doc.days_left} days`}
                                                                color={doc.days_left < 0 ? "error" : "warning"}
                                                                size="small"
                                                            />

                                                        </TableCell>

                                                        <TableCell>

                                                            <IconButton
                                                                color="primary"
                                                                onClick={() => handlePreview(doc.file_path)}
                                                            >

                                                                <Visibility />

                                                            </IconButton>

                                                        </TableCell>

                                                    </TableRow>

                                                ))}

                                            </TableBody>
                                        </Table>

                                    </TableContainer>

                                )}



                                {/* DRIVER DOCUMENTS */}

                                {docTab === 1 && (

                                    <TableContainer
                                        sx={{
                                            maxHeight: 420,
                                            overflowY: 'auto',
                                            borderRadius: 2
                                        }}
                                    >
                                        <Table stickyHeader>

                                            <TableHead>

                                                <TableRow sx={{ bgcolor: alpha(theme.palette.error.main, 0.05) }}>

                                                    <TableCell>#</TableCell>
                                                    <TableCell>Driver</TableCell>
                                                    <TableCell>Document</TableCell>
                                                    <TableCell>Number</TableCell>
                                                    <TableCell>Issue</TableCell>
                                                    <TableCell>Expiry</TableCell>
                                                    <TableCell>Days Left</TableCell>
                                                    <TableCell>Preview</TableCell>

                                                </TableRow>

                                            </TableHead>

                                            <TableBody>

                                                {driverDocs.map((doc, index) => (

                                                    <TableRow key={doc.id}>

                                                        <TableCell>{index + 1}</TableCell>

                                                        <TableCell>{doc.name}</TableCell>

                                                        <TableCell>{doc.document_name}</TableCell>

                                                        <TableCell>{doc.document_number}</TableCell>

                                                        <TableCell>{doc.issue_date}</TableCell>

                                                        <TableCell>{doc.expiry_date}</TableCell>

                                                        <TableCell>

                                                            <Chip
                                                                label={`${doc.days_left} days`}
                                                                color={doc.days_left < 0 ? "error" : "warning"}
                                                                size="small"
                                                            />

                                                        </TableCell>

                                                        <TableCell>

                                                            <IconButton
                                                                color="primary"
                                                                onClick={() => handlePreview(doc.file_path)}
                                                            >

                                                                <Visibility />

                                                            </IconButton>

                                                        </TableCell>

                                                    </TableRow>

                                                ))}

                                            </TableBody>

                                        </Table>

                                    </TableContainer>

                                )}

                                {docTab === 2 && (

                                    <TableContainer>

                                        <Table>

                                            <TableHead>

                                                <TableRow sx={{ bgcolor: alpha(theme.palette.error.main, 0.05) }}>

                                                    <TableCell>#</TableCell>
                                                    <TableCell>Vehicle</TableCell>
                                                    <TableCell>Document</TableCell>
                                                    <TableCell>Number</TableCell>
                                                    <TableCell>Issue Date</TableCell>
                                                    <TableCell>Expiry Date</TableCell>
                                                    <TableCell>Days Left</TableCell>
                                                    <TableCell>Preview</TableCell>

                                                </TableRow>

                                            </TableHead>

                                            <TableBody>

                                                {vehicleDocs.map((doc, index) => (

                                                    <TableRow key={doc.id}>

                                                        <TableCell>{index + 1}</TableCell>

                                                        <TableCell>{doc.name}</TableCell>

                                                        <TableCell>{doc.document_name}</TableCell>

                                                        <TableCell>{doc.document_number || "-"}</TableCell>

                                                        <TableCell>{doc.issue_date}</TableCell>

                                                        <TableCell>{doc.expiry_date}</TableCell>

                                                        <TableCell>

                                                            <Chip
                                                                label={`${doc.days_left} days`}
                                                                color={doc.days_left < 0 ? "error" : "warning"}
                                                                size="small"
                                                            />

                                                        </TableCell>

                                                        <TableCell>

                                                            <IconButton
                                                                color="primary"
                                                                onClick={() => handlePreview(doc.file_path)}
                                                            >

                                                                <Visibility />

                                                            </IconButton>

                                                        </TableCell>

                                                    </TableRow>

                                                ))}

                                            </TableBody>

                                        </Table>

                                    </TableContainer>

                                )}

                            </CardContent>
                        </Card>



                        {/* PREVIEW DIALOG */}

                        <Dialog
                            open={previewOpen}
                            onClose={() => setPreviewOpen(false)}
                            maxWidth="md"
                            fullWidth
                        >

                            <DialogContent>

                                <img
                                    src={previewFile}
                                    style={{
                                        width: '100%',
                                        borderRadius: 8
                                    }}
                                />

                            </DialogContent>

                        </Dialog>

                    </TabPanel>

                    <style jsx>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                .spin {
                    animation: spin 1s linear infinite;
                }
            `}</style>
                </Box>)}

        </>
    );
};

export default AttendanceDashboard;