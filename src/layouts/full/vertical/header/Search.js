import { useEffect, useRef, useState } from 'react';
import { IconButton, Dialog, DialogContent, Stack, Divider, TextField } from '@mui/material';
import { IconSearch, IconX } from '@tabler/icons';
import { useNavigate } from 'react-router';

const Search = () => {
  const navigate = useNavigate();
  // drawer top
  const [showDrawer2, setShowDrawer2] = useState(false);
  const [search, setSerach] = useState('');
  const inputRef = useRef < HTMLInputElement > null; // 👈 Create a ref for the input

  const handleDrawerClose2 = () => {
    setShowDrawer2(false);
  };

  const handleGlobalSearch = () => {
    if (search === '') return;
    setShowDrawer2(false); // once is enough
  };

  // Use useEffect to navigate only after the drawer is closed
  useEffect(() => {
    if (!showDrawer2 && search !== '') {
      navigate('/search/' + search);
    }
  }, [showDrawer2, search, navigate]);

  return (
    <>
      <IconButton
        aria-label="show 4 new mails"
        color="inherit"
        aria-controls="search-menu"
        aria-haspopup="true"
        onClick={() => {
          // console.log("Being Human");
          setShowDrawer2(true);
        }}
        size="large"
      >
        <IconSearch size="16" />
      </IconButton>

      <Dialog
        open={showDrawer2}
        onClose={() => setShowDrawer2(false)}
        fullWidth
        maxWidth={'sm'}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        PaperProps={{ sx: { position: 'fixed', top: 30, m: 0 } }}
        TransitionProps={{
          onEntered: () => {
            inputRef.current?.focus(); // 💥 Focus after animation
          },
        }}
      >
        <DialogContent className="testdialog">
          <Stack direction="row" spacing={2} alignItems="center">
            <TextField
              fullWidth
              inputRef={inputRef} // 👈 Attach the ref
              id=""
              label=""
              value={search}
              onChange={(e) => setSerach(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault(); // prevents form submission behavior
                  e.stopPropagation(); // prevents bubbling to parent elements
                  if (search === '') return;
                  setShowDrawer2(false); // triggers useEffect navigation
                }
              }}
            />
            <IconButton size="small" variant="outlined" onClick={handleGlobalSearch}>
              <IconSearch size="16" />
            </IconButton>
            <IconButton size="small" variant="outlined" onClick={handleDrawerClose2}>
              <IconX size="18" />
            </IconButton>
          </Stack>
        </DialogContent>
        <Divider />
      </Dialog>
    </>
  );
};

export default Search;
