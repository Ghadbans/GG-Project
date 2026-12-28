import React from 'react'
import { Link } from 'react-router-dom';
import '../css/Side.css'
import PersonIcon from '@mui/icons-material/Person';
import Image from '../img/Images4.png'

function Sidebar() {
  return (
    <>
      <div className='nav1'>
        <div className='nav1Item'>
          <div className='brand-header-block'>
            <div className='brand-lockup brand-lockup-opt3'>
              <Link to="/" className='LinkName brand-logo-link'>
                <img src={Image} className='brand-logo-img' alt="GG ERP Logo" />
              </Link>
              <span className='brand-divider' aria-hidden='true' />
              <div className='brand-wordmark-stack'>
                <span className='brand-wordmark-gg'>GG</span>
                <span className='brand-wordmark-erp'>ERP</span>
              </div>
            </div>
            <p className='brand-tagline'>FIELD OPERATION &amp; WORKFORCE MANAGEMENT</p>
          </div>
          <div className='nav-menu1'>
            <div className="cardNav">
              <div className="face face1">
                <div className="cardNavContent">
                  <div className="cardNavIcon">
                    <span>
                      <PersonIcon className='cardNavIcon1' />
                    </span>
                  </div>
                </div>
              </div>
              <div className="face face2">
                <div className="cardNavContent">
                  <Link to="Loginadmin" className='LinkName'>
                    <button className='btnLoginAs'>LOGIN</button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Sidebar
