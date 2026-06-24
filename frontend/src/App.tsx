import { Routes, Route } from 'react-router-dom'
import Navbar from './components/ui/Navbar'
import Home from './pages/Home'
import Profile from './pages/Profile'
import AuthModal from './components/features/AuthModal'
import SubmitModal from './components/features/SubmitModal'
import ToastContainer from './components/ui/ToastContainer'
import { useAuthStore } from './store/authStore'

function App() {
  const { showAuthModal, showSubmitModal } = useAuthStore()

  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/profile/:username" element={<Profile />} />
        </Routes>
      </main>
      {showAuthModal && <AuthModal />}
      {showSubmitModal && <SubmitModal />}
      <ToastContainer />
    </>
  )
}

export default App
