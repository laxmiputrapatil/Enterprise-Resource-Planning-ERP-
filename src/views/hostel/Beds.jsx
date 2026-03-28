import React, { useEffect, useState } from "react";
import PageContainer from "../../components/container/PageContainer";
import Breadcrumb from "../../layouts/full/shared/breadcrumb/Breadcrumb";
import {
    Box,
    Stack,
    Typography,
    CardContent,
    Chip,
    Skeleton,
    Dialog,
    DialogTitle,
    DialogContent,
    TextField,
    DialogActions,
    Button,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import BlankCard from "src/components/shared/BlankCard";
import breadcrumbImg from "src/assets/images/breadcrumb/emailSv.png";
import NoData from "src/assets/NoData.jpg";
import { axiosInstance } from "../../api/apiInstance";
import { useParams } from "react-router";
import toast from "react-hot-toast";
import HotelIcon from "@mui/icons-material/Hotel";
import { hitApi } from "../../api/apiCall";
import accessDenied from "src/assets/access-denied.png";


const Beds = () => {
    const { id } = useParams();

    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);

    const [openModal, setOpenModal] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [bedNumber, setBedNumber] = useState("");
    const [editMode, setEditMode] = useState(false);
    const [editId, setEditId] = useState(null);

    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [access, setAccess] = useState({});

    const mId = 24; // You may need to adjust this based on your menu structure
    const sId = 3;

    useEffect(() => {
        async function getAccessDetails() {
            const fd = new FormData();
            fd.append("subMenu", sId);
            fd.append("menuId", mId);

            const res = await hitApi("permission/permission", "getAccessDetails", fd);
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
    }, []);

    async function fetchList() {
        try {
            setLoading(true);

            const fd = new FormData();
            fd.append("programType", "getBedList");
            fd.append("authToken", localStorage.getItem("authToken") || "");
            fd.append("token", localStorage.getItem("token") || "");
            fd.append("room_id", id);
            fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

            const response = await axiosInstance.post("academic/hostel", fd);
            // console.log("Bed List Response:", response);

            if (response?.data?.success) {
                setRows(response.data.data || []);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    async function handleSubmit() {
        if (!bedNumber) {
            toast.error("Please enter bed number");
            return;
        }

        try {
            setSubmitLoading(true);

            const fd = new FormData();
            fd.append(
                "programType",
                editMode ? "updateBed" : "addBed"
            );
            fd.append("authToken", localStorage.getItem("authToken") || "");
            fd.append("token", localStorage.getItem("token") || "");
            fd.append("room_id", id);
            fd.append("bed_number", bedNumber);
            fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

            if (editMode) {
                fd.append("id", editId);
            }

            const response = await axiosInstance.post("academic/hostel", fd);

            if (response?.data?.success) {
                toast.success(
                    response.data.message ||
                    (editMode ? "Bed updated successfully" : "Bed added successfully")
                );

                setOpenModal(false);
                resetForm();
                fetchList();
            } else {
                toast.error(response?.data?.message || "Operation failed");
            }
        } catch (error) {
            console.error(error);
        } finally {
            setSubmitLoading(false);
        }
    }

    function handleEdit(row) {
        setEditMode(true);
        setEditId(row.id);
        setBedNumber(row.bed_number);
        setOpenModal(true);
    }

    function resetForm() {
        setBedNumber("");
        setEditMode(false);
        setEditId(null);
    }

    async function handleDelete() {
        try {
            const fd = new FormData();
            fd.append("programType", "deleteBed");
            fd.append("authToken", localStorage.getItem("authToken") || "");
            fd.append("token", localStorage.getItem("token") || "");
            fd.append("id", deleteId);
            fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

            const response = await axiosInstance.post("academic/hostel", fd);
            // console.log("Delete Response:", response);

            if (response?.data?.success) {
                toast.success(response.data.message || "Bed deleted successfully");
                fetchList();
            } else {
                toast.error(response?.data?.message || "Delete failed");
            }

            setDeleteOpen(false);
            setDeleteId(null);
        } catch (error) {
            console.error(error);
        }
    }

    if (access?.is_view === "0") {
        return (
            <PageContainer title="Beds">
                <Stack alignItems="center" justifyContent="center" mt={6}>
                    <img src={accessDenied} alt="Access Denied" width={300} />
                    <Typography variant="h4" color="error">
                        Access Denied
                    </Typography>
                </Stack>
            </PageContainer>
        );
    }

    return (
        <PageContainer title="Beds" description="Bed List">
            <Breadcrumb
                title="Beds"
                subtitle={localStorage.getItem("currentBranchName") || ""}
            >
                <Box>
                    <img src={breadcrumbImg} alt="breadcrumb" width={"165px"} />
                </Box>
            </Breadcrumb>

            <Box display="flex" justifyContent="flex-end" mt={2} mb={2}>
                {access?.is_add === "1" && (

                    <Button variant="contained" onClick={() => setOpenModal(true)}>
                        Add Bed
                    </Button>
                )}
            </Box>

            <Grid container spacing={2} mt={2}>
                {/* 🔥 Skeleton Loader */}
                {loading && rows.length === 0 &&
                    Array.from(new Array(4)).map((_, index) => (
                        <Grid key={index} size={{ xs: 12 }}>
                            <BlankCard>
                                <CardContent>
                                    <Skeleton variant="text" width={200} height={24} />
                                </CardContent>
                            </BlankCard>
                        </Grid>
                    ))}

                {/* 🔥 Bed Cards */}
                {rows.map((row, index) => (
                    <Grid key={row.id} size={{ xs: 12 }}>
                        <BlankCard>
                            <Box
                                sx={{
                                    backgroundColor: index % 2 === 0 ? "white" : "#ECF2FF",
                                    transition: "all 0.2s ease",
                                    "&:hover": {
                                        backgroundColor: "#f5f5f5",
                                        transform: "scale(1.01)",
                                    },
                                }}
                            >
                                <CardContent>
                                    <Stack
                                        direction="row"
                                        justifyContent="space-between"
                                        alignItems="center"
                                    >
                                        <Box>
                                            <Stack direction="row" alignItems="center" spacing={1}>
                                                <HotelIcon color="primary" fontSize="small" />
                                                <Typography fontWeight={600}>
                                                    Bed {row.bed_number}
                                                </Typography>
                                            </Stack>

                                            <Typography variant="body2">
                                                Room: {row.room_number}
                                            </Typography>



                                            <Stack>

                                            </Stack>

                                        </Box>


                                        <Stack direction="row" spacing={1}>

                                            {access?.is_edit === "1" && (

                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    onClick={() => handleEdit(row)}
                                                >
                                                    Edit
                                                </Button>
                                            )}

                                            {access?.is_delete === "1" && (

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
                                            )}
                                        </Stack>
                                    </Stack>
                                </CardContent>
                            </Box>
                        </BlankCard>
                    </Grid>
                ))}

                {/* 🔥 No Data */}
                {!loading && rows.length === 0 && (
                    <Grid size={{ xs: 12 }}>
                        <Stack alignItems="center" mt={3}>
                            <img src={NoData} alt="No Data" width={300} />
                            <Typography variant="h6">No Beds Found</Typography>
                        </Stack>
                    </Grid>
                )}
            </Grid>

            <Dialog open={openModal} onClose={() => setOpenModal(false)} fullWidth maxWidth="sm">
                <DialogTitle>
                    {editMode ? "Update Bed" : "Add Bed"}
                </DialogTitle>

                <DialogContent sx={{ mt: 2 }}>
                    <TextField
                        fullWidth
                        label="Bed Number"
                        margin="normal"
                        value={bedNumber}
                        onChange={(e) => setBedNumber(e.target.value)}
                    />
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setOpenModal(false)}>Cancel</Button>
                    <Button
                        variant="contained"
                        onClick={handleSubmit}
                        disabled={submitLoading}
                    >
                        {submitLoading
                            ? "Please wait..."
                            : editMode
                                ? "Update"
                                : "Add"}
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
                <DialogTitle>Confirm Delete</DialogTitle>

                <DialogContent>
                    <Typography>
                        Are you sure you want to delete this bed?
                    </Typography>
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setDeleteOpen(false)}>Cancel</Button>
                    <Button color="error" variant="contained" onClick={handleDelete}>
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </PageContainer>
    );
};

export default Beds;