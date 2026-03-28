import React, { useEffect, useState } from 'react'
import {
    Box,
    Card,
    CardContent,
    Typography,
    Grid,
    Chip,
    Stack,
    Avatar,
    Button,
    TextField,
    Modal,
    MenuItem,
    Skeleton,
    IconButton,
    InputAdornment
} from '@mui/material'
import {
    LocalGasStation,
    CalendarToday,
    DirectionsCar,
    Person,
    Speed,
    AttachMoney,
    LocalOffer,
    Search,
    Add,
    Edit,
    Delete,
    Visibility,
    FilterList,
    CurrencyRupee
} from '@mui/icons-material'
import PageContainer from '../../components/container/PageContainer'
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb'
import { axiosInstance } from '../../api/apiInstance'
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png'
import { buttonStyle } from '../../utils/buttonStyle'
import CustomFormLabel from '../../components/forms/theme-elements/CustomFormLabel'
import CustomSelect from '../../components/forms/theme-elements/CustomSelect'
import toast from 'react-hot-toast'
import NoData from 'src/assets/NoData.jpg'

const Fuel = () => {
    const [authToken] = useState(localStorage.getItem('authToken'))
    const [token] = useState(localStorage.getItem('token'))
    const [fuelRecords, setFuelRecords] = useState([])
    const [loading, setLoading] = useState(true)
    const [branches, setBranches] = useState([])
    const [vehicles, setVehicles] = useState([])
    const [drivers, setDrivers] = useState([])
    const [searchTerm, setSearchTerm] = useState('')

    // Modal states
    const [openAddModal, setOpenAddModal] = useState(false)
    const [openViewModal, setOpenViewModal] = useState(false)
    const [openDeleteModal, setOpenDeleteModal] = useState(false)
    const [selectedRecord, setSelectedRecord] = useState(null)
    const [submitLoading, setSubmitLoading] = useState(false)

    // Filter states
    const [filters, setFilters] = useState({
        vehicle_id: '',
        driver_id: '',
        branch_id: localStorage.getItem('currentBranchId') || '',
        date_from: '',
        date_to: ''
    })

    // Form states for Add/Edit
    const [editingId, setEditingId] = useState(null)
    const [vehicleId, setVehicleId] = useState('')
    const [driverId, setDriverId] = useState('')
    const [branchId, setBranchId] = useState(localStorage.getItem('currentBranchId') || '')
    const [fillDate, setFillDate] = useState('')
    const [fuelType, setFuelType] = useState('')
    const [fuelUnit, setFuelUnit] = useState('liters')
    const [fuelAmount, setFuelAmount] = useState('')
    const [pricePerLiter, setPricePerLiter] = useState('')
    const [fuelCost, setFuelCost] = useState('')
    const [odometerStart, setOdometerStart] = useState('')
    const [odometerEnd, setOdometerEnd] = useState('')
    const [kmTravelled, setKmTravelled] = useState('')
    const [kmplThisTrip, setKmplThisTrip] = useState('')
    const [tripNotes, setTripNotes] = useState('')



    useEffect(() => {
        fetchFuelRecords()
        fetchBranches()
        fetchVehicles()
        fetchDrivers()
    }, [])



    useEffect(() => {
        // Calculate km travelled when odometer values change
        if (odometerStart && odometerEnd) {
            const start = parseFloat(odometerStart)
            const end = parseFloat(odometerEnd)
            if (end > start) {
                const travelled = end - start
                setKmTravelled(travelled.toString())

                // Calculate KMPL if fuel amount is available
                if (fuelAmount && parseFloat(fuelAmount) > 0) {
                    const kmpl = travelled / parseFloat(fuelAmount)
                    setKmplThisTrip(kmpl.toFixed(2))
                }
            }
        }
    }, [odometerStart, odometerEnd, fuelAmount])

    async function fetchBranches() {
        const fd = new FormData()
        fd.append('programType', 'getBranchDetailsAll')
        fd.append('authToken', authToken)
        fd.append('token', token)
        fd.append('centerBranch', localStorage.getItem('currentBranchId') || '')
        fd.append('session', localStorage.getItem('sessionId') || '')

        try {
            const response = await axiosInstance.post('branch/branchCurl', fd)
            setBranches(response?.data?.data || [])
        } catch (error) {
            console.error('Error fetching branches:', error)
        }
    }

    async function fetchVehicles() {
        const fd = new FormData()
        fd.append('programType', 'getAllVehicles')
        fd.append('authToken', authToken)
        fd.append('token', token)
        fd.append('branch_id', localStorage.getItem('currentBranchId'))

        try {
            const response = await axiosInstance.post('transport/details', fd)
            // console.log("resp", response)
            if (response.data.success) {
                setVehicles(response.data.data)
            }
        } catch (error) {
            console.error('Error fetching vehicles:', error)
        }
    }

    async function fetchDrivers() {
        const fd = new FormData()
        fd.append('programType', 'getAllDrivers')
        fd.append('authToken', authToken)
        fd.append('token', token)
        fd.append('branch_id', localStorage.getItem('currentBranchId'))

        try {
            const response = await axiosInstance.post('transport/details', fd)
            // console.log("dri", response)
            if (response.data.success) {
                setDrivers(response.data.data)
            }
        } catch (error) {
            console.error('Error fetching drivers:', error)
        }
    }

    async function fetchFuelRecords() {
        setLoading(true)
        const fd = new FormData()
        fd.append('programType', 'getFuelRecords')
        fd.append('authToken', authToken)
        fd.append('token', token)
        fd.append('branch_id', localStorage.getItem('currentBranchId') || '')

        // Add filters if selected
        if (filters.vehicle_id) fd.append('vehicle_id', filters.vehicle_id)
        if (filters.driver_id) fd.append('driver_id', filters.driver_id)
        if (filters.date_from) fd.append('date_from', filters.date_from)
        if (filters.date_to) fd.append('date_to', filters.date_to)

        try {
            const response = await axiosInstance.post('transport/details', fd)
            // console.log("fuel list", response)
            if (response.data.success) {
                setFuelRecords(response.data.data)
            }
        } catch (error) {
            console.error('Error fetching fuel records:', error)
            toast.error('Failed to fetch fuel records')
        } finally {
            setLoading(false)
        }
    }

    // Reset add form
    const resetAddForm = () => {

        setEditingId(null)

        setVehicleId('')
        setDriverId('')
        setFuelAmount('')
        setFuelCost('')
        setOdometerStart('')
        setOdometerEnd('')
        setTripNotes('')

    }

    // Handle Add/Edit submit
    async function handleSubmit(event) {

        event.preventDefault()
        setSubmitLoading(true)

        const fd = new FormData()
        const isEditing = !!editingId

        fd.append(
            "programType",
            isEditing ? "updateFuelRecord" : "addFuelRecord"
        )

        fd.append("authToken", authToken)
        fd.append("token", token)

        // ✅ ONLY REQUIRED FIELDS
        fd.append("vehicle_id", vehicleId)
        fd.append("driver_id", driverId)
        fd.append("fuel_amount", fuelAmount)
        fd.append("fuel_cost", fuelCost)
        fd.append("odometer_start", odometerStart)
        fd.append("odometer_end", odometerEnd)
        fd.append("trip_notes", tripNotes)
         fd.append('branch_id', branchId)

        if (isEditing) {
            fd.append("id", editingId)
        }

        try {

            const response = await axiosInstance.post(
                "transport/details",
                fd
            )

            if (response.data.success) {

                toast.success(response.data.message)

                resetAddForm()
                setOpenAddModal(false)

                fetchFuelRecords()

            } else {

                toast.error(response.data.message)

            }

        } catch (error) {

            toast.error("Failed to submit form")

        } finally {

            setSubmitLoading(false)

        }
    }

    // Handle Edit
    function handleEditRecord(record) {

        setEditingId(record.id)

        setVehicleId(record.vehicle_id || '')
        setDriverId(record.driver_id || '')
        setBranchId(record.branch_id || '')
        setFillDate(record.fill_date || '')

        // ✅ FIX HERE
        const normalizedFuelType =
            record.fuel_type?.toLowerCase() === "desiel"
                ? "diesel"
                : record.fuel_type?.toLowerCase()

        setFuelType(normalizedFuelType || '')

        setFuelUnit(record.fuel_unit || 'liters')
        setFuelAmount(record.fuel_amount || '')
        setPricePerLiter(record.price_per_liter || '')
        setFuelCost(record.fuel_cost || '')
        setOdometerStart(record.odometer_start || '')
        setOdometerEnd(record.odometer_end || '')
        setKmTravelled(record.km_travelled || '')
        setKmplThisTrip(record.kmpl_this_trip || '')
        setTripNotes(record.trip_notes || '')

        setOpenAddModal(true)
    }

    // Handle Delete
    async function handleDeleteRecord() {
        if (!selectedRecord) return

        const fd = new FormData()
        fd.append('programType', 'deleteFuelRecord')
        fd.append('authToken', authToken)
        fd.append('token', token)
        fd.append('id', selectedRecord.id)

        try {
            const response = await axiosInstance.post('transport/details', fd)

            // console.log("del", response)

            if (response.data.success) {
                toast.success(response.data.message)
                setOpenDeleteModal(false)
                setSelectedRecord(null)
                fetchFuelRecords()
            } else {
                toast.error(response.data.message)
            }
        } catch (error) {
            console.error('Error deleting record:', error)
            toast.error('Failed to delete record')
        }
    }

    // Handle View
    const handleViewRecord = (record) => {
        setSelectedRecord(record)
        setOpenViewModal(true)
    }

    // Handle filter change
    const handleFilterChange = (e) => {
        setFilters({
            ...filters,
            [e.target.name]: e.target.value
        })
    }

    // Apply filters
    const applyFilters = () => {
        fetchFuelRecords()
    }

    // Reset filters
    const resetFilters = () => {
        setFilters({
            vehicle_id: '',
            driver_id: '',
            branch_id: localStorage.getItem('currentBranchId') || '',
            date_from: '',
            date_to: ''
        })
        setTimeout(() => {
            fetchFuelRecords()
        }, 100)
    }

    // Format date for display
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A'
        return new Date(dateString).toLocaleDateString()
    }

    // Format currency
    const formatCurrency = (amount) => {
        if (!amount) return '₹0'
        return `₹${parseFloat(amount).toFixed(2)}`
    }

    // Filter records based on search
    const filteredRecords = fuelRecords.filter(record =>
        record.vehicle_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.driver_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.fuel_type?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    if (loading) {
        return (
            <PageContainer title="Fuel Details">
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                    <Typography>Loading fuel records...</Typography>
                </Box>
            </PageContainer>
        )
    }

    return (
        <PageContainer title="Fuel Details" description="This is Fuel Details page">
            <Breadcrumb
                title="Fuel Details"
                subtitle={localStorage.getItem('currentBranchName') || ''}
            >
                <Box>
                    <img src={breadcrumbImg} alt="breadcrumb" width={'165px'} />
                </Box>
            </Breadcrumb>

            <Box sx={{ mt: 3 }}>
                {/* Search and Filter Section */}
                <Box sx={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }} >


                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            fullWidth
                            placeholder="Search by vehicle, driver, fuel type..."
                            size="small"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search />
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Grid>



                    <Grid item xs={12} md={2}>
                        <Box display="flex" justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
                            <Button
                                variant="contained"
                                startIcon={<Add />}
                                color="primary"
                                onClick={() => {
                                    resetAddForm()
                                    setOpenAddModal(true)
                                }}
                            >
                                Add Fuel Record
                            </Button>
                        </Box>
                    </Grid>


                </Box>

                {/* Fuel Records List */}
                <Grid container spacing={3}>
                    {filteredRecords.length === 0 ? (
                        <Grid item xs={12}>
                            <Stack alignItems="center" justifyContent="center" py={4}>
                                <img src={NoData} alt="No Data" width={250} />
                                <Typography variant="h5" color="text.secondary" mt={2}>
                                    No Fuel Records Found
                                </Typography>
                            </Stack>
                        </Grid>
                    ) : (
                        filteredRecords.map((record) => (
                            <Grid item xs={12} key={record.id}>
                                <Card
                                    elevation={0}
                                    sx={{
                                        border: '1px solid',
                                        borderColor: 'grey.200',
                                        borderRadius: 2,
                                        '&:hover': {
                                            boxShadow: '0 4px 20px rgba(0,0,0,0.04)'
                                        },
                                    }}
                                >
                                    <CardContent>
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: "center",
                                                flexWrap: 'wrap',
                                                gap: 2
                                            }}
                                        >
                                            <Stack
                                                direction={{ xs: 'column', sm: 'row' }}
                                                gap={2}
                                                alignItems={{ xs: 'flex-start', sm: 'center' }}
                                                flexWrap="wrap"
                                            >
                                                <Avatar
                                                    sx={{
                                                        bgcolor: 'success.light',
                                                        width: 56,
                                                        height: 56
                                                    }}
                                                >
                                                    <LocalGasStation sx={{ fontSize: 32, color: "#000" }} />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                                        {record.vehicle_number}
                                                    </Typography>
                                                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                                                        <Typography variant="body2" color="textSecondary">
                                                            <Person sx={{ fontSize: 14, mr: 0.5 }} />
                                                            {record.driver_name}
                                                        </Typography>
                                                    </Stack>
                                                    <Stack direction="row" spacing={2} mt={1} flexWrap="wrap">
                                                        <Chip
                                                            size="small"
                                                            icon={<CalendarToday />}
                                                            label={formatDate(record.fill_date)}

                                                        />
                                                        <Chip
                                                            size="small"
                                                            icon={<LocalGasStation />}
                                                            label={`${record.fuel_amount} ${record.fuel_unit}`}
                                                            color="primary"

                                                        />
                                                        <Chip
                                                            size="small"
                                                            icon={<CurrencyRupee />}
                                                            label={(record.fuel_cost)}
                                                            color="success"

                                                        />
                                                        {record.kmpl_this_trip && (
                                                            <Chip
                                                                size="small"
                                                                icon={<Speed />}
                                                                label={`${record.kmpl_this_trip} kmpl`}

                                                            />
                                                        )}
                                                    </Stack>
                                                </Box>
                                            </Stack>

                                            <Stack
                                                direction="row"
                                                gap={1}
                                                alignItems="center"
                                                justifyContent={{ xs: 'space-between', sm: 'flex-end' }}
                                                sx={{ width: { xs: '100%', sm: 'auto' } }}
                                            >
                                                <Button
                                                    variant="text"
                                                    size="small"
                                                    startIcon={<Visibility />}
                                                    onClick={() => handleViewRecord(record)}
                                                    sx={buttonStyle}
                                                >
                                                    View
                                                </Button>

                                                <>
                                                    <Box sx={{ width: '1px', height: '24px', bgcolor: 'rgba(0, 0, 0, 0.12)' }} />
                                                    <Button
                                                        variant="text"
                                                        size="small"
                                                        startIcon={<Edit />}
                                                        onClick={() => handleEditRecord(record)}
                                                        sx={buttonStyle}
                                                    >
                                                        Edit
                                                    </Button>
                                                </>

                                                <>
                                                    <Box sx={{ width: '1px', height: '24px', bgcolor: 'rgba(0, 0, 0, 0.12)' }} />
                                                    <Button
                                                        variant="text"
                                                        size="small"
                                                        startIcon={<Delete />}
                                                        onClick={() => {
                                                            setSelectedRecord(record)
                                                            setOpenDeleteModal(true)
                                                        }}
                                                        sx={buttonStyle}
                                                        color="error"
                                                    >
                                                        Delete
                                                    </Button>
                                                </>
                                            </Stack>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))
                    )}
                </Grid>
            </Box>

            {/* Add/Edit Fuel Record Modal */}
            <Modal open={openAddModal} onClose={() => setOpenAddModal(false)}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: '95%', sm: 800 },
                        bgcolor: 'background.paper',
                        boxShadow: 24,
                        p: { xs: 2, sm: 4 },
                        borderRadius: 2,
                        maxHeight: '90vh',
                        overflowY: 'auto',
                    }}
                >
                    <Typography variant="h6" mb={3}>
                        {editingId ? 'Edit Fuel Record' : 'Add New Fuel Record'}
                    </Typography>

                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={2}>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel>Select Branch *</CustomFormLabel>
                                <CustomSelect
                                    fullWidth
                                    value={branchId}
                                    onChange={(e) => setBranchId(e.target.value)}
                                    displayEmpty
                                    required
                                    size="small"
                                >
                                    <MenuItem value="" disabled>
                                        Select Branch
                                    </MenuItem>
                                    {branches.map((branch) => (
                                        <MenuItem key={branch.id} value={branch.id}>
                                            {branch.name}
                                        </MenuItem>
                                    ))}
                                </CustomSelect>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel>Select Vehicle *</CustomFormLabel>
                                <CustomSelect
                                    fullWidth
                                    value={vehicleId}
                                    onChange={(e) => setVehicleId(e.target.value)}
                                    required
                                    size="small"
                                >
                                    <MenuItem value="" disabled>Select Vehicle</MenuItem>
                                    {vehicles.map(v => (
                                        <MenuItem key={v.id} value={v.id}>
                                            {v.vehicle_number}
                                        </MenuItem>
                                    ))}
                                </CustomSelect>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel>Select Driver *</CustomFormLabel>
                                <CustomSelect
                                    fullWidth
                                    value={driverId}
                                    onChange={(e) => setDriverId(e.target.value)}
                                    required
                                    size="small"
                                >
                                    <MenuItem value="" disabled>Select Driver</MenuItem>
                                    {drivers.map(d => (
                                        <MenuItem key={d.id} value={d.id}>
                                            {d.driver_name}
                                        </MenuItem>
                                    ))}
                                </CustomSelect>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel>No. of Liters *</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    type="number"
                                    value={fuelAmount}
                                    onChange={(e) => setFuelAmount(e.target.value)}
                                    required
                                    size="small"
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel>Fuel Cost *</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    type="number"
                                    value={fuelCost}
                                    onChange={(e) => setFuelCost(e.target.value)}
                                    required
                                    size="small"
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel>Odometer Start *</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    type="number"
                                    value={odometerStart}
                                    onChange={(e) => setOdometerStart(e.target.value)}
                                    required
                                    size="small"
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel>Odometer End *</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    type="number"
                                    value={odometerEnd}
                                    onChange={(e) => setOdometerEnd(e.target.value)}
                                    required
                                    size="small"
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <CustomFormLabel>Trip Notes</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    value={tripNotes}
                                    onChange={(e) => setTripNotes(e.target.value)}
                                    size="small"
                                    multiline
                                    rows={2}
                                />
                            </Grid>

                        </Grid>
                        <Box mt={4} display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={2}>
                            <Button
                                fullWidth
                                variant="outlined"
                                onClick={() => {
                                    resetAddForm()
                                    setOpenAddModal(false)
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                fullWidth
                                type="submit"
                                variant="contained"
                                disabled={submitLoading}
                                startIcon={submitLoading ? <Skeleton variant="circular" width={16} height={16} /> : (editingId ? <Edit /> : <Add />)}
                            >
                                {submitLoading
                                    ? (editingId ? "Updating..." : "Adding...")
                                    : (editingId ? "Update Record" : "Add Record")}
                            </Button>
                        </Box>
                    </form>
                </Box>
            </Modal>

            {/* View Fuel Record Modal */}
            <Modal open={openViewModal} onClose={() => setOpenViewModal(false)}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: '95%', sm: 700 },
                        bgcolor: 'background.paper',
                        boxShadow: 24,
                        p: { xs: 2, sm: 4 },
                        borderRadius: 2,
                        maxHeight: '90vh',
                        overflowY: 'auto',
                    }}
                >
                    <Typography variant="h6" mb={3} display="flex" alignItems="center" gap={1}>
                        <LocalGasStation color="primary" />
                        Fuel Record Details
                    </Typography>

                    {selectedRecord && (
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Vehicle</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedRecord.vehicle_number || 'N/A'}
                                    {selectedRecord.model && ` (${selectedRecord.model})`}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Driver</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedRecord.driver_name || 'N/A'}
                                    {selectedRecord.driver_phone && ` - ${selectedRecord.driver_phone}`}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Branch</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedRecord.branch_name || 'N/A'}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Fill Date</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {formatDate(selectedRecord.fill_date)}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Fuel Type</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedRecord.fuel_type?.charAt(0).toUpperCase() + selectedRecord.fuel_type?.slice(1) || 'N/A'}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Fuel Amount</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedRecord.fuel_amount} {selectedRecord.fuel_unit}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Price per {selectedRecord.fuel_unit}</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {formatCurrency(selectedRecord.price_per_liter)}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Total Cost</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {formatCurrency(selectedRecord.fuel_cost)}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Odometer Start</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedRecord.odometer_start || 'N/A'} km
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Odometer End</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedRecord.odometer_end || 'N/A'} km
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">KM Travelled</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedRecord.km_travelled || 'N/A'} km
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">KMPL This Trip</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedRecord.kmpl_this_trip || 'N/A'} kmpl
                                </Typography>
                            </Grid>

                            {selectedRecord.trip_notes && (
                                <Grid item xs={12}>
                                    <Typography variant="subtitle2" color="text.secondary">Trip Notes</Typography>
                                    <Typography variant="body1" fontWeight={500} gutterBottom>
                                        {selectedRecord.trip_notes}
                                    </Typography>
                                </Grid>
                            )}

                            <Grid item xs={12}>
                                <Typography variant="subtitle2" color="text.secondary">Status</Typography>
                                <Chip
                                    size="small"
                                    label={selectedRecord.status === 1 ? 'Active' : 'Inactive'}
                                    color={selectedRecord.status === 1 ? 'success' : 'default'}
                                />
                            </Grid>

                            {selectedRecord.created_at && (
                                <Grid item xs={12}>
                                    <Typography variant="subtitle2" color="text.secondary">Added On</Typography>
                                    <Typography variant="body2">
                                        {new Date(selectedRecord.created_at).toLocaleString()}
                                    </Typography>
                                </Grid>
                            )}
                        </Grid>
                    )}

                    <Box mt={4} display="flex" justifyContent="flex-end">
                        <Button variant="contained" onClick={() => setOpenViewModal(false)}>
                            Close
                        </Button>
                    </Box>
                </Box>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal open={openDeleteModal} onClose={() => setOpenDeleteModal(false)}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: '85%', sm: 400 },
                        bgcolor: 'background.paper',
                        boxShadow: 24,
                        p: { xs: 2, sm: 4 },
                        borderRadius: 2,
                        outline: 'none',
                    }}
                >
                    <Typography variant="h6" component="h2" gutterBottom>
                        Delete Fuel Record
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Are you sure you want to delete fuel record for vehicle "{selectedRecord?.vehicle_number}"?
                        This action cannot be undone.
                    </Typography>

                    <Stack mt={3} direction={{ xs: 'column', sm: 'row' }} gap={2} justifyContent="flex-end">
                        <Button
                            onClick={() => {
                                setOpenDeleteModal(false)
                                setSelectedRecord(null)
                            }}
                            variant="outlined"
                            fullWidth={false}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleDeleteRecord}
                            variant="contained"
                            color="error"
                            startIcon={<Delete />}
                        >
                            Delete
                        </Button>
                    </Stack>
                </Box>
            </Modal>
        </PageContainer>
    )
}

export default Fuel