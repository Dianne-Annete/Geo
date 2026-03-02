import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import Login from "./assets/Pages/Login"
import Home from './assets/Pages/Home'
import {BrowserRouter, Route, Routes} from "react-router-dom"



function App() {

  return (
    <div className='page'>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/home" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App
