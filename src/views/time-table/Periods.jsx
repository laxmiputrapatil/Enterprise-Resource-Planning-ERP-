import React, { useEffect, useState } from "react";
import PageContainer from "../../components/container/PageContainer";
import Breadcrumb from "../../layouts/full/shared/breadcrumb/Breadcrumb";
import {
    Box,
    Stack,
    Avatar,
    Typography,
    Skeleton,
    CardContent,
} from "@mui/material";

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField
} from "@mui/material";
import toast from "react-hot-toast";
import Grid from "@mui/material/Grid2";
import BlankCard from "src/components/shared/BlankCard";
import breadcrumbImg from "src/assets/images/breadcrumb/emailSv.png";
import NoData from "src/assets/NoData.jpg";
import { axiosInstance } from "../../api/apiInstance";

const Periods = () => {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [openModal, setOpenModal] = useState(false);
    const [name, setName] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [submitLoading, setSubmitLoading] = useState(false);

    const [editMode, setEditMode] = useState(false);
    const [editId, setEditId] = useState(null);

    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");

    function handleEdit(row) {
        setEditMode(true);
        setEditId(row.id);

        setName(row.name);
        setStartTime(row.start_time);
        setEndTime(row.end_time);

        setOpenModal(true);
    }

    useEffect(() => {
        fetchPeriods();
    }, []);

    async function fetchPeriods() {
        try {
            setLoading(true);

            const fd = new FormData();
            fd.append("programType", "getTimetablePeriodsList");
            fd.append("authToken", localStorage.getItem("authToken") || "");
            fd.append("token", localStorage.getItem("token") || "");
            fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

            const response = await axiosInstance.post(
                "timeTable/timeTable",
                fd
            );

            // console.log("Periods API response", response);

            if (response?.data?.success) {
                setRows(response.data.data || []);
            }

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    async function handleAddPeriod() {
        if (!name || !startTime || !endTime) {
            toast.error("Please fill all fields");
            return;
        }

        try {
            setSubmitLoading(true);

            const fd = new FormData();

            fd.append(
                "programType",
                editMode ? "updateTimetablePeriod" : "addTimetablePeriod"
            );

            if (editMode) {
                fd.append("id", editId);
            }

            fd.append("name", name);
            fd.append("start_time", startTime);
            fd.append("end_time", endTime);


            fd.append("authToken", localStorage.getItem("authToken") || "");
            fd.append("token", localStorage.getItem("token") || "");
            fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

            const response = await axiosInstance.post(
                "timeTable/timeTable",
                fd
            );

            // console.log("Add/Update Period API response", response);

            if (response?.data?.success) {
                toast.success(response.data.message || "Saved Successfully");

                setOpenModal(false);
                setEditMode(false);
                setEditId(null);

                setName("");
                setStartTime("");
                setEndTime("");

                fetchPeriods();
            } else {
                toast.error(response?.data?.message || "Failed");
            }

        } catch (error) {
            console.error(error);
        } finally {
            setSubmitLoading(false);
        }
    }

    async function handleDelete() {
        try {
            const fd = new FormData();

            fd.append("programType", "deleteTimetablePeriod");
            fd.append("id", deleteId);
            fd.append("authToken", localStorage.getItem("authToken") || "");
            fd.append("token", localStorage.getItem("token") || "");
            fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

            const response = await axiosInstance.post(
                "timeTable/timeTable",
                fd
            );

            if (response?.data?.success) {
                toast.success(response.data.message || "Deleted Successfully");

                fetchPeriods();
                setDeleteOpen(false);
                setDeleteId(null);
            } else {
                toast.error(response?.data?.message || "Delete Failed");
            }

        } catch (error) {
            console.error(error);
        }
    }

const filteredRows = rows.filter((row) => {
  const term = searchTerm.toLowerCase();

  return (
    row.name?.toLowerCase().includes(term) ||
    formatTimeTo12Hour(row.start_time)?.toLowerCase().includes(term) ||
    formatTimeTo12Hour(row.end_time)?.toLowerCase().includes(term) ||
    row.branch_name?.toLowerCase().includes(term)
  );
});
const formatTimeTo12Hour = (time) => {
  if (!time) return "";

  const [hours, minutes] = time.split(":");
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;

  return `${hour12}:${minutes} ${ampm}`;
};

    return (
        <PageContainer title="Periods" description="Periods List">
            <Breadcrumb
                title="Periods"
                subtitle={localStorage.getItem("currentBranchName") || ""}
            >
                <Box>
                    <img src={breadcrumbImg} alt="breadcrumb" width={"165px"} />
                </Box>
            </Breadcrumb>

            <Box
                mt={3}
                mb={2}
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                flexWrap="wrap"
                gap={2}
            >
                {/* Search */}
                <Box sx={{ width: { xs: "100%", sm: 320 } }}>
                    <TextField
                        fullWidth
                        size="small"
                        placeholder="Search Period..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </Box>

                {/* Add Button */}
                <Button
                    variant="contained"
                    onClick={() => setOpenModal(true)}
                >
                    Add Period
                </Button>
            </Box>

            <Grid container spacing={2} mt={4}>

                {/* Skeleton Loader */}
                {loading &&
                    Array.from(new Array(5)).map((_, index) => (
                        <Grid key={index} size={{ xs: 12 }}>
                            <BlankCard>
                                <CardContent>
                                    <Stack direction="row" gap={2} alignItems="center">
                                        <Skeleton variant="circular" width={40} height={40} />
                                        <Box>
                                            <Skeleton variant="text" width={200} height={24} />
                                            <Skeleton variant="text" width={150} height={18} />
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </BlankCard>
                        </Grid>
                    ))}

                {/* Period List */}
             {filteredRows.map((row, index) => (
                    <Grid key={row.id} size={{ xs: 12 }}>
                        <BlankCard>
                            <Box
                                sx={{
                                    backgroundColor: index % 2 === 0 ? "white" : "#ECF2FF",
                                    transition: "all 0.2s ease",
                                    "&:hover": {
                                        backgroundColor: "#f5f5f5",
                                        transform: "scale(1.01)",
                                        boxShadow: "0px 2px 6px rgba(0,0,0,0.1)",
                                    },
                                }}
                            >
                                <CardContent>
                                    <Stack
                                        direction={{ xs: "column", sm: "row" }}
                                        gap={2}
                                        alignItems={{ xs: "flex-start", sm: "center" }}
                                        justifyContent="space-between"
                                    >
                                        <Box display="flex" gap={2} alignItems="center">

                                            <Avatar sx={{ width: 40, height: 40 }}>
                                                {row.name?.charAt(0)}
                                            </Avatar>

                                            <Box>
                                                <Typography variant="subtitle1" fontWeight={600}>
                                                    {row.name}
                                                </Typography>

                                                <Typography variant="body2" color="text.secondary">
                                                  {formatTimeTo12Hour(row.start_time)} - {formatTimeTo12Hour(row.end_time)}
                                                </Typography>

                                                <Typography variant="caption" color="text.secondary">
                                                    Branch: {row.branch_name}
                                                </Typography>

                                                <Typography
                                                    variant="caption"
                                                    display="block"
                                                    color="primary"
                                                >
                                                    Period Order: {row.period_order}
                                                </Typography>
                                            </Box>
                                        </Box>

                                        <Stack direction="row" spacing={1}>
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                onClick={() => handleEdit(row)}
                                            >
                                                Edit
                                            </Button>

                                            <Button
                                                size="small"
                                                color="error"
                                                variant="outlined"
                                                onClick={() => {
                                                    setDeleteId(row.id);
                                                    setDeleteOpen(true);
                                                }}
                                            >
                                                Delete
                                            </Button>
                                        </Stack>
                                    </Stack>
                                </CardContent>
                            </Box>
                        </BlankCard>
                    </Grid>
                ))}

                {/* No Data */}
               {!loading && filteredRows.length === 0 && (
                    <Grid size={{ xs: 12 }}>
                        <Stack alignItems="center" justifyContent="center" mt={3}>
                            <img src={NoData} alt="No Data" width={300} />
                            <Typography variant="h6">No Record Found</Typography>
                        </Stack>
                    </Grid>
                )}

                <Dialog
                    open={openModal}
                    onClose={() => setOpenModal(false)}
                    fullWidth
                    maxWidth="sm"
                >
                    <DialogTitle>
                        {editMode ? "Update Period" : "Add Period"}
                    </DialogTitle>

                    <DialogContent sx={{ mt: 2 }}>

                        <TextField
                            fullWidth
                            label="Period Name"
                            margin="normal"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Example: 1st Period"
                        />

                        <TextField
                            fullWidth
                            label="Start Time"
                            type="time"
                            margin="normal"
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                            InputLabelProps={{ shrink: true }}
                        />

                        <TextField
                            fullWidth
                            label="End Time"
                            type="time"
                            margin="normal"
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                            InputLabelProps={{ shrink: true }}
                        />

                    </DialogContent>

                    <DialogActions>
                        <Button onClick={() => setOpenModal(false)}>
                            Cancel
                        </Button>

                        <Button
                            variant="contained"
                            onClick={handleAddPeriod}
                            disabled={submitLoading}
                        >
                            {submitLoading
                                ? "Saving..."
                                : editMode
                                    ? "Update"
                                    : "Submit"}
                        </Button>
                    </DialogActions>
                </Dialog>

                <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
                    <DialogTitle>Confirm Delete</DialogTitle>

                    <DialogContent>
                        <Typography>
                            Are you sure you want to delete this period?
                        </Typography>
                    </DialogContent>

                    <DialogActions>
                        <Button onClick={() => setDeleteOpen(false)}>
                            Cancel
                        </Button>

                        <Button
                            color="error"
                            variant="contained"
                            onClick={handleDelete}
                        >
                            Delete
                        </Button>
                    </DialogActions>
                </Dialog>

            </Grid>
        </PageContainer>
    );
};

export default Periods;