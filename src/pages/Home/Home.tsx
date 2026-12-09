import Navbar from "../../Global/components/Navbar"
import AboutMe from "../AboutMe/About"
import ContactPage from "../Contact/Contact"
import Project from "../Projects/Project"
import SkillsPage from "../Skills/Skill"
import HeroBanner from "./Components/Hero"



const Home = () => {
  return (
    <>
    <Navbar />
    <HeroBanner />
    <AboutMe />
    <SkillsPage />
    <Project />
    <ContactPage />
   
    </>
  )
}

export default Home
