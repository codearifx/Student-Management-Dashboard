import React from "react";
import { FiEdit2, FiTrash2, FiCalendar, FiAward, FiBook } from "react-icons/fi";

function EducationCard({ education, onEdit, onDelete }) {
  const isSchool = education.education_type === "School";
  const institutionName = isSchool ? education.school_name : education.college_name;

  return (
    <div className="bg-slate-50/70 hover:bg-slate-100/80 border border-slate-200/80 rounded-xl p-4 transition-all duration-200 shadow-sm hover:shadow-md relative group flex items-start justify-between gap-4">
      <div className="flex items-start gap-3.5 flex-1 min-w-0">
        
        {/* Badge Icon */}
        <div className={`p-2.5 rounded-xl text-lg flex items-center justify-center shrink-0 shadow-sm ${
          isSchool
            ? "bg-blue-100 text-blue-700 border border-blue-200/60"
            : "bg-indigo-100 text-indigo-700 border border-indigo-200/60"
        }`}>
          {isSchool ? "🏫" : "🎓"}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-sm font-bold text-slate-800 truncate" title={institutionName}>
              {institutionName || "Institution Not Specified"}
            </h4>
          </div>

          {/* Degree & Field of Study */}
          {education.degree && (
            <p className="text-xs font-semibold text-slate-700 flex items-center gap-1 truncate">
              <FiBook className="text-slate-400 shrink-0" size={12} />
              <span>{education.degree}</span>
              {education.field_of_study && (
                <span className="text-slate-500 font-normal">
                  — {education.field_of_study}
                </span>
              )}
            </p>
          )}

          {/* Meta Details: Grade & Passed Out Year */}
          <div className="flex items-center gap-4 text-[11px] text-slate-500 font-medium pt-0.5">
            {education.grade && (
              <span className="flex items-center gap-1 text-slate-600 font-semibold bg-white px-2 py-0.5 rounded-md border border-slate-200/60">
                <FiAward className="text-amber-500" size={12} />
                <span>{education.grade}</span>
              </span>
            )}

            {(education.start_date || education.end_date) ? (
              <span className="flex items-center gap-1 text-slate-500">
                <FiCalendar className="text-slate-400" size={12} />
                <span>
                  {education.start_date || "—"} - {education.end_date || "Present"}
                </span>
              </span>
            ) : (
              education.passed_out && (
                <span className="flex items-center gap-1 text-slate-500">
                  <FiCalendar className="text-slate-400" size={12} />
                  <span>Passed: {education.passed_out}</span>
                </span>
              )
            )}
          </div>

          {education.description && (
            <p className="text-xs text-slate-500 pt-1 leading-relaxed">
              {education.description}
            </p>
          )}

        </div>
      </div>

      {/* Actions (Edit & Delete Icons) */}
      <div className="flex items-center gap-1 shrink-0 bg-white/90 p-1 rounded-lg border border-slate-200/60 shadow-xs">
        <button
          type="button"
          onClick={() => onEdit(education)}
          className="p-1.5 rounded-md text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors duration-150 cursor-pointer"
          title="Edit Education"
        >
          <FiEdit2 size={14} />
        </button>

        <button
          type="button"
          onClick={() => onDelete(education)}
          className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors duration-150 cursor-pointer"
          title="Delete Education"
        >
          <FiTrash2 size={14} />
        </button>
      </div>

    </div>
  );
}

export default EducationCard;