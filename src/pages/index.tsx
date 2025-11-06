import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createSession } from "../slices/session/thunk";
import { RootState, AppDispatch } from "../store/store";
import Layout from "../components/layout";
import Loader from "../components/loader";
import { FaShieldAlt, FaFileMedicalAlt } from "react-icons/fa";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const Index: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error } = useSelector((state: RootState) => state.session);

  useEffect(() => {
    dispatch(createSession());
  }, [dispatch]);

  return (
    <Layout>
      {loading && <Loader />}

      <div className="min-h-screen bg-gradient-to-b bg-white  text-slate-800">
        <div className="max-w-6xl mx-auto px-4 pt-10 pb-16">
          {/* Hero Section */}
          <div className="grid md:grid-cols-2 gap-10 items-center">
            {/* Left Side: Heading, Cards, Button */}
            <div>
              <h1 className="text-3xl md:text-3xl font-extrabold text-blue-900">
                Welcome to ABDM Integration Portal
              </h1>
              <p className="mt-3 text-gray-600 text-lg">
                Access and manage your digital health records securely and efficiently
              </p>

              {error && (
                <p className="mt-4 text-red-500 font-medium">
                  Error: {error}
                </p>
              )}

              {/* Info Cards */}
              <div className="mt-6 grid gap-4">
                <InfoCard
                  icon={<FaShieldAlt className="text-blue-500 text-2xl" />}
                  title="Secure Health Records"
                  description="Create and manage your digital health identity with utmost security"
                  gradient="from-sky-50 to-slate-50"
                />
                <InfoCard
                  icon={<FaFileMedicalAlt className="text-green-500 text-2xl" />}
                  title="Digital Health Records"
                  description="Access your health records anytime, anywhere with ease"
                  gradient="from-emerald-50 to-slate-50"
                />
              </div>

              {/* CTA Button */}
              <motion.div
                whileHover={{ y: -1 }}
                whileTap={{ y: 0 }}
                className="mt-6"
              >
                <Link to="/profile">
                  <button className="teritory ">
                    Get Started with ABHA 
                  </button>
                </Link>
              </motion.div>
            </div>

            {/* Right Side: Illustration */}
            <div className="hidden md:flex justify-center items-center">
              <img
                src="img/image.png"
                alt="Doctor and Patient"
                className="w-full max-w-md"
              />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Index;

// InfoCard Component
function InfoCard({
  icon,
  title,
  description,
  gradient,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  gradient: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`group rounded-2xl border border-slate-200 bg-gradient-to-br ${gradient} p-4 shadow-sm hover:shadow-md transition-shadow`}
    >
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-sm group-hover:shadow">
          {icon}
        </div>
        <div>
          <h3 className="font-semibold text-slate-900">{title}</h3>
          <p className="text-sm text-slate-600 mt-1">{description}</p>
        </div>
      </div>
    </motion.div>
  );
}








//old

// import React, { useEffect } from "react";
// import Layout from "../components/layout";
// import { Link } from "react-router-dom";
// import { useDispatch, useSelector } from "react-redux";
// import { createSession } from "../slices/session/thunk";
// import { RootState, AppDispatch } from "../store/store";
// import Loader from "../components/loader";
// import { FaShieldAlt, FaFileMedicalAlt } from "react-icons/fa";

// const Index: React.FC = () => {
//   const dispatch = useDispatch<AppDispatch>();

//   const { accessToken, loading, error } = useSelector(
//     (state: RootState) => state.session
//   );

//   useEffect(() => {
//     dispatch(createSession());
//   }, [dispatch]);

//   return (
//     <Layout>
//       {loading && <Loader />}
//       <div className="text-center mt-3">
//         <h1 className="text-3xl md:text-4xl font-extrabold text-blue-900 mb-2">
//           Welcome to ABDM Integration Portal
//         </h1>
//         <p className="text-gray-600 max-w-xl mx-auto text-lg">
//           Access and manage your digital health records securely and efficiently
//         </p>
//       </div>

//       {error && (
//         <div className="text-center mt-4">
//           <p className="text-red-500 font-medium">Error: {error}</p>
//         </div>
//       )}

//       <div className="flex justify-center mt-8 px-4">
//         <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12 max-w-3xl w-full space-y-8   transition transform duration-300 ease-in-out hover:scale-105"
//             >
          
//           <div className="text-left">
//             <h2 className="text-2xl font-bold text-gray-800 mb-2 text-center">
//               Ayushman Bharat Digital Mission
//             </h2>
//             <p className="text-gray-600 text-md text-center">
//               ABDM aims to develop the backbone necessary to support the digital
//               health infrastructure of the country.
//             </p>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//             <div className="flex items-start p-6 bg-blue-100 rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300">
//               <FaShieldAlt className="text-blue-500 text-3xl mr-4" />
//               <div>
//                 <h3 className="font-bold text-lg text-gray-800">
//                   Secure Health Records
//                 </h3>
//                 <p className="text-gray-600 mt-1">
//                   Create and manage your digital health identity with utmost security.
//                 </p>
//               </div>
//             </div>

//             <div className="flex items-start p-6 bg-green-100 rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300">
//               <FaFileMedicalAlt className="text-green-500 text-3xl mr-4" />
//               <div>
//                 <h3 className="font-bold text-lg text-gray-800">
//                   Digital Health Records
//                 </h3>
//                 <p className="text-gray-600 mt-1">
//                   Access your health records anytime, anywhere with ease.
//                 </p>
//               </div>
//             </div>
//           </div>

//           <div className="flex justify-center mt-8">
//             <Link to="/profile">
//               <button className="primary">
//                 Get Started with ABHA
//               </button>
//             </Link>
//           </div>
//         </div>
//       </div>
//     </Layout>
//   );
// };

// export default Index;
