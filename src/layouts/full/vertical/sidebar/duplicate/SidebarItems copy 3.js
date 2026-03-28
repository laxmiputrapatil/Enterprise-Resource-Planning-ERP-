import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Box, List, useMediaQuery } from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { toggleMobileSidebar } from 'src/store/customizer/CustomizerSlice';
import NavItem from './NavItem';
import * as TablerIcons from '@tabler/icons-react';
import { hitApi } from '../../../../api/apiCall';

// export const getDynamicIcon = (iconName) => {
//   const IconComponent = TablerIcons[iconName];
//   return IconComponent ? <IconComponent size="20" /> : null;
// };

const getDynamicIcon = (iconName) => {
  return TablerIcons[iconName] || TablerIcons['IconCircle'];
};

const SidebarItems = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const pathDirect = pathname;
  const pathWithoutLastPart = pathname.slice(0, pathname.lastIndexOf('/'));
  const customizer = useSelector((state) => state.customizer);
  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const hideMenu = lgUp ? customizer.isCollapse && !customizer.isSidebarHover : '';
  const dispatch = useDispatch();

  const [menuItems, setMenuItems] = useState([]);

  useEffect(() => {
    const authToken = localStorage.getItem('authToken');
    if (!authToken) {
      navigate('/auth/login');
    }
    const fetchMenu = async () => {
      const res = await hitApi('permission/permission', 'getMenuDetails', new FormData()); // replace with your API
      // const res = await hitApi('permission/permission', 'getMenuDetails', new FormData()); // replace with your API
      // console.log(res);

      if (res.code === 403) {
        localStorage.clear();
        navigate('/auth/login');
      }

      if (res.success) {
        setMenuItems(res.data);
      } else {
        setMenuItems([]);
      }
    };
    fetchMenu();
  }, []);

  // console.log(menuItems);

  return (
    <Box sx={{ px: 3 }}>
      <List sx={{ pt: 0 }} className="sidebarNav">
        {menuItems?.map((item, idx) => (
          <NavItem
            key={idx}
            item={{
              ...item,
              icon: getDynamicIcon(item?.icon),
              href: item?.href,
              title: item?.title,
            }}
            pathDirect={pathDirect}
            hideMenu={hideMenu}
            onClick={() => dispatch(toggleMobileSidebar())}
          />
        ))}
      </List>
    </Box>
  );
};

export default SidebarItems;
