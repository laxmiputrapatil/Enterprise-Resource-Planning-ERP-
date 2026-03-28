import {
  Box,
  Button,
  CardContent,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Grid2 as Grid,
  Stack,
  Typography,
} from '@mui/material';
import React from 'react';
import { AccessibilityNew, CheckCircle, Receipt } from '@mui/icons-material';
import user7 from 'src/assets/images/profile/user-7.jpg';
import BlankCard from '../../../shared/BlankCard';
import { buttonStyle } from '../../../../utils/buttonStyle';

function EmployeeListCard({
  emp,
  idx,
  handleGeneratePayslip,
  setSelectedStaffIds,
  selectedStaffIds,
  addPermission,
}) {
  return (
    <Grid
      key={emp.id}
      size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
      sx={{
        '&:hover': {
          backgroundColor: '#f0f0f0',
          cursor: 'pointer',
          transform: 'scale(1.02)',
          boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
        },
        transition: 'all 0.2s ease',
        padding: '5px',
      }}
    >
      <Box>
        <BlankCard>
          <Box
            sx={{
              backgroundColor: idx % 2 === 0 ? 'white' : '#ECF2FF',
            }}
          />
          <CardContent
            sx={{
              pt: { xs: '20px', sm: '24px', lg: '24px' }, // 10px padding-top only on xs
              pr: { xs: '20px', sm: '24px', lg: '24px' }, // same for right
              pb: { xs: '12px !important', sm: '24px', lg: '24px !important' }, // override padding-bottom on xs only
              pl: { xs: '20px', sm: '24px', lg: '24px' }, // same for left
            }}
          >
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={2}
              alignItems={{ xs: 'stretch', md: 'center' }}
              justifyContent="space-between"
            >
              {/* <FormGroup>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={selectedStaffIds.includes(emp.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedStaffIds((prev) => [...prev, emp.id]);
                        } else {
                          setSelectedStaffIds((prev) => prev.filter((id) => id !== emp.id));
                        }
                      }}
                    />
                  }
                  label=""
                />
              </FormGroup> */}
              {/* Image + Info */}
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                alignItems="center"
                spacing={2}
                width="100%"
              >
                {/* <Box
                  src={emp?.photo || user7}
                  component="img"
                  width={100}
                  sx={{ borderRadius: 1 }}
                /> */}
                {/* <Box
                  component="img"
                  src={emp?.photo || user7}
                  width={100}
                  onClick={() => {
                    if (selectedStaffIds.includes(emp.id)) {
                      setSelectedStaffIds((prev) => prev.filter((id) => id !== emp.id));
                    } else {
                      setSelectedStaffIds((prev) => [...prev, emp.id]);
                    }
                  }}
                  sx={{
                    borderRadius: 1,
                    cursor: 'pointer',
                    border: selectedStaffIds.includes(emp.id)
                      ? '3px solid #1976d2'
                      : '2px solid transparent',
                    boxShadow: selectedStaffIds.includes(emp.id)
                      ? '0 0 6px rgba(25, 118, 210, 0.6)'
                      : 'none',
                    transition: 'all 0.2s ease-in-out',
                  }}
                /> */}
                <Box
                  sx={{ position: 'relative', display: 'inline-block' }}
                  onClick={() => {
                    if (!Boolean(Number(addPermission))) return;
                    if (selectedStaffIds.includes(emp.id)) {
                      setSelectedStaffIds((prev) => prev.filter((id) => id !== emp.id));
                    } else {
                      setSelectedStaffIds((prev) => [...prev, emp.id]);
                    }
                  }}
                >
                  {/* Employee Image */}
                  <Box
                    component="img"
                    src={emp?.photo || user7}
                    width={100}
                    sx={{
                      borderRadius: 1,
                      cursor: 'pointer',
                      border: selectedStaffIds.includes(emp.id)
                        ? '3px solid #5D87FF'
                        : '2px solid transparent',
                      transition: 'all 0.2s ease-in-out',
                    }}
                  />

                  {/* Check icon always shown, color depends on selection */}
                  <CheckCircle
                    sx={{
                      position: 'absolute',
                      bottom: 4,
                      right: 4,
                      fontSize: 24,
                      color: selectedStaffIds.includes(emp.id) ? '#5D87FF' : '#9e9e9e',
                      transition: 'color 0.2s ease-in-out',
                    }}
                  />
                </Box>
                <Stack
                  spacing={0.5}
                  alignItems={{ xs: 'center', md: 'flex-start' }}
                  textAlign={{ xs: 'center', md: 'left' }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="center"
                    spacing={1}
                    flexWrap="wrap"
                  >
                    <Typography fontWeight={600} fontSize="1rem">
                      {emp.name}
                    </Typography>
                    <Typography fontWeight={600} fontSize="1rem">
                      {emp.staff_id}
                    </Typography>
                  </Stack>
                  <Typography variant="body2">{emp.branchName}</Typography>
                </Stack>
              </Stack>
              {/* Action Buttons */}
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', md: 'row' },
                  alignItems: { xs: 'stretch', md: 'center' },
                  justifyContent: 'center',
                  width: { xs: '100%', md: 'auto' },
                  mt: { xs: 2, md: 0 },
                  gap: { xs: 1.5, md: 0 },
                }}
              >
                {/* Generate Payslip Button - Desktop */}
                <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleGeneratePayslip(emp);
                    }}
                    startIcon={<Receipt />}
                    sx={{ ...buttonStyle }}
                    disabled={!Boolean(Number(addPermission))}
                  >
                    Generate Payslip
                  </Button>
                </Box>

                {/* Divider before Generate Payslip - Mobile */}
                <Box
                  sx={{
                    display: { xs: 'block', md: 'none' },
                    width: '100%',
                    height: '1px',
                    backgroundColor: 'rgba(0, 0, 0, 0.12)',
                    marginBottom: '-7px',
                  }}
                />

                {/* Permissions - Mobile */}
                <Box sx={{ display: { xs: 'block', md: 'none' } }}>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleGeneratePayslip(emp);
                    }}
                    disabled={!Boolean(Number(addPermission))}
                    startIcon={<Receipt />}
                    sx={{ ...buttonStyle }}
                    fullWidth
                  >
                    Generate Payslip
                  </Button>
                </Box>
              </Box>
            </Stack>
          </CardContent>
        </BlankCard>
      </Box>
    </Grid>
  );
}

export default EmployeeListCard;
