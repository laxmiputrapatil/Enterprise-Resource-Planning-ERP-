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
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import BlankCard from "src/components/shared/BlankCard";
import breadcrumbImg from "src/assets/images/breadcrumb/emailSv.png";
import NoData from "src/assets/NoData.jpg";
import { axiosInstance } from "../../api/apiInstance";
import toast from "react-hot-toast";
import { hitApi } from "../../api/apiCall";
import SelectReact from "react-select";
import { useNavigate } from "react-router";

const mId = 3;
const sId = 8;

const TimeTable = () => {
  const [rows, setRows] = useState([]);
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [openModal, setOpenModal] = useState(false);
  const [classList, setClassList] = useState([]);
  const [sectionList, setSectionList] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);

  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [currentTimetableId, setCurrentTimetableId] = useState(null);

  const [periodList, setPeriodList] = useState([]);
  const [subjectList, setSubjectList] = useState([]);
  const [teacherList, setTeacherList] = useState([]);

  const [selectedDay, setSelectedDay] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  const [detailLoading, setDetailLoading] = useState(false);

  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewHeader, setViewHeader] = useState(null);
  const [viewTimetable, setViewTimetable] = useState({});
  const [viewLoading, setViewLoading] = useState(false);
  const [permissions, setPermissions] = useState({
    is_add: "0",
    is_edit: "0",
    is_delete: "0",
    is_view: "0"
  });

  useEffect(() => {
    async function getAccessDetails() {
      const fd = new FormData();
      fd.append("subMenu", sId);
      fd.append("menuId", mId);

      const res = await hitApi("permission/permission", "getAccessDetails", fd);
      // console.log("Access Details Response", res);

      if (res?.data?.length > 0) {
        setPermissions(res.data[0]);
      }
    }

    getAccessDetails();
  }, []);

  useEffect(() => {
    fetchList("");
    fetchClass();
    fetchPeriods();
    fetchSubjects();
    fetchTeacherList();
  }, []);

  async function fetchList(search = "") {
    try {
      setLoading(true);

      const fd = new FormData();
      fd.append("programType", "getTimetableList");
      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("branch_id", localStorage.getItem("currentBranchId") || "");
      fd.append("searchTerm", search);   // ✅ added

      const response = await axiosInstance.post(
        "timeTable/timeTable",
        fd
      );

      if (response?.data?.success) {
        setRows(response.data.data || []);
      }

    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }
  const handleView = (id) => {
    navigate(`/time-table-view/${id}`);
  };

  const getAllPeriods = () => {
    const days = Object.values(viewTimetable || {});
    const all = days.flat();

    const unique = [...new Map(all.map(p => [p.period_id, p])).values()];

    return unique.sort((a, b) =>
      a.start_time.localeCompare(b.start_time)
    );
  };

  async function fetchClass() {
    const fd = new FormData();
    fd.append("programType", "getClassDetailsOnChangeOfBranch");
    fd.append("authToken", localStorage.getItem("authToken") || "");
    fd.append("token", localStorage.getItem("token") || "");
    fd.append("branch", localStorage.getItem("currentBranchId") || "");
    fd.append("session", localStorage.getItem("sessionId") || "");

    try {
      const response = await axiosInstance.post("academic/classCurl", fd);

      if (response?.data?.success) {
        setClassList(response.data.data || []);
      }
    } catch (error) {
      console.error(error);
    }
  }


  async function fetchSectionList(classId) {
    const fd = new FormData();
    fd.append("programType", "getMultipleSectionDetailsOnChangeOfBranch");
    fd.append("authToken", localStorage.getItem("authToken") || "");
    fd.append("token", localStorage.getItem("token") || "");
    fd.append("branch[]", localStorage.getItem("currentBranchId") || "");
    fd.append("class[]", classId);
    fd.append("session", localStorage.getItem("sessionId") || "");

    try {
      const response = await axiosInstance.post(
        "multiple/getMultipleDetails",
        fd
      );

      if (response?.data?.success) {
        setSectionList(response.data.data || []);
      }
    } catch (error) {
      console.error(error);
    }
  }



  const handleClassChange = (event) => {
    const classId = event.target.value;
    setSelectedClass(classId);
    setSelectedSection("");
    fetchSectionList(classId);
  };


  async function handleSubmit() {
    if (!selectedClass || !selectedSection) {
      alert("Please select Class and Section");
      return;
    }

    try {
      setSubmitLoading(true);

      const fd = new FormData();

      fd.append(
        "programType",
        editMode ? "updateTimetable" : "addTimetable"
      );

      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("branch_id", localStorage.getItem("currentBranchId") || "");
      fd.append("class_id", selectedClass);
      fd.append("section_id", selectedSection);
      fd.append("schoolyear_id", localStorage.getItem("sessionId") || "");

      if (editMode) {
        fd.append("id", editId);
      }

      const response = await axiosInstance.post(
        "timeTable/timeTable",
        fd
      );

      if (response?.data?.success) {
        toast.success(response.data.message || "Time Table saved successfully");


        await fetchList();

        // Reset everything
        setOpenModal(false);
        setSelectedClass("");
        setSelectedSection("");
        setSectionList([]);
        setEditMode(false);
        setEditId(null);
      } else {
        toast.error(response?.data?.message || "Failed to save Time Table");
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
      fd.append("programType", "deleteTimetable"); // <-- correct delete type
      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("branch_id", localStorage.getItem("currentBranchId") || "");
      fd.append("id", deleteId);

      const response = await axiosInstance.post(
        "timeTable/timeTable",
        fd
      );

      if (response?.data?.success) {
        toast.success(response.data.message || "Time Table deleted successfully");
        await fetchList();
        setDeleteOpen(false);
        setDeleteId(null);
      } else {
        toast.error(response?.data?.message || "Delete failed");
      }

    } catch (error) {
      console.error(error);
    }
  }

  const handleEdit = async (row) => {
    setEditMode(true);
    setEditId(row.id);

    setSelectedClass(row.class_id);
    setSelectedSection(row.section_id);

    // Load sections of selected class
    await fetchSectionList(row.class_id);

    setOpenModal(true);
  };

  async function fetchPeriods() {
    const fd = new FormData();
    fd.append("programType", "getAllTimetablePeriods");
    fd.append("authToken", localStorage.getItem("authToken") || "");
    fd.append("token", localStorage.getItem("token") || "");
    fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

    const response = await axiosInstance.post(
      "timeTable/timeTable",
      fd
    );

    if (response?.data?.success) {
      setPeriodList(response.data.data || []);
    }
  }

  async function fetchSubjects() {
    const fd = new FormData();
    fd.append("programType", "getSubjectDetailsOnChangeOfBranch");
    fd.append("authToken", localStorage.getItem("authToken") || "");
    fd.append("token", localStorage.getItem("token") || "");
    fd.append("branch", localStorage.getItem("currentBranchId") || "");
    fd.append("centerBranch", localStorage.getItem("currentBranchId") || "");
    fd.append("session", localStorage.getItem("sessionId") || "");

    const response = await axiosInstance.post(
      "academic/subjectCurl",
      fd
    );

    if (response?.data?.success) {
      setSubjectList(response.data.data || []);
    }
  }

  async function fetchTeacherList() {
    const fd = new FormData();
    fd.append("role", 22);
    fd.append("limit", 10000);
    fd.append("programType", "getEmployeeDetails");
    fd.append("authToken", localStorage.getItem("authToken") || "");
    fd.append("token", localStorage.getItem("token") || "");
    fd.append("centerBranch", localStorage.getItem("currentBranchId") || "");
    fd.append("session", localStorage.getItem("sessionId") || "");

    const response = await axiosInstance.post(
      "employee/employeeCurl",
      fd
    );

    if (response?.data?.success) {
      const formatted = response.data.data.map((t) => ({
        value: t.id,
        label: t.name,
      }));

      setTeacherList(formatted);
    }
  }

  async function handleAddSubject() {
    if (!selectedDay || !selectedPeriod || !selectedSubject || !selectedTeacher) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      setDetailLoading(true);

      const fd = new FormData();
      fd.append("programType", "addTimetableDetail");
      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("timetable_id", currentTimetableId);
      fd.append("day", selectedDay);
      fd.append("period_id", selectedPeriod);
      fd.append("subject_id", selectedSubject);
      fd.append("teacher_id", selectedTeacher.value);


      const response = await axiosInstance.post(
        "timeTable/timeTable",
        fd
      );

      console.log("Add Subject Response:", response);



      if (response?.data?.success) {
        toast.success(response.data.message || "Subject Added");

        setSubjectModalOpen(false);

        setSelectedDay("");
        setSelectedPeriod("");
        setSelectedSubject("");
        setSelectedTeacher(null);
      } else {
        toast.error(response?.data?.message || "Failed");
      }

    } catch (error) {
      console.error(error);
    } finally {
      setDetailLoading(false);
    }
  }

  useEffect(() => {

    const delayDebounce = setTimeout(() => {
      fetchList(searchTerm);
    }, 500);

    return () => clearTimeout(delayDebounce);

  }, [searchTerm]);


  return (
    <PageContainer title="Time Table" description="Timetable List">
      <Breadcrumb
        title="Time Table"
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
            placeholder="Search Class / Section..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </Box>

        <Box>

          <Button
            variant="contained"
            color="secondary"
            sx={{ mr: 2 }}
onClick={()=> navigate("/periods")}
          >
            View Periods
          </Button>


          {/* Add Button */}
          {permissions.is_add === "1" && (
            <Button
              variant="contained"
              color="primary"
              onClick={() => setOpenModal(true)}
            >
              Add Time Table
            </Button>
          )}

        </Box>
      </Box>

      <Grid container spacing={2} mt={4}>
        {/* 🔥 Skeleton Loader */}
        {loading && rows.length === 0 &&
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

        {/* 🔥 Timetable Cards */}
        {rows.map((row, index) => (
          <Grid key={row.id} size={{ xs: 12 }}>
            <BlankCard>
              <Box
                sx={{
                  backgroundColor:
                    index % 2 === 0 ? "white" : "#ECF2FF",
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
                        {row.class_name?.charAt(0)}
                      </Avatar>

                      <Box>
                        <Typography
                          variant="subtitle1"
                          fontWeight={600}
                        >
                          {row.class_name} - {row.section_name}
                        </Typography>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                        >
                          {row.branch_name}
                        </Typography>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          Academic Year: {row.schoolyear}
                        </Typography>

                        <Typography
                          variant="caption"
                          display="block"
                          color="primary"
                        >
                          Total Periods: {row.total_periods}
                        </Typography>
                      </Box>
                    </Box>

                    <Stack direction="row" spacing={1}>
                      {permissions.is_view === "1" && (
                        <Button
                          size="small"
                          variant="outlined"
                          color="info"
                          onClick={() => handleView(row.id)}
                        >
                          Time Table
                        </Button>
                      )}
                      {/* <Button
                                                size="small"
                                                variant="contained"
                                                onClick={() => {
                                                    setCurrentTimetableId(row.id);
                                                    setSubjectModalOpen(true);
                                                }}
                                            >
                                                Add Subject
                                            </Button> */}
                      {permissions.is_edit === "1" && (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handleEdit(row)}
                        >
                          Edit
                        </Button>
                      )}


                      {permissions.is_delete === "1" && (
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
            <Stack alignItems="center" justifyContent="center" mt={3}>
              <img src={NoData} alt="No Data" width={300} />
              <Typography variant="h6">No Record Found</Typography>
            </Stack>
          </Grid>
        )}
      </Grid>

      <Dialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editMode ? "Update Time Table" : "Add Time Table"}
        </DialogTitle>

        <DialogContent sx={{ mt: 2 }}>
          {/* Select Class */}
          <FormControl fullWidth margin="normal">
            <InputLabel>Select Class</InputLabel>
            <Select
              value={selectedClass}
              label="Select Class"
              onChange={handleClassChange}
            >
              {classList.map((cls) => (
                <MenuItem key={cls.id} value={cls.id}>
                  {cls.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Select Section */}
          <FormControl fullWidth margin="normal" disabled={!selectedClass}>
            <InputLabel>Select Section</InputLabel>
            <Select
              value={selectedSection}
              label="Select Section"
              onChange={(e) => setSelectedSection(e.target.value)}
            >
              {sectionList.map((sec) => (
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
            onClick={handleSubmit}
            disabled={submitLoading}
          >
            {submitLoading
              ? "Please wait..."
              : editMode
                ? "Update"
                : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this timetable?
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

      <Dialog
        open={subjectModalOpen}
        onClose={() => setSubjectModalOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Add Subject to Timetable</DialogTitle>

        <DialogContent sx={{ mt: 2 }}>

          {/* Select Day */}
          <FormControl fullWidth margin="normal">
            <InputLabel>Select Day</InputLabel>
            <Select
              value={selectedDay}
              label="Select Day"
              onChange={(e) => setSelectedDay(e.target.value)}
            >
              {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(day => (
                <MenuItem key={day} value={day}>{day}</MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Select Period */}
          <FormControl fullWidth margin="normal">
            <InputLabel>Select Period</InputLabel>
            <Select
              value={selectedPeriod}
              label="Select Period"
              onChange={(e) => setSelectedPeriod(e.target.value)}
            >
              {periodList.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.name} ({p.start_time} - {p.end_time})
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Select Subject */}
          <FormControl fullWidth margin="normal">
            <InputLabel>Select Subject</InputLabel>
            <Select
              value={selectedSubject}
              label="Select Subject"
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              {subjectList.map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {s.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Select Teacher (React Select) */}
          <Box mt={2}>
            <Typography variant="subtitle2" gutterBottom>
              Select Teacher
            </Typography>
            <SelectReact
              options={teacherList}
              value={selectedTeacher}
              onChange={setSelectedTeacher}
              placeholder="Select Teacher"
              menuPortalTarget={document.body}
              menuPosition="fixed"
              styles={{
                menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                control: (base, state) => ({
                  ...base,
                  minHeight: 56,
                  borderColor: state.isFocused ? "#1976d2" : base.borderColor,
                  boxShadow: state.isFocused ? "0 0 0 1px #1976d2" : "none",
                  "&:hover": {
                    borderColor: "#1976d2"
                  }
                })
              }}
            />
          </Box>

        </DialogContent>

        <DialogActions>
          <Button onClick={() => setSubjectModalOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleAddSubject}
            disabled={detailLoading}
          >
            {detailLoading ? "Adding..." : "Add"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>
          Timetable View
        </DialogTitle>

        <DialogContent>

          {viewHeader && (
            <Box mb={3}>
              <Typography variant="h6">
                {viewHeader.class_name} - {viewHeader.section_name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {viewHeader.branch_name}
              </Typography>
              <Typography variant="body2">
                Academic Year: {viewHeader.school_year}
              </Typography>
            </Box>
          )}

          {viewLoading ? (
            <Typography>Loading...</Typography>
          ) : (
            <Box sx={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  textAlign: "center"
                }}
              >
                <thead>
                  <tr style={{ background: "#1976d2", color: "white" }}>
                    <th style={{ padding: 10, border: "1px solid #ddd" }}>
                      Period
                    </th>
                    {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(day => (
                      <th key={day} style={{ padding: 10, border: "1px solid #ddd" }}>
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {getAllPeriods().map((period) => (
                    <tr key={period.period_id}>
                      <td style={{ padding: 10, border: "1px solid #ddd", fontWeight: 600 }}>
                        {period.period_name}
                        <br />
                        <small>
                          {period.start_time} - {period.end_time}
                        </small>
                      </td>

                      {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(day => {
                        const entry = viewTimetable?.[day]?.find(
                          p => p.period_id === period.period_id
                        );

                        return (
                          <td key={day} style={{ padding: 10, border: "1px solid #ddd" }}>
                            {entry ? (
                              <>
                                <Typography variant="body2" fontWeight={600}>
                                  {entry.subject_name}
                                </Typography>
                                <Typography variant="caption" display="block">
                                  {entry.teacher_name}
                                </Typography>
                              </>
                            ) : (
                              "-"
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Box>
          )}

        </DialogContent>

        <DialogActions>
          <Button onClick={() => setViewModalOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </PageContainer>
  );
};

export default TimeTable;