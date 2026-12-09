import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import useSmoothScroll from "./Components/SmoothScroll/useSmoothScroll";

import ScrollToTop from "./Components/GoToTop/ScrollToTop";
import BackToTop from "./Components/BackToTop/BackToTop";
import Home from "./Pages/Home/Home";
import NotFound from "./Pages/NotFound/NotFound";
import Navbar from "./Components/Navbar/Navbar";
import Footer from "./Components/Footer/Footer";
import CandidateFormModal from "./Components/CandidateFormModal/CandidateFormModal";
import PageLoader from "./Components/PageLoader/PageLoader";

function App() {
  useSmoothScroll();
  const [formOpen, setFormOpen] = useState(false);

  return (
    <Router>
      <ScrollToTop />
      <div>
        {/* intro loader: plays once on site load, then not again for 1 hour */}
        <PageLoader />

        <Navbar onRegisterClick={() => setFormOpen(true)} />
        <CandidateFormModal open={formOpen} onClose={() => setFormOpen(false)} />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Footer onRegisterClick={() => setFormOpen(true)} />
        <BackToTop />
      </div>
    </Router>
  );
}

export default App;