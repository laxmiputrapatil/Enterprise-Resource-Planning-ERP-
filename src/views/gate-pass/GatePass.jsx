import React, { useEffect, useState } from 'react'
import PageContainer from '../../components/container/PageContainer'
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb'
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import { axiosInstance } from '../../api/apiInstance';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Avatar,
    Chip,
    Stack,
    Button,
    Modal,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
} from '@mui/material';
import { Tabs, Tab } from '@mui/material';
import ReactSelect from "react-select";
import toast from 'react-hot-toast';
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";

import CircularProgress from "@mui/material/CircularProgress";
import TableContainer from "@mui/material/TableContainer";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import { hitApi } from '../../api/apiCall';
import accessDenied from "src/assets/access-denied.png";


const GatePass = () => {

    const [gatePassList, setGatePassList] = useState([]);
    const [issueModal, setIssueModal] = useState(false);

    const [classList, setClassList] = useState([]);
    const [sectionList, setSectionList] = useState([]);
    const [studentList, setStudentList] = useState([]);

    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);

    const [selectedClass, setSelectedClass] = useState('');
    const [selectedSection, setSelectedSection] = useState('');
    const [selectedStudent, setSelectedStudent] = useState('');

    const [reason, setReason] = useState('');
    const [receiverName, setReceiverName] = useState('');
    const [receiverPhone, setReceiverPhone] = useState('');
    const [expectedReturn, setExpectedReturn] = useState('');
    const [receiverRelation, setReceiverRelation] = useState('');
    const [tabValue, setTabValue] = useState(0);
    const [notReturnedList, setNotReturnedList] = useState([]);
    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteId, setDeleteId] = useState(null);

    const [tableLoading, setTableLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(null);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [access, setAccess] = useState({});

    const mId = 23; // You may need to adjust this based on your menu structure
    const sId = 1;

    useEffect(() => {
        async function getAccessDetails() {
            const fd = new FormData();
            fd.append('subMenu', sId);
            fd.append('menuId', mId);

            const res = await hitApi('permission/permission', 'getAccessDetails', fd);
            // console.log("access details", res);

            if (res.success && res.data.length > 0) {
                setAccess(res.data[0]);
            } else {
                setAccess({});
            }
        }
        getAccessDetails();
    }, []);

    useEffect(() => {

        fetchList();
        fetchClass();

        fetchStudentList();
        fetchNotReturnedList();
    }, []);






    async function fetchList() {
        setTableLoading(true);
        try {
            const fd = new FormData();
            fd.append('programType', 'getGatepassList');
            fd.append('authToken', localStorage.getItem('authToken') || '');
            fd.append('token', localStorage.getItem('token') || '');
            fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
            fd.append('session', localStorage.getItem('sessionId') || '');

            const response = await axiosInstance.post('gate_pass/details', fd);

            if (response?.data?.success) {
                setGatePassList(response.data.data.data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setTableLoading(false);
        }
    }

    async function fetchClass() {
        const fd = new FormData();
        fd.append('programType', 'getClassDetailsOnChangeOfBranch');
        fd.append('authToken', localStorage.getItem('authToken') || '');
        fd.append('token', localStorage.getItem('token') || '');
        fd.append('branch', localStorage.getItem('currentBranchId') || '');
        fd.append('session', localStorage.getItem('sessionId') || '');

        try {
            const response = await axiosInstance.post('academic/classCurl', fd);
            if (response.data.success) {
                setClassList(response.data.data);
            }
        } catch (error) {
            console.error(error);
        }
    }


    async function fetchSectionList(classId) {
        const fd = new FormData();
        fd.append('programType', 'getMultipleSectionDetailsOnChangeOfBranch');
        fd.append('authToken', localStorage.getItem('authToken') || '');
        fd.append('token', localStorage.getItem('token') || '');
        fd.append('branch[]', localStorage.getItem('currentBranchId') || '');
        fd.append('class[]', classId);
        fd.append('session', localStorage.getItem('sessionId') || '');

        try {
            const response = await axiosInstance.post('multiple/getMultipleDetails', fd);
            if (response.data.success) {
                setSectionList(response.data.data);
            }
        } catch (error) {
            console.error(error);
        }
    }

    async function fetchStudentList(classId, sectionId) {
        const fd = new FormData();
        fd.append('programType', 'getStudentDetailsFromMultipleSelectOfClassAndSection');
        fd.append('authToken', localStorage.getItem('authToken') || '');
        fd.append('class[]', classId);
        fd.append('section[]', sectionId);
        fd.append('token', localStorage.getItem('token') || '');
        fd.append('branch[]', localStorage.getItem('currentBranchId') || '');
        fd.append('session', localStorage.getItem('sessionId') || '');

        try {
            const response = await axiosInstance.post('multiple/getMultipleDetails', fd);
            console.log('students', response)
            if (response.data.success) {
                setStudentList(response.data.data);
            }
        } catch (error) {
            console.error(error);
        }
    }


    async function handleGetGatePassOTP() {

        if (!selectedStudent || !reason || !receiverName || !receiverPhone || !expectedReturn) {
            toast.error("Please fill all required fields");
            return;
        }

        const fd = new FormData();

        fd.append('programType', 'sendGatepassOtp');
        fd.append('authToken', localStorage.getItem('authToken') || '');
        fd.append('token', localStorage.getItem('token') || '');
        fd.append('branch', localStorage.getItem('currentBranchId') || '');
        fd.append('session', localStorage.getItem('sessionId') || '');
        fd.append('student_id', selectedStudent);

        try {

            setSubmitLoading(true);

            const response = await axiosInstance.post('gate_pass/details', fd);

            console.log('OTP Response', response);

            if (response?.data?.success) {
                toast.success(response.data.message);
                setOtpSent(true);
            }

        } catch (error) {
            console.error(error);
        } finally {
            setSubmitLoading(false);
        }
    }

    async function handleAddPass() {
        if (!selectedStudent || !reason || !receiverName || !receiverPhone || !expectedReturn) {
            toast.error("Please fill all required fields");
            return;
        }
        setSubmitLoading(true);
        const fd = new FormData();
        fd.append('programType', 'issueGatepass');
        fd.append('authToken', localStorage.getItem('authToken') || '');
        fd.append('token', localStorage.getItem('token') || '');
        fd.append('branch_id', localStorage.getItem('currentBranchId') || '');
        fd.append('session', localStorage.getItem('sessionId') || '');

        fd.append("otp", otp);

        fd.append('student_id', selectedStudent);
        fd.append('class_id', selectedClass);
        fd.append('section_id', selectedSection);
        fd.append('reason', reason);
        fd.append('receiver_name', receiverName);
        fd.append('receiver_phone', receiverPhone);
        fd.append('receiver_relation', receiverRelation);
        fd.append('expected_return', expectedReturn);

        fd.entries().forEach(([key, value]) => {
            console.log(`${key}: ${value}`);
        });

        try {
            const response = await axiosInstance.post('gate_pass/details', fd);

            console.log('Issue Gate Pass Response', response);

            if (response.data.success) {
                toast.success(response.data.message || "Gate Pass Issued Successfully");

                // Refresh gate pass list
                fetchList();

                // Reset form
                resetForm();

                // Close modal
                setIssueModal(false);
            } else {
                toast.error(response.data.message || "Something went wrong");
            }

        } catch (error) {
            console.error(error);
        } finally {
            setSubmitLoading(false);
        }
    }

    function resetForm() {

        setSelectedClass('');
        setSelectedSection('');
        setSelectedStudent('');
        setReason('');
        setReceiverName('');
        setReceiverPhone('');
        setExpectedReturn('');
        setSectionList([]);
        setStudentList([]);
        setReceiverRelation('');
        setOtp("");
        setOtpSent(false);
    }

    async function markAsReturned(id) {
        setActionLoading(id);
        try {
            const fd = new FormData();
            fd.append('programType', 'markStudentReturn');
            fd.append('authToken', localStorage.getItem('authToken') || '');
            fd.append('token', localStorage.getItem('token') || '');
            fd.append('id', id);

            const response = await axiosInstance.post('gate_pass/details', fd);

            if (response.data.success) {
                toast.success("Marked as Returned Successfully");
                fetchList();
                fetchNotReturnedList();
            }
        } catch (error) {
            console.error(error);
        } finally {
            setActionLoading(null);
        }
    }

    function formatDateTime(dateString) {
        if (!dateString) return "—";

        const date = new Date(dateString.replace(" ", "T"));

        return date.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
    }

    async function fetchNotReturnedList() {
        const fd = new FormData();
        fd.append('programType', 'getNotReturnedGatepassList');
        fd.append('authToken', localStorage.getItem('authToken') || '');
        fd.append('token', localStorage.getItem('token') || '');
        fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

        try {
            const response = await axiosInstance.post('gate_pass/details', fd);

            if (response.data.success) {
                setNotReturnedList(response.data.data);
            }

        } catch (error) {
            console.error(error);
        }
    }

    async function handleDeletePass(id) {
        setActionLoading(id);
        try {
            const fd = new FormData();
            fd.append('programType', 'deleteGatepass');
            fd.append('authToken', localStorage.getItem('authToken') || '');
            fd.append('token', localStorage.getItem('token') || '');
            fd.append('id', id);

            const response = await axiosInstance.post('gate_pass/details', fd);

            if (response.data.success) {
                toast.success(response.data.message || "Deleted Successfully");
                fetchList();
                fetchNotReturnedList();
                setDeleteModal(false);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setActionLoading(null);
        }
    }
    const studentOptions = studentList.map((stu) => ({
        value: stu.key || stu.id,
        label: `${stu.label || stu.first_name} (${stu.rollNo || stu.roll})`
    }));

    const selectStyles = {
        control: (base, state) => ({
            ...base,
            minHeight: 40,
            borderRadius: 8,
            borderColor: state.isFocused ? "#000" : "#000",
            boxShadow: state.isFocused ? "0 0 0 1px #000" : "none",
            "&:hover": {
                borderColor: "#000",
            },
        }),
        menu: (base) => ({
            ...base,
            borderRadius: 8,
            overflow: "hidden",
        }),
        option: (base, state) => ({
            ...base,
            backgroundColor: state.isFocused ? "#e3f2fd" : "white",
            color: "#333",
            padding: 10,
        }),
    };

    if (access?.is_view === "0") {
        return (
            <PageContainer title="Gate Pass">
                <Stack alignItems="center" justifyContent="center" mt={6}>
                    <img src={accessDenied} alt="Access Denied" width={200} />
                    <Typography variant="h4" color="error">
                        Access Denied
                    </Typography>
                </Stack>
            </PageContainer>
        );
    }

    return (
        <PageContainer title="Gate Pass" description="This is Gate Pass page">
            <Breadcrumb title="Gate Pass" subtitle={localStorage.getItem('currentBranchName') || ''}>
                <Box>
                    <img src={breadcrumbImg} alt="breadcrumb" width={'165px'} />
                </Box>
            </Breadcrumb>



            <Card>
                <CardContent>

                    <Box display="flex" justifyContent="flex-end" mb={2}>
                        {access?.is_add === "1" && (
                            <Button
                                variant="contained"
                                onClick={() => setIssueModal(true)}
                            >
                                Issue Gate Pass
                            </Button>
                        )}
                    </Box>

                    <Tabs
                        value={tabValue}
                        onChange={(e, newValue) => setTabValue(newValue)}
                        sx={{ mb: 2 }}
                    >
                        <Tab label="All Gate Passes" />
                        <Tab label="Not Returned" />
                    </Tabs>
                    <TableContainer sx={{ overflowX: "auto" }}>

                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Student</TableCell>


                                    <TableCell>Exit Time</TableCell>
                                    <TableCell>Expected Return</TableCell>
                                    <TableCell>Actual Return</TableCell>
                                    <TableCell>Receiver</TableCell>
                                    <TableCell>Reason</TableCell>

                                    <TableCell>Action</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {tableLoading ? (
                                    <TableRow>
                                        <TableCell colSpan={9} align="center">
                                            <Box py={3}>
                                                <CircularProgress />
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    (tabValue === 0 ? gatePassList : notReturnedList).map((item) => (
                                        <TableRow key={item.id} hover>
                                            <TableCell>
                                                <Stack direction="row" spacing={2} alignItems="center">
                                                    <Avatar src={item.photo} />
                                                    <Box>
                                                        <Typography fontWeight={600}>
                                                            {item.first_name} {item.last_name}
                                                        </Typography>
                                                        <Typography variant="body2">
                                                            Roll: {item.roll}
                                                        </Typography>

                                                        <Typography variant="body2">
                                                            {item.class_name} - {item.section_name}
                                                        </Typography>
                                                    </Box>
                                                </Stack>


                                            </TableCell>





                                            <TableCell>{formatDateTime(item.exit_datetime)}</TableCell>

                                            <TableCell>{formatDateTime(item.expected_return_datetime)}</TableCell>

                                            <TableCell>
                                                {item.actual_return_datetime
                                                    ? formatDateTime(item.actual_return_datetime)
                                                    : "Not Returned"}
                                            </TableCell>

                                            <TableCell>
                                                <Typography fontWeight={500}>
                                                    {item.receiver_name}
                                                </Typography>
                                                <Typography variant="body2">
                                                    {item.receiver_relation}
                                                </Typography>
                                                <Typography variant="body2">
                                                    {item.receiver_phone}
                                                </Typography>
                                            </TableCell>

                                            <TableCell>{item.reason}</TableCell>

                                            <TableCell>
                                                {tabValue === 0 ? (
                                                    item.status === 2 ? (
                                                        <>
                                                            <Chip label="Returned" color="success" size="small" sx={{ mr: 2 }} />


                                                            {access?.is_delete === "1" && (
                                                                <Button
                                                                    variant="outlined"
                                                                    size="small"
                                                                    color="error"
                                                                    onClick={() => {
                                                                        setDeleteId(item.id);
                                                                        setDeleteModal(true);
                                                                    }}
                                                                >
                                                                    Delete
                                                                </Button>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <Button
                                                            variant="outlined"
                                                            size="small"
                                                            color="success"
                                                            onClick={() => markAsReturned(item.id)}
                                                        >
                                                            Mark as Returned
                                                        </Button>
                                                    )
                                                ) : (
                                                    <Button
                                                        variant="outlined"
                                                        size="small"
                                                        color="success"
                                                        onClick={() => markAsReturned(item.id)}
                                                    >
                                                        Mark as Returned
                                                    </Button>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    )))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>

            <Modal open={issueModal} onClose={() => setIssueModal(false)}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 500,
                        bgcolor: 'background.paper',
                        p: 4,
                        borderRadius: 2,
                    }}
                >
                    <Typography variant="h6" mb={2}>
                        Issue Gate Pass
                    </Typography>

                    <Stack spacing={2}>

                        {/* Select Class */}
                        <FormControl fullWidth size="small">
                            <InputLabel>Select Class</InputLabel>
                            <Select
                                value={selectedClass}
                                label="Select Class"
                                onChange={(e) => {
                                    setSelectedClass(e.target.value);
                                    fetchSectionList(e.target.value);
                                }}
                            >
                                {classList.map((cls) => (
                                    <MenuItem key={cls.id} value={cls.id}>
                                        {cls.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* Select Section */}
                        <FormControl fullWidth size="small">
                            <InputLabel>Select Section</InputLabel>
                            <Select
                                value={selectedSection}
                                label="Select Section"
                                onChange={(e) => {
                                    setSelectedSection(e.target.value);
                                    fetchStudentList(selectedClass, e.target.value);
                                }}
                            >
                                {sectionList.map((sec) => (
                                    <MenuItem key={sec.key} value={sec.key}>
                                        {sec.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* Select Student */}
                        <Box>
                            <Typography variant="body2" mb={0.5}>
                                Select Student
                            </Typography>

                            <ReactSelect
                                options={studentOptions}
                                value={studentOptions.find(opt => opt.value === selectedStudent) || null}
                                onChange={(selectedOption) =>
                                    setSelectedStudent(selectedOption ? selectedOption.value : "")
                                }
                                placeholder="Search Student..."
                                isClearable
                                menuPortalTarget={document.body}
                                menuPosition="fixed"
                                styles={{
                                    ...selectStyles,
                                    menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                }}
                            />
                        </Box>

                        <TextField
                            label="Reason"
                            size="small"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                        />

                        <TextField
                            label="Receiver Name"
                            size="small"
                            value={receiverName}
                            onChange={(e) => setReceiverName(e.target.value)}
                        />

                        <TextField
                            label="Receiver Relation"
                            size="small"
                            value={receiverRelation}
                            onChange={(e) => setReceiverRelation(e.target.value)}
                        />

                        <TextField
                            label="Receiver Phone"
                            size="small"
                            value={receiverPhone}
                            onChange={(e) => setReceiverPhone(e.target.value)}
                        />

                        <TextField
                            label="Expected Return"
                            type="datetime-local"
                            size="small"
                            InputLabelProps={{ shrink: true }}
                            value={expectedReturn}
                            onChange={(e) => setExpectedReturn(e.target.value)}
                        />

                        {otpSent && (
                            <TextField
                                label="Enter OTP"
                                size="small"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                            />
                        )}

                        <Stack direction="row" justifyContent="end" spacing={2}>

                            <Button onClick={() => setIssueModal(false)}>
                                Cancel
                            </Button>

                            {!otpSent ? (
                                <Button
                                    variant="contained"
                                    onClick={handleGetGatePassOTP}
                                    disabled={submitLoading}
                                >
                                    {submitLoading ? <CircularProgress size={20} color="inherit" /> : "Get OTP"}
                                </Button>
                            ) : (
                                <Button
                                    variant="contained"
                                    color="success"
                                    onClick={handleAddPass}
                                    disabled={submitLoading}
                                >
                                    {submitLoading ? <CircularProgress size={20} color="inherit" /> : "Submit"}
                                </Button>
                            )}

                        </Stack>

                    </Stack>
                </Box>
            </Modal>

            <Modal open={deleteModal} onClose={() => setDeleteModal(false)}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 400,
                        bgcolor: 'background.paper',
                        p: 4,
                        borderRadius: 2,
                    }}
                >
                    <Typography variant="h6" mb={2}>
                        Confirm Delete
                    </Typography>

                    <Typography variant="body2" mb={3}>
                        Are you sure you want to delete this gate pass?
                    </Typography>

                    <Stack direction="row" justifyContent="flex-end" spacing={2}>
                        <Button onClick={() => setDeleteModal(false)}>
                            Cancel
                        </Button>

                        <Button
                            variant="contained"
                            color="error"
                            onClick={() => handleDeletePass(deleteId)}
                        >
                            Confirm Delete
                        </Button>
                    </Stack>
                </Box>
            </Modal>
        </PageContainer>
    )
}

export default GatePass