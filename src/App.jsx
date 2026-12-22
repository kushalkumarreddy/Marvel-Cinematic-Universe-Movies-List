import { ArchivePage } from './pages/ArchivePage.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { BootScreen } from './components/BootScreen.jsx';

export default function App() {
  return (
    <ErrorBoundary>
      <BootScreen />
      <ArchivePage />
    </ErrorBoundary>
  );
}
