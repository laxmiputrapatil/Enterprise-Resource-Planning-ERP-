import React, { useEffect, useState } from "react";
import { useParams } from "react-router";
import {
  Box,
  Typography,
  Paper,
  CircularProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  DialogActions,
} from "@mui/material";
import PageContainer from "../../components/container/PageContainer";
import Breadcrumb from "../../layouts/full/shared/breadcrumb/Breadcrumb";
import { axiosInstance } from "../../api/apiInstance";
import toast from "react-hot-toast";
import SelectReact from "react-select";

import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const TimeTableView = () => {
  const { id } = useParams();

  // console.log("Timetable ID from URL:", id);

  const [header, setHeader] = useState(null);
  const [timetable, setTimetable] = useState({});
  const [loading, setLoading] = useState(false);

  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [periodList, setPeriodList] = useState([]);
  const [subjectList, setSubjectList] = useState([]);
  const [teacherList, setTeacherList] = useState([]);

  const [selectedDay, setSelectedDay] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  const [detailLoading, setDetailLoading] = useState(false);

  const [editMode, setEditMode] = useState(false);
  const [editDetailId, setEditDetailId] = useState(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteDetailId, setDeleteDetailId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {

    fetchPeriods();

    fetchSubjects();
    fetchTeacherList()
  }, []);


  const fetchPeriods = async () => {
    const fd = new FormData();
    fd.append("programType", "getAllTimetablePeriods");
    fd.append("authToken", localStorage.getItem("authToken") || "");
    fd.append("token", localStorage.getItem("token") || "");
    fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

    const res = await axiosInstance.post("timeTable/timeTable", fd);

    if (res?.data?.success) {
      setPeriodList(res.data.data || []);
    }
  };

  const fetchSubjects = async () => {
    const fd = new FormData();
    fd.append("programType", "getSubjectDetailsOnChangeOfBranch");
    fd.append("authToken", localStorage.getItem("authToken") || "");
    fd.append("token", localStorage.getItem("token") || "");
    fd.append("branch", localStorage.getItem("currentBranchId") || "");
    fd.append("session", localStorage.getItem("sessionId") || "");

    const res = await axiosInstance.post("academic/subjectCurl", fd);

    if (res?.data?.success) {
      setSubjectList(res.data.data || []);
    }
  };

  const fetchTeacherList = async () => {
    const fd = new FormData();
    fd.append("role", 22);
    fd.append("limit", 10000);
    fd.append("programType", "getEmployeeDetails");
    fd.append("authToken", localStorage.getItem("authToken") || "");
    fd.append("token", localStorage.getItem("token") || "");
    fd.append("centerBranch", localStorage.getItem("currentBranchId") || "");
    fd.append("session", localStorage.getItem("sessionId") || "");

    const res = await axiosInstance.post("employee/employeeCurl", fd);

    if (res?.data?.success) {
      const formatted = res.data.data.map((t) => ({
        value: t.id,
        label: t.name,
      }));
      setTeacherList(formatted);
    }
  };



  const handleAddSubject = async () => {
    if (!selectedDay || !selectedPeriod || !selectedSubject || !selectedTeacher) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      setDetailLoading(true);

      const fd = new FormData();

      fd.append(
        "programType",
        editMode ? "updateTimetableDetail" : "addTimetableDetail"
      );

      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("timetable_id", id);
      fd.append("day", selectedDay);
      fd.append("period_id", selectedPeriod);
      fd.append("subject_id", selectedSubject);
      fd.append("teacher_id", selectedTeacher.value);

      if (editMode) {
        fd.append("id", editDetailId); // 🔥 send detail id
      }

      fd.entries().forEach(([key, value]) => {
        console.log(`${key}: ${value}`);
      });

      const res = await axiosInstance.post("timeTable/timeTable", fd);

      console.log("Add/Update Subject Response:", res);

      if (res?.data?.success) {
        toast.success(editMode ? "Updated Successfully" : "Subject Added");

        setSubjectModalOpen(false);
        fetchTimetable();

        // Reset everything
        setEditMode(false);
        setEditDetailId(null);
        setSelectedDay("");
        setSelectedPeriod("");
        setSelectedSubject("");
        setSelectedTeacher(null);
      }
      else{
        toast.error(res?.data?.message || "Operation failed");
      }
    } catch (error) {
      toast.error("Failed");
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetable();
  }, [id]);

  const handleDelete = async () => {
    try {
      setDeleteLoading(true);

      const fd = new FormData();
      fd.append("programType", "deleteTimetableDetail");
      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("id", deleteDetailId);

      const res = await axiosInstance.post("timeTable/timeTable", fd);

      console.log("Delete Response:", res);

      if (res?.data?.success) {
        toast.success("Deleted Successfully");
        setDeleteOpen(false);
        setDeleteDetailId(null);
        fetchTimetable();
      } else {
        toast.error(res?.data?.message || "Delete failed");
      }

    } catch (error) {
      toast.error("Failed");
    } finally {
      setDeleteLoading(false);
    }
  };
  const fetchTimetable = async () => {
    try {
      setLoading(true);

      const fd = new FormData();
      fd.append("programType", "getTimetableFullView");
      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("branch_id", localStorage.getItem("currentBranchId") || "");
      fd.append("timetable_id", id);

      const response = await axiosInstance.post(
        "timeTable/timeTable",
        fd
      );

      console.log("Timetable Response:", response);

      if (response?.data?.success) {
        setHeader(response.data.data.header);
        setTimetable(response.data.data.timetable);
      } else {
        toast.error("Failed to fetch timetable");
      }

    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const getAllPeriods = () => {
    const allDays = Object.values(timetable || {});
    const all = allDays.flat();

    const unique = [
      ...new Map(all.map((p) => [p.period_id, p])).values(),
    ];

    return unique.sort((a, b) =>
      a.start_time.localeCompare(b.start_time)
    );
  };

  const handleEditDetail = (entry, day) => {
    setEditMode(true);
    setEditDetailId(entry.id); // 🔥 IMPORTANT

    setSelectedDay(day);
    setSelectedPeriod(entry.period_id);
    setSelectedSubject(entry.subject_id);

    setSelectedTeacher({
      value: entry.teacher_id,
      label: entry.teacher_name,
    });

    setSubjectModalOpen(true);
  };

  const handleDeleteClick = (detailId) => {
    setDeleteDetailId(detailId);
    setDeleteOpen(true);
  };

  const periods = getAllPeriods();
  const isEmpty = periods.length === 0;

  const formatTimeTo12Hour = (time) => {
  if (!time) return "";

  const [hours, minutes] = time.split(":");
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;

  return `${hour12}:${minutes} ${ampm}`;
};

  return (
    <PageContainer title="Time Table View" description="Full Timetable">
      <Breadcrumb
        title="Time Table View"
        subtitle={header?.branch_name || ""}
      />

      {loading ? (
        <Box textAlign="center" mt={5}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {header && (
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h5" fontWeight={600}>
                {header.class_name} - {header.section_name}
              </Typography>

              <Typography color="text.secondary">
                Academic Year: {header.school_year}
              </Typography>
            </Paper>
          )}

          <Box display="flex" justifyContent="flex-end" mb={2}>
            <Button
              variant="contained"
              onClick={() => setSubjectModalOpen(true)}
            >
              Add Subject
            </Button>
          </Box>

          <Paper sx={{ p: 2 }}>
            {isEmpty ? (
              <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                minHeight="200px"
                flexDirection="column"
              >
                <Typography variant="h6" color="text.secondary">
                  No Data Available
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No subjects have been added to this timetable yet.
                </Typography>
              </Box>
            ) : (
              <Box sx={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    textAlign: "center",
                  }}
                >
                  <thead>
                    <tr style={{ background: "#6366F1", color: "#fff" }}>
                      <th style={cellStyle}>Period</th>
                      {days.map((day) => (
                        <th key={day} style={cellStyle}>
                          {day}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {periods.map((period) => (
                      <tr key={period.period_id}>
                        <td style={{ ...cellStyle, fontWeight: 600 }}>
                          {period.period_name}
                          <br />
                          <small>
                           {formatTimeTo12Hour(period.start_time)} - {formatTimeTo12Hour(period.end_time)}
                          </small>
                        </td>

                        {days.map((day) => {
                          const entry = timetable?.[day]?.find(
                            (p) => p.period_id === period.period_id
                          );

                          return (
                            <td key={day} style={cellStyle}>
                              {entry ? (
                                <>
                                  <Typography fontWeight={600}>
                                    {entry.subject_name}
                                  </Typography>

                                  <Typography variant="caption" display="block">
                                    {entry.teacher_name}
                                  </Typography>

                                  <Box mt={1} display="flex" gap={1} justifyContent="center">
                                    <Tooltip title="Edit">
                                      <IconButton
                                        size="small"
                                        color="primary"
                                        onClick={() => handleEditDetail(entry, day)}
                                      >
                                        <EditIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>

                                    <Tooltip title="Delete">
                                      <IconButton
                                        size="small"
                                        color="error"
                                        onClick={() => handleDeleteClick(entry.id)}
                                      >
                                        <DeleteIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                  </Box>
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
          </Paper>

          <Dialog
            open={subjectModalOpen}
            onClose={() => setSubjectModalOpen(false)}
            fullWidth
            maxWidth="sm"
          >
            <DialogTitle>
              {editMode ? "Update Subject" : "Add Subject"}
            </DialogTitle>

            <DialogContent sx={{ mt: 2 }}>

              <FormControl fullWidth margin="normal">
                <InputLabel>Select Day</InputLabel>
                <Select
                  value={selectedDay}
                  label="Select Day"
                  onChange={(e) => setSelectedDay(e.target.value)}
                >
                  {days.map(day => (
                    <MenuItem key={day} value={day}>{day}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth margin="normal" disabled={editMode}>
                <InputLabel>Select Period</InputLabel>
                <Select
                  value={selectedPeriod}
                  label="Select Period"
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                >
                  {periodList.map(p => (
                    <MenuItem key={p.id} value={p.id}>
                  {p.name} ({formatTimeTo12Hour(p.start_time)} - {formatTimeTo12Hour(p.end_time)})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth margin="normal">
                <InputLabel>Select Subject</InputLabel>
                <Select
                  value={selectedSubject}
                  label="Select Subject"
                  onChange={(e) => setSelectedSubject(e.target.value)}
                >
                  {subjectList.map(s => (
                    <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>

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
                        borderColor: "#1976d2",
                      },
                    }),
                  }}
                />
              </Box>

            </DialogContent>

            <DialogActions>
              <Button onClick={() => setSubjectModalOpen(false)}>Cancel</Button>
              <Button
                variant="contained"
                onClick={handleAddSubject}
                disabled={detailLoading}
              >
                {detailLoading
                  ? editMode
                    ? "Updating..."
                    : "Adding..."
                  : editMode
                    ? "Update"
                    : "Add"}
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
                Are you sure you want to delete this subject?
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
                disabled={deleteLoading}
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </Button>
            </DialogActions>
          </Dialog>
        </>
      )}
    </PageContainer>
  );
};

const cellStyle = {
  padding: 12,
  border: "1px solid #ddd",
};

export default TimeTableView;