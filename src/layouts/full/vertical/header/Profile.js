import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Box, Menu, Avatar, Typography, Button, IconButton } from '@mui/material';
import ProfileImg from 'src/assets/images/profile/user-1.jpg';
import Scrollbar from 'src/components/custom-scroll/Scrollbar';
import { clearMenuCache } from '../sidebar/dbConfig';

const Profile = () => {
  const navigate = useNavigate();
  const [anchorEl2, setAnchorEl2] = useState(null);
  const handleClick2 = (event) => {
    setAnchorEl2(event.currentTarget);
  };
  const handleClose2 = () => {
    setAnchorEl2(null);
  };

  return (
    <Box>
      <IconButton
        size="large"
        aria-label="show 11 new notifications"
        color="inherit"
        aria-controls="msgs-menu"
        aria-haspopup="true"
        sx={{
          ...(typeof anchorEl2 === 'object' && {
            color: 'primary.main',
          }),
        }}
        onClick={handleClick2}
      >
        <Avatar
          src={ProfileImg}
          alt={ProfileImg}
          sx={{
            width: 35,
            height: 35,
          }}
        />
      </IconButton>
      <Menu
        id="msgs-menu"
        anchorEl={anchorEl2}
        keepMounted
        open={Boolean(anchorEl2)}
        onClose={handleClose2}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        sx={{
          '& .MuiMenu-paper': {
            width: '250px',
          },
        }}
      >
        <Scrollbar sx={{ height: '100%', maxHeight: '85vh' }}>
          <Box p={3}>
            <Typography textAlign={'center'} variant="h5" color="#000000">
              Hi, {localStorage.getItem('loggerName')}
            </Typography>
            {/* <Divider /> */}
           <Box mt={2}>
  {/* Details Button */}
  <Button
    variant="contained"
    color="primary"
    fullWidth
    sx={{ mb: 1 }}
    onClick={() => {
      handleClose2();   // close menu first
      navigate('/profile');
    }}
  >
    View Details
  </Button>

  {/* Logout Button */}
  <Button
    variant="outlined"
    color="primary"
    fullWidth
    onClick={async () => {
      sessionStorage.clear();
      localStorage.clear();
      await clearMenuCache();
      navigate('/auth/login');
    }}
  >
    Logout
  </Button>
</Box>
          </Box>
        </Scrollbar>
      </Menu>
    </Box>
  );
};

export default Profile;
