import React, { useState, useEffect } from "react";
import { FiX, FiBriefcase } from "react-icons/fi";

const EMPLOYMENT_TYPES = [
  "Full-time",
  "Part-time",
  "Internship",
  "Contract",
  "Freelance",
  "Trainee",
];

const LOCATION_TYPES = ["On-site", "Hybrid", "Remote"];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: currentYear - 1950 + 6 }, (_, i) => String(currentYear + 5 - i));

const emptyForm = {
  job_title: "",
  employment_type: "Full-time",
  company: "",
  currently_working: false,
  start_month: "",
  start_year: "",
  end_month: "",
  end_year: "",
  location: "",
  location_type: "On-site",
  description: "",
};

function ExperienceModal({ isOpen, onClose, onSave, initialData }) {
  const [formData, setFormData] = useState(emptyForm);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        job_title: initialData.job_title || "",
        employment_type: initialData.employment_type || "Full-time",
        company: initialData.company || "",
        currently_working: !!initialData.currently_working,
        start_month: initialData.start_month || "",
        start_year: initialData.start_year || "",
        end_month: initialData.currently_working ? "" : initialData.end_month || "",
        end_year: initialData.currently_working ? "" : initialData.end_year || "",
        location: initialData.location || "",
        location_type: initialData.location_type || "On-site",
        description: initialData.description || "",
      });
    } else {
      setFormData(emptyForm);
    }
    setTouched({});
    setErrors({});
  }, [isOpen, initialData]);

  const validateField = (name, value, current = formData) => {
    switch (name) {
      case "job_title":
        if (!value || !value.trim()) return "❌ Job Title is required";
        return "";
      case "company":
        if (!value || !value.trim()) return "❌ Company / Organization is required";
        return "";
      case "start_month":
        if (!value) return "❌ Start month is required";
        return "";
      case "start_year":
        if (!value) return "❌ Start year is required";
        return "";
      case "end_month":
        if (!current.currently_working && !value) return "❌ End month is required";
        return "";
      case "end_year":
        if (!current.currently_working && !value) return "❌ End year is required";
        return "";
      default:
        return "";
    }
  };

  const checkFormValidity = (current = formData) => {
    const fieldsToValidate = ["job_title", "company", "start_month", "start_year"];
    if (!current.currently_working) {
      fieldsToValidate.push("end_month", "end_year");
    }
    for (const key of fieldsToValidate) {
      if (validateField(key, current[key], current)) return false;
    }
    return true;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...formData, [name]: value };
    setFormData(updated);
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value, updated) }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value, formData) }));
  };

  const handleCurrentlyWorkingToggle = () => {
    const updated = {
      ...formData,
      currently_working: !formData.currently_working,
      end_month: !formData.currently_working ? "" : formData.end_month,
      end_year: !formData.currently_working ? "" : formData.end_year,
    };
    setFormData(updated);
    setErrors((prev) => ({
      ...prev,
      end_month: validateField("end_month", updated.end_month, updated),
      end_year: validateField("end_year", updated.end_year, updated),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!checkFormValidity()) {
      setTouched({
        job_title: true,
        company: true,
        start_month: true,
        start_year: true,
        end_month: true,
        end_year: true,
      });
      const nextErrors = {};
      ["job_title", "company", "start_month", "start_year", "end_month", "end_year"].forEach((k) => {
        nextErrors[k] = validateField(k, formData[k], formData);
      });
      setErrors(nextErrors);
      return;
    }

    const record = {
      _id: initialData ? initialData._id : undefined,
      job_title: formData.job_title.trim(),
      employment_type: formData.employment_type,
      company: formData.company.trim(),
      currently_working: formData.currently_working,
      start_month: formData.start_month,
      start_year: formData.start_year,
      end_month: formData.currently_working ? "" : formData.end_month,
      end_year: formData.currently_working ? "" : formData.end_year,
      location: formData.location.trim(),
      location_type: formData.location_type,
      description: formData.description.trim(),
    };

    onSave(record);
    onClose();
  };

  if (!isOpen) return null;

  const isValid = checkFormValidity();

  const inputClass = (field) =>
    `w-full px-4 py-2.5 rounded-xl border bg-slate-50/50 text-sm transition-all duration-200 outline-none ${
      touched[field] && errors[field]
        ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
        : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
    }`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-lg w-full overflow-hidden flex flex-col relative max-h-[90vh] animate-in zoom-in-95 duration-200">

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 text-white px-6 py-5 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-xl backdrop-blur-md">
              <FiBriefcase className="text-xl text-blue-100" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">
                {initialData ? "Edit Experience" : "Add Experience"}
              </h2>
              <p className="text-xs text-blue-100/80">Professional Background</p>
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

          {/* Job Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Job Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="job_title"
              placeholder="e.g. Software Engineer Intern"
              value={formData.job_title}
              onChange={handleChange}
              onBlur={handleBlur}
              className={inputClass("job_title")}
            />
            {touched.job_title && errors.job_title && (
              <p className="text-xs text-red-500 mt-1.5 font-medium flex items-center gap-1">
                {errors.job_title}
              </p>
            )}
          </div>

          {/* Employment Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Employment Type
            </label>
            <select
              name="employment_type"
              value={formData.employment_type}
              onChange={handleChange}
              onBlur={handleBlur}
              className={inputClass("employment_type") + " cursor-pointer"}
            >
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Company Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Company / Organization <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="company"
              placeholder="e.g. Acme Technologies Pvt. Ltd."
              value={formData.company}
              onChange={handleChange}
              onBlur={handleBlur}
              className={inputClass("company")}
            />
            {touched.company && errors.company && (
              <p className="text-xs text-red-500 mt-1.5 font-medium flex items-center gap-1">
                {errors.company}
              </p>
            )}
          </div>

          {/* Currently Working Checkbox */}
          <label className="flex items-center gap-2.5 cursor-pointer select-none py-1">
            <input
              type="checkbox"
              checked={formData.currently_working}
              onChange={handleCurrentlyWorkingToggle}
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500/40 cursor-pointer"
            />
            <span className="text-sm font-semibold text-slate-700">
              I am currently working in this role
            </span>
          </label>

          {/* Start Date */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Start Date <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <select
                  name="start_month"
                  value={formData.start_month}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClass("start_month") + " cursor-pointer"}
                >
                  <option value="">Month</option>
                  {MONTHS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                {touched.start_month && errors.start_month && (
                  <p className="text-xs text-red-500 mt-1.5 font-medium">{errors.start_month}</p>
                )}
              </div>
              <div>
                <select
                  name="start_year"
                  value={formData.start_year}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClass("start_year") + " cursor-pointer"}
                >
                  <option value="">Year</option>
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                {touched.start_year && errors.start_year && (
                  <p className="text-xs text-red-500 mt-1.5 font-medium">{errors.start_year}</p>
                )}
              </div>
            </div>
          </div>

          {/* End Date (hidden when currently working) */}
          {!formData.currently_working && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                End Date <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <select
                    name="end_month"
                    value={formData.end_month}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={inputClass("end_month") + " cursor-pointer"}
                  >
                    <option value="">Month</option>
                    {MONTHS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  {touched.end_month && errors.end_month && (
                    <p className="text-xs text-red-500 mt-1.5 font-medium">{errors.end_month}</p>
                  )}
                </div>
                <div>
                  <select
                    name="end_year"
                    value={formData.end_year}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={inputClass("end_year") + " cursor-pointer"}
                  >
                    <option value="">Year</option>
                    {YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                  {touched.end_year && errors.end_year && (
                    <p className="text-xs text-red-500 mt-1.5 font-medium">{errors.end_year}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Location */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Location <span className="text-slate-400">(Optional)</span>
            </label>
            <input
              type="text"
              name="location"
              placeholder="e.g. Chennai, Tamil Nadu"
              value={formData.location}
              onChange={handleChange}
              onBlur={handleBlur}
              className={inputClass("location")}
            />
          </div>

          {/* Location Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
              Location Type
            </label>
            <div className="grid grid-cols-3 gap-3">
              {LOCATION_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, location_type: type }))}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all duration-200 cursor-pointer ${
                    formData.location_type === type
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/20"
                      : "border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100/70"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Description <span className="text-slate-400">(Optional)</span>
            </label>
            <textarea
              name="description"
              placeholder="e.g. Built and maintained internal tools using React and Node.js."
              value={formData.description}
              onChange={handleChange}
              onBlur={handleBlur}
              rows={3}
              className={inputClass("description") + " resize-none"}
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

export default ExperienceModal;
