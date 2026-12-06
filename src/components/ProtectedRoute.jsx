import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'

function ProtectedRoute({allowedRoles}) {
  
  const token=sessionStorage.getItem('token')
  const user=JSON.parse(sessionStorage.getItem('user')||'null')

  //if user is not logged in
  if(!token||!user){
    return <Navigate to='/login' replace/> //Redirects unauthorized users to Login
  }
  
  //if user triees to access another role's dashboard
  if(allowedRoles&&!allowedRoles.includes(user.role)){
    return <Navigate to='/login' replace/>
  }
  
  
  //Displays the requested child route if authentication succeeds
    return <Outlet/>
 
}

export default ProtectedRoute