import React, { useEffect, useState } from 'react'
import PageContainer from '../../components/container/PageContainer'
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb'
import {
    Box,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Grid,
    Button,
    Checkbox,
    Typography,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    TableContainer,
    Paper,
    Skeleton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions
} from '@mui/material'

import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png'
import { axiosInstance } from '../../api/apiInstance'
import NoData from "src/assets/NoData.jpg"
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router'

const StudentPromotion = () => {
    const navigate = useNavigate();


    const [classes, setClasses] = useState([])
    const [sections, setSections] = useState([])

    const [selectedClass, setSelectedClass] = useState('')
    const [selectedSection, setSelectedSection] = useState('')

    const [students, setStudents] = useState([])
    const [loadingStudents, setLoadingStudents] = useState(false)
    const [selectedStudents, setSelectedStudents] = useState([])

    const [openPromoteModal, setOpenPromoteModal] = useState(false)

    const [branches, setBranches] = useState([])
    const [sessions, setSessions] = useState([])

    const [promoteBranch, setPromoteBranch] = useState('')
    const [promoteSession, setPromoteSession] = useState('')
    const [promoteClass, setPromoteClass] = useState('')
    const [promoteSection, setPromoteSection] = useState('')
    const [promoteSections, setPromoteSections] = useState([])

    useEffect(() => {
        fetchClass()

        fetchBranches()

        fetchSession()
    }, [])

    useEffect(() => {
        if (promoteClass) {
            fetchPromoteSection(promoteClass)
        } else {
            setPromoteSections([])
            setPromoteSection('')
        }
    }, [promoteClass])

    useEffect(() => {
        if (selectedClass) {
            fetchSection(selectedClass)
        }
    }, [selectedClass])

    useEffect(() => {
        if (selectedClass) {
            fetchStudents(selectedClass, selectedSection)
        }
    }, [selectedClass, selectedSection])

    async function fetchClass() {

        const fd = new FormData()

        fd.append('programType', 'getMultipleClassDetailsOnChangeOfBranch')
        fd.append('branch[]', localStorage.getItem('currentBranchId') || '')
        fd.append('authToken', localStorage.getItem('authToken') || '')
        fd.append('token', localStorage.getItem('token') || '')

        try {

            const response = await axiosInstance.post(
                'multiple/getMultipleDetails',
                fd
            )

            setClasses(response.data.data || [])

        } catch (error) {
            console.error(error)
        }
    }

    async function fetchSection(classId) {

        const fd = new FormData()

        fd.append('programType', 'getMultipleSectionDetailsOnChangeOfBranch')
        fd.append('branch[]', localStorage.getItem('currentBranchId') || '')
        fd.append('class[]', classId)
        fd.append('authToken', localStorage.getItem('authToken') || '')
        fd.append('token', localStorage.getItem('token') || '')

        try {

            const response = await axiosInstance.post(
                'multiple/getMultipleDetails',
                fd
            )

            setSections(response.data.data || [])

        } catch (error) {
            console.error(error)
        }
    }


    async function fetchPromoteSection(classId) {

        const fd = new FormData()

        fd.append('programType', 'getMultipleSectionDetailsOnChangeOfBranch')
        fd.append('branch[]', promoteBranch || localStorage.getItem('currentBranchId') || '')
        fd.append('class[]', classId)
        fd.append('authToken', localStorage.getItem('authToken') || '')
        fd.append('token', localStorage.getItem('token') || '')

        try {

            const response = await axiosInstance.post(
                'multiple/getMultipleDetails',
                fd
            )

            setPromoteSections(response.data.data || [])

        } catch (error) {
            console.error(error)
        }
    }



    async function fetchStudents(classId, sectionId) {

        const fd = new FormData()
        fd.append('programType', 'getFeeAllocationDetails')
        fd.append('branch[]', localStorage.getItem('currentBranchId') || '')
        fd.append('class[]', classId)
        if (sectionId) {
            fd.append('section[]', sectionId)
        }
        fd.append('session', localStorage.getItem('sessionId') || '')
        fd.append('authToken', localStorage.getItem('authToken') || '')
        fd.append('token', localStorage.getItem('token') || '')

        try {

            setLoadingStudents(true)

            const response = await axiosInstance.post(
                'studentAccounting/feeAllocation',
                fd
            )

            console.log("stu", response)

            if (response?.data?.success) {
                setStudents(response.data.data || [])
            }

        } catch (error) {
            console.error(error)
        } finally {
            setLoadingStudents(false)
        }
    }

    function isFeeCleared(student) {

        const allocated = parseFloat(student.totalAllocatedFees || 0)
        const paid = parseFloat(student.totalPaidFees || 0)

        return allocated - paid === 0
    }
    function handleSelectStudent(student) {

        if (student.isPromoted === "1") return;

        const id = student.student_id

        setSelectedStudents((prev) => {
            if (prev.includes(id)) {
                return prev.filter((sid) => sid !== id)
            } else {
                return [...prev, id]
            }
        })
    }

    function handleSelectAll() {

        const allStudents = students
            .filter((s) => s.isPromoted !== "1")
            .map((s) => s.student_id)

        if (selectedStudents.length === allStudents.length) {
            setSelectedStudents([])
        } else {
            setSelectedStudents(allStudents)
        }
    }

    async function fetchBranches() {
        const fd = new FormData()

        fd.append('programType', 'getBranchDetailsAll')

        fd.append('authToken', localStorage.getItem('authToken') || '')
        fd.append('token', localStorage.getItem('token') || '')

        try {
            const response = await axiosInstance.post(
                'branch/branchCurl',
                fd
            )

            console.log('Branches', response)

            setBranches(response.data.data || [])


        } catch (error) {
            console.error('Error fetching branches:', error)
        }
    }

    async function fetchSession() {
        const fd = new FormData()

        fd.append('programType', 'getSessionDetailsForSelect')

        fd.append('authToken', localStorage.getItem('authToken') || '')
        fd.append('token', localStorage.getItem('token') || '')

        try {
            const response = await axiosInstance.post(
                'settings/sessionSettingsCurl',
                fd
            )

            console.log('Sessions', response)
            setSessions(response.data.data || [])


        } catch (error) {
            console.error('Error fetching sessions:', error)
        }
    }

    async function handlePromote() {

        const fd = new FormData()

        fd.append("programType", "promoteStudents")

        fd.append("branch", promoteBranch)
        fd.append("session", promoteSession)
        fd.append("class", promoteClass)
        fd.append("section", promoteSection)

        fd.append("authToken", localStorage.getItem("authToken") || "")
        fd.append("token", localStorage.getItem("token") || "")

        selectedStudents.forEach((id) => {
            fd.append("student_ids[]", id)
        })

        fd.entries().forEach(([key, value]) => {
            console.log(`${key}: ${value}`)
        })

        try {

            const response = await axiosInstance.post(
                "admission/transfer",
                fd
            )

            // console.log("Promote Response", response)

            if (response?.data?.success) {

                toast.success(response.data.message)

                setOpenPromoteModal(false)
                setSelectedStudents([])

                fetchStudents(selectedClass, selectedSection)
            }
            else {

                if (response?.data?.errors?.length) {
                    response.data.errors.forEach((err) => {
                        toast.error(err)
                    })
                } else {
                    toast.error(response?.data?.message || "Promotion failed")
                }

            }

        } catch (error) {

            console.error("Promote error", error)

        }
    }

    return (

        <PageContainer title="Student Promotion">

            <Breadcrumb
                title="Student Promotion"
                subtitle={localStorage.getItem('currentBranchName') || ''}
            >
                <Box>
                    <img src={breadcrumbImg} width="165px" alt="breadcrumb" />
                </Box>
            </Breadcrumb>

            <Box mt={3}>

                {/* Filters */}

                {/* Header Actions */}

                <Grid container spacing={3} alignItems="center" justifyContent="space-between">

                    <Grid item>

                    </Grid>

                    <Grid item>
                        <Button
                            variant="outlined"
                            color="primary"
                            onClick={() => navigate('/promotion-history')}
                        >
                            Promotion History
                        </Button>
                    </Grid>

                </Grid>

                <Box mt={3} />

                {/* Filters */}

                <Grid container spacing={3}>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Class</InputLabel>
                            <Select
                                value={selectedClass}
                                label="Class"
                                onChange={(e) => {
                                    setSelectedClass(e.target.value)
                                    setSelectedSection('')
                                }}
                            >
                                {classes.map((cls) => (
                                    <MenuItem key={cls.key} value={cls.key}>
                                        {cls.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Section</InputLabel>
                            <Select
                                value={selectedSection}
                                label="Section"
                                onChange={(e) => setSelectedSection(e.target.value)}
                            >
                                {sections.map((sec) => (
                                    <MenuItem key={sec.key} value={sec.key}>
                                        {sec.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>

                </Grid>



                {selectedStudents.length > 0 && (
                    <Box mt={2}>
                        <Button
                            variant="contained"
                            color="success"
                            onClick={() => setOpenPromoteModal(true)}
                        >
                            Promote Selected ({selectedStudents.length})
                        </Button>
                    </Box>
                )}

                {/* Select All Button */}

                <Box mt={3}>
                    <Button
                        variant="contained"
                        size="small"
                        onClick={handleSelectAll}
                    >
                        {selectedStudents.length === students.length
                            ? "Unselect All"
                            : "Select All"}
                    </Button>
                </Box>

                {/* Table */}

                <Box mt={3}>

                    {loadingStudents ? (

                        <Skeleton variant="rectangular" height={200} />

                    ) : students.length === 0 ? (

                        <Box textAlign="center" mt={4}>
                            <img src={NoData} width={300} alt="No Data" />
                            <Typography>No Students Found</Typography>
                        </Box>

                    ) : (

                        <TableContainer component={Paper}>

                            <Table>

                                <TableHead>

                                    <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                                        <TableCell>Select</TableCell>
                                        <TableCell>Student Name</TableCell>
                                        <TableCell>Roll Number</TableCell>
                                        <TableCell>Father Name</TableCell>
                                        <TableCell>Class</TableCell>
                                        <TableCell>Total Fees</TableCell>
                                        <TableCell>Paid Fees</TableCell>
                                        <TableCell>Pending Fees</TableCell>
                                    </TableRow>

                                </TableHead>

                                <TableBody>

                                    {students.map((student) => {

                                        const allocated = parseFloat(student.totalAllocatedFees || 0)
                                        const paid = parseFloat(student.totalPaidFees || 0)
                                        const pending = allocated - paid

                                        return (

                                            <TableRow key={student.student_id} hover>

                                                <TableCell>

                                                    <Checkbox
                                                        checked={selectedStudents.includes(student.student_id)}
                                                        onChange={() => handleSelectStudent(student)}
                                                        disabled={student.isPromoted === "1"}
                                                    />

                                                </TableCell>

                                                <TableCell>
                                                    <Typography
                                                        sx={{
                                                            cursor: "pointer",
                                                            color: "primary.main",
                                                            fontWeight: 600,
                                                            "&:hover": {
                                                                textDecoration: "underline"
                                                            }
                                                        }}
                                                        onClick={() =>
                                                            navigate(
                                                                `/admission/student-profile/basic-details/${student.student_id}/${student.enrollId}`
                                                            )
                                                        }
                                                    >
                                                        {student.studentName}
                                                    </Typography>
                                                </TableCell>

                                                <TableCell>{student.roll}</TableCell>

                                                <TableCell>{student.father_name}</TableCell>

                                                <TableCell>
                                                    {student.className} - {student.sectionName}
                                                </TableCell>

                                                <TableCell>₹{allocated}</TableCell>

                                                <TableCell>₹{paid}</TableCell>

                                                <TableCell>

                                                    {pending === 0 ? (
                                                        <Typography color="success.main">
                                                            Cleared
                                                        </Typography>
                                                    ) : (
                                                        <Typography color="error">
                                                            ₹{pending}
                                                        </Typography>
                                                    )}

                                                </TableCell>

                                            </TableRow>

                                        )
                                    })}

                                </TableBody>

                            </Table>

                        </TableContainer>

                    )}

                </Box>

            </Box>

            <Dialog
                open={openPromoteModal}
                onClose={() => setOpenPromoteModal(false)}
                maxWidth="sm"
                fullWidth
            >

                <DialogTitle>Promote Students</DialogTitle>

                <DialogContent>

                    <Grid container spacing={2} mt={1}>

                        {/* Branch */}

                        <Grid item xs={12}>
                            <FormControl fullWidth>
                                <InputLabel>Branch</InputLabel>
                                <Select
                                    value={promoteBranch}
                                    label="Branch"
                                    onChange={(e) => setPromoteBranch(e.target.value)}
                                >
                                    {branches.map((b) => (
                                        <MenuItem key={b.id} value={b.id}>
                                            {b.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>

                        {/* Session */}

                        <Grid item xs={12}>
                            <FormControl fullWidth>
                                <InputLabel>Session</InputLabel>
                                <Select
                                    value={promoteSession}
                                    label="Session"
                                    onChange={(e) => setPromoteSession(e.target.value)}
                                >
                                    {sessions.map((s) => (
                                        <MenuItem key={s.id} value={s.id}>
                                            {s.school_year}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>

                        {/* Class */}

                        <Grid item xs={12}>
                            <FormControl fullWidth>
                                <InputLabel>Class</InputLabel>
                                <Select
                                    value={promoteClass}
                                    label="Class"
                                    onChange={(e) => {
                                        setPromoteClass(e.target.value)
                                        setPromoteSection('')
                                    }}
                                >
                                    {classes.map((cls) => (
                                        <MenuItem key={cls.key} value={cls.key}>
                                            {cls.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>

                        {/* Section */}

                        <Grid item xs={12}>
                            <FormControl fullWidth>
                                <InputLabel>Section</InputLabel>
                                <Select
                                    value={promoteSection}
                                    label="Section"
                                    disabled={!promoteClass}
                                    onChange={(e) => setPromoteSection(e.target.value)}
                                >
                                    {promoteSections.map((sec) => (
                                        <MenuItem key={sec.key} value={sec.key}>
                                            {sec.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>

                    </Grid>

                </DialogContent>

                <DialogActions>

                    <Button onClick={() => setOpenPromoteModal(false)}>
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        color="success"
                        onClick={handlePromote}
                    >
                        Promote
                    </Button>

                </DialogActions>

            </Dialog>

        </PageContainer>

    )
}

export default StudentPromotion