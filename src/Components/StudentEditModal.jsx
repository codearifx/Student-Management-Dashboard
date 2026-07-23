import React, { useState, useEffect } from "react";
import { FiX } from "react-icons/fi";

function StudentEditModal({ editingStudent, onSubmit, onCancel }) {
  const [student, setStudent] = useState({
    name: "",
    age: "",
    address: "",
    current_address: "",
    pincode: "",
    description: "",
  });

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

  // Pre-fill the form when editingStudent updates
  useEffect(() => {
    if (editingStudent) {
      setStudent({
        ...editingStudent,
        age: editingStudent.age ? String(editingStudent.age) : "",
      });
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
    }
  }, [editingStudent]);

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

  // Handle Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setStudent((prev) => ({ ...prev, [name]: value }));

    // Validate in real-time
    const errorMsg = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: errorMsg }));
  };

  // Handle Input Blur
  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const errorMsg = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: errorMsg }));
  };

  // Check if form is valid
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

  // Handle Update
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isFormValid()) return;

    const dataToSubmit = {
      ...student,
      age: parseInt(student.age, 10),
    };
    onSubmit(dataToSubmit);
  };

  if (!editingStudent) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-100 max-w-lg w-full flex flex-col relative max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <span className="text-blue-500">✏️</span> Edit Student Profile
            </h2>
            <p className="text-xs text-slate-400 mt-1">Modify existing student information</p>
          </div>
          <button
            onClick={onCancel}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors duration-200 cursor-pointer"
            title="Close"
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {/* Name Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              placeholder="e.g. Ganesh Kumar"
              value={student.name}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`w-full px-4 py-2 rounded-xl border bg-slate-50/50 text-sm transition-all duration-200 outline-none ${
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
              Age (10 - 99) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="age"
              placeholder="e.g. 21"
              value={student.age}
              onChange={handleChange}
              onBlur={handleBlur}
              maxLength={2}
              className={`w-full px-4 py-2 rounded-xl border bg-slate-50/50 text-sm transition-all duration-200 outline-none ${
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
              type="text"
              name="address"
              placeholder="e.g. 123 Main St, chennai"
              value={student.address}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`w-full px-4 py-2 rounded-xl border bg-slate-50/50 text-sm transition-all duration-200 outline-none ${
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
              type="text"
              name="current_address"
              placeholder="e.g. PG Hostel, Sector 4, Bangalore"
              value={student.current_address}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`w-full px-4 py-2 rounded-xl border bg-slate-50/50 text-sm transition-all duration-200 outline-none ${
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
              type="text"
              name="pincode"
              placeholder="e.g. 560001"
              value={student.pincode}
              onChange={handleChange}
              onBlur={handleBlur}
              maxLength={6}
              className={`w-full px-4 py-2 rounded-xl border bg-slate-50/50 text-sm transition-all duration-200 outline-none ${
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
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Description <span className="text-slate-400">(Optional)</span>
            </label>
            <textarea
              name="description"
              placeholder="e.g. Computer Science student, loves coding."
              value={student.description}
              onChange={handleChange}
              onBlur={handleBlur}
              rows={3}
              className={`w-full px-4 py-2 rounded-xl border bg-slate-50/50 text-sm transition-all duration-200 outline-none resize-none ${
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
        </form>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4 bg-slate-50/50 rounded-b-xl">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all duration-200 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!isFormValid()}
            className={`px-5 py-2 text-xs font-semibold rounded-xl shadow-md transition-all duration-300 cursor-pointer ${
              isFormValid()
                ? "bg-blue-600 hover:bg-blue-700 text-white hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]"
                : "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none border border-slate-300/40"
            }`}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

export default StudentEditModal;
