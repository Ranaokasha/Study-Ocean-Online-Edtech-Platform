import React from 'react'
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

// const PrivateRoute = ({ children, isLoggedIn }) => {
//     if (isLoggedIn) {
//         return children;
//     }
//     else {
//         return <Navigate to="/login" />;
//     }
// }

const PrivateRoute = ({ children }) => {
  const { token } = useSelector((state) => state.auth);

  return token ? children : <Navigate to="/login" replace />;
};

export default PrivateRoute