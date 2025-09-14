import { useState } from 'react'
import './App.css'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Home from './components/home/Home'
import EncryptPDF from './components/pdf/EncryptPDF'
import DecryptPDF from './components/pdf/DecryptPDF'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      {/* <TopBar/> */}
      <Routes >
        <Route path='/' element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="encrypt-pdf" element={<EncryptPDF />} />
          <Route path="decrypt-pdf" element={<DecryptPDF />} />
        </Route>
      </Routes>
    </>
  )
}

export default App
