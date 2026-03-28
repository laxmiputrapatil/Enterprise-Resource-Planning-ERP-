import React, { useEffect, useState, useRef, useCallback } from "react";
import PageContainer from "../../components/container/PageContainer";
import Breadcrumb from "../../layouts/full/shared/breadcrumb/Breadcrumb";
import {
  Box,
  Stack,
  Typography,
  CardContent,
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
import { axiosInstance } from "../../api/apiInstance";
import toast from "react-hot-toast";
import { useNavigate } from "react-router";
import { CircularProgress, Skeleton } from "@mui/material";
import { hitApi } from "../../api/apiCall";
import accessDenied from "src/assets/access-denied.png";


const Hostel = () => {
  const [rows, setRows] = useState([]);
  const navigate = useNavigate()

  const [openAddModal, setOpenAddModal] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  // Form fields
  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [capacity, setCapacity] = useState("");
  const [address, setAddress] = useState("");
  const [wardenName, setWardenName] = useState("");
  const [wardenContact, setWardenContact] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [access, setAccess] = useState({});

  const mId = 24; // You may need to adjust this based on your menu structure
  const sId = 1;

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
    fetchHostelReport()
  }, []);

  async function fetchList() {
    try {
      setLoading(true);

      const fd = new FormData();
      fd.append("programType", "getHostelList");
      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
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

  // ================= ADD / UPDATE =================
  async function handleSubmit() {
    if (!name || !type || !capacity || !address || !wardenName || !wardenContact) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      setSubmitLoading(true);

      const fd = new FormData();
      fd.append(
        "programType",
        editMode ? "updateHostel" : "addHostel"
      );
      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("branch_id", localStorage.getItem("currentBranchId") || "");
      fd.append("name", name);
      fd.append("type", type);
      fd.append("capacity", capacity);
      fd.append("address", address);
      fd.append("warden_name", wardenName);
      fd.append("warden_contact", wardenContact);

      if (editMode) {
        fd.append("id", editId);
      }

      const response = await axiosInstance.post("academic/hostel", fd);

      if (response?.data?.success) {
        toast.success(
          response.data.message ||
          (editMode ? "Hostel updated successfully" : "Hostel added successfully")
        );

        setOpenAddModal(false);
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

    setName(row.name);
    setType(row.type);
    setCapacity(row.capacity);
    setAddress(row.address);
    setWardenName(row.warden_name);
    setWardenContact(row.warden_contact);

    setOpenAddModal(true);
  }

  // ================= DELETE =================
  async function handleDelete() {
    try {
      setDeleteLoading(true);

      const fd = new FormData();
      fd.append("programType", "deleteHostel");
      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("branch_id", localStorage.getItem("currentBranchId") || "");
      fd.append("id", deleteId);

      const response = await axiosInstance.post("academic/hostel", fd);

      if (response?.data?.success) {
        toast.success(response.data.message || "Hostel deleted successfully");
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

  async function fetchHostelReport() {
    try {

      const fd = new FormData();
      fd.append("programType", "getHostelOccupancyReport");
      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

      const response = await axiosInstance.post("academic/hostel", fd);
      // console.log("Hostel Report:", response);

    } catch (error) {
      console.error(error);
    }
  }

  function resetForm() {
    setName("");
    setType("");
    setCapacity("");
    setAddress("");
    setWardenName("");
    setWardenContact("");
    setEditMode(false);
    setEditId(null);
  }

  if (access?.is_view === "0") {
  return (
    <PageContainer title="Hostel">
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
    <PageContainer title="Hostel" description="Hostel List">
      <Breadcrumb
        title="Hostel"
        subtitle={localStorage.getItem("currentBranchName") || ""}
      >
        <Box>
          <img src={breadcrumbImg} alt="breadcrumb" width={"165px"} />
        </Box>
      </Breadcrumb>

      {/* Add Hostel Button */}
      <Box display="flex" justifyContent="flex-end" mt={2} mb={2}>
        {access?.is_add === "1" && (

          <Button
            variant="contained"
            onClick={() => {
              resetForm();
              setOpenAddModal(true);
            }}
          >
            Add Hostel
          </Button>
        )}
      </Box>

      {/* List */}
      <Grid container spacing={2}>
        {loading
          ? Array.from(new Array(3)).map((_, index) => (
            <Grid key={index} size={{ xs: 12 }}>
              <BlankCard>
                <CardContent>
                  <Skeleton height={30} width="40%" />
                  <Skeleton height={20} width="60%" />
                  <Skeleton height={20} width="50%" />
                </CardContent>
              </BlankCard>
            </Grid>
          ))
          : rows.map((row) => (
            <Grid key={row.id} size={{ xs: 12 }}>
              <BlankCard
                sx={{
                  borderLeft: "6px solid",
                  borderColor: row.type === "boys" ? "#1976d2" : "#d81b60",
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
                    <Box sx={{ width: "100%" }}>
                      <Typography fontWeight={700} fontSize={18}>
                        {row.name}
                      </Typography>



                      {/* Stats Chips */}
                      <Stack direction="row" spacing={1} flexWrap="wrap" mb={1} mt={1}>
                        <Box
                          sx={{
                            px: 1.5,
                            py: 0.5,
                            borderRadius: 2,
                            bgcolor: "#e3f2fd",
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          Capacity: {row.capacity}
                        </Box>

                        <Box
                          sx={{
                            px: 1.5,
                            py: 0.5,
                            borderRadius: 2,
                            bgcolor: "#e8f5e9",
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          Rooms: {row.total_rooms}
                        </Box>

                        <Box
                          sx={{
                            px: 1.5,
                            py: 0.5,
                            borderRadius: 2,
                            bgcolor: "#fff3e0",
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          Students: {row.total_students}
                        </Box>

                        <Box
                          sx={{
                            px: 1.5,
                            py: 0.5,
                            borderRadius: 2,
                            bgcolor: "#ede7f6",
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          Occupied: {row.total_occupancy}
                        </Box>
                      </Stack>

                      <Typography variant="body2" mt={1}>
                        <b>Warden:</b> {row.warden_name} |   📞 {row.warden_contact}
                      </Typography>


                    </Box>

                    {/* RIGHT SIDE BUTTONS */}
                    <Stack direction="row" spacing={1}>
                      {access?.is_edit === "1" && (

                        <Button
                          size="small"
                          variant="contained"
                          color="primary"
                          sx={{ minWidth: 100 }}
                          onClick={() => navigate(`/rooms/${row.id}`)}
                        >
                          View Rooms
                        </Button>

                      )}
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
      <Dialog
        open={openAddModal}
        onClose={() => setOpenAddModal(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editMode ? "Update Hostel" : "Add Hostel"}
        </DialogTitle>

        <DialogContent sx={{ mt: 2 }}>
          <TextField
            fullWidth
            label="Hostel Name"
            margin="normal"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <FormControl fullWidth margin="normal">
            <InputLabel>Select Type</InputLabel>
            <Select
              value={type}
              label="Select Type"
              onChange={(e) => setType(e.target.value)}
            >
              <MenuItem value="boys">Boys</MenuItem>
              <MenuItem value="girls">Girls</MenuItem>
              <MenuItem value="mixed">Mixed</MenuItem>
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

          <TextField
            fullWidth
            label="Address"
            margin="normal"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />

          <TextField
            fullWidth
            label="Warden Name"
            margin="normal"
            value={wardenName}
            onChange={(e) => setWardenName(e.target.value)}
          />

          <TextField
            fullWidth
            label="Warden Contact"
            margin="normal"
            value={wardenContact}
            onChange={(e) => setWardenContact(e.target.value)}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenAddModal(false)}>Cancel</Button>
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

      {/* Delete Modal */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>

        <DialogContent>
          <Typography>
            Are you sure you want to delete this hostel?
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

export default Hostel;