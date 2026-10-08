import { Typography } from '@mui/material';
import { Routes, Route } from 'react-router-dom';
import { SubjectsListPage } from './pages/SubjectsListPage';
import { SubjectPage } from './pages/SubjectPage';

export const App = () => {
  return (
    <Routes>
      <Route path="/" element={<SubjectsListPage />} />
      <Route path="/subject/:id" element={<SubjectPage />} />
    </Routes>
  )
}
