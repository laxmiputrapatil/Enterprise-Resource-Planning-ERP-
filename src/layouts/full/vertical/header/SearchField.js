import { Search } from '@mui/icons-material';
import { IconButton, InputAdornment, TextField } from '@mui/material';
import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

function SearchField() {
  const { seek } = useParams();
  // console.log(seek);

  const [search, setSerach] = useState(seek || '');
  const navigate = useNavigate();
  return (
    <TextField
      //   label="Search..."
      sx={{ p: 0 }}
      size="small"
      placeholder="Search..."
      value={search}
      onChange={(e) => setSerach(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault(); // prevents form submission behavior
          e.stopPropagation(); // prevents bubbling to parent elements
          if (search === '') return;
          if (search !== '') {
            navigate('/search/' + search);
          }
        }
      }}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              onClick={(e) => {
                e.preventDefault(); // prevents form submission behavior
                e.stopPropagation(); // prevents bubbling to parent elements
                if (search === '') return;
                if (search !== '') {
                  navigate('/search/' + search);
                }
              }}
            >
              <Search />
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );
}

export default SearchField;
