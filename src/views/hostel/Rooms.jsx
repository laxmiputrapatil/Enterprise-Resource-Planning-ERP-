import React, { useEffect, useState } from "react";
import PageContainer from "../../components/container/PageContainer";
import Breadcrumb from "../../layouts/full/shared/breadcrumb/Breadcrumb";
import {
    Box,
    Stack,
    Typography,
    CardContent,
    Chip,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import BlankCard from "src/components/shared/BlankCard";
import breadcrumbImg from "src/assets/images/breadcrumb/emailSv.png";
import NoData from "src/assets/NoData.jpg";
import { useNavigate, useParams } from "react-router";
import { axiosInstance } from "../../api/apiInstance";
import toast from "react-hot-toast";
import { Skeleton, CircularProgress } from "@mui/material";
import accessDenied from "src/assets/access-denied.png";
import { hitApi } from "../../api/apiCall";


const Rooms = () => {
    const { id } = useParams();
    const navigate = useNavigate()

    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);

    const [openModal, setOpenModal] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);

    const [editMode, setEditMode] = useState(false);
    const [editId, setEditId] = useState(null);

    const [roomNumber, setRoomNumber] = useState("");
    const [floor, setFloor] = useState("");
    const [type, setType] = useState("");
    const [capacity, setCapacity] = useState("");
    const [isAc, setIsAc] = useState("");
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [access, setAccess] = useState({});

    const mId = 24; // You may need to adjust this based on your menu structure
    const sId = 2;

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
            fd.append("programType", "getRoomList");
            fd.append("authToken", localStorage.getItem("authToken") || "");
            fd.append("token", localStorage.getItem("token") || "");
            fd.append("hostel_id", id);
            fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

            const response = await axiosInstance.post("academic/hostel", fd);

            if (response?.data?.success) {
                setRows(response.data.data || []);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    // ================= ADD / UPDATE ROOM =================
    async function handleSubmitRoom() {
        if (!roomNumber || !floor || !type || !capacity || isAc === "") {
            toast.error("Please fill all fields");
            return;
        }

        try {
            setSubmitLoading(true);

            const fd = new FormData();
            fd.append(
                "programType",
                editMode ? "updateRoom" : "addRoom"
            );
            fd.append("authToken", localStorage.getItem("authToken") || "");
            fd.append("token", localStorage.getItem("token") || "");
            fd.append("branch_id", localStorage.getItem("currentBranchId") || "");
            fd.append("hostel_id", id);
            fd.append("room_number", roomNumber);
            fd.append("floor", floor);
            fd.append("type", type);
            fd.append("capacity", capacity);
            fd.append("is_ac", isAc);

            if (editMode) {
                fd.append("id", editId);
            }

            const response = await axiosInstance.post("academic/hostel", fd);

            if (response?.data?.success) {
                toast.success(
                    response.data.message ||
                    (editMode ? "Room updated successfully" : "Room added successfully")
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

    // ================= EDIT =================
    function handleEdit(row) {
        setEditMode(true);
        setEditId(row.id);

        setRoomNumber(row.room_number);
        setFloor(row.floor);
        setType(row.type);
        setCapacity(row.capacity);
        setIsAc(row.is_ac);

        setOpenModal(true);
    }

    function resetForm() {
        setRoomNumber("");
        setFloor("");
        setType("");
        setCapacity("");
        setIsAc("");
        setEditMode(false);
        setEditId(null);
    }

    async function handleDelete() {
        try {
            setDeleteLoading(true);

            const fd = new FormData();
            fd.append("programType", "deleteRoom");
            fd.append("authToken", localStorage.getItem("authToken") || "");
            fd.append("token", localStorage.getItem("token") || "");
            fd.append("id", deleteId);
            fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

            const response = await axiosInstance.post("academic/hostel", fd);

            if (response?.data?.success) {
                toast.success(response.data.message || "Room deleted successfully");
                fetchList();
            } else {
                toast.error(response?.data?.message || "Delete failed");
            }

            setDeleteOpen(false);
            setDeleteId(null);
        } catch (error) {
            console.error(error);
        } finally {
            setDeleteLoading(false);
        }
    }

    if (access?.is_view === "0") {
        return (
            <PageContainer title="Rooms">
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
        <PageContainer title="Rooms" description="Room List">
            <Breadcrumb
                title="Rooms"
                subtitle={localStorage.getItem("currentBranchName") || ""}
            >
                <Box>
                    <img src={breadcrumbImg} alt="breadcrumb" width={"165px"} />
                </Box>
            </Breadcrumb>

            {/* Add Room Button */}
            <Box display="flex" justifyContent="flex-end" mt={2} mb={2}>
                {access?.is_add === "1" && (
                    <Button
                        variant="contained"
                        onClick={() => {
                            resetForm();
                            setOpenModal(true);
                        }}
                    >
                        Add Room
                    </Button>
                )}
            </Box>

            {/* Room List */}
            <Grid container spacing={2}>
                {/* Skeleton Loader */}
                {loading &&
                    Array.from(new Array(5)).map((_, index) => (
                        <Grid key={index} size={{ xs: 12 }}>
                            <BlankCard>
                                <CardContent>
                                    <Skeleton variant="text" width={200} height={30} />
                                    <Skeleton variant="rectangular" height={30} sx={{ mt: 1 }} />
                                </CardContent>
                            </BlankCard>
                        </Grid>
                    ))
                }

                {!loading && rows.map((row) => (
                    <Grid key={row.id} size={{ xs: 12 }}>
                        <BlankCard
                            sx={{
                                borderLeft: "6px solid",
                                borderColor: row.is_ac == 1 ? "#0288d1" : "#8e24aa",
                                transition: "0.25s",
                                "&:hover": {
                                    transform: "translateY(-3px)",
                                    boxShadow: 4,
                                },
                            }}
                        >
                            <CardContent>
                                <Stack
                                    direction={{ xs: "column", md: "row" }}
                                    justifyContent="space-between"
                                    alignItems={{ xs: "flex-start", md: "center" }}
                                    spacing={2}
                                >
                                    {/* LEFT SIDE DETAILS */}
                                    <Box>
                                        <Typography fontWeight={700} fontSize={18}>
                                            Room {row.room_number}
                                        </Typography>

                                        {/* Chips */}
                                        <Stack direction="row" spacing={1} mt={1} flexWrap="wrap">
                                            <Chip
                                                label={`Floor ${row.floor}`}
                                                size="small"
                                                sx={{ bgcolor: "#e3f2fd", fontWeight: 600 }}
                                            />

                                            <Chip
                                                label={row.type}
                                                size="small"
                                                color="secondary"
                                            />

                                            <Chip
                                                label={`Capacity ${row.capacity}`}
                                                size="small"
                                                sx={{ bgcolor: "#e8f5e9", fontWeight: 600 }}
                                            />

                                            <Chip
                                                label={row.is_ac == 1 ? "AC" : "Non-AC"}
                                                size="small"
                                                color={row.is_ac == 1 ? "info" : "default"}
                                            />
                                        </Stack>
                                    </Box>

                                    {/* ACTION BUTTONS */}
                                    <Stack direction="row" spacing={1}>
                                        <Button
                                            size="small"
                                            variant="contained"
                                            color="primary"
                                            onClick={() => navigate(`/beds/${row.id}`)}
                                        >
                                            View Beds
                                        </Button>

                                        {access?.is_edit === "1" && (
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                color="info"
                                                onClick={() => handleEdit(row)}
                                            >
                                                Edit
                                            </Button>
                                        )}
                                        {access?.is_delete === "1" && (
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                color="error"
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
                        </BlankCard>
                    </Grid>
                ))}
            </Grid>

            {/* Add / Edit Modal */}
            <Dialog open={openModal} onClose={() => setOpenModal(false)} fullWidth maxWidth="sm">
                <DialogTitle>
                    {editMode ? "Update Room" : "Add Room"}
                </DialogTitle>

                <DialogContent sx={{ mt: 2 }}>
                    <TextField
                        fullWidth
                        label="Room Number"
                        margin="normal"
                        value={roomNumber}
                        onChange={(e) => setRoomNumber(e.target.value)}
                    />

                    <TextField
                        fullWidth
                        label="Floor"
                        margin="normal"
                        value={floor}
                        onChange={(e) => setFloor(e.target.value)}
                    />

                    <FormControl fullWidth margin="normal">
                        <InputLabel>Select Type</InputLabel>
                        <Select
                            value={type}
                            label="Select Type"
                            onChange={(e) => setType(e.target.value)}
                        >
                            <MenuItem value="single">Single</MenuItem>
                            <MenuItem value="double">Double</MenuItem>
                            <MenuItem value="triple">Triple</MenuItem>
                            <MenuItem value="quad">Quad</MenuItem>
                            <MenuItem value="dorm">Dorm</MenuItem>
                        </Select>
                    </FormControl>

                    <TextField
                        fullWidth
                        type="number"
                        label="Capacity"
                        margin="normal"
                        value={capacity}
                        onChange={(e) => setCapacity(e.target.value)}
                    />

                    <FormControl fullWidth margin="normal">
                        <InputLabel>Is AC?</InputLabel>
                        <Select
                            value={isAc}
                            label="Is AC?"
                            onChange={(e) => setIsAc(e.target.value)}
                        >
                            <MenuItem value={1}>Yes</MenuItem>
                            <MenuItem value={0}>No</MenuItem>
                        </Select>
                    </FormControl>
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setOpenModal(false)}>Cancel</Button>
                    <Button
                        variant="contained"
                        onClick={handleSubmitRoom}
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
                        Are you sure you want to delete this room?
                    </Typography>
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setDeleteOpen(false)}>Cancel</Button>
                    <Button
                        color="error"
                        variant="contained"
                        onClick={handleDelete}
                        disabled={deleteLoading}
                        startIcon={deleteLoading ? <CircularProgress size={16} color="inherit" /> : null}
                    >
                        {deleteLoading ? "Deleting..." : "Delete"}
                    </Button>
                </DialogActions>
            </Dialog>

            {!loading && rows.length === 0 && (
                <Stack alignItems="center" mt={3}>
                    <img src={NoData} alt="No Data" width={300} />
                    <Typography variant="h6">No Rooms Found</Typography>
                </Stack>
            )}
        </PageContainer>
    );
};

export default Rooms;