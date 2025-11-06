import React, { useEffect, useState, useRef } from "react";
import Layout from "../../../components/layout";
import { Bell } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  dob: string;
}

const initialPatients: Patient[] = [
  { id: "AkilP001", firstName: "Akil", lastName: "P", dob: "1998-02-14" },
  { id: "SivaP002", firstName: "Siva", lastName: "P", dob: "1990-05-20" },
  { id: "PriyaP003", firstName: "Priya", lastName: "K", dob: "1995-11-10" },
  { id: "AkilP004", firstName: "Akil", lastName: "P", dob: "1998-02-14" },
  { id: "test005", firstName: "test1", lastName: "K", dob: "1995-11-10" },
  { id: "AkilP006", firstName: "Akil", lastName: "P", dob: "1998-02-14" },
  { id: "PriyaP007", firstName: "Priya", lastName: "K", dob: "1995-11-10" },
  { id: "AkilP008", firstName: "Akil", lastName: "P", dob: "1998-02-14" },
];

const Profile2: React.FC = () => {
  const [availablePatients, setAvailablePatients] = useState<Patient[]>(initialPatients);
  const [submittedPatients, setSubmittedPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAddFromDropdown = (p: Patient) => {
    // If another patient is already selected but not submitted → return it back to dropdown
    if (selectedPatient) {
      setAvailablePatients((prev) => [...prev, selectedPatient]);
    }
    // Remove chosen patient from dropdown
    setAvailablePatients((prev) => prev.filter((x) => x.id !== p.id));
    // Set as current card
    setSelectedPatient(p);
    setShowDropdown(false);
  };

  const handleSubmit = () => {
    if (selectedPatient) {
      setSubmittedPatients((prev) => [...prev, selectedPatient]);
      setSelectedPatient(null); // Clear card
    }
  };

  const handleCancel = () => {
    if (selectedPatient) {
      // Return patient to dropdown
      setAvailablePatients((prev) => [...prev, selectedPatient]);
      setSelectedPatient(null);
    }
    setShowDropdown(false);
  };

  return (
    <Layout>
      {/* Bell Icon with Dropdown */}
      <div className="relative">
        <AnimatePresence>
          {showDropdown && (
            <motion.div
              ref={dropdownRef}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="absolute right-0 mt-2 w-64 sm:w-96 max-w-[90vw] shadow-xl rounded-xl 
             border border-gray-200 max-h-60 sm:max-h-80 overflow-y-auto bg-white z-50"
            >
              {availablePatients.length > 0 ? (
                availablePatients.map((p) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                    className="flex justify-between items-center px-4 py-3 border-b last:border-b-0 hover:bg-blue-50 cursor-pointer"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-semibold text-gray-800">
                        {p.firstName} {p.lastName}
                      </span>
                      <span className="text-xs text-gray-500">ID: {p.id}</span>
                      <span className="text-xs text-gray-500">DOB: {p.dob}</span>
                    </div>
                    <button
                      onClick={() => handleAddFromDropdown(p)}
                      className="px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      + Add
                    </button>
                  </motion.div>
                ))
              ) : (
                <p className="px-4 py-3 text-gray-500 text-sm text-center">
                  No patients available
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Section */}
      <div className="p-4 sm:p-6 flex flex-col gap-6 -mt-5">
        {/* Patient Details Card */}
        <div className="p-4 w-full max-w-9xl mx-auto bg-white shadow-lg rounded-xl flex flex-col h-auto sm:h-60">
          {/* Header row with title + bell icon */}
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base sm:text-lg font-semibold text-gray-800 ">
              Patient Details
            </h2>
            <button
              onClick={() => setShowDropdown((s) => !s)}
              className="p-2 relative hover:shadow-lg bg-white rounded"
              aria-label="toggle patients dropdown"
            >
              <Bell className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700 cursor-pointer" />
            </button>
          </div>

          {selectedPatient ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm flex-1">
              <div className="flex flex-col">
                <label className="font-medium text-gray-600 text-xs sm:text-sm">First Name</label>
                <span className="w-full min-h-[36px] flex items-center px-2 rounded-md bg-gray-50 border border-gray-300 text-gray-900">
                  {selectedPatient.firstName}
                </span>
              </div>
              <div className="flex flex-col">
                <label className="font-medium text-gray-600 text-xs sm:text-sm">Last Name</label>
                <span className="w-full min-h-[36px] flex items-center px-2 rounded-md bg-gray-50 border border-gray-300 text-gray-900">
                  {selectedPatient.lastName}
                </span>
              </div>
              <div className="flex flex-col">
                <label className="font-medium text-gray-600 text-xs sm:text-sm">DOB</label>
                <span className="w-full min-h-[36px] flex items-center px-2 rounded-md bg-gray-50 border border-gray-300 text-gray-900">
                  {selectedPatient.dob}
                </span>
              </div>
              <div className="flex flex-col">
                <label className="font-medium text-gray-600 text-xs sm:text-sm">Patient ID</label>
                <span className="w-full min-h-[36px] flex items-center px-2 rounded-md bg-gray-50 border border-gray-300 text-gray-900">
                  {selectedPatient.id}
                </span>
              </div>
              <div className="flex flex-col sm:col-span-2 lg:col-span-2">
                <label className="font-medium text-gray-600 text-xs sm:text-sm">ABHA Address</label>
                <span className="w-full min-h-[36px] flex items-center px-2 rounded-md bg-gray-50 border border-gray-300 text-gray-900 truncate">
                  abha.{selectedPatient.firstName.toLowerCase()}@ndhm
                </span>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-center flex-1">No patient selected</p>
          )}

          {/* Buttons */}
          {selectedPatient && (
            <div className="flex flex-col sm:flex-row justify-end gap-2 mt-1">
              <motion.button
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.05 }}
                onClick={handleSubmit}
                className="success"
              >
                Submit
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.05 }}
                onClick={handleCancel}
                className="danger"
              >
                Cancel
              </motion.button>
            </div>
          )}
        </div>

        {/* Submitted Patients Table */}
        {submittedPatients.length > 0 && (
          <div className="rounded-2xl shadow max-h-80 overflow-y-auto overflow-x-auto block">
            <table className="w-full border-separate border-spacing-y-2 text-xs sm:text-sm table-fixed">
              <thead className="sticky top-0 bg-white shadow-sm">
                <tr className="text-left text-black uppercase tracking-wider">
                  <th className="px-4 sm:px-6 py-3">S.No</th>
                  <th className="px-4 sm:px-6 py-3">Name</th>
                  <th className="px-4 sm:px-6 py-3">DOB</th>
                  <th className="px-4 sm:px-6 py-3">Age</th>
                  <th className="px-4 sm:px-6 py-3">Patient ID</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {submittedPatients.map((p, idx) => (
                    <motion.tr
                      key={p.id + "-" + idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                      className="bg-blue-50 hover:shadow-md transition border"
                    >
                      <td className="px-4 sm:px-3 py-3 text-gray-700 font-medium">{idx + 1}</td>
                      <td className="px-4 sm:px-6 py-3 font-semibold text-gray-800">
                        {p.firstName} {p.lastName}
                      </td>
                      <td className="px-4 sm:px-3 py-3 text-gray-600">{p.dob}</td>
                      <td className="px-4 sm:px-3 py-3 text-gray-600">{calculateAge(p.dob)}</td>
                      <td className="px-4 sm:px-3 py-3 text-gray-600">{p.id}</td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Profile2;
