import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="logo">
        <Link to="/">
          <h2 className="gradient-text">QuizMaster</h2>
        </Link>
      </div>
      <div className="nav-links">
        {user ? (
          <>
            <span style={{color: '#cbd5e1'}}>Hello, {user.name}</span>
            <Link to="/">Dashboard</Link>
            {user.role === 'admin' && <Link to="/quiz/create">Create Quiz</Link>}
            <button className="btn btn-danger" onClick={handleLogout} style={{padding: '0.5rem 1rem'}}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="btn btn-primary" style={{padding: '0.5rem 1rem'}}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
