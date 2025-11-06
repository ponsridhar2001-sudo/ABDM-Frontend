import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Index from "./pages";
import Profile from "./pages/m1stage/profile";
import Profile2 from "./pages/m2stage/Profile2";
import Profile3 from "./pages/m3stage";
import Aadhar from "./pages/m1stage/aadhar";
import Scandesk from "./pages/m1stage/scanandshare/scandesk";
import 'react-toastify/dist/ReactToastify.css';
import DrivingLicense from "./pages/m1stage/drivingLicense";

const App = () => (
  <Router>
    <div className="flex font-sans">
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/profile2" element={<Profile2 />} />
        <Route path="/profile3" element={<Profile3 />} />
        <Route path="/aadhar" element={<Aadhar/>}/>
        <Route path="/scandesk" element={<Scandesk/>}/> 
      <Route path="/license" element={<DrivingLicense/>}></Route> 
      
      </Routes>
    </div>
  </Router>
);

export default App;
