import { BrowserRouter } from 'react-router-dom';
import { EcosystemProvider } from './context/EcosystemContext';
import { RoleAuthProvider } from './context/RoleAuthContext';
import AppRoutes from './routes/AppRoutes';

function App() {
  return (
    <BrowserRouter>
      <RoleAuthProvider>
        <EcosystemProvider>
          <AppRoutes />
        </EcosystemProvider>
      </RoleAuthProvider>
    </BrowserRouter>
  );
}

export default App;
