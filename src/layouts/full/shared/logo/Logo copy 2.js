import { useSelector } from 'react-redux';
import { Link } from 'react-router';
// import { ReactComponent as LogoDark } from 'src/assets/images/logos/dark-logo.svg';
// import { ReactComponent as LogoDarkRTL } from 'src/assets/images/logos/dark-rtl-logo.svg';
// import { ReactComponent as LogoLight } from 'src/assets/images/logos/light-logo.svg';
// import { ReactComponent as LogoLightRTL } from 'src/assets/images/logos/light-logo-rtl.svg';
import LogoDark from 'src/assets/Logo.png'
import LogoDarkRTL from 'src/assets/Logo.png'
import LogoLight from 'src/assets/Logo.png'
import LogoLightRTL from 'src/assets/Logo.png'
import { styled } from '@mui/material';

const Logo = () => {
  const customizer = useSelector((state) => state.customizer);
  const LinkStyled = styled(Link)(() => ({
    height: customizer.TopbarHeight,
    width: customizer.isCollapse ? '40px' : '180px',
    overflow: 'hidden',
    display: 'block',
  }));

  if (customizer.activeDir === 'ltr') {
    return (
      <LinkStyled to="/" style={{
        display: 'flex',
        alignItems: 'center',
      }}>
        {customizer.activeMode === 'dark' ? (
          // <LogoLight />
          <img src={LogoLight} width={45} />
        ) : (
          // <LogoDark />
          <img src={LogoDark} width={45} />
        )}
      </LinkStyled>
    );
  }
  return (
    <LinkStyled to="/" style={{
      display: 'flex',
      alignItems: 'center',
    }}>
      {customizer.activeMode === 'dark' ? (
        // <LogoDarkRTL />
        <img src={LogoDarkRTL} width={45} />
      ) : (
        // <LogoLightRTL />
        <img src={LogoLightRTL} width={45} />
      )}
    </LinkStyled>
  );
};

export default Logo;
