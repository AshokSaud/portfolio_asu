import './App.css'

import{BrowserRouter,Routes,Route} from 'react-router-dom'
import Home from './pages/Home/Home'
import { Provider } from 'react-redux'
import store from './store/store'
import Project from './pages/Projects/Project'
import SkillsPage from './pages/Skills/Skill'
import ContactPage from './pages/Contact/Contact'
import AboutMe from './pages/AboutMe/About'
import HeroPage from './pages/Admin/Hero/HeroPage'
import ProjectsAdmin from './pages/Admin/Project/adminProject'
import AboutAdmin from './pages/Admin/About/aboutme/AdminAbout'
import FactsAdmin from './pages/Admin/About/facts/adminFact'
import ServicesAdmin from './pages/Admin/About/services/AdminServices'
import ContactAdmin from './pages/Admin/Contact/AdminContact'
import SkillsAdmin from './pages/Admin/Skill/AdminSkill'


function App() {

  return (
    <Provider store={store}>
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/about' element={<AboutMe />} />
        <Route path='/project' element={<Project />} />
        <Route path='/skills' element={<SkillsPage />} />
        <Route path='/contact' element={<ContactPage />} />

        <Route path='/admin/hero' element={<HeroPage />} />
        <Route path='/admin/projects' element={<ProjectsAdmin />} />
        <Route path='/admin/about' element={<AboutAdmin />} />
        <Route path='/admin/facts' element={<FactsAdmin />} />
        <Route path='/admin/services' element={<ServicesAdmin />} />
        <Route path='/admin/mails' element={<ContactAdmin />} />
        <Route path='/admin/skills' element={<SkillsAdmin />} />
      </Routes>
    </BrowserRouter>
    </Provider>
  )
}

export default App
