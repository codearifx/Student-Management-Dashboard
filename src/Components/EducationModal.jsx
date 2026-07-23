import React, { useState, useEffect } from "react";
import { FiX, FiBookOpen, FiCalendar, FiAward, FiFileText } from "react-icons/fi";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR + 10 - 1950 + 1 }, (_, i) => String(CURRENT_YEAR + 10 - i));

// Parses a stored "Month Year" string (or a bare 4-digit year, for legacy records) back into parts
function parseMonthYear(value) {
  if (!value) return { month: "", year: "" };
  const trimmed = String(value).trim();
  if (/^\d{4}$/.test(trimmed)) return { month: "", year: trimmed };
  const parts = trimmed.split(" ");
  if (parts.length >= 2) {
    const year = parts[parts.length - 1];
    const month = parts.slice(0, -1).join(" ");
    return {
      month: MONTHS.includes(month) ? month : "",
      year: /^\d{4}$/.test(year) ? year : "",
    };
  }
  return { month: "", year: "" };
}

const emptyForm = {
  institution: "",
  degree: "",
  fieldOfStudy: "",
  startMonth: "",
  startYear: "",
  endMonth: "",
  endYear: "",
  grade: "",
  description: "",
};

function EducationModal({ isOpen, onClose, onSave, initialData }) {
  const [formData, setFormData] = useState(emptyForm);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      // Support both the new record shape and legacy School/College records
      const institution = initialData.college_name || initialData.school_name || "";
      const start = parseMonthYear(initialData.start_date);
      let end = parseMonthYear(initialData.end_date);
      if (!end.year && initialData.passed_out) {
        end = parseMonthYear(initialData.passed_out);
      }

      setFormData({
        institution,
        degree: initialData.degree || "",
        fieldOfStudy: initialData.field_of_study || "",
        startMonth: start.month,
        startYear: start.year,
        endMonth: end.month,
        endYear: end.year,
        grade: initialData.grade || "",
        description: initialData.description || "",
      });
    } else {
      setFormData(emptyForm);
    }
    setTouched({});
    setErrors({});
  }, [isOpen, initialData]);

  const monthIndex = (m) => MONTHS.indexOf(m);

  const validateAll = (data) => {
    const next = {};

    // Institution Name — the only required field
    if (!data.institution || !data.institution.trim()) {
      next.institution = "Institution name is required";
    } else if (data.institution.trim().length < 2) {
      next.institution = "Institution name must be at least 2 characters";
    }

    // Start date: month & year must be given together, if given at all
    if ((data.startMonth && !data.startYear) || (!data.startMonth && data.startYear)) {
      next.startDate = "Please select both month and year";
    }

    // End date: month & year must be given together, if given at all
    if ((data.endMonth && !data.endYear) || (!data.endMonth && data.endYear)) {
      next.endDate = "Please select both month and year";
    }

    // End date shouldn't be before start date when both are fully specified
    if (
      !next.startDate &&
      !next.endDate &&
      data.startYear &&
      data.endYear
    ) {
      const startVal = Number(data.startYear) * 12 + (monthIndex(data.startMonth) ?? 0);
      const endVal = Number(data.endYear) * 12 + (monthIndex(data.endMonth) ?? 0);
      if (endVal < startVal) {
        next.endDate = "End date cannot be before start date";
      }
    }

    return next;
  };

  useEffect(() => {
    setErrors(validateAll(formData));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const isValid = Object.keys(validateAll(formData)).length === 0;

  const markAllTouched = () =>
    setTouched({
      institution: true,
      startDate: true,
      endDate: true,
    });

  const handleSubmit = (e) => {
    e.preventDefault();
    const currentErrors = validateAll(formData);
    setErrors(currentErrors);
    markAllTouched();
    if (Object.keys(currentErrors).length > 0) return;

    const startDate =
      formData.startMonth && formData.startYear
        ? `${formData.startMonth} ${formData.startYear}`
        : "";
    const endDate =
      formData.endMonth && formData.endYear
        ? `${formData.endMonth} ${formData.endYear}`
        : "";

    const record = {
      _id: initialData ? initialData._id : undefined,
      // Internal defaults kept so the existing Education card / schema (education_type, level)
      // continue to work unchanged — these are no longer chosen by the user.
      education_type: "College",
      level: "UG",
      school_name: "",
      college_name: formData.institution.trim(),
      degree: formData.degree.trim(),
      field_of_study: formData.fieldOfStudy.trim(),
      grade: formData.grade.trim(),
      passed_out: formData.endYear || formData.startYear || "",
      start_date: startDate,
      end_date: endDate,
      description: formData.description.trim(),
    };

    onSave(record);
    onClose();
  };

  if (!isOpen) return null;

  const fieldLabel = "block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5";
  const inputBase =
    "w-full px-4 py-2.5 rounded-xl border bg-slate-50/50 text-sm transition-all duration-200 outline-none";
  const inputOk = "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";
  const inputErr = "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-lg w-full overflow-hidden flex flex-col relative max-h-[90vh] animate-in zoom-in-95 duration-200">

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 text-white px-6 py-5 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-xl backdrop-blur-md">
              <FiBookOpen className="text-xl text-blue-100" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">
                {initialData ? "Edit Education" : "Add Education"}
              </h2>
              <p className="text-xs text-blue-100/80">Academic background</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors duration-200 cursor-pointer"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">

          {/* Institution Name */}
          <div>
            <label className={fieldLabel}>
              Institution Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="institution"
              placeholder="e.g. Anna University"
              value={formData.institution}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`${inputBase} ${touched.institution && errors.institution ? inputErr : inputOk}`}
            />
            {touched.institution && errors.institution && (
              <p className="text-xs text-red-500 mt-1.5 font-medium">{errors.institution}</p>
            )}
          </div>

          {/* Degree */}
          <div>
            <label className={fieldLabel}>Degree</label>
            <input
              type="text"
              name="degree"
              placeholder="e.g. Bachelor of Technology"
              value={formData.degree}
              onChange={handleChange}
              className={`${inputBase} ${inputOk}`}
            />
          </div>

          {/* Field of Study */}
          <div>
            <label className={fieldLabel}>Field of Study</label>
            <input
              type="text"
              name="fieldOfStudy"
              placeholder="e.g. Computer Science and Engineering"
              value={formData.fieldOfStudy}
              onChange={handleChange}
              className={`${inputBase} ${inputOk}`}
            />
          </div>

          {/* Start Date */}
          <div>
            <label className={fieldLabel}>
              <span className="inline-flex items-center gap-1.5">
                <FiCalendar className="text-slate-400" size={13} /> Start Date
              </span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <select
                name="startMonth"
                value={formData.startMonth}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`${inputBase} ${touched.startDate && errors.startDate ? inputErr : inputOk} cursor-pointer`}
              >
                <option value="">Month</option>
                {MONTHS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <select
                name="startYear"
                value={formData.startYear}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`${inputBase} ${touched.startDate && errors.startDate ? inputErr : inputOk} cursor-pointer`}
              >
                <option value="">Year</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            {touched.startDate && errors.startDate && (
              <p className="text-xs text-red-500 mt-1.5 font-medium">{errors.startDate}</p>
            )}
          </div>

          {/* End Date */}
          <div>
            <label className={fieldLabel}>
              <span className="inline-flex items-center gap-1.5">
                <FiCalendar className="text-slate-400" size={13} /> End Date
              </span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <select
                name="endMonth"
                value={formData.endMonth}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`${inputBase} ${touched.endDate && errors.endDate ? inputErr : inputOk} cursor-pointer`}
              >
                <option value="">Month</option>
                {MONTHS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <select
                name="endYear"
                value={formData.endYear}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`${inputBase} ${touched.endDate && errors.endDate ? inputErr : inputOk} cursor-pointer`}
              >
                <option value="">Year</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            {touched.endDate && errors.endDate && (
              <p className="text-xs text-red-500 mt-1.5 font-medium">{errors.endDate}</p>
            )}
          </div>

          {/* Grade / CGPA */}
          <div>
            <label className={fieldLabel}>
              <span className="inline-flex items-center gap-1.5">
                <FiAward className="text-slate-400" size={13} /> Grade / CGPA
              </span>
            </label>
            <input
              type="text"
              name="grade"
              placeholder="e.g. 8.5 CGPA or 85%"
              value={formData.grade}
              onChange={handleChange}
              className={`${inputBase} ${inputOk}`}
            />
          </div>

          {/* Description */}
          <div>
            <label className={fieldLabel}>
              <span className="inline-flex items-center gap-1.5">
                <FiFileText className="text-slate-400" size={13} /> Description
              </span>
            </label>
            <textarea
              name="description"
              rows={3}
              placeholder="Activities, achievements, coursework..."
              value={formData.description}
              onChange={handleChange}
              className={`${inputBase} ${inputOk} resize-none`}
            />
          </div>

        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-xl transition-all duration-200 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!isValid}
            className={`px-6 py-2.5 text-xs font-bold rounded-xl shadow-md transition-all duration-300 cursor-pointer ${
              isValid
                ? "bg-blue-600 hover:bg-blue-700 text-white hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]"
                : "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none border border-slate-300/40"
            }`}
          >
            Save
          </button>
        </div>

      </div>
    </div>
  );
}

export default EducationModal;