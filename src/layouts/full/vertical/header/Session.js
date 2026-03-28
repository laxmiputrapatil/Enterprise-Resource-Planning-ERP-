import React, { useState, useEffect } from 'react';
import { Menu, MenuItem, IconButton, Typography, Stack } from '@mui/material';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import iconDdDate from 'src/assets/images/svgs/icon-dd-date.svg'
import { getSettingsData } from '../../../../api/settings';

const Session = () => {
  const [data, setData] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [selectedYear, setSelectedYear] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  useEffect(() => {
    const fetchAcademicYears = async () => {
      try {
        const response = await getSettingsData(
          'settings/sessionSettingsCurl',
          'getSessionDetailsForSelect',
          new FormData()
        );

        // console.log("API Response:", response); // Debugging step

        const academicData = Array.isArray(response.data) ? response.data : [];
        setData(academicData);

        const storedSession = localStorage.getItem('sessionId');
        const current = storedSession ? Number(storedSession) : response.currentSession;

        const currentYear = academicData.find((ele) => ele.value === current);
        if (currentYear) {
          setCurrentSession(current);
          setSelectedYear(currentYear.school_year);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchAcademicYears();
  }, []);

  useEffect(() => {
    if (currentSession !== null) {
      localStorage.setItem('sessionId', String(currentSession));
      localStorage.setItem('currentSession', String(selectedYear));
    }
  }, [currentSession, selectedYear]);

  const handleYearChange = (year) => {
    setSelectedYear(year.school_year);
    setCurrentSession(year.id);
    setAnchorEl(null);
    window.location.reload();
  };

  return (
    <>
      <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
        <img src={iconDdDate} />
        {/* <Typography ml={1}>Academic Year: {selectedYear || 'Select Academic Year'}</Typography> */}
      </IconButton>
      <Menu anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)}>
        {Array.isArray(data) && data.length > 0 ? (
          data.map((year) => (
            <MenuItem key={year.id} onClick={() => handleYearChange(year)}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography>{year.school_year}</Typography>
              </Stack>
            </MenuItem>
          ))
        ) : (
          <MenuItem disabled>No academic years available</MenuItem>
        )}
      </Menu>

    </>
  );
};

export default Session;
