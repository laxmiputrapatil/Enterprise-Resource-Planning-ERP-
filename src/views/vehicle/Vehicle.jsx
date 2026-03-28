import React, { useEffect, useState } from 'react'
import {
    Box,
    Card,
    CardContent,
    Typography,
    Grid,
    Chip,
    IconButton,
    Stack,
    Avatar,
    Paper,
    Button,
    TextField,
    Modal,
    MenuItem,
    Skeleton
} from '@mui/material'
import {
    DirectionsBus,
    LocalGasStation,
    EventSeat,
    CalendarToday,
    Build,
    AssignmentInd,
    Description,
    Receipt,
    VerifiedUser,
    Delete,
    Edit,
    Visibility,
    Add,
    Analytics,
    Close,
    Speed,
    AttachMoney,
    LocalOffer,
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

const Vehicle = () => {
    const [authToken] = useState(localStorage.getItem('authToken'))
    const [token] = useState(localStorage.getItem('token'))
    const [vehicles, setVehicles] = useState([])
    const [loading, setLoading] = useState(true)

    // Modal states
    const [openAddModal, setOpenAddModal] = useState(false)
    const [openViewModal, setOpenViewModal] = useState(false)
    const [openDeleteModal, setOpenDeleteModal] = useState(false)
    const [selectedVehicle, setSelectedVehicle] = useState(null)
    const [submitLoading, setSubmitLoading] = useState(false)

    // Form states for Add/Edit
    const [editingId, setEditingId] = useState(null)
    const [vehicleType, setVehicleType] = useState('')
    const [vehicleNumber, setVehicleNumber] = useState('')
    const [brand, setBrand] = useState('')
    const [model, setModel] = useState('')
    const [insuranceExpiry, setInsuranceExpiry] = useState('')
    const [pollutionExpiry, setPollutionExpiry] = useState('')
    const [fitnessExpiry, setFitnessExpiry] = useState('')
    const [fuelType, setFuelType] = useState('')
    const [seatingCapacity, setSeatingCapacity] = useState('')
    const [branches, setBranches] = useState([])
    const [selectedBranch, setSelectedBranch] = useState('')
    const [openDocumentsModal, setOpenDocumentsModal] = useState(false)
    const [vehicleDocuments, setVehicleDocuments] = useState([])
    const [documentsLoading, setDocumentsLoading] = useState(false)
    const [selectedVehicleForDocs, setSelectedVehicleForDocs] = useState(null)

    const [openAddDocumentModal, setOpenAddDocumentModal] = useState(false)
    const [documentName, setDocumentName] = useState('')
    const [documentNumber, setDocumentNumber] = useState('')
    const [issueDate, setIssueDate] = useState('')
    const [expiryDate, setExpiryDate] = useState('')
    const [documentFile, setDocumentFile] = useState(null)
    const [documentSubmitLoading, setDocumentSubmitLoading] = useState(false)

    const [openPreviewModal, setOpenPreviewModal] = useState(false)
    const [previewFileUrl, setPreviewFileUrl] = useState('')
    const [previewFileType, setPreviewFileType] = useState('')

    const [openDeleteDocumentModal, setOpenDeleteDocumentModal] = useState(false)
    const [selectedDocument, setSelectedDocument] = useState(null)
    const [deleteDocumentLoading, setDeleteDocumentLoading] = useState(false)

    // Add these state variables with your other useState declarations
    const [openReportModal, setOpenReportModal] = useState(false)
    const [reportData, setReportData] = useState(null)
    const [reportLoading, setReportLoading] = useState(false)
    const [selectedVehicleForReport, setSelectedVehicleForReport] = useState(null)



    // Vehicle type options
    const vehicleTypeOptions = [
        'bus',
        'mini_bus',
        'van',
        'auto',
        'car',
        'bike'
    ]

    // Fuel type options
    const fuelTypeOptions = [
        'petrol',
        'diesel'
    ]

    useEffect(() => {
        fetchVehicles()
        fetchBranches()
    }, [])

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

    // Update your handleFetchReports function
    async function handleFetchReports(vehicle) {
        setReportLoading(true)
        setSelectedVehicleForReport(vehicle)

        const fd = new FormData()
        fd.append('programType', 'getMonthlyFuelReport')
        fd.append('authToken', authToken)
        fd.append('token', token)
        fd.append('vehicle_id', vehicle.id)
        fd.append('branch_id', localStorage.getItem('currentBranchId') || '')

        try {
            const response = await axiosInstance.post('transport/details', fd)
            // console.log("report", response)

            if (response.data.success && response.data.data && response.data.data.length > 0) {
                setReportData(response.data.data[0])
                setOpenReportModal(true)
            } else {
                toast.error("No report data found for this vehicle")
            }
        } catch (error) {
            console.error(error)
            toast.error("Failed to fetch report")
        } finally {
            setReportLoading(false)
        }
    }

    async function handleGetDocuments(vehicle) {
        setDocumentsLoading(true)
        setSelectedVehicleForDocs(vehicle)

        const fd = new FormData()
        fd.append('programType', 'getDocuments')
        fd.append('authToken', authToken)
        fd.append('token', token)
        fd.append('relatedId', vehicle.id) // ✅ important
        fd.append('filter', 'vehicle')

        try {
            const response = await axiosInstance.post('transport/details', fd)

            if (response.data.success) {
                setVehicleDocuments(response.data.data || [])
                setOpenDocumentsModal(true)
            } else {
                toast.error("No documents found")
            }

        } catch (error) {
            console.error(error)
            toast.error("Failed to fetch documents")
        } finally {
            setDocumentsLoading(false)
        }
    }

    async function fetchVehicles() {
        const fd = new FormData()
        fd.append('programType', 'getVehicles')
        fd.append('authToken', authToken)
        fd.append('token', token)

        try {
            const response = await axiosInstance.post('transport/details', fd)
            // console.log("list", response)
            if (response.data.success) {
                setVehicles(response.data.data)
            }
        } catch (error) {
            console.error('Error fetching:', error)
            toast.error('Failed to fetch vehicles')
        } finally {
            setLoading(false)
        }
    }

    // Reset add form
    const resetAddForm = () => {
        setEditingId(null)
        setSelectedBranch('')
        setVehicleType('')
        setVehicleNumber('')
        setBrand('')
        setModel('')
        setInsuranceExpiry('')
        setPollutionExpiry('')
        setFitnessExpiry('')
        setFuelType('')
        setSeatingCapacity('')
    }

    // Handle Add/Edit submit
    async function handleSubmit(event) {
        event.preventDefault()
        setSubmitLoading(true)

        const fd = new FormData()
        const isEditing = !!editingId

        fd.append('programType', isEditing ? 'updateVehicle' : 'addVehicle')
        fd.append('authToken', authToken)
        fd.append('token', token)
        fd.append('vehicle_type', vehicleType)
        fd.append('vehicle_number', vehicleNumber)
        fd.append('brand', brand)
        fd.append('model', model)
        fd.append('branch_id', selectedBranch)
        fd.append('insurance_expiry', insuranceExpiry)
        fd.append('pollution_expiry', pollutionExpiry)
        fd.append('fitness_expiry', fitnessExpiry)
        fd.append('fuel_type', fuelType)
        fd.append('seating_capacity', seatingCapacity)

        if (isEditing) {
            fd.append('id', editingId)
        }

        try {
            const response = await axiosInstance.post('transport/details', fd)

            // console.log("submit", response)

            if (response.data.success) {
                toast.success(response.data.message)
                resetAddForm()
                setOpenAddModal(false)
                fetchVehicles() // Refresh the list
            } else {
                toast.error(response.data.message)
            }
        } catch (error) {
            console.error('Error submitting form:', error)
            toast.error('Failed to submit form')
        } finally {
            setSubmitLoading(false)
        }
    }

    // Handle Edit

    async function handleEditVehicle(vehicle) {
        const fd = new FormData();
        fd.append('programType', 'getVehicles');
        fd.append('authToken', authToken);
        fd.append('token', token);
        fd.append('id', vehicle);


        try {
            const response = await axiosInstance.post('transport/details', fd);
            // console.log("edit ",)
            if (response.data.success && Array.isArray(response.data.data) && response.data.data.length > 0) {
                const docData = response.data.data[0];
                setEditingId(docData.id)
                setVehicleType(docData.vehicle_type || '')
                setVehicleNumber(docData.vehicle_number || '')
                setBrand(docData.brand || '')
                setModel(docData.model || '')
                setInsuranceExpiry(docData.insurance_expiry || '')
                setSelectedBranch(docData.branch_id || '')
                setPollutionExpiry(docData.pollution_expiry || '')
                setFitnessExpiry(docData.fitness_expiry || '')
                setFuelType(docData.fuel_type || '')
                setSeatingCapacity(docData.seating_capacity || '')
                setOpenAddModal(true)
            }

        } catch (error) {
            console.error('Error fetching details:', error);
        }
    }

    function handlePreviewDocument(doc) {

        const url = `${axiosInstance.defaults.baseURL}${doc.file_path}`

        const extension = doc.file_path.split('.').pop().toLowerCase()

        setPreviewFileUrl(url)
        setPreviewFileType(extension)

        setOpenPreviewModal(true)
    }

    async function handleDeleteDocument() {

        if (!selectedDocument) return

        setDeleteDocumentLoading(true)

        const fd = new FormData()

        fd.append("programType", "deleteVehicleDocument")
        fd.append("authToken", authToken)
        fd.append("token", token)
        fd.append("id", selectedDocument.id)

        try {

            const response = await axiosInstance.post(
                "transport/details",
                fd
            )

            if (response.data.success) {

                toast.success(response.data.message)

                setOpenDeleteDocumentModal(false)

                handleGetDocuments(selectedVehicleForDocs)

            } else {
                toast.error(response.data.message)
            }

        } catch (error) {

            toast.error("Failed to delete document")

        } finally {

            setDeleteDocumentLoading(false)

        }

    }


    // Handle Delete
    async function handleDeleteVehicle() {
        if (!selectedVehicle) return

        const fd = new FormData()
        fd.append('programType', 'deleteVehicle')
        fd.append('authToken', authToken)
        fd.append('token', token)
        fd.append('id', selectedVehicle.id)

        try {
            const response = await axiosInstance.post('transport/details', fd)

            if (response.data.success) {
                toast.success(response.data.message)
                setOpenDeleteModal(false)
                setSelectedVehicle(null)
                fetchVehicles() // Refresh the list
            } else {
                toast.error(response.data.message)
            }
        } catch (error) {
            console.error('Error deleting vehicle:', error)
            toast.error('Failed to delete vehicle')
        }
    }

    // Handle View
    const handleViewVehicle = (vehicle) => {
        setSelectedVehicle(vehicle)
        setOpenViewModal(true)
    }

    async function handleAddDocumentSubmit(e) {
        e.preventDefault()

        if (!selectedVehicleForDocs) return

        setDocumentSubmitLoading(true)

        const fd = new FormData()

        fd.append('programType', 'renewVehicleDocument')
        fd.append('authToken', authToken)
        fd.append('token', token)

        fd.append('vehicle_id', selectedVehicleForDocs.id)

        fd.append('document_name', documentName)
        fd.append('document_number', documentNumber)
        fd.append('issue_date', issueDate)
        fd.append('expiry_date', expiryDate)

        if (documentFile) {
            fd.append('file', documentFile)
        }

        try {
            const response = await axiosInstance.post('transport/details', fd)

            if (response.data.success) {

                toast.success(response.data.message)

                setOpenAddDocumentModal(false)

                // reset form
                setDocumentName('')
                setDocumentNumber('')
                setIssueDate('')
                setExpiryDate('')
                setDocumentFile(null)

                // reload documents
                handleGetDocuments(selectedVehicleForDocs)

            } else {
                toast.error(response.data.message)
            }

        } catch (error) {
            console.error(error)
            toast.error("Failed to add document")
        } finally {
            setDocumentSubmitLoading(false)
        }
    }

    // Check if date is expired
    const isDateExpired = (dateString) => {
        if (!dateString) return false
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const expiryDate = new Date(dateString)
        expiryDate.setHours(0, 0, 0, 0)
        return expiryDate < today
    }

    if (loading) {
        return (
            <PageContainer title="Vehicle Details">
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                    <Typography>Loading vehicles...</Typography>
                </Box>
            </PageContainer>
        )
    }

    return (
        <PageContainer title="Vehicle Details" description="This is Vehicle Details page">
            <Breadcrumb
                title="Vehicle Details"
                subtitle={localStorage.getItem('currentBranchName') || ''}
            >
                <Box>
                    <img src={breadcrumbImg} alt="breadcrumb" width={'165px'} />
                </Box>
            </Breadcrumb>

            <Box sx={{ mt: 3 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }} >
                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            fullWidth
                            placeholder="Search vehicles..."
                            size="small"
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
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
                                Add Vehicle
                            </Button>
                        </Box>
                    </Grid>
                </Box>

                <Grid container spacing={3}>
                    {vehicles.length === 0 ? (
                        <Grid item xs={12}>
                            <Stack alignItems="center" justifyContent="center" py={4}>
                                <img src={NoData} alt="No Data" width={250} />
                                <Typography variant="h5" color="text.secondary" mt={2}>
                                    No Vehicles Found
                                </Typography>
                            </Stack>
                        </Grid>
                    ) : (
                        vehicles.map((vehicle) => (
                            <Grid item xs={12} key={vehicle.id}>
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
                                                        bgcolor: 'primary.light',
                                                        width: 56,
                                                        height: 56
                                                    }}
                                                >
                                                    <DirectionsBus sx={{ fontSize: 32, color: "#000" }} />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                                        {vehicle.vehicle_number}
                                                    </Typography>
                                                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                                                        <Typography variant="body2" color="textSecondary">
                                                            {vehicle.brand} {vehicle.model}
                                                        </Typography>
                                                        <Typography variant="body2" color="textSecondary">
                                                            •
                                                        </Typography>
                                                        <Typography variant="body2" color="textSecondary" sx={{ textTransform: 'capitalize' }}>
                                                            {vehicle.vehicle_type?.replace('_', ' ')}
                                                        </Typography>
                                                        {vehicle.fuel_type && (
                                                            <>
                                                                <Typography variant="body2" color="textSecondary">
                                                                    •
                                                                </Typography>
                                                                <Typography variant="body2" color="textSecondary" sx={{ textTransform: 'capitalize' }}>
                                                                    {vehicle.fuel_type}
                                                                </Typography>
                                                            </>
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
                                                    onClick={() => handleViewVehicle(vehicle)}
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
                                                        onClick={() => handleGetDocuments(vehicle)}
                                                        sx={buttonStyle}
                                                    >
                                                        Documents
                                                    </Button>
                                                </>

                                                <>
                                                    <Box sx={{ width: '1px', height: '24px', bgcolor: 'rgba(0, 0, 0, 0.12)' }} />
                                                    <Button
                                                        variant="text"
                                                        size="small"
                                                        startIcon={<Analytics />}
                                                        onClick={() => handleFetchReports(vehicle)}
                                                        sx={buttonStyle}
                                                    >
                                                        Reports
                                                    </Button>
                                                </>



                                                <>
                                                    <Box sx={{ width: '1px', height: '24px', bgcolor: 'rgba(0, 0, 0, 0.12)' }} />
                                                    <Button
                                                        variant="text"
                                                        size="small"
                                                        startIcon={<Edit />}
                                                        onClick={() => handleEditVehicle(vehicle)}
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
                                                            setSelectedVehicle(vehicle)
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

            {/* Add/Edit Vehicle Modal */}
            <Modal open={openAddModal} onClose={() => setOpenAddModal(false)}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: '90%', sm: 600 },
                        bgcolor: 'background.paper',
                        boxShadow: 24,
                        p: { xs: 2, sm: 4 },
                        borderRadius: 2,
                        maxHeight: '90vh',
                        overflowY: 'auto',
                    }}
                >
                    <Typography variant="h6" mb={3}>
                        {editingId ? 'Edit Vehicle' : 'Add New Vehicle'}
                    </Typography>

                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={2}>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel>Select Branch *</CustomFormLabel>
                                <CustomSelect
                                    fullWidth
                                    value={selectedBranch}
                                    onChange={(e) => setSelectedBranch(e.target.value)}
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
                                <CustomFormLabel htmlFor="vehicle-type">Vehicle Type *</CustomFormLabel>
                                <CustomSelect
                                    fullWidth
                                    value={vehicleType}
                                    onChange={(e) => setVehicleType(e.target.value)}
                                    displayEmpty
                                    required
                                    size="small"
                                >
                                    <MenuItem value="" disabled>Select Vehicle Type</MenuItem>
                                    {vehicleTypeOptions.map((type) => (
                                        <MenuItem key={type} value={type} sx={{ textTransform: 'capitalize' }}>
                                            {type.replace('_', ' ')}
                                        </MenuItem>
                                    ))}
                                </CustomSelect>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel htmlFor="vehicle-number">Vehicle Number *</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="vehicle-number"
                                    value={vehicleNumber}
                                    onChange={(e) => setVehicleNumber(e.target.value)}
                                    required
                                    size="small"
                                    placeholder="e.g., KA 01 AB 1234"
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel htmlFor="brand">Brand *</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="brand"
                                    value={brand}
                                    onChange={(e) => setBrand(e.target.value)}
                                    required
                                    size="small"
                                    placeholder="e.g., Tata"
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel htmlFor="model">Model *</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="model"
                                    value={model}
                                    onChange={(e) => setModel(e.target.value)}
                                    required
                                    size="small"
                                    placeholder="e.g., 2020"
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel htmlFor="fuel-type">Fuel Type *</CustomFormLabel>
                                <CustomSelect
                                    fullWidth
                                    value={fuelType}
                                    onChange={(e) => setFuelType(e.target.value)}
                                    displayEmpty
                                    required
                                    size="small"
                                >
                                    <MenuItem value="" disabled>Select Fuel Type</MenuItem>
                                    {fuelTypeOptions.map((type) => (
                                        <MenuItem key={type} value={type} sx={{ textTransform: 'capitalize' }}>
                                            {type}
                                        </MenuItem>
                                    ))}
                                </CustomSelect>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel htmlFor="seating-capacity">Seating Capacity *</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="seating-capacity"
                                    type="number"
                                    value={seatingCapacity}
                                    onChange={(e) => setSeatingCapacity(e.target.value)}
                                    required
                                    size="small"
                                    inputProps={{ min: 1 }}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <CustomFormLabel htmlFor="insurance-expiry">Insurance Expiry *</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="insurance-expiry"
                                    type="date"
                                    value={insuranceExpiry}
                                    onChange={(e) => setInsuranceExpiry(e.target.value)}
                                    required
                                    size="small"
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <CustomFormLabel htmlFor="pollution-expiry">Pollution Expiry *</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="pollution-expiry"
                                    type="date"
                                    value={pollutionExpiry}
                                    onChange={(e) => setPollutionExpiry(e.target.value)}
                                    required
                                    size="small"
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <CustomFormLabel htmlFor="fitness-expiry">Fitness Expiry *</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="fitness-expiry"
                                    type="date"
                                    value={fitnessExpiry}
                                    onChange={(e) => setFitnessExpiry(e.target.value)}
                                    required
                                    size="small"
                                    InputLabelProps={{ shrink: true }}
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
                                    : (editingId ? "Update Vehicle" : "Add Vehicle")}
                            </Button>
                        </Box>
                    </form>
                </Box>
            </Modal>

            {/* Vehicle Documents Modal */}
            <Modal open={openDocumentsModal} onClose={() => setOpenDocumentsModal(false)}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: '98%', sm: 900, md: 1000 },
                        bgcolor: 'background.paper',
                        boxShadow: 24,
                        p: 3,
                        borderRadius: 2,
                        maxHeight: '90vh',
                        overflowY: 'auto'
                    }}
                >

                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Typography variant="h6">
                            Vehicle Documents — {selectedVehicleForDocs?.vehicle_number}
                        </Typography>

                        <Button
                            variant="contained"
                            startIcon={<Add />}
                            onClick={() => setOpenAddDocumentModal(true)}
                        >
                            Add Document
                        </Button>
                    </Box>

                    {documentsLoading ? (
                        <Typography>Loading documents...</Typography>
                    ) : vehicleDocuments.length === 0 ? (
                        <Typography>No documents found</Typography>
                    ) : (
                        <Stack spacing={2}>

                            {vehicleDocuments.map((doc) => {

                                const fileUrl = `${axiosInstance.defaults.baseURL}${doc.file_path}`

                                return (
                                    <Card key={doc.id} variant="outlined">
                                        <CardContent>

                                            <Stack
                                                direction="row"
                                                justifyContent="space-between"
                                                alignItems="center"
                                            >

                                                <Box>

                                                    <Typography fontWeight={600}>
                                                        {doc.document_name?.toUpperCase()}
                                                    </Typography>

                                                    {doc.document_number && (
                                                        <Typography variant="body2">
                                                            Number: {doc.document_number}
                                                        </Typography>
                                                    )}

                                                    {doc.issue_date && (
                                                        <Typography variant="body2">
                                                            Issue Date: {doc.issue_date}
                                                        </Typography>
                                                    )}

                                                    {doc.expiry_date && (
                                                        <Typography variant="body2">
                                                            Expiry Date: {doc.expiry_date}
                                                        </Typography>
                                                    )}

                                                </Box>

                                                <Stack direction="row" spacing={1}>

                                                    <Button
                                                        variant="outlined"
                                                        size="small"
                                                        startIcon={<Visibility />}
                                                        onClick={() => handlePreviewDocument(doc)}
                                                    >
                                                        View
                                                    </Button>

                                                    <Button
                                                        variant="contained"
                                                        size="small"
                                                        color="error"
                                                        startIcon={<Delete />}
                                                        onClick={() => {
                                                            setSelectedDocument(doc)
                                                            setOpenDeleteDocumentModal(true)
                                                        }}
                                                    >
                                                        Delete
                                                    </Button>

                                                </Stack>

                                            </Stack>

                                        </CardContent>
                                    </Card>
                                )
                            })}

                        </Stack>
                    )}

                    <Box mt={3} textAlign="right">
                        <Button
                            variant="contained"
                            onClick={() => setOpenDocumentsModal(false)}
                        >
                            Close
                        </Button>
                    </Box>

                </Box>
            </Modal>

            {/* View Vehicle Modal */}
            <Modal open={openViewModal} onClose={() => setOpenViewModal(false)}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: '90%', sm: 550 },
                        bgcolor: 'background.paper',
                        boxShadow: 24,
                        p: { xs: 2, sm: 4 },
                        borderRadius: 2,
                        maxHeight: '90vh',
                        overflowY: 'auto',
                    }}
                >
                    <Typography variant="h6" mb={3} display="flex" alignItems="center" gap={1}>
                        <DirectionsBus color="primary" />
                        Vehicle Details
                    </Typography>

                    {selectedVehicle && (
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Vehicle Number</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedVehicle.vehicle_number || 'N/A'}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Vehicle Type</Typography>
                                <Typography variant="body1" fontWeight={500} sx={{ textTransform: 'capitalize' }} gutterBottom>
                                    {selectedVehicle.vehicle_type?.replace('_', ' ') || 'N/A'}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Brand</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedVehicle.brand || 'N/A'}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Model</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedVehicle.model || 'N/A'}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Fuel Type</Typography>
                                <Typography variant="body1" fontWeight={500} sx={{ textTransform: 'capitalize' }} gutterBottom>
                                    {selectedVehicle.fuel_type || 'N/A'}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Seating Capacity</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedVehicle.seating_capacity || 'N/A'}
                                </Typography>
                            </Grid>

                            <Grid item xs={12}>
                                <Typography variant="subtitle2" color="text.secondary">Insurance Expiry</Typography>
                                <Box display="flex" alignItems="center" gap={1}>
                                    <Typography variant="body1" fontWeight={500}>
                                        {selectedVehicle.insurance_expiry || 'N/A'}
                                    </Typography>
                                    {selectedVehicle.insurance_expiry && (
                                        <Chip
                                            size="small"
                                            label={isDateExpired(selectedVehicle.insurance_expiry) ? 'Expired' : 'Active'}
                                            color={isDateExpired(selectedVehicle.insurance_expiry) ? 'error' : 'success'}
                                        />
                                    )}
                                </Box>
                            </Grid>

                            <Grid item xs={12}>
                                <Typography variant="subtitle2" color="text.secondary">Pollution Expiry</Typography>
                                <Box display="flex" alignItems="center" gap={1}>
                                    <Typography variant="body1" fontWeight={500}>
                                        {selectedVehicle.pollution_expiry || 'N/A'}
                                    </Typography>
                                    {selectedVehicle.pollution_expiry && (
                                        <Chip
                                            size="small"
                                            label={isDateExpired(selectedVehicle.pollution_expiry) ? 'Expired' : 'Active'}
                                            color={isDateExpired(selectedVehicle.pollution_expiry) ? 'error' : 'success'}
                                        />
                                    )}
                                </Box>
                            </Grid>

                            <Grid item xs={12}>
                                <Typography variant="subtitle2" color="text.secondary">Fitness Expiry</Typography>
                                <Box display="flex" alignItems="center" gap={1}>
                                    <Typography variant="body1" fontWeight={500}>
                                        {selectedVehicle.fitness_expiry || 'N/A'}
                                    </Typography>
                                    {selectedVehicle.fitness_expiry && (
                                        <Chip
                                            size="small"
                                            label={isDateExpired(selectedVehicle.fitness_expiry) ? 'Expired' : 'Active'}
                                            color={isDateExpired(selectedVehicle.fitness_expiry) ? 'error' : 'success'}
                                        />
                                    )}
                                </Box>
                            </Grid>

                            {selectedVehicle.chassis_number && (
                                <Grid item xs={12} sm={6}>
                                    <Typography variant="subtitle2" color="text.secondary">Chassis Number</Typography>
                                    <Typography variant="body1" fontWeight={500}>
                                        {selectedVehicle.chassis_number}
                                    </Typography>
                                </Grid>
                            )}

                            {selectedVehicle.engine_number && (
                                <Grid item xs={12} sm={6}>
                                    <Typography variant="subtitle2" color="text.secondary">Engine Number</Typography>
                                    <Typography variant="body1" fontWeight={500}>
                                        {selectedVehicle.engine_number}
                                    </Typography>
                                </Grid>
                            )}

                            {selectedVehicle.insurance_number && (
                                <Grid item xs={12} sm={6}>
                                    <Typography variant="subtitle2" color="text.secondary">Insurance Number</Typography>
                                    <Typography variant="body1" fontWeight={500}>
                                        {selectedVehicle.insurance_number}
                                    </Typography>
                                </Grid>
                            )}

                            <Grid item xs={12}>
                                <Typography variant="subtitle2" color="text.secondary">Status</Typography>
                                <Chip
                                    size="small"
                                    label={selectedVehicle.status === 1 ? 'Active' : 'Inactive'}
                                    color={selectedVehicle.status === 1 ? 'success' : 'default'}
                                />
                            </Grid>

                            {selectedVehicle.driver_name && (
                                <Grid item xs={12}>
                                    <Typography variant="subtitle2" color="text.secondary">Assigned Driver</Typography>
                                    <Typography variant="body1" fontWeight={500}>
                                        {selectedVehicle.driver_name} ({selectedVehicle.driver_phone})
                                    </Typography>
                                </Grid>
                            )}

                            {selectedVehicle.created_at && (
                                <Grid item xs={12}>
                                    <Typography variant="subtitle2" color="text.secondary">Added On</Typography>
                                    <Typography variant="body2">
                                        {new Date(selectedVehicle.created_at).toLocaleDateString()}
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
                        Delete Vehicle
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Are you sure you want to delete vehicle "{selectedVehicle?.vehicle_number}"?
                        This action cannot be undone.
                    </Typography>

                    <Stack mt={3} direction={{ xs: 'column', sm: 'row' }} gap={2} justifyContent="flex-end">
                        <Button
                            onClick={() => {
                                setOpenDeleteModal(false)
                                setSelectedVehicle(null)
                            }}
                            variant="outlined"
                            fullWidth={false}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleDeleteVehicle}
                            variant="contained"
                            color="error"
                            startIcon={<Delete />}
                        >
                            Delete
                        </Button>
                    </Stack>
                </Box>
            </Modal>

            {/* Add Document Modal */}
            <Modal open={openAddDocumentModal} onClose={() => setOpenAddDocumentModal(false)}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: '95%', sm: 500 },
                        bgcolor: 'background.paper',
                        boxShadow: 24,
                        p: 3,
                        borderRadius: 2
                    }}
                >

                    <Typography variant="h6" mb={2}>
                        Add Vehicle Document
                    </Typography>

                    <form onSubmit={handleAddDocumentSubmit}>

                        <CustomFormLabel>Document Name *</CustomFormLabel>
                        <TextField
                            fullWidth
                            value={documentName}
                            onChange={(e) => setDocumentName(e.target.value)}
                            required
                            size="small"
                        />

                        <CustomFormLabel>Document Number</CustomFormLabel>
                        <TextField
                            fullWidth
                            value={documentNumber}
                            onChange={(e) => setDocumentNumber(e.target.value)}
                            size="small"
                        />

                        <CustomFormLabel>Issue Date</CustomFormLabel>
                        <TextField
                            fullWidth
                            type="date"
                            value={issueDate}
                            onChange={(e) => setIssueDate(e.target.value)}
                            size="small"
                            InputLabelProps={{ shrink: true }}
                        />

                        <CustomFormLabel>Expiry Date</CustomFormLabel>
                        <TextField
                            fullWidth
                            type="date"
                            value={expiryDate}
                            onChange={(e) => setExpiryDate(e.target.value)}
                            size="small"
                            InputLabelProps={{ shrink: true }}
                        />

                        <CustomFormLabel>Upload File *</CustomFormLabel>
                        <TextField
                            fullWidth
                            type="file"
                            required
                            onChange={(e) => setDocumentFile(e.target.files[0])}
                            size="small"
                        />

                        <Box mt={3} display="flex" gap={2}>
                            <Button
                                fullWidth
                                variant="outlined"
                                onClick={() => setOpenAddDocumentModal(false)}
                            >
                                Cancel
                            </Button>

                            <Button
                                fullWidth
                                type="submit"
                                variant="contained"
                                disabled={documentSubmitLoading}
                            >
                                {documentSubmitLoading ? "Submitting..." : "Submit"}
                            </Button>
                        </Box>

                    </form>

                </Box>
            </Modal>

            {/* Preview Document Modal */}
            <Modal open={openPreviewModal} onClose={() => setOpenPreviewModal(false)}>

                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '95%',
                        height: '95%',
                        bgcolor: 'background.paper',
                        boxShadow: 24,
                        borderRadius: 2,
                        p: 2
                    }}
                >

                    <Box display="flex" justifyContent="space-between" mb={1}>

                        <Typography variant="h6">
                            Document Preview
                        </Typography>

                        <Button onClick={() => setOpenPreviewModal(false)}>
                            Close
                        </Button>

                    </Box>

                    <Box sx={{ height: '90%' }}>

                        {['jpg', 'jpeg', 'png'].includes(previewFileType) && (

                            <img
                                src={previewFileUrl}
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'contain'
                                }}
                            />

                        )}

                        {previewFileType === 'pdf' && (

                            <iframe
                                src={previewFileUrl}
                                width="100%"
                                height="100%"
                                style={{ border: 'none' }}
                            />

                        )}

                    </Box>

                </Box>

            </Modal>



            {/* Delete Document Confirmation */}
            <Modal
                open={openDeleteDocumentModal}
                onClose={() => setOpenDeleteDocumentModal(false)}
            >

                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 400,
                        bgcolor: 'background.paper',
                        boxShadow: 24,
                        p: 3,
                        borderRadius: 2
                    }}
                >

                    <Typography variant="h6">
                        Delete Document
                    </Typography>

                    <Typography mt={1}>
                        Are you sure you want to delete this document?
                    </Typography>

                    <Box mt={3} display="flex" gap={2}>

                        <Button
                            fullWidth
                            variant="outlined"
                            onClick={() => setOpenDeleteDocumentModal(false)}
                        >
                            Cancel
                        </Button>

                        <Button
                            fullWidth
                            variant="contained"
                            color="error"
                            onClick={handleDeleteDocument}
                            disabled={deleteDocumentLoading}
                        >
                            {deleteDocumentLoading ? "Deleting..." : "Delete"}
                        </Button>

                    </Box>

                </Box>

            </Modal>

            <Modal open={openReportModal} onClose={() => setOpenReportModal(false)}>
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
                    <Typography variant="h5" mb={3} display="flex" alignItems="center" gap={1} color="primary.main" fontWeight={600}>
                        <Analytics color="primary" />
                        Monthly Fuel Report
                    </Typography>

                    {reportLoading ? (
                        <Box display="flex" justifyContent="center" py={4}>
                            <Typography>Loading report data...</Typography>
                        </Box>
                    ) : reportData ? (
                        <>
                            {/* Vehicle Info Header */}
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 2,
                                    mb: 3,
                                    bgcolor: 'primary.lighter',
                                    borderRadius: 2,
                                    border: '1px solid',
                                    borderColor: 'primary.light'
                                }}
                            >
                                <Stack direction="row" alignItems="center" spacing={2}>
                                    <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48 }}>
                                        <DirectionsBus />
                                    </Avatar>
                                    <Box>
                                        <Typography variant="h6" fontWeight={600}>
                                            {selectedVehicleForReport?.vehicle_number}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {selectedVehicleForReport?.brand} {selectedVehicleForReport?.model} • Report for {reportData.month_year}
                                        </Typography>
                                    </Box>
                                </Stack>
                            </Paper>

                            {/* Stats Grid */}
                            <Grid container spacing={2}>
                                {/* Total Trips */}
                                <Grid item xs={12} sm={6} md={4}>
                                    <Paper
                                        elevation={0}
                                        sx={{
                                            p: 2,
                                            bgcolor: '#E3F2FD',
                                            borderRadius: 2,
                                            border: '1px solid #90CAF9',
                                            textAlign: 'center'
                                        }}
                                    >
                                        <AssignmentInd sx={{ fontSize: 40, color: '#1976D2', mb: 1 }} />
                                        <Typography variant="h4" fontWeight={700} color="#1976D2">
                                            {reportData.trips}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                            Total Trips
                                        </Typography>
                                    </Paper>
                                </Grid>

                                {/* Total KM */}
                                <Grid item xs={12} sm={6} md={4}>
                                    <Paper
                                        elevation={0}
                                        sx={{
                                            p: 2,
                                            bgcolor: '#E8F5E9',
                                            borderRadius: 2,
                                            border: '1px solid #A5D6A7',
                                            textAlign: 'center'
                                        }}
                                    >
                                        <Speed sx={{ fontSize: 40, color: '#2E7D32', mb: 1 }} />
                                        <Typography variant="h4" fontWeight={700} color="#2E7D32">
                                            {reportData.total_km}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                            Total KM
                                        </Typography>
                                    </Paper>
                                </Grid>

                                {/* Total Liters */}
                                <Grid item xs={12} sm={6} md={4}>
                                    <Paper
                                        elevation={0}
                                        sx={{
                                            p: 2,
                                            bgcolor: '#FFF3E0',
                                            borderRadius: 2,
                                            border: '1px solid #FFB74D',
                                            textAlign: 'center'
                                        }}
                                    >
                                        <LocalGasStation sx={{ fontSize: 40, color: '#F57C00', mb: 1 }} />
                                        <Typography variant="h4" fontWeight={700} color="#F57C00">
                                            {parseFloat(reportData.total_liters).toFixed(2)}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                            Total Liters
                                        </Typography>
                                    </Paper>
                                </Grid>

                                {/* Total Cost */}
                                <Grid item xs={12} sm={6} md={4}>
                                    <Paper
                                        elevation={0}
                                        sx={{
                                            p: 2,
                                            bgcolor: '#FCE4EC',
                                            borderRadius: 2,
                                            border: '1px solid #F48FB1',
                                            textAlign: 'center'
                                        }}
                                    >
                                        <CurrencyRupee sx={{ fontSize: 40, color: '#C2185B', mb: 1 }} />
                                        <Typography variant="h4" fontWeight={700} color="#C2185B">
                                            ₹{parseFloat(reportData.total_cost).toFixed(2)}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                            Total Cost
                                        </Typography>
                                    </Paper>
                                </Grid>

                                {/* Avg Price/Liter */}
                                <Grid item xs={12} sm={6} md={4}>
                                    <Paper
                                        elevation={0}
                                        sx={{
                                            p: 2,
                                            bgcolor: '#EDE7F6',
                                            borderRadius: 2,
                                            border: '1px solid #B39DDB',
                                            textAlign: 'center'
                                        }}
                                    >
                                        <LocalOffer sx={{ fontSize: 40, color: '#5E35B1', mb: 1 }} />
                                        <Typography variant="h4" fontWeight={700} color="#5E35B1">
                                            ₹{parseFloat(reportData.avg_price_liter).toFixed(2)}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                            Avg Price/Liter
                                        </Typography>
                                    </Paper>
                                </Grid>

                                {/* Avg KMPL */}
                                <Grid item xs={12} sm={6} md={4}>
                                    <Paper
                                        elevation={0}
                                        sx={{
                                            p: 2,
                                            bgcolor: '#E0F2F1',
                                            borderRadius: 2,
                                            border: '1px solid #4DB6AC',
                                            textAlign: 'center'
                                        }}
                                    >
                                        <Speed sx={{ fontSize: 40, color: '#00796B', mb: 1 }} />
                                        <Typography variant="h4" fontWeight={700} color="#00796B">
                                            {parseFloat(reportData.avg_kmpl).toFixed(2)}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                            Avg KMPL
                                        </Typography>
                                    </Paper>
                                </Grid>
                            </Grid>

                            {/* Summary Section */}
                            <Paper
                                elevation={0}
                                sx={{
                                    mt: 3,
                                    p: 2,
                                    bgcolor: '#F5F5F5',
                                    borderRadius: 2,
                                    border: '1px solid #E0E0E0'
                                }}
                            >
                                <Typography variant="subtitle1" fontWeight={600} gutterBottom color="text.primary">
                                    Summary for {reportData.month_year}
                                </Typography>
                                <Grid container spacing={2}>
                                    <Grid item xs={6} md={3}>
                                        <Typography variant="body2" color="text.secondary">Total Distance</Typography>
                                        <Typography variant="body1" fontWeight={600}>{reportData.total_km} km</Typography>
                                    </Grid>
                                    <Grid item xs={6} md={3}>
                                        <Typography variant="body2" color="text.secondary">Total Fuel</Typography>
                                        <Typography variant="body1" fontWeight={600}>{parseFloat(reportData.total_liters).toFixed(2)} L</Typography>
                                    </Grid>
                                    <Grid item xs={6} md={3}>
                                        <Typography variant="body2" color="text.secondary">Avg Efficiency</Typography>
                                        <Typography variant="body1" fontWeight={600}>{parseFloat(reportData.avg_kmpl).toFixed(2)} kmpl</Typography>
                                    </Grid>
                                    <Grid item xs={6} md={3}>
                                        <Typography variant="body2" color="text.secondary">Total Cost</Typography>
                                        <Typography variant="body1" fontWeight={600} color="primary.main">₹{parseFloat(reportData.total_cost).toFixed(2)}</Typography>
                                    </Grid>
                                </Grid>
                            </Paper>
                        </>
                    ) : (
                        <Box display="flex" justifyContent="center" py={4}>
                            <Typography color="text.secondary">No report data available</Typography>
                        </Box>
                    )}

                    <Box mt={4} display="flex" justifyContent="flex-end">
                        <Button
                            variant="contained"
                            onClick={() => setOpenReportModal(false)}
                            startIcon={<Close />}
                        >
                            Close
                        </Button>
                    </Box>
                </Box>
            </Modal>
        </PageContainer>
    )
}

export default Vehicle