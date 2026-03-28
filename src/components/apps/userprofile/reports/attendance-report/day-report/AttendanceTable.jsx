import React, { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from "@mui/material";
import dayjs from "dayjs";

const AttendanceTable = ({ studentData, selectedMonth, selectedYear }) => {
    const [dates, setDates] = useState([]);

    // Generate dates for the selected month
    useEffect(() => {
        const startDate = dayjs(`${selectedYear}-${selectedMonth}-01`);
        const daysInMonth = startDate.daysInMonth();
        const newDates = Array.from({ length: daysInMonth }, (_, i) =>
            startDate.date(i + 1)
        );
        setDates(newDates);
    }, [selectedMonth, selectedYear]);

    return (
        <TableContainer component={Paper}>
            <Table>
                {/* Table Header */}
                <TableHead>
                    <TableRow>
                        <TableCell sx={{ fontWeight: "bold" }}>Employee</TableCell>
                        {dates.map((date) => (
                            <TableCell
                                key={date.format("YYYY-MM-DD")}
                                sx={{
                                    fontWeight: "bold",
                                    backgroundColor: date.day() === 0 ? "#f28b82" : "inherit",
                                    textAlign: "center",
                                }}
                            >
                                {date.format("ddd")} <br />
                                {date.format("DD")}
                            </TableCell>
                        ))}
                    </TableRow>
                </TableHead>

                {/* Table Body */}
                <TableBody>
                    {studentData.map((student) => (
                        <TableRow key={student.studentName}>
                            <TableCell>{student.studentName}</TableCell>
                            {dates.map((date) => {
                                const attendanceRecord = student.attendance.find(
                                    (att) => att.date === date.format("YYYY-MM-DD")
                                );
                                return (
                                    <TableCell
                                        key={date.format("YYYY-MM-DD")}
                                        sx={{
                                            backgroundColor: date.day() === 0 ? "#f28b82" : "inherit",
                                            textAlign: "center",
                                        }}
                                    >
                                        {attendanceRecord ? attendanceRecord.status : "-"}
                                    </TableCell>
                                );
                            })}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
};