import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Box, List, useMediaQuery } from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { toggleMobileSidebar } from 'src/store/customizer/CustomizerSlice';
import NavItem from './NavItem';
import * as TablerIcons from '@tabler/icons-react';
import { hitApi } from '../../../../api/apiCall';
import { getMenuCache, setMenuCache } from './dbConfig';

const getDynamicIcon = (iconName) => {
  return TablerIcons[iconName] || TablerIcons.IconCircle;
};

const SidebarItems = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const pathDirect = pathname;
  const customizer = useSelector((state) => state.customizer);
  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const hideMenu = lgUp ? customizer.isCollapse && !customizer.isSidebarHover : '';
  const dispatch = useDispatch();

  const [menuItems, setMenuItems] = useState([]);

  useEffect(() => {
    const authToken = localStorage.getItem('authToken');

    if (!authToken) {
      navigate('/auth/login');
      return;
    }

    const fetchMenu = async () => {
      try {
        const cachedMenu = await getMenuCache();
        if (cachedMenu) {
          setMenuItems(cachedMenu);
          return;
        }

        const res = await hitApi('permission/permission', 'getMenuDetails', new FormData());

        // console.log("rssss", res)
        if (res.code === 403) {
          localStorage.clear();
          navigate('/auth/login');
          return;
        }

        if (res.success) {
          setMenuItems(res.data);
          await setMenuCache(res.data); // cache menu in IndexedDB
        } else {
          setMenuItems([]);
        }
      } catch (error) {
        console.error('Error fetching menu:', error);
        setMenuItems([]);
      }
    };

    fetchMenu();
  }, [navigate]);

  return (
    <Box sx={{ px: 3 }}>
      <List sx={{ pt: 0 }} className="sidebarNav">
        {menuItems?.map((item, idx) => {
          const IconComponent = getDynamicIcon(item.icon);

          return (
            <NavItem
              key={idx}
              item={{
                ...item,
                icon: IconComponent, // ✅ pass component, not string
              }}
              pathDirect={pathDirect}
              hideMenu={hideMenu}
              onClick={() => dispatch(toggleMobileSidebar())}
            />
          );
        })}
      </List>
    </Box>
  );
};

export default SidebarItems;
