import React from 'react'
import { useCandidateForm } from '../../context/CandidateFormContext'
import Hero from './HeroSection/Hero'
import HeroCombo from './NewHero/HeroCombo'
import About from './AboutSection/About'
import ServicesExpand from './ServicesSection/ServicesExpand'
import WhyUs from './WhyChooseUs/WhyUs'
import Contact from './Contact/Contact'
// import ServicesSplit from './ServicesSection/ServicesSplit'

const Home = () => {
  const { openForm } = useCandidateForm()

  return (
    <>
      {/* <Hero/>  */}

      <HeroCombo onRegisterClick={openForm} />
      <About />
      <ServicesExpand />
      {/* <ServicesSplit onRegisterClick={openForm} /> */}
      <WhyUs onRegisterClick={openForm} />
      <Contact onRegisterClick={openForm} />
      
    </>
  )
}

export default Home