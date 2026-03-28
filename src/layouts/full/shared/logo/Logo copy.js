import { useSelector } from 'react-redux';
import { Link } from 'react-router';
import { styled } from '@mui/material';
import { useState, useEffect } from 'react';

const Logo = () => {

  const customizer = useSelector((state) => state.customizer);

  const [logo, setLogo] = useState(localStorage.getItem("companyLogo") || "");

  useEffect(() => {
    const storedLogo = localStorage.getItem("companyLogo");
    if (storedLogo) {
      setLogo(storedLogo);
    }
  }, []);

  const LinkStyled = styled(Link)(() => ({
    height: customizer.TopbarHeight,
    width: customizer.isCollapse ? '40px' : '180px',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
  }));

  return (
    <LinkStyled to="/">
      <img
        src={logo}
        alt="Company Logo"
        width={45}
        style={{ objectFit: "contain" }}
      />
    </LinkStyled>
  );
};

export default Logo;