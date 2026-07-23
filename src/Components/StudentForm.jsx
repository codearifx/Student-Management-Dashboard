import React, { useState, useEffect, useRef } from "react";
import { FiPlus } from "react-icons/fi";
import Swal from "sweetalert2";
import EducationModal from "./EducationModal";
import EducationCard from "./EducationCard";
import ExperienceModal from "./ExperienceModal";
import ExperienceCard from "./ExperienceCard";

function StudentForm({ onSubmit, onValidationChange }) {
  const [student, setStudent] = useState({
    name: "",
    age: "",
    address: "",
    current_address: "",
    pincode: "",
    description: "",
  });

  const [educationList, setEducationList] = useState([]);
  const [isEducationModalOpen, setIsEducationModalOpen] = useState(false);
  const [editingEducation, setEditingEducation] = useState(null);

  const [experienceList, setExperienceList] = useState([]);
  const [isExperienceModalOpen, setIsExperienceModalOpen] = useState(false);
  const [editingExperience, setEditingExperience] = useState(null);

  const [currentStep, setCurrentStep] = useState(1);

  const fieldRefs = {
    name: useRef(null),
    age: useRef(null),
    address: useRef(null),
    current_address: useRef(null),
    pincode: useRef(null),
    description: useRef(null),
  };

  const [touched, setTouched] = useState({
    name: false,
    age: false,
    address: false,
    current_address: false,
    pincode: false,
    description: false,
  });

  const [errors, setErrors] = useState({
    name: "",
    age: "",
    address: "",
    current_address: "",
    pincode: "",
    description: "",
  });

  // Validation function for a single field
  const validateField = (name, value) => {
    switch (name) {
      case "name":
        if (!value.trim()) {
          return "❌ Name is required";
        }
        if (!/^[A-Za-z\s]+$/.test(value)) {
          return "❌ Name must contain only alphabets";
        }
        if (value.trim().length < 3) {
          return "❌ Name must be at least 3 characters";
        }
        return "";
      case "age":
        if (!value) {
          return "❌ Age is required";
        }
        if (!/^\d+$/.test(value)) {
          return "❌ Age must be numbers only";
        }
        if (value.length !== 2) {
          return "❌ Age must be exactly 2 digits";
        }
        const ageNum = Number(value);
        if (ageNum < 10 || ageNum > 99) {
          return "❌ Age must be between 10 and 99";
        }
        return "";
      case "address":
        if (!value.trim()) {
          return "❌ Address is required";
        }
        return "";
      case "current_address":
        if (!value.trim()) {
          return "❌ Current Address is required";
        }
        return "";
      case "pincode":
        if (!value) {
          return "❌ Pincode is required";
        }
        if (!/^\d+$/.test(value)) {
          return "❌ Pincode must be numbers only";
        }
        if (value.length !== 6) {
          return "❌ Pincode must be exactly 6 digits";
        }
        return "";
      case "description":
        if (value && value.length > 200) {
          return "❌ Description must not exceed 200 characters";
        }
        return "";
      default:
        return "";
    }
  };

  // Form Validity Check
  const isFormValid = () => {
    if (
      !student.name.trim() ||
      !student.age ||
      !student.address.trim() ||
      !student.current_address.trim() ||
      !student.pincode
    ) {
      return false;
    }
    const currentErrors = {
      name: validateField("name", student.name),
      age: validateField("age", student.age),
      address: validateField("address", student.address),
      current_address: validateField("current_address", student.current_address),
      pincode: validateField("pincode", student.pincode),
      description: validateField("description", student.description),
    };
    return !Object.values(currentErrors).some((err) => err !== "");
  };

  useEffect(() => {
    if (onValidationChange) {
      onValidationChange(isFormValid());
    }
  }, [student]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const sanitizedValue =
      name === "age" || name === "pincode"
        ? value.replace(/\D/g, "").slice(0, name === "age" ? 2 : 6)
        : value;

    const updatedStudent = { ...student, [name]: sanitizedValue };
    setStudent(updatedStudent);

    const errorMsg = validateField(name, sanitizedValue);
    setErrors((prev) => ({ ...prev, [name]: errorMsg }));
  };

  const handleKeyDown = (e, fieldName) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const fieldOrder = ["name", "age", "address", "current_address", "pincode", "description"];
      const currentIndex = fieldOrder.indexOf(fieldName);
      const nextField = fieldOrder[currentIndex + 1];

      if (nextField && fieldRefs[nextField].current) {
        fieldRefs[nextField].current.focus();
      }
    }
  };

  // Handle Input Blur
  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const errorMsg = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: errorMsg }));
  };

  // Education handlers
  const handleOpenAddModal = () => {
    setEditingEducation(null);
    setIsEducationModalOpen(true);
  };

  const handleOpenEditModal = (edu) => {
    setEditingEducation(edu);
    setIsEducationModalOpen(true);
  };

  const handleSaveEducationModal = (record) => {
    if (editingEducation) {
      // Update existing in local state
      setEducationList((prev) =>
        prev.map((item) => (item === editingEducation ? { ...record } : item))
      );
    } else {
      // Add new record to local state
      setEducationList((prev) => [...prev, { ...record, temp_id: Date.now() }]);
    }
    setIsEducationModalOpen(false);
    setEditingEducation(null);
  };

  const handleDeleteEducation = (eduToDelete) => {
    Swal.fire({
      title: "Delete Education Record?",
      text: "Are you sure you want to remove this education detail?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      customClass: {
        popup: "rounded-2xl",
        confirmButton: "rounded-xl px-4 py-2",
        cancelButton: "rounded-xl px-4 py-2",
      },
    }).then((result) => {
      if (result.isConfirmed) {
        setEducationList((prev) => prev.filter((item) => item !== eduToDelete));
      }
    });
  };

  const handleNextFromStudent = (e) => {
    e.preventDefault();
    if (!isFormValid()) return;
    setCurrentStep(2);
  };

  const handleNextFromEducation = (e) => {
    e.preventDefault();
    if (educationList.length === 0) return;
    setCurrentStep(3);
  };

  // Experience handlers
  const handleOpenAddExperienceModal = () => {
    setEditingExperience(null);
    setIsExperienceModalOpen(true);
  };

  const handleOpenEditExperienceModal = (exp) => {
    setEditingExperience(exp);
    setIsExperienceModalOpen(true);
  };

  const handleSaveExperienceModal = (record) => {
    if (editingExperience) {
      setExperienceList((prev) =>
        prev.map((item) => (item === editingExperience ? { ...record } : item))
      );
    } else {
      setExperienceList((prev) => [...prev, { ...record, temp_id: Date.now() }]);
    }
    setIsExperienceModalOpen(false);
    setEditingExperience(null);
  };

  const handleDeleteExperience = (expToDelete) => {
    Swal.fire({
      title: "Delete Experience Record?",
      text: "Are you sure you want to remove this experience detail?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      customClass: {
        popup: "rounded-2xl",
        confirmButton: "rounded-xl px-4 py-2",
        cancelButton: "rounded-xl px-4 py-2",
      },
    }).then((result) => {
      if (result.isConfirmed) {
        setExperienceList((prev) => prev.filter((item) => item !== expToDelete));
      }
    });
  };

  // Handle Form Submission
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isFormValid() || educationList.length === 0 || experienceList.length === 0) return;

    const dataToSubmit = {
      ...student,
      age: parseInt(student.age, 10),
      education_records: educationList,
      experience_records: experienceList,
    };

    onSubmit(dataToSubmit);
    setCurrentStep(1);

    // Reset Form State
    setStudent({
      name: "",
      age: "",
      address: "",
      current_address: "",
      pincode: "",
      description: "",
    });
    setEducationList([]);
    setExperienceList([]);
    setTouched({
      name: false,
      age: false,
      address: false,
      current_address: false,
      pincode: false,
      description: false,
    });
    setErrors({
      name: "",
      age: "",
      address: "",
      current_address: "",
      pincode: "",
      description: "",
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-6 transition-all duration-300 hover:shadow-xl">
      <div className="border-b border-slate-100 pb-4 mb-6">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <span className="text-blue-500"></span> Create Student Record
        </h2>
        <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-slate-500">
          <span className={`rounded-full px-2.5 py-1 ${currentStep === 1 ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"}`}>
            Step 1
          </span>
          <span>/</span>
          <span className={`rounded-full px-2.5 py-1 ${currentStep === 2 ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"}`}>
            Step 2
          </span>
          <span>/</span>
          <span className={`rounded-full px-2.5 py-1 ${currentStep === 3 ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"}`}>
            Step 3
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {currentStep === 1 ? (
          <>
            {/* Name Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                ref={fieldRefs.name}
                type="text"
                name="name"
                placeholder="e.g. Ganesh Kumar"
                value={student.name}
                onChange={handleChange}
                onBlur={handleBlur}
                onKeyDown={(e) => handleKeyDown(e, "name")}
                className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50/50 text-sm transition-all duration-200 outline-none ${
                  touched.name && errors.name
                    ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                    : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                }`}
              />
              {touched.name && errors.name && (
                <p className="text-xs text-red-500 mt-1.5 font-medium flex items-center gap-1">
                  {errors.name}
                </p>
              )}
            </div>

            {/* Age Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Age  <span className="text-red-500">*</span>
              </label>
              <input
                ref={fieldRefs.age}
                type="text"
                name="age"
                placeholder="e.g. 21"
                value={student.age}
                onChange={handleChange}
                onBlur={handleBlur}
                onKeyDown={(e) => handleKeyDown(e, "age")}
                inputMode="numeric"
                maxLength={2}
                className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50/50 text-sm transition-all duration-200 outline-none ${
                  touched.age && errors.age
                    ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                    : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                }`}
              />
              {touched.age && errors.age && (
                <p className="text-xs text-red-500 mt-1.5 font-medium flex items-center gap-1">
                  {errors.age}
                </p>
              )}
            </div>

            {/* Address Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Permanent Address <span className="text-red-500">*</span>
              </label>
              <input
                ref={fieldRefs.address}
                type="text"
                name="address"
                placeholder="e.g. 123 Main St, Bangalore"
                value={student.address}
                onChange={handleChange}
                onBlur={handleBlur}
                onKeyDown={(e) => handleKeyDown(e, "address")}
                className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50/50 text-sm transition-all duration-200 outline-none ${
                  touched.address && errors.address
                    ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                    : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                }`}
              />
              {touched.address && errors.address && (
                <p className="text-xs text-red-500 mt-1.5 font-medium flex items-center gap-1">
                  {errors.address}
                </p>
              )}
            </div>

            {/* Current Address Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Current Address <span className="text-red-500">*</span>
              </label>
              <input
                ref={fieldRefs.current_address}
                type="text"
                name="current_address"
                placeholder="e.g. PG Hostel, Sector 4, Bangalore"
                value={student.current_address}
                onChange={handleChange}
                onBlur={handleBlur}
                onKeyDown={(e) => handleKeyDown(e, "current_address")}
                className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50/50 text-sm transition-all duration-200 outline-none ${
                  touched.current_address && errors.current_address
                    ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                    : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                }`}
              />
              {touched.current_address && errors.current_address && (
                <p className="text-xs text-red-500 mt-1.5 font-medium flex items-center gap-1">
                  {errors.current_address}
                </p>
              )}
            </div>

            {/* Pincode Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Pincode (6 digits) <span className="text-red-500">*</span>
              </label>
              <input
                ref={fieldRefs.pincode}
                type="text"
                name="pincode"
                placeholder="e.g. 560001"
                value={student.pincode}
                onChange={handleChange}
                onBlur={handleBlur}
                onKeyDown={(e) => handleKeyDown(e, "pincode")}
                inputMode="numeric"
                maxLength={6}
                className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50/50 text-sm transition-all duration-200 outline-none ${
                  touched.pincode && errors.pincode
                    ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                    : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                }`}
              />
              {touched.pincode && errors.pincode && (
                <p className="text-xs text-red-500 mt-1.5 font-medium flex items-center gap-1">
                  {errors.pincode}
                </p>
              )}
            </div>

            {/* Description Input */}
            <div className="pt-2 border-t border-slate-100">
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Description <span className="text-slate-400">(Optional)</span>
              </label>
              <textarea
                ref={fieldRefs.description}
                name="description"
                placeholder="e.g. Computer Science student, loves coding."
                value={student.description}
                onChange={handleChange}
                onBlur={handleBlur}
                onKeyDown={(e) => handleKeyDown(e, "description")}
                rows={3}
                className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50/50 text-sm transition-all duration-200 outline-none resize-none ${
                  touched.description && errors.description
                    ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                    : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                }`}
              />
              <div className="flex justify-between items-center mt-1">
                {touched.description && errors.description ? (
                  <p className="text-xs text-red-500 font-medium flex items-center gap-1">
                    {errors.description}
                  </p>
                ) : (
                  <span />
                )}
                <span className="text-[10px] text-slate-400 font-medium">
                  {student.description.length}/200
                </span>
              </div>
            </div>
          </>
        ) : currentStep === 2 ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">Education Details</p>
              <p className="mt-1 text-sm text-slate-500">
                Add the academic records and continue to the experience step.
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <span>🎓</span> Education
                </label>
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold text-xs flex items-center gap-1 transition-all duration-200 shadow-xs cursor-pointer active:scale-95"
                >
                  <FiPlus size={16} /> Add Education
                </button>
              </div>

              {/* Education Records Cards */}
              {educationList.length > 0 ? (
                <div className="space-y-2.5">
                  {educationList.map((edu, idx) => (
                    <EducationCard
                      key={edu.temp_id || idx}
                      education={edu}
                      onEdit={handleOpenEditModal}
                      onDelete={handleDeleteEducation}
                    />
                  ))}
                </div>
              ) : (
                <div className="p-3.5 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center">
                  <p className="text-xs text-slate-400 font-medium">
                    No education added yet. Click <span className="font-bold text-blue-600">+ Add Education</span> to add records.
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">Experience Details</p>
              <p className="mt-1 text-sm text-slate-500">
                Add work experience records and create the student profile.
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <span> Experience</span>
                </label>
                <button
                  type="button"
                  onClick={handleOpenAddExperienceModal}
                  className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold text-xs flex items-center gap-1 transition-all duration-200 shadow-xs cursor-pointer active:scale-95"
                >
                  <FiPlus size={16} /> Add Experience
                </button>
              </div>

              {/* Experience Records Cards */}
              {experienceList.length > 0 ? (
                <div className="space-y-2.5">
                  {experienceList.map((exp, idx) => (
                    <ExperienceCard
                      key={exp.temp_id || idx}
                      experience={exp}
                      onEdit={handleOpenEditExperienceModal}
                      onDelete={handleDeleteExperience}
                    />
                  ))}
                </div>
              ) : (
                <div className="p-3.5 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center">
                  <p className="text-xs text-slate-400 font-medium">
                    No experience added yet. Click <span className="font-bold text-blue-600">+ Add Experience</span> to add records.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          {currentStep > 1 && (
            <button
              type="button"
              onClick={() => setCurrentStep(currentStep - 1)}
              className="flex-1 py-3 px-4 rounded-xl font-semibold text-sm border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all duration-300"
            >
              Back
            </button>
          )}

          {currentStep === 1 ? (
            <button
              type="button"
              onClick={handleNextFromStudent}
              disabled={!isFormValid()}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm shadow-md transition-all duration-300 ${
                isFormValid()
                  ? "bg-blue-600 hover:bg-blue-700 text-white hover:scale-[1.01] hover:shadow-lg active:scale-[0.99]"
                  : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none"
              }`}
            >
              Next
            </button>
          ) : currentStep === 2 ? (
            <button
              type="button"
              onClick={handleNextFromEducation}
              disabled={educationList.length === 0}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm shadow-md transition-all duration-300 ${
                educationList.length > 0
                  ? "bg-blue-600 hover:bg-blue-700 text-white hover:scale-[1.01] hover:shadow-lg active:scale-[0.99]"
                  : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none"
              }`}
            >
              Next
            </button>
          ) : (
            <button
              type="submit"
              disabled={experienceList.length === 0}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm shadow-md transition-all duration-300 ${
                experienceList.length > 0
                  ? "bg-blue-600 hover:bg-blue-700 text-white hover:scale-[1.01] hover:shadow-lg active:scale-[0.99]"
                  : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none"
              }`}
            >
              Create Student
            </button>
          )}
        </div>
      </form>

      {/* Education Modal */}
      <EducationModal
        isOpen={isEducationModalOpen}
        onClose={() => {
          setIsEducationModalOpen(false);
          setEditingEducation(null);
        }}
        onSave={handleSaveEducationModal}
        initialData={editingEducation}
      />

      {/* Experience Modal */}
      <ExperienceModal
        isOpen={isExperienceModalOpen}
        onClose={() => {
          setIsExperienceModalOpen(false);
          setEditingExperience(null);
        }}
        onSave={handleSaveExperienceModal}
        initialData={editingExperience}
      />
    </div>
  );
}

export default StudentForm;