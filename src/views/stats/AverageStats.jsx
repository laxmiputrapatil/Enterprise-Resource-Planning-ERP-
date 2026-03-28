import React, { useEffect, useState } from 'react';
import {
    Box,
    Grid,
    MenuItem,
    Button,
    TextField,
    Card,
    CardContent,
    Typography,
    Stack,
    Avatar,
    Chip,
    Divider,
    Paper,
    LinearProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Tooltip,
    Fade,
    Zoom,
    alpha,
    useTheme,
    Alert
} from '@mui/material';
import {
    DirectionsCar,
    LocalGasStation,
    Speed,
    Timeline,
    FilterAlt,
    Download,
    Refresh,
    TrendingUp,
    TrendingDown,
    Agriculture,
    TwoWheeler,
    TimeToLeave,
    LocalShipping,
    EmojiTransportation,
    AttachMoney,
    GasMeter,
    Assessment,
    CalendarToday,
    CompareArrows,
    Speed as SpeedIcon,
    CurrencyRupee,
    FlightTakeoff,
    FlightLand,
    Info,
    CurrencyRupeeOutlined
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
    ScatterChart,
    Scatter,
    ZAxis
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import CustomFormLabel from '../../components/forms/theme-elements/CustomFormLabel';
import CustomSelect from '../../components/forms/theme-elements/CustomSelect';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import { axiosInstance } from '../../api/apiInstance';
import { useNavigate } from 'react-router';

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

// Custom Tooltip Component
const CustomTooltip = ({ active, payload, label }) => {
    const theme = useTheme();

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
                            {typeof entry.value === 'number' ? entry.value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : entry.value}
                            {entry.unit && ` ${entry.unit}`}
                        </Typography>
                    </Stack>
                ))}
            </Paper>
        );
    }
    return null;
};

// Stat Card Component
const StatCard = ({ title, value, icon, color, subtitle, trend, unit = '' }) => {
    const theme = useTheme();

    return (
        <Zoom in timeout={500}>
            <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
            >
                <Card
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
                                    {typeof value === 'number' ? value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : value}
                                    {unit && <span style={{ fontSize: '1rem', marginLeft: '4px' }}>{unit}</span>}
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
                                {icon}
                            </Avatar>
                        </Stack>
                    </CardContent>
                </Card>
            </motion.div>
        </Zoom>
    );
};

const AverageStats = () => {
    const theme = useTheme();
    const navigate = useNavigate()
    const [authToken] = useState(localStorage.getItem('authToken'));
    const [token] = useState(localStorage.getItem('token'));

    // Data states
    const [branches, setBranches] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [reportData, setReportData] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Filter states
    const [branchId, setBranchId] = useState(localStorage.getItem('currentBranchId') || '');
    const [vehicleId, setVehicleId] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    // Chart colors
    const chartColors = {
        fuel: theme.palette.primary.main,
        kmpl: theme.palette.success.main,
        cost: theme.palette.warning.main,
        trips: theme.palette.info.main
    };


    const getCurrentMonthDates = () => {
        const today = new Date();

        // First day of current month
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

        // Format YYYY-MM-DD
        const formatDate = (date) => date.toISOString().split('T')[0];

        return {
            from: formatDate(firstDay),
            to: formatDate(today)
        };
    };
    useEffect(() => {
        fetchBranches();
        fetchVehicles();

        const { from, to } = getCurrentMonthDates();

        setFromDate(from);
        setToDate(to);

        // fetch report automatically
        fetchReportWithDates(from, to);

    }, []);

    async function fetchBranches() {
        const fd = new FormData();
        fd.append('programType', 'getBranchDetailsAll');
        fd.append('authToken', authToken);
        fd.append('token', token);
        fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
        fd.append('session', localStorage.getItem('sessionId') || '');

        try {
            const response = await axiosInstance.post('branch/branchCurl', fd);
            setBranches(response?.data?.data || []);
        } catch (error) {
            console.error('Error fetching branches:', error);
        }
    }

    async function fetchVehicles() {
        const fd = new FormData();
        fd.append('programType', 'getAllVehicles');
        fd.append('authToken', authToken);
        fd.append('token', token);
        fd.append('branch_id', localStorage.getItem('currentBranchId'));

        try {
            const response = await axiosInstance.post('transport/details', fd);
            if (response.data.success) {
                setVehicles(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching vehicles:', error);
        }
    }

    async function fetchReportWithDates(from = fromDate, to = toDate) {
        setLoading(true);
        setError(null);

        const fd = new FormData();
        fd.append('programType', 'getVehicleMileageReport');
        fd.append('authToken', authToken);
        fd.append('token', token);
        fd.append('branch_id', branchId);
        fd.append('vehicle_id', vehicleId);
        fd.append('from_date', from);
        fd.append('to_date', to);

        try {
            const response = await axiosInstance.post('transport/details', fd);

            // console.log("res", response)

            if (response.data.success) {
                setReportData(response.data.data || []);
                setSummary(response.data.summary || null);
            } else {
                setError('Failed to fetch report data');
            }
        } catch (error) {
            console.error('Error fetching report:', error);
            setError('Error fetching report. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    // Calculate aggregate statistics
    const getAggregateStats = () => {
        if (!reportData.length) return null;

        const totalCost = reportData.reduce((sum, item) => sum + parseFloat(item.total_cost || 0), 0);
        const totalLiters = reportData.reduce((sum, item) => sum + parseFloat(item.total_liters || 0), 0);
        const totalKm = reportData.reduce((sum, item) => sum + parseFloat(item.total_km || 0), 0);
        const totalTrips = reportData.reduce((sum, item) => sum + parseInt(item.total_trips || 0), 0);

        const avgFuelPrice = totalLiters > 0 ? totalCost / totalLiters : 0;
        const avgKmpl = totalLiters > 0 ? totalKm / totalLiters : 0;

        return {
            totalCost,
            totalLiters,
            totalKm,
            totalTrips,
            avgFuelPrice,
            avgKmpl
        };
    };

    // Prepare chart data
    const getChartData = () => {
        return reportData.map(item => ({
            name: item.vehicle_number,
            vehicleNumber: item.vehicle_number,
            totalCost: parseFloat(item.total_cost || 0),
            totalLiters: parseFloat(item.total_liters || 0),
            totalKm: parseFloat(item.total_km || 0),
            totalTrips: parseInt(item.total_trips || 0),
            avgKmpl: parseFloat(item.avg_kmpl || 0),
            avgFuelPrice: parseFloat(item.avg_fuel_price || 0)
        }));
    };

    const aggregateStats = getAggregateStats();
    const chartData = getChartData();

    // Get vehicle icon based on type
    const getVehicleIcon = (type) => {
        switch (type?.toLowerCase()) {
            case 'bus':
                return <EmojiTransportation />;
            case 'mini_bus':
                return <TimeToLeave />;
            case 'car':
                return <DirectionsCar />;
            case 'bike':
                return <TwoWheeler />;
            case 'truck':
                return <LocalShipping />;
            default:
                return <DirectionsCar />;
        }
    };

    return (
        <PageContainer title="Vehicle Mileage Analytics">
            <Breadcrumb
                title="Vehicle Analytics"
                subtitle={localStorage.getItem('currentBranchName') || ''}
            >
                <Box>
                    <img src={breadcrumbImg} alt="breadcrumb" width={'165px'} />
                </Box>
            </Breadcrumb>

            <Box mt={3}>
                {/* Filter Section */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <Card
                        elevation={0}
                        sx={{
                            borderRadius: 3,
                            border: '1px solid',
                            borderColor: 'grey.200',
                            mb: 4,
                            overflow: 'visible'
                        }}
                    >
                        <CardContent sx={{ p: 3 }}>
                            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
                                <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main }}>
                                    <FilterAlt />
                                </Avatar>
                                <Typography variant="h6" fontWeight="600">
                                    Filter Report
                                </Typography>
                            </Stack>

                            <Grid container spacing={3}>
                                <Grid item xs={12} md={3}>
                                    <CustomFormLabel htmlFor="branch-select">Select Branch</CustomFormLabel>

                                    <CustomSelect
                                        id="branch-select"
                                        fullWidth
                                        value={branchId}
                                        onChange={(e) => setBranchId(e.target.value)}
                                        displayEmpty
                                        size="small"
                                        sx={{
                                            borderRadius: 2,
                                            '& .MuiSelect-select': {
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                display: 'block',
                                                maxWidth: '100%',
                                            },
                                        }}
                                    >
                                        <MenuItem value="">All Branches</MenuItem>

                                        {branches.map((branch) => (
                                            <MenuItem
                                                key={branch.id}
                                                value={branch.id}
                                                sx={{
                                                    whiteSpace: 'normal',
                                                    wordBreak: 'break-word',
                                                }}
                                            >
                                                {branch.name}
                                            </MenuItem>
                                        ))}
                                    </CustomSelect>
                                </Grid>

                                {/* <Grid item xs={12} md={3}>
                                    <CustomFormLabel>Select Vehicle</CustomFormLabel>
                                    <CustomSelect
                                        fullWidth
                                        value={vehicleId}
                                        onChange={(e) => setVehicleId(e.target.value)}
                                        size="small"
                                        sx={{ borderRadius: 2 }}
                                    >
                                        <MenuItem value="">All Vehicles</MenuItem>
                                        {vehicles.map(vehicle => (
                                            <MenuItem key={vehicle.id} value={vehicle.id}>
                                                <Stack direction="row" alignItems="center" spacing={1}>
                                                    <Avatar sx={{ width: 24, height: 24, bgcolor: alpha(theme.palette.success.main, 0.1) }}>
                                                        {getVehicleIcon(vehicle.vehicle_type)}
                                                    </Avatar>
                                                    <Typography variant="body2">{vehicle.vehicle_number}</Typography>
                                                    <Chip 
                                                        label={vehicle.vehicle_type} 
                                                        size="small"
                                                        sx={{ 
                                                            ml: 1,
                                                            height: 20,
                                                            fontSize: '0.6rem',
                                                            bgcolor: alpha(theme.palette.info.main, 0.1),
                                                            color: theme.palette.info.main
                                                        }}
                                                    />
                                                </Stack>
                                            </MenuItem>
                                        ))}
                                    </CustomSelect>
                                </Grid> */}

                                <Grid item xs={12} md={2}>
                                    <CustomFormLabel>From Date</CustomFormLabel>
                                    <TextField
                                        type="date"
                                        fullWidth
                                        size="small"
                                        value={fromDate}
                                        onChange={(e) => setFromDate(e.target.value)}
                                        InputLabelProps={{ shrink: true }}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                borderRadius: 2
                                            }
                                        }}
                                    />
                                </Grid>

                                <Grid item xs={12} md={2}>
                                    <CustomFormLabel>To Date</CustomFormLabel>
                                    <TextField
                                        type="date"
                                        fullWidth
                                        size="small"
                                        value={toDate}
                                        onChange={(e) => setToDate(e.target.value)}
                                        InputLabelProps={{ shrink: true }}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                borderRadius: 2
                                            }
                                        }}
                                    />
                                </Grid>

                                <Grid item xs={12} md={2} alignSelf="end">
                                    <Button
                                        fullWidth
                                        variant="contained"
                                        onClick={() => fetchReportWithDates()}
                                        disabled={loading}
                                        startIcon={loading ? <Refresh className="spin" /> : <Assessment />}
                                        sx={{
                                            borderRadius: 2,
                                            py: 1.5,
                                            textTransform: 'none',
                                            fontWeight: 600
                                        }}
                                    >
                                        {loading ? 'Fetching...' : 'Fetch'}
                                    </Button>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Loading State */}
                {loading && (
                    <Box sx={{ width: '100%', mb: 4 }}>
                        <LinearProgress sx={{ height: 8, borderRadius: 4 }} />
                        <Typography sx={{ mt: 2, textAlign: 'center' }} color="text.secondary">
                            Loading vehicle data...
                        </Typography>
                    </Box>
                )}

                {/* Error State */}
                {error && (
                    <Alert
                        severity="error"
                        sx={{ mb: 4, borderRadius: 2 }}
                        onClose={() => setError(null)}
                    >
                        {error}
                    </Alert>
                )}

                {/* Report Data Display */}
                {reportData.length > 0 && (
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        {/* Summary Section */}
                        {summary && (
                            <Card
                                elevation={0}
                                sx={{
                                    borderRadius: 3,
                                    border: '1px solid',
                                    borderColor: 'grey.200',
                                    mb: 4,
                                    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.info.main, 0.05)} 100%)`
                                }}
                            >
                                <CardContent sx={{ p: 3 }}>
                                    <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
                                        <Avatar sx={{ bgcolor: alpha(theme.palette.info.main, 0.1), color: theme.palette.info.main }}>
                                            <Info />
                                        </Avatar>
                                        <Typography variant="h6" fontWeight="600">
                                            Report Summary
                                        </Typography>
                                        <Chip
                                            label={`${summary.total_vehicles} Vehicles`}
                                            size="small"
                                            sx={{
                                                bgcolor: alpha(theme.palette.success.main, 0.1),
                                                color: theme.palette.success.main,
                                                fontWeight: 600
                                            }}
                                        />
                                    </Stack>

                                    <Grid container spacing={3}>
                                        <Grid item xs={12} md={4}>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main }}>
                                                    <FlightTakeoff />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary">From Date</Typography>
                                                    <Typography variant="body1" fontWeight="600">
                                                        {new Date(summary.from_date).toLocaleDateString('en-US', {
                                                            day: 'numeric',
                                                            month: 'short',
                                                            year: 'numeric'
                                                        })}
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                        </Grid>
                                        <Grid item xs={12} md={4}>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Avatar sx={{ bgcolor: alpha(theme.palette.warning.main, 0.1), color: theme.palette.warning.main }}>
                                                    <FlightLand />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary">To Date</Typography>
                                                    <Typography variant="body1" fontWeight="600">
                                                        {new Date(summary.to_date).toLocaleDateString('en-US', {
                                                            day: 'numeric',
                                                            month: 'short',
                                                            year: 'numeric'
                                                        })}
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                        </Grid>
                                        <Grid item xs={12} md={4}>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Avatar sx={{ bgcolor: alpha(theme.palette.success.main, 0.1), color: theme.palette.success.main }}>
                                                    <CalendarToday />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary">Date Range</Typography>
                                                    <Typography variant="body1" fontWeight="600">
                                                        {Math.ceil((new Date(summary.to_date) - new Date(summary.from_date)) / (1000 * 60 * 60 * 24))} Days
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                        </Grid>
                                    </Grid>
                                </CardContent>
                            </Card>
                        )}

                        {/* Stats Cards */}
                        <Grid container spacing={3} sx={{ mb: 4 }}>
                            <Grid item xs={12} sm={6} md={2.4}>
                                <StatCard
                                    title="Total Vehicles"
                                    value={reportData.length}
                                    icon={<DirectionsCar />}
                                    color={theme.palette.primary.main}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={2.4}>
                                <StatCard
                                    title="Total Distance"
                                    value={aggregateStats?.totalKm || 0}
                                    icon={<Speed />}
                                    color={theme.palette.success.main}
                                    unit="km"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={2.4}>
                                <StatCard
                                    title="Total Fuel"
                                    value={aggregateStats?.totalLiters || 0}
                                    icon={<LocalGasStation />}
                                    color={theme.palette.info.main}
                                    unit="L"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={2.4}>
                                <StatCard
                                    title="Total Cost"
                                    value={aggregateStats?.totalCost || 0}
                                    icon={<CurrencyRupeeOutlined />}
                                    color={theme.palette.warning.main}
                                    unit="₹"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={2.4}>
                                <StatCard
                                    title="Total Trips"
                                    value={aggregateStats?.totalTrips || 0}
                                    icon={<Timeline />}
                                    color={theme.palette.error.main}
                                />
                            </Grid>
                        </Grid>

                        {/* Charts Section */}
                        <Grid container spacing={3}>
                            {/* Fuel Efficiency Chart */}
                            <Grid item xs={12} md={6}>
                                <motion.div variants={itemVariants}>
                                    <Card
                                        elevation={0}
                                        sx={{
                                            borderRadius: 3,
                                            border: '1px solid',
                                            borderColor: 'grey.200',
                                            height: '100%'
                                        }}
                                    >
                                        <CardContent sx={{ p: 3 }}>
                                            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
                                                <Avatar sx={{ bgcolor: alpha(theme.palette.success.main, 0.1), color: theme.palette.success.main }}>
                                                    <SpeedIcon />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="h6" fontWeight="600">
                                                        Fuel Efficiency
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Average km per liter by vehicle
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                            <Box sx={{ width: '100%', height: 350 }}>
                                                <ResponsiveContainer>
                                                    <BarChart
                                                        data={chartData}
                                                        margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                                                    >
                                                        <CartesianGrid
                                                            strokeDasharray="3 3"
                                                            stroke={alpha(theme.palette.grey[400], 0.2)}
                                                            vertical={false}
                                                        />
                                                        <XAxis
                                                            dataKey="vehicleNumber"
                                                            angle={-45}
                                                            textAnchor="end"
                                                            height={60}
                                                            interval={0}
                                                            tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                                                        />
                                                        <YAxis
                                                            tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
                                                            unit=" km/l"
                                                        />
                                                        <RechartsTooltip content={<CustomTooltip />} />
                                                        <Bar
                                                            dataKey="avgKmpl"
                                                            name="Avg km/l"
                                                            fill={chartColors.kmpl}
                                                            radius={[8, 8, 0, 0]}
                                                        >
                                                            {chartData.map((entry, index) => (
                                                                <Cell
                                                                    key={`cell-${index}`}
                                                                    fill={chartColors.kmpl}
                                                                    filter={`drop-shadow(0 4px 6px ${alpha(chartColors.kmpl, 0.3)})`}
                                                                />
                                                            ))}
                                                        </Bar>
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            </Grid>

                            {/* Fuel Cost Chart */}
                            <Grid item xs={12} md={6}>
                                <motion.div variants={itemVariants}>
                                    <Card
                                        elevation={0}
                                        sx={{
                                            borderRadius: 3,
                                            border: '1px solid',
                                            borderColor: 'grey.200',
                                            height: '100%'
                                        }}
                                    >
                                        <CardContent sx={{ p: 3 }}>
                                            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
                                                <Avatar sx={{ bgcolor: alpha(theme.palette.warning.main, 0.1), color: theme.palette.warning.main }}>
                                                    <CurrencyRupee />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="h6" fontWeight="600">
                                                        Fuel Cost Analysis
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Total fuel cost by vehicle
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                            <Box sx={{ width: '100%', height: 350 }}>
                                                <ResponsiveContainer>
                                                    <BarChart
                                                        data={chartData}
                                                        margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                                                    >
                                                        <CartesianGrid
                                                            strokeDasharray="3 3"
                                                            stroke={alpha(theme.palette.grey[400], 0.2)}
                                                            vertical={false}
                                                        />
                                                        <XAxis
                                                            dataKey="vehicleNumber"
                                                            angle={-45}
                                                            textAnchor="end"
                                                            height={60}
                                                            interval={0}
                                                            tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                                                        />
                                                        <YAxis
                                                            tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
                                                            unit=" ₹"
                                                        />
                                                        <RechartsTooltip content={<CustomTooltip />} />
                                                        <Bar
                                                            dataKey="totalCost"
                                                            name="Total Cost"
                                                            fill={chartColors.cost}
                                                            radius={[8, 8, 0, 0]}
                                                        >
                                                            {chartData.map((entry, index) => (
                                                                <Cell
                                                                    key={`cell-${index}`}
                                                                    fill={chartColors.cost}
                                                                    filter={`drop-shadow(0 4px 6px ${alpha(chartColors.cost, 0.3)})`}
                                                                />
                                                            ))}
                                                        </Bar>
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            </Grid>

                            {/* Distance vs Fuel Scatter Plot */}
                            <Grid item xs={12}>
                                <motion.div variants={itemVariants}>
                                    <Card
                                        elevation={0}
                                        sx={{
                                            borderRadius: 3,
                                            border: '1px solid',
                                            borderColor: 'grey.200'
                                        }}
                                    >
                                        <CardContent sx={{ p: 3 }}>
                                            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
                                                <Avatar sx={{ bgcolor: alpha(theme.palette.info.main, 0.1), color: theme.palette.info.main }}>
                                                    <CompareArrows />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="h6" fontWeight="600">
                                                        Distance vs Fuel Consumption
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Relationship between distance traveled and fuel used
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                            <Box sx={{ width: '100%', height: 400 }}>
                                                <ResponsiveContainer>
                                                    <ScatterChart
                                                        margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                                                    >
                                                        <CartesianGrid
                                                            strokeDasharray="3 3"
                                                            stroke={alpha(theme.palette.grey[400], 0.2)}
                                                        />
                                                        <XAxis
                                                            dataKey="totalKm"
                                                            name="Distance"
                                                            unit=" km"
                                                            tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
                                                        />
                                                        <YAxis
                                                            dataKey="totalLiters"
                                                            name="Fuel"
                                                            unit=" L"
                                                            tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
                                                        />
                                                        <RechartsTooltip content={<CustomTooltip />} />
                                                        <Scatter
                                                            name="Vehicles"
                                                            data={chartData}
                                                            fill={theme.palette.primary.main}
                                                        >
                                                            {chartData.map((entry, index) => (
                                                                <Cell
                                                                    key={`cell-${index}`}
                                                                    fill={theme.palette.primary.main}
                                                                    opacity={0.7}
                                                                />
                                                            ))}
                                                        </Scatter>
                                                    </ScatterChart>
                                                </ResponsiveContainer>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            </Grid>

                            {/* Data Table */}
                            <Grid item xs={12}>
                                <motion.div variants={itemVariants}>
                                    <Card
                                        elevation={0}
                                        sx={{
                                            borderRadius: 3,
                                            border: '1px solid',
                                            borderColor: 'grey.200',
                                            overflow: 'hidden'
                                        }}
                                    >
                                        <CardContent sx={{ p: 3 }}>
                                            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
                                                <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main }}>
                                                    <Assessment />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="h6" fontWeight="600">
                                                        Vehicle Details
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Detailed vehicle performance metrics
                                                    </Typography>
                                                </Box>
                                            </Stack>

                                            <TableContainer>
                                                <Table sx={{ minWidth: 800 }}>
                                                    <TableHead>
                                                        <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                                                            <TableCell sx={{ fontWeight: 700 }}>Vehicle Number</TableCell>
                                                            <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                                                            <TableCell align="right" sx={{ fontWeight: 700 }}>Total Distance (km)</TableCell>
                                                            <TableCell align="right" sx={{ fontWeight: 700 }}>Total Fuel (L)</TableCell>
                                                            <TableCell align="right" sx={{ fontWeight: 700 }}>Total Cost (₹)</TableCell>
                                                            <TableCell align="right" sx={{ fontWeight: 700 }}>Avg km/l</TableCell>
                                                            <TableCell align="right" sx={{ fontWeight: 700 }}>Avg Fuel Price (₹/L)</TableCell>
                                                            <TableCell align="right" sx={{ fontWeight: 700 }}>Trips</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {reportData.map((row, index) => (
                                                            <TableRow
                                                                key={index}
                                                                onClick={() => navigate('/vehicle')}
                                                                sx={{
                                                                    cursor: 'pointer',
                                                                    '&:hover': {
                                                                        bgcolor: alpha(theme.palette.primary.main, 0.08),
                                                                        transform: 'scale(1.001)'
                                                                    },
                                                                    transition: 'all 0.2s ease'
                                                                }}
                                                            >
                                                                <TableCell>
                                                                    <Stack direction="row" alignItems="center" spacing={1}>
                                                                        <Avatar sx={{ width: 32, height: 32, bgcolor: alpha(theme.palette.primary.main, 0.1) }}>
                                                                            {getVehicleIcon(row.vehicle_type)}
                                                                        </Avatar>
                                                                        <Typography fontWeight="600">{row.vehicle_number}</Typography>
                                                                    </Stack>
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Chip
                                                                        label={row.vehicle_type}
                                                                        size="small"
                                                                        sx={{
                                                                            bgcolor: alpha(theme.palette.info.main, 0.1),
                                                                            color: theme.palette.info.main,
                                                                            textTransform: 'capitalize'
                                                                        }}
                                                                    />
                                                                </TableCell>
                                                                <TableCell align="right" fontWeight="500">
                                                                    {parseFloat(row.total_km).toLocaleString()}
                                                                </TableCell>
                                                                <TableCell align="right" fontWeight="500">
                                                                    {parseFloat(row.total_liters).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                                                </TableCell>
                                                                <TableCell align="right" fontWeight="500">
                                                                    ₹ {parseFloat(row.total_cost).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                                                </TableCell>
                                                                <TableCell align="right">
                                                                    <Chip
                                                                        label={`${parseFloat(row.avg_kmpl).toFixed(2)} km/l`}
                                                                        size="small"
                                                                        sx={{
                                                                            bgcolor: alpha(theme.palette.success.main, 0.1),
                                                                            color: theme.palette.success.main,
                                                                            fontWeight: 600
                                                                        }}
                                                                    />
                                                                </TableCell>
                                                                <TableCell align="right" fontWeight="500">
                                                                    ₹ {parseFloat(row.avg_fuel_price).toFixed(2)}
                                                                </TableCell>
                                                                <TableCell align="right">
                                                                    <Chip
                                                                        label={row.total_trips}
                                                                        size="small"
                                                                        sx={{
                                                                            bgcolor: alpha(theme.palette.warning.main, 0.1),
                                                                            color: theme.palette.warning.main,
                                                                            fontWeight: 600
                                                                        }}
                                                                    />
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            </Grid>
                        </Grid>
                    </motion.div>
                )}

                {!loading && !error && reportData.length === 0 && (
                    <Fade in timeout={1000}>
                        <Paper
                            sx={{
                                p: 6,
                                textAlign: 'center',
                                borderRadius: 3,
                                bgcolor: alpha(theme.palette.primary.main, 0.02)
                            }}
                        >
                            <Avatar
                                sx={{
                                    width: 80,
                                    height: 80,
                                    mx: 'auto',
                                    mb: 3,
                                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                                    color: theme.palette.primary.main
                                }}
                            >
                                <DirectionsCar sx={{ fontSize: 40 }} />
                            </Avatar>
                            <Typography variant="h6" color="text.secondary" gutterBottom>
                                No Data Available
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Select filters and click "Fetch Report" to view vehicle analytics
                            </Typography>
                        </Paper>
                    </Fade>
                )}
            </Box>

            <style jsx>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                .spin {
                    animation: spin 1s linear infinite;
                }
            `}</style>
        </PageContainer>
    );
};

export default AverageStats;