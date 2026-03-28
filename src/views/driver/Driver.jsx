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
    Skeleton
} from '@mui/material'
import {
    Person,
    Email,
    Phone,
    LocationOn,
    Badge,
    CalendarToday,
    Work,
    Bloodtype,
    Delete,
    Edit,
    Visibility,
    Add,
    Description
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

const Driver = () => {
    const [authToken] = useState(localStorage.getItem('authToken'))
    const [token] = useState(localStorage.getItem('token'))
    const [drivers, setDrivers] = useState([])
    const [loading, setLoading] = useState(true)
    const [branches, setBranches] = useState([])

    // Modal states
    const [openAddModal, setOpenAddModal] = useState(false)
    const [openViewModal, setOpenViewModal] = useState(false)
    const [openDeleteModal, setOpenDeleteModal] = useState(false)
    const [selectedDriver, setSelectedDriver] = useState(null)
    const [submitLoading, setSubmitLoading] = useState(false)

    // Form states for Add/Edit
    const [editingId, setEditingId] = useState(null)
    const [driverName, setDriverName] = useState('')
    const [branchId, setBranchId] = useState('')
    const [phone, setPhone] = useState('')
    const [email, setEmail] = useState('')
    const [address, setAddress] = useState('')
    const [licenseNumber, setLicenseNumber] = useState('')
    const [licenseExpiry, setLicenseExpiry] = useState('')
    const [badgeNumber, setBadgeNumber] = useState('')
    const [badgeExpiry, setBadgeExpiry] = useState('')
    const [dateOfBirth, setDateOfBirth] = useState('')
    const [joiningDate, setJoiningDate] = useState('')
    const [experienceYears, setExperienceYears] = useState('')
    const [bloodGroup, setBloodGroup] = useState('')

    // Document management states
    const [openDocumentsModal, setOpenDocumentsModal] = useState(false)
    const [driverDocuments, setDriverDocuments] = useState([])
    const [documentsLoading, setDocumentsLoading] = useState(false)
    const [selectedDriverForDocs, setSelectedDriverForDocs] = useState(null)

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

    // Blood group options
    const bloodGroupOptions = [
        'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'
    ]

    useEffect(() => {
        fetchDrivers()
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

    async function fetchDrivers() {
        const fd = new FormData()
        fd.append('programType', 'getDrivers')
        fd.append('authToken', authToken)
        fd.append('token', token)
        fd.append('branch_id', localStorage.getItem('currentBranchId'))

        try {
            const response = await axiosInstance.post('transport/details', fd)
            // console.log("list", response)
            if (response.data.success) {
                setDrivers(response.data.data)
            }
        } catch (error) {
            console.error('Error fetching:', error)
            toast.error('Failed to fetch drivers')
        } finally {
            setLoading(false)
        }
    }

    // Reset add form
    const resetAddForm = () => {
        setEditingId(null)
        setDriverName('')
        setBranchId('')
        setPhone('')
        setEmail('')
        setAddress('')
        setLicenseNumber('')
        setLicenseExpiry('')
        setBadgeNumber('')
        setBadgeExpiry('')
        setDateOfBirth('')
        setJoiningDate('')
        setExperienceYears('')
        setBloodGroup('')
    }

    // Handle Add/Edit submit
    async function handleSubmit(event) {
        event.preventDefault()
        setSubmitLoading(true)

        const fd = new FormData()
        const isEditing = !!editingId

        fd.append('programType', isEditing ? 'updateDriver' : 'addDriver')
        fd.append('authToken', authToken)
        fd.append('token', token)
        fd.append('driver_name', driverName)
        fd.append('branch_id', branchId)
        fd.append('phone', phone)
        fd.append('email', email)
        fd.append('address', address)
        fd.append('license_number', licenseNumber)
        fd.append('license_expiry', licenseExpiry)
        fd.append('badge_number', badgeNumber)
        fd.append('badge_expiry', badgeExpiry)
        fd.append('date_of_birth', dateOfBirth)
        fd.append('joining_date', joiningDate)
        fd.append('experience_years', experienceYears)
        fd.append('blood_group', bloodGroup)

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
                fetchDrivers() // Refresh the list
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
    function handleEditDriver(driver) {

        setEditingId(driver.id)

        setDriverName(driver.driver_name || '')
        setBranchId(driver.branch_id || '')
        setPhone(driver.phone || '')
        setEmail(driver.email || '')
        setAddress(driver.address || '')
        setLicenseNumber(driver.license_number || '')
        setLicenseExpiry(driver.license_expiry || '')
        setBadgeNumber(driver.badge_number || '')
        setBadgeExpiry(driver.badge_expiry || '')
        setDateOfBirth(driver.date_of_birth || '')
        setJoiningDate(driver.joining_date || '')
        setExperienceYears(driver.experience_years || '')
        setBloodGroup(driver.blood_group || '')

        setOpenAddModal(true)
    }

    // Handle Delete
    async function handleDeleteDriver() {
        if (!selectedDriver) return

        const fd = new FormData()
        fd.append('programType', 'deleteDriver')
        fd.append('authToken', authToken)
        fd.append('token', token)
        fd.append('id', selectedDriver.id)

        try {
            const response = await axiosInstance.post('transport/details', fd)

            if (response.data.success) {
                toast.success(response.data.message)
                setOpenDeleteModal(false)
                setSelectedDriver(null)
                fetchDrivers() // Refresh the list
            } else {
                toast.error(response.data.message)
            }
        } catch (error) {
            console.error('Error deleting driver:', error)
            toast.error('Failed to delete driver')
        }
    }

    // Handle View
    const handleViewDriver = (driver) => {
        setSelectedDriver(driver)
        setOpenViewModal(true)
    }

    async function handleGetDocuments(driver) {
        setDocumentsLoading(true)
        setSelectedDriverForDocs(driver)

        const fd = new FormData()
        fd.append('programType', 'getDocuments')
        fd.append('authToken', authToken)
        fd.append('token', token)
        fd.append('relatedId', driver.id)
        fd.append('filter', 'driver')

        try {
            const response = await axiosInstance.post('transport/details', fd)

            if (response.data.success) {
                setDriverDocuments(response.data.data || [])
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

    // Preview document
    function handlePreviewDocument(doc) {
        const url = `${axiosInstance.defaults.baseURL}${doc.file_path}`
        const extension = doc.file_path.split('.').pop().toLowerCase()
        setPreviewFileUrl(url)
        setPreviewFileType(extension)
        setOpenPreviewModal(true)
    }

    // Add document submit handler
    async function handleAddDocumentSubmit(e) {
        e.preventDefault()

        if (!selectedDriverForDocs) return

        setDocumentSubmitLoading(true)

        const fd = new FormData()
        fd.append('programType', 'renewDriverDocument')
        fd.append('authToken', authToken)
        fd.append('token', token)
        fd.append('driver_id', selectedDriverForDocs.id)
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

                // Reset form
                setDocumentName('')
                setDocumentNumber('')
                setIssueDate('')
                setExpiryDate('')
                setDocumentFile(null)

                // Reload documents
                handleGetDocuments(selectedDriverForDocs)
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

    // Delete document handler
    async function handleDeleteDocument() {
        if (!selectedDocument) return

        setDeleteDocumentLoading(true)

        const fd = new FormData()
        fd.append("programType", "deleteDriverDocument")
        fd.append("authToken", authToken)
        fd.append("token", token)
        fd.append("id", selectedDocument.id)

        try {
            const response = await axiosInstance.post("transport/details", fd)

            if (response.data.success) {
                toast.success(response.data.message)
                setOpenDeleteDocumentModal(false)
                handleGetDocuments(selectedDriverForDocs)
            } else {
                toast.error(response.data.message)
            }
        } catch (error) {
            toast.error("Failed to delete document")
        } finally {
            setDeleteDocumentLoading(false)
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

    // Format date for display
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A'
        return new Date(dateString).toLocaleDateString()
    }

    if (loading) {
        return (
            <PageContainer title="Driver Details">
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                    <Typography>Loading drivers...</Typography>
                </Box>
            </PageContainer>
        )
    }

    return (
        <PageContainer title="Driver Details" description="This is Driver Details page">
            <Breadcrumb
                title="Driver Details"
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
                            placeholder="Search drivers..."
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
                                Add Driver
                            </Button>
                        </Box>
                    </Grid>
                </Box>

                <Grid container spacing={3}>
                    {drivers.length === 0 ? (
                        <Grid item xs={12}>
                            <Stack alignItems="center" justifyContent="center" py={4}>
                                <img src={NoData} alt="No Data" width={250} />
                                <Typography variant="h5" color="text.secondary" mt={2}>
                                    No Drivers Found
                                </Typography>
                            </Stack>
                        </Grid>
                    ) : (
                        drivers.map((driver) => (
                            <Grid item xs={12} key={driver.id}>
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
                                                    <Person sx={{ fontSize: 32, color: "#000" }} />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                                        {driver.driver_name}
                                                    </Typography>
                                                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                                                        <Typography variant="body2" color="textSecondary">
                                                            <Phone sx={{ fontSize: 14, mr: 0.5 }} />
                                                            {driver.phone}
                                                        </Typography>
                                                        <Typography variant="body2" color="textSecondary">
                                                            •
                                                        </Typography>
                                                        <Typography variant="body2" color="textSecondary">
                                                            <Email sx={{ fontSize: 14, mr: 0.5 }} />
                                                            {driver.email}
                                                        </Typography>
                                                    </Stack>
                                                    <Stack direction="row" spacing={2} mt={1} flexWrap="wrap">
                                                        {driver.license_expiry && (
                                                            <Chip
                                                                size="small"
                                                                icon={<Badge />}
                                                                label={`License: ${formatDate(driver.license_expiry)}`}
                                                                color={isDateExpired(driver.license_expiry) ? 'error' : 'success'}
                                                                variant="outlined"
                                                            />
                                                        )}
                                                        {driver.badge_expiry && (
                                                            <Chip
                                                                size="small"
                                                                icon={<Work />}
                                                                label={`Badge: ${formatDate(driver.badge_expiry)}`}
                                                                color={isDateExpired(driver.badge_expiry) ? 'error' : 'success'}
                                                                variant="outlined"
                                                            />
                                                        )}
                                                        {driver.blood_group && (
                                                            <Chip
                                                                size="small"
                                                                icon={<Bloodtype />}
                                                                label={`Blood: ${driver.blood_group}`}
                                                                variant="outlined"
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
                                                    onClick={() => handleViewDriver(driver)}
                                                    sx={buttonStyle}
                                                >
                                                    View
                                                </Button>

                                                <>
                                                    <Box sx={{ width: '1px', height: '24px', bgcolor: 'rgba(0, 0, 0, 0.12)' }} />
                                                    <Button
                                                        variant="text"
                                                        size="small"
                                                        startIcon={<Description />}
                                                        onClick={() => handleGetDocuments(driver)}
                                                        sx={buttonStyle}
                                                    >
                                                        Document
                                                    </Button>
                                                </>

                                                <>
                                                    <Box sx={{ width: '1px', height: '24px', bgcolor: 'rgba(0, 0, 0, 0.12)' }} />
                                                    <Button
                                                        variant="text"
                                                        size="small"
                                                        startIcon={<Edit />}
                                                        onClick={() => handleEditDriver(driver)}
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
                                                            setSelectedDriver(driver)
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

            {/* Add/Edit Driver Modal */}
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
                        {editingId ? 'Edit Driver' : 'Add New Driver'}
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
                                <CustomFormLabel htmlFor="driver-name">Driver Name *</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="driver-name"
                                    value={driverName}
                                    onChange={(e) => setDriverName(e.target.value)}
                                    required
                                    size="small"
                                    placeholder="Enter driver name"
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel htmlFor="phone">Phone Number *</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="phone"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    required
                                    size="small"
                                    placeholder="Enter phone number"
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel htmlFor="email">Email</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    size="small"
                                    placeholder="Enter email address"
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <CustomFormLabel htmlFor="address">Address</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="address"
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    size="small"
                                    placeholder="Enter address"
                                    multiline
                                    rows={2}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel htmlFor="license-number">License Number *</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="license-number"
                                    value={licenseNumber}
                                    onChange={(e) => setLicenseNumber(e.target.value)}
                                    required
                                    size="small"
                                    placeholder="Enter license number"
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel htmlFor="license-expiry">License Expiry *</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="license-expiry"
                                    type="date"
                                    value={licenseExpiry}
                                    onChange={(e) => setLicenseExpiry(e.target.value)}
                                    required
                                    size="small"
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel htmlFor="badge-number">Badge Number</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="badge-number"
                                    value={badgeNumber}
                                    onChange={(e) => setBadgeNumber(e.target.value)}
                                    size="small"
                                    placeholder="Enter badge number"
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel htmlFor="badge-expiry">Badge Expiry</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="badge-expiry"
                                    type="date"
                                    value={badgeExpiry}
                                    onChange={(e) => setBadgeExpiry(e.target.value)}
                                    size="small"
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel htmlFor="dob">Date of Birth</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="dob"
                                    type="date"
                                    value={dateOfBirth}
                                    onChange={(e) => setDateOfBirth(e.target.value)}
                                    size="small"
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel htmlFor="joining-date">Joining Date *</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="joining-date"
                                    type="date"
                                    value={joiningDate}
                                    onChange={(e) => setJoiningDate(e.target.value)}
                                    required
                                    size="small"
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel htmlFor="experience">Experience (Years)</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="experience"
                                    type="number"
                                    value={experienceYears}
                                    onChange={(e) => setExperienceYears(e.target.value)}
                                    size="small"
                                    placeholder="Years of experience"
                                    inputProps={{ min: 0 }}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <CustomFormLabel htmlFor="blood-group">Blood Group</CustomFormLabel>
                                <CustomSelect
                                    fullWidth
                                    value={bloodGroup}
                                    onChange={(e) => setBloodGroup(e.target.value)}
                                    displayEmpty
                                    size="small"
                                >
                                    <MenuItem value="">Select Blood Group</MenuItem>
                                    {bloodGroupOptions.map((group) => (
                                        <MenuItem key={group} value={group}>
                                            {group}
                                        </MenuItem>
                                    ))}
                                </CustomSelect>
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
                                    : (editingId ? "Update Driver" : "Add Driver")}
                            </Button>
                        </Box>
                    </form>
                </Box>
            </Modal>

            {/* View Driver Modal */}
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
                        <Person color="primary" />
                        Driver Details
                    </Typography>

                    {selectedDriver && (
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Driver Name</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedDriver.driver_name || 'N/A'}
                                </Typography>
                            </Grid>

                           

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Phone Number</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedDriver.phone || 'N/A'}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Email</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedDriver.email || 'N/A'}
                                </Typography>
                            </Grid>

                            <Grid item xs={12}>
                                <Typography variant="subtitle2" color="text.secondary">Address</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedDriver.address || 'N/A'}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">License Number</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedDriver.license_number || 'N/A'}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">License Expiry</Typography>
                                <Box display="flex" alignItems="center" gap={1}>
                                    <Typography variant="body1" fontWeight={500}>
                                        {formatDate(selectedDriver.license_expiry)}
                                    </Typography>
                                    {selectedDriver.license_expiry && (
                                        <Chip
                                            size="small"
                                            label={isDateExpired(selectedDriver.license_expiry) ? 'Expired' : 'Active'}
                                            color={isDateExpired(selectedDriver.license_expiry) ? 'error' : 'success'}
                                        />
                                    )}
                                </Box>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Badge Number</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedDriver.badge_number || 'N/A'}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Badge Expiry</Typography>
                                <Box display="flex" alignItems="center" gap={1}>
                                    <Typography variant="body1" fontWeight={500}>
                                        {formatDate(selectedDriver.badge_expiry)}
                                    </Typography>
                                    {selectedDriver.badge_expiry && (
                                        <Chip
                                            size="small"
                                            label={isDateExpired(selectedDriver.badge_expiry) ? 'Expired' : 'Active'}
                                            color={isDateExpired(selectedDriver.badge_expiry) ? 'error' : 'success'}
                                        />
                                    )}
                                </Box>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Date of Birth</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {formatDate(selectedDriver.date_of_birth)}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Joining Date</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {formatDate(selectedDriver.joining_date)}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Experience</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedDriver.experience_years ? `${selectedDriver.experience_years} years` : 'N/A'}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Blood Group</Typography>
                                <Typography variant="body1" fontWeight={500} gutterBottom>
                                    {selectedDriver.blood_group || 'N/A'}
                                </Typography>
                            </Grid>

                            {selectedDriver.vehicle_number && (
                                <Grid item xs={12}>
                                    <Typography variant="subtitle2" color="text.secondary">Assigned Vehicle</Typography>
                                    <Typography variant="body1" fontWeight={500}>
                                        {selectedDriver.vehicle_number} ({selectedDriver.vehicle_type})
                                    </Typography>
                                </Grid>
                            )}

                            <Grid item xs={12}>
                                <Typography variant="subtitle2" color="text.secondary">Status</Typography>
                                <Chip
                                    size="small"
                                    label={selectedDriver.status === 1 ? 'Active' : 'Inactive'}
                                    color={selectedDriver.status === 1 ? 'success' : 'default'}
                                />
                            </Grid>

                            {selectedDriver.created_at && (
                                <Grid item xs={12}>
                                    <Typography variant="subtitle2" color="text.secondary">Added On</Typography>
                                    <Typography variant="body2">
                                        {new Date(selectedDriver.created_at).toLocaleDateString()}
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
                        Delete Driver
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Are you sure you want to delete driver "{selectedDriver?.driver_name}"?
                        This action cannot be undone.
                    </Typography>

                    <Stack mt={3} direction={{ xs: 'column', sm: 'row' }} gap={2} justifyContent="flex-end">
                        <Button
                            onClick={() => {
                                setOpenDeleteModal(false)
                                setSelectedDriver(null)
                            }}
                            variant="outlined"
                            fullWidth={false}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleDeleteDriver}
                            variant="contained"
                            color="error"
                            startIcon={<Delete />}
                        >
                            Delete
                        </Button>
                    </Stack>
                </Box>
            </Modal>

            {/* Driver Documents Modal */}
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
                            Driver Documents — {selectedDriverForDocs?.driver_name}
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
                    ) : driverDocuments.length === 0 ? (
                        <Typography sx={{textAlign:"center"}}>No documents found</Typography>
                    ) : (
                        <Stack spacing={2}>
                            {driverDocuments.map((doc) => (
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
                            ))}
                        </Stack>
                    )}

                    <Box mt={3} textAlign="right">
                        <Button variant="contained" onClick={() => setOpenDocumentsModal(false)}>
                            Close
                        </Button>
                    </Box>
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
                        Add Driver Document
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
                        <Typography variant="h6">Document Preview</Typography>
                        <Button onClick={() => setOpenPreviewModal(false)}>Close</Button>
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
                                alt="Document Preview"
                            />
                        )}
                        {previewFileType === 'pdf' && (
                            <iframe
                                src={previewFileUrl}
                                width="100%"
                                height="100%"
                                style={{ border: 'none' }}
                                title="PDF Preview"
                            />
                        )}
                    </Box>
                </Box>
            </Modal>

            {/* Delete Document Confirmation Modal */}
            <Modal open={openDeleteDocumentModal} onClose={() => setOpenDeleteDocumentModal(false)}>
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
                    <Typography variant="h6">Delete Document</Typography>
                    <Typography mt={1}>Are you sure you want to delete this document?</Typography>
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
        </PageContainer>
    )
}

export default Driver