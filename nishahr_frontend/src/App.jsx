import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";

import useSmoothScroll from "./Components/SmoothScroll/useSmoothScroll";

import ScrollToTop from "./Components/GoToTop/ScrollToTop";
import BackToTop from "./Components/BackToTop/BackToTop";
import Home from "./Pages/Home/Home";
import Navbar from "./Components/Navbar/Navbar";
import Footer from "./Components/Footer/Footer";
import CandidateFormModal from "./Components/CandidateFormModal/CandidateFormModal";





function App() {
  useSmoothScroll();
  const [formOpen, setFormOpen] = useState(false);



  return (
    <Router>
      <ScrollToTop />
      {/* <CustomCursor /> */}
      <div>
        < Navbar onRegisterClick={() => setFormOpen(true)} />
        <CandidateFormModal open={formOpen} onClose={() => setFormOpen(false)} />
        <Routes>
          <Route path="/" element={<Home />} />


        </Routes>
        <Footer onRegisterClick={() => setFormOpen(true)} />
          <BackToTop />
      </div>
    </Router>
  );
}

export default App;