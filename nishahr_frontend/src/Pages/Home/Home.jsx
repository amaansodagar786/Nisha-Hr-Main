import React from 'react'
import { useCandidateForm } from '../../context/CandidateFormContext'
import HeroCombo from './NewHero/HeroCombo'
import About from './AboutSection/About'
import ServicesExpand from './ServicesSection/ServicesExpand'
import WhyUs from './WhyChooseUs/WhyUs'
import Contact from './Contact/Contact'
import Clients from '../OurClients/Clients'
// import ServicesSplit from './ServicesSection/ServicesSplit'

const Home = () => {
  const { openForm } = useCandidateForm()

  return (
    <>

      <HeroCombo onRegisterClick={openForm} />
      <About />
      <ServicesExpand />
      {/* <ServicesSplit onRegisterClick={openForm} /> */}
      <WhyUs onRegisterClick={openForm} />
      <Contact onRegisterClick={openForm} />
      <Clients/>
      
    </>
  )
}

export default Home