import React, { useEffect, useState } from 'react'
import PageContainer from '../../components/container/PageContainer'
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb'
import {
    Box,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
} from '@mui/material'
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png'
import { axiosInstance } from '../../api/apiInstance'
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Checkbox,
} from '@mui/material'
import { Button } from '@mui/material'
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from '@mui/material'
import toast from 'react-hot-toast'

const SectionChange = () => {
    const [classes, setClasses] = useState([])
    const [sections, setSections] = useState([])

    const [selectedClass, setSelectedClass] = useState('')
    const [selectedSection, setSelectedSection] = useState('')
    const [students, setStudents] = useState([])
    const [selectedStudents, setSelectedStudents] = useState([])
    const [openModal, setOpenModal] = useState(false)
    const [targetSection, setTargetSection] = useState('')

    useEffect(() => {
        fetchClass()
    }, [])

    // ✅ Fetch Classes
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

            console.log('Class API response', response)

            setClasses(response?.data?.data || [])
        } catch (error) {
            console.error(error)
        }
    }

    // ✅ Fetch Sections based on class
    async function fetchSection(classId) {
        if (!classId) return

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

            console.log('Section API response', response)

            setSections(response?.data?.data || [])
        } catch (error) {
            console.error(error)
        }
    }

    async function fetchStudents(classId, sectionId = '') {
        if (!classId) return

        const fd = new FormData()

        fd.append('programType', 'getStudentDetailsForExcel')
        fd.append('branch', localStorage.getItem('currentBranchId') || '')
        fd.append('authToken', localStorage.getItem('authToken') || '')
        fd.append('token', localStorage.getItem('token') || '')
        fd.append('class', classId)

        if (sectionId) {
            fd.append('section', sectionId)
        }

        try {
            const response = await axiosInstance.post(
                'admission/createAddmissionMain',
                fd
            )

            console.log('Student API response', response)

            setStudents(response?.data?.data || [])
        } catch (error) {
            console.error(error)
        }
    }

    const handleCheckboxChange = (id) => {
        setSelectedStudents((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id]
        )
    }

    // ✅ Handle Class Change
    const handleClassChange = (e) => {
        const value = e.target.value
        setSelectedClass(value)

        setSelectedSection('')
        setSections([])
        setStudents([])            // ✅ clear previous students
        setSelectedStudents([])    // ✅ clear selection

        fetchSection(value)
        fetchStudents(value)
    }

    const handleSectionChange = (e) => {
        const value = e.target.value
        setSelectedSection(value)

        // ✅ call student API (class + section)
        fetchStudents(selectedClass, value)
    }

    async function handleChangeSection() {
        if (!targetSection || selectedStudents.length === 0) return

        const fd = new FormData()

        fd.append('programType', 'transferSection')
        fd.append('branch[]', localStorage.getItem('currentBranchId') || '')
        fd.append('authToken', localStorage.getItem('authToken') || '')
        fd.append('token', localStorage.getItem('token') || '')

        // ✅ target section
        fd.append('toTransferSection', targetSection)

        // ✅ append each student
        selectedStudents.forEach((id) => {
            fd.append('enroll_ids[]', id)
        })

        try {
            const response = await axiosInstance.post(
                'admission/createAddmissionMain',
                fd
            )

            console.log('change response', response)

            if (response.data.success) {
                toast.success(response.data.message || 'Section changed successfully')
                // ✅ reset after success
                setOpenModal(false)
                setTargetSection('')
                setSelectedStudents([])

                // refresh list
                fetchStudents(selectedClass, selectedSection)
            } else {
                toast.error('Failed to change section:', response.data.message || 'Unknown error')
            }



        } catch (error) {
            console.error(error)
        }
    }

    const isAllSelected =
        students.length > 0 && selectedStudents.length === students.length

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            const allIds = students.map((s) => s.Register_No)
            setSelectedStudents(allIds)
        } else {
            setSelectedStudents([])
        }
    }



    return (
        <PageContainer title="Section Change" description="Section Change page">
            <Breadcrumb
                title="Section Change"
                subtitle={localStorage.getItem('currentBranchName') || ''}
            >
                <Box>
                    <img src={breadcrumbImg} alt="breadcrumb" width={'165px'} />
                </Box>
            </Breadcrumb>

            <Box mt={3} display="flex" gap={2} alignItems="center">

                {/* ✅ Select Class */}
                <FormControl sx={{ minWidth: 250 }}>
                    <InputLabel>Select Class</InputLabel>
                    <Select
                        value={selectedClass}
                        label="Select Class"
                        onChange={handleClassChange}
                    >
                        {classes.map((cls) => (
                            <MenuItem key={cls.key} value={cls.key}>
                                {cls.label}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                {/* ✅ Select Section */}
                <FormControl sx={{ minWidth: 250 }} disabled={!selectedClass}>
                    <InputLabel>Select Section (Optional)</InputLabel>
                    <Select
                        value={selectedSection}
                        label="Select Section (Optional)"
                        onChange={handleSectionChange}
                    >
                        {sections.map((sec) => (
                            <MenuItem key={sec.key} value={sec.key}>
                                {sec.label}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                {/* ✅ Button */}
                <Button
                    variant="contained"
                    onClick={() => setOpenModal(true)}
                    disabled={selectedStudents.length === 0}
                    sx={{ height: 56 }}
                >
                    Change Section
                </Button>

            </Box>
            {selectedClass && (
                <Box mt={4}>
                    <Box mb={2} display="flex" justifyContent="space-between">

                        {/* ✅ Select All Button */}
                        <Button
                            variant="outlined"
                            onClick={() => {
                                if (isAllSelected) {
                                    setSelectedStudents([])
                                } else {
                                    const allIds = students.map((s) => s.Register_No)
                                    setSelectedStudents(allIds)
                                }
                            }}
                            disabled={students.length === 0}
                        >
                            {isAllSelected ? 'Unselect All' : 'Select All'}
                        </Button>

                    </Box>
                    <TableContainer component={Paper}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ width: 80 }}></TableCell>
                                    <TableCell><b>Name</b></TableCell>
                                    <TableCell><b>Register No</b></TableCell>
                                    <TableCell><b>Class</b></TableCell>
                                    <TableCell><b>Section</b></TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {students.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} align="center">
                                            No students found
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    students.map((student) => {
                                        const fullName = `${student.First_Name || ''} ${student.Last_Name || ''}`

                                        return (
                                            <TableRow key={student.Register_No}>
                                                <TableCell sx={{ width: 80 }}>
                                                    <Checkbox
                                                        checked={selectedStudents.includes(student.Register_No)}
                                                        onChange={() => handleCheckboxChange(student.Register_No)}
                                                    />
                                                </TableCell>

                                                <TableCell>{fullName}</TableCell>
                                                <TableCell>{student.Register_No}</TableCell>
                                                <TableCell>{student.Class_Name}</TableCell>
                                                <TableCell>{student.Section_Name}</TableCell>
                                            </TableRow>
                                        )
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            )}

            <Dialog open={openModal} onClose={() => setOpenModal(false)} fullWidth>
                <DialogTitle>Change Section</DialogTitle>

                <DialogContent>
                    <FormControl fullWidth sx={{ mt: 2 }}>
                        <InputLabel>Select New Section</InputLabel>
                        <Select
                            value={targetSection}
                            label="Select New Section"
                            onChange={(e) => setTargetSection(e.target.value)}
                        >
                            {sections.map((sec) => (
                                <MenuItem key={sec.key} value={sec.key}>
                                    {sec.label}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setOpenModal(false)}>Cancel</Button>
                    <Button
                        variant="contained"
                        onClick={handleChangeSection}
                        disabled={!targetSection}
                    >
                        Continue
                    </Button>
                </DialogActions>
            </Dialog>
        </PageContainer>
    )
}

export default SectionChange