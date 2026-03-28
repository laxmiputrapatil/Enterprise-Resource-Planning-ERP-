import {
  Button,
  Checkbox,
  Grid2 as Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { hitApi } from '../../../../../api/apiCall';
import { Add } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router';

function UserBasedPermission() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [rowStates, setRowStates] = useState([]);
  const [selectAll, setSelectAll] = useState(false); // Global "Select All"
  // console.log(rowStates);

  useEffect(() => {
    async function fetchPermissions() {
      const fd = new FormData();
      fd.append('id', id);
      // const res = await hitApi('permission/menu', 'getPermissionDetails', fd);
      const res = await hitApi('permission/permission', 'getPermissionDetails', fd);

      console.log("sdsdsdsd", res)

      if (res.success) {
        const permissions = res.data.map((row) => ({
          id: row.id,
          title: row.title,
          subMenuName: row.subMenuName,
          isSelected:
            row.is_add === '1' &&
            row.is_edit === '1' &&
            row.is_view === '1' &&
            row.is_delete === '1',
          isAdd: row.is_add === '1',
          isEdit: row.is_edit === '1',
          isView: row.is_view === '1',
          isDelete: row.is_delete === '1',
        }));

        console.log("permissions", permissions);
        setRowStates(permissions);
      }
    }
    fetchPermissions();
  }, [id]);

  // Function to handle "Select All" checkbox for the entire table
  const handleSelectAll = (event) => {
    const checked = event.target.checked;
    setSelectAll(checked);
    setRowStates((prevRows) =>
      prevRows.map((row) => ({
        ...row,
        isSelected: checked,
        isAdd: checked,
        isEdit: checked,
        isView: checked,
        isDelete: checked,
      })),
    );
  };

  // Function to handle row-level "Select All"
  const handleRowSelect = (id, event) => {
    const checked = event.target.checked;
    setRowStates((prevRows) => {
      const updatedRows = prevRows.map((row) =>
        row.id === id
          ? {
              ...row,
              isSelected: checked,
              isAdd: checked,
              isEdit: checked,
              isView: checked,
              isDelete: checked,
            }
          : row,
      );

      // Check if all rows are now selected
      const allSelected = updatedRows.every((row) => row.isSelected);
      setSelectAll(allSelected);

      return updatedRows;
    });
  };

  // Function to handle individual checkbox selection (Add, Edit, View, Delete)
  const handleCheckboxChange = (id, field, event) => {
    setRowStates((prevRows) => {
      const updatedRows = prevRows.map((row) => {
        if (row.id === id) {
          const updatedRow = {
            ...row,
            [field]: event.target.checked,
          };

          // Check if all individual checkboxes are checked
          updatedRow.isSelected =
            updatedRow.isAdd && updatedRow.isEdit && updatedRow.isView && updatedRow.isDelete;

          return updatedRow;
        }
        return row;
      });

      // Check if all rows are now selected
      const allSelected = updatedRows.every((row) => row.isSelected);
      setSelectAll(allSelected);

      return updatedRows;
    });
  };

  async function handleSubmitPermission(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    rowStates.forEach((row) => {
      fd.append(`permissionId[]`, row.id);
      fd.append(`is_add[]`, row.isAdd ? '1' : '0');
      fd.append(`is_edit[]`, row.isEdit ? '1' : '0');
      fd.append(`is_view[]`, row.isView ? '1' : '0');
      fd.append(`is_delete[]`, row.isDelete ? '1' : '0');
    });

    // fd.forEach((value, key) => {
    //     console.log(key, value);
    // });

    const res = await hitApi('permission/permission', 'updatePermission', fd);

    if (res.success) {
      toast.success(res.message);
      // navigate(-1);
    } else {
      toast.error(res.message);
    }
  }

  const groupBy = (arr, key) =>
    arr.reduce((acc, item) => {
      const groupKey = item[key] || 'Ungrouped';
      acc[groupKey] = acc[groupKey] || [];
      acc[groupKey].push(item);
      return acc;
    }, {});

  return (
    <form onSubmit={handleSubmitPermission}>
      <Grid mt={3} container spacing={1}>
        <TableContainer
          sx={{
            width: '100%',
            maxHeight: 600,
            display: 'block',
            overflowY: 'auto',
            scrollbarWidth: 'none',
          }}
        >
          <Table sx={{ width: '100%' }} aria-label="data table">
            <TableHead sx={{ background: '#5d87ff' }}>
              <TableRow sx={{ position: 'sticky', top: 0, zIndex: 1, background: '#5d87ff' }}>
                <TableCell sx={{ p: 0.5 }}>
                  <Typography variant="body2" color="#fff" fontWeight="bold">
                    # / Menu name
                  </Typography>
                </TableCell>
                {/* <TableCell sx={{ width: '25%', p: 0.5 }}>
                                    <Typography variant="body2" color="#fff" fontWeight="bold">Menu Name</Typography>
                                </TableCell> */}
                <TableCell sx={{ width: '25%', p: 0.5 }}>
                  <Typography variant="body2" color="#fff" fontWeight="bold">
                    Sub Menu Name
                  </Typography>
                </TableCell>
                <TableCell sx={{ width: '10%', p: 0.5 }}>
                  <Typography variant="body2" color="#fff" fontWeight="bold">
                    All
                  </Typography>
                </TableCell>
                <TableCell sx={{ width: '10%', p: 0.5 }}>
                  <Typography variant="body2" color="#fff" fontWeight="bold">
                    Add
                  </Typography>
                </TableCell>
                <TableCell sx={{ width: '10%', p: 0.5 }}>
                  <Typography variant="body2" color="#fff" fontWeight="bold">
                    Edit
                  </Typography>
                </TableCell>
                <TableCell sx={{ width: '10%', p: 0.5 }}>
                  <Typography variant="body2" color="#fff" fontWeight="bold">
                    View
                  </Typography>
                </TableCell>
                <TableCell sx={{ width: '10%', p: 0.5 }}>
                  <Typography variant="body2" color="#fff" fontWeight="bold">
                    Delete
                  </Typography>
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {Object.entries(groupBy(rowStates, 'title')).map(([title, items], groupIdx) => (
                <React.Fragment key={title}>
                  <TableRow sx={{ backgroundColor: '#dbe8ff' }}>
                    <TableCell colSpan={8} sx={{ p: 0.5 }}>
                      <Typography variant="body2" fontWeight="bold">
                        {title}
                      </Typography>
                    </TableCell>
                  </TableRow>

                  {items.map((row, idx) => (
                    <TableRow
                      key={row.id}
                      sx={{
                        backgroundColor: idx % 2 !== 0 ? '#ecf2ff' : 'white',
                      }}
                    >
                      <TableCell sx={{ p: 0.5 }}>{idx + 1}</TableCell>
                      {/* <TableCell sx={{ p: 0.5 }}>{row.title}</TableCell> */}
                      <TableCell sx={{ p: 0.5 }}>{row.subMenuName}</TableCell>
                      <TableCell sx={{ p: 0.5 }}>
                        <Checkbox
                          checked={row.isSelected}
                          onChange={(e) => handleRowSelect(row.id, e)}
                        />
                      </TableCell>
                      <TableCell sx={{ p: 0.5 }}>
                        <Checkbox
                          checked={row.isAdd}
                          onChange={(e) => handleCheckboxChange(row.id, 'isAdd', e)}
                        />
                      </TableCell>
                      <TableCell sx={{ p: 0.5 }}>
                        <Checkbox
                          checked={row.isEdit}
                          onChange={(e) => handleCheckboxChange(row.id, 'isEdit', e)}
                        />
                      </TableCell>
                      <TableCell sx={{ p: 0.5 }}>
                        <Checkbox
                          checked={row.isView}
                          onChange={(e) => handleCheckboxChange(row.id, 'isView', e)}
                        />
                      </TableCell>
                      <TableCell sx={{ p: 0.5 }}>
                        <Checkbox
                          checked={row.isDelete}
                          onChange={(e) => handleCheckboxChange(row.id, 'isDelete', e)}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </React.Fragment>
              ))}
            </TableBody>

            <TableFooter sx={{ position: 'sticky', bottom: 0, bgcolor: 'white' }}>
              <TableRow>
                <TableCell colSpan={5}></TableCell>
                <TableCell colSpan={2}>
                  <Button sx={{ width: '100%' }} type="submit" startIcon={<Add />} fullWidth>
                    Save Changes
                  </Button>
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </TableContainer>
      </Grid>
    </form>
  );
}

export default UserBasedPermission;
