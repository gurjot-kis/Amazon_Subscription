import { Route, Routes } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import { PUBLIC_ROUTES, ROUTES } from "./routes";
import { CustomToaster } from "./components/common/CustomToaster";
import LandingPage from "./pages/LandingPage";

function App() {
  return (
    <>
      <CustomToaster />
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path={PUBLIC_ROUTES.login} element={<LoginPage />} />
        <Route path="*" element={<LoginPage />} />

        <Route path={ROUTES.landingPage} element={<LandingPage />} />
      </Routes>
    </>
  );
}

export default App;
