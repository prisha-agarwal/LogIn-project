import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './App.css'
import ForgotPassword from './pages/ForgotPassword.jsx'
import Home from './pages/Home.jsx'
import LogIn from './pages/LogIn.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import SignUp from './pages/SignUp.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/home" element={<Home />} />
        <Route path="/" element={<SignUp />} />
        <Route path="/login" element={<LogIn />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
