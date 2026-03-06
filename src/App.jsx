import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import Login from "./assets/Pages/Login"
import Home from './assets/Pages/Home'
import Student from './assets/Pages/Student'
import Staff from './assets/Pages/Staff'
import Page from './assets/Pages/Page'
import MapView from './assets/Pages/map'
import Admin from './assets/Pages/Admin'
import {BrowserRouter, Route, Routes} from "react-router-dom"
import RoleGuard from './assets/Pages/RoleGuard'



function App() {

  return (
    <div className='page'>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Home />} />
          <Route path="/student" element={<RoleGuard requiredRole="student"><Student /></RoleGuard>} />
          <Route path="/staff" element={<RoleGuard requiredRole="staff"><Staff /></RoleGuard>} />
          <Route path="/map" element={<MapView />} />
          <Route path="/admin" element={<RoleGuard requiredRole="admin"><Admin /></RoleGuard>} />
        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App
