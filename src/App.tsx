import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import GroupPage from './pages/GroupPage'
import HisaabPage from './pages/HisaabPage'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/group/:id" element={<GroupPage />} />
        <Route path="/group/:id/hisaab" element={<HisaabPage />} />
      </Routes>
    </Layout>
  )
}
