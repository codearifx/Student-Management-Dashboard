import React from "react";
import { FiEdit2, FiTrash2, FiCalendar, FiMapPin, FiBriefcase } from "react-icons/fi";

function ExperienceCard({ experience, onEdit, onDelete }) {
  const duration = experience.currently_working
    ? `${experience.start_month} ${experience.start_year} — Present`
    : `${experience.start_month} ${experience.start_year} — ${experience.end_month} ${experience.end_year}`;

  return (
    <div className="bg-slate-50/70 hover:bg-slate-100/80 border border-slate-200/80 rounded-xl p-4 transition-all duration-200 shadow-sm hover:shadow-md relative group flex items-start justify-between gap-4">
      <div className="flex items-start gap-3.5 flex-1 min-w-0">

        {/* Badge Icon */}
        <div className="p-2.5 rounded-xl text-lg flex items-center justify-center shrink-0 shadow-sm bg-blue-100 text-blue-700 border border-blue-200/60">
          <FiBriefcase />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-sm font-bold text-slate-800 truncate" title={experience.job_title}>
              {experience.job_title || "Untitled Role"}
            </h4>

            {experience.employment_type && (
              <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-md tracking-wider bg-blue-100 text-blue-800 border border-blue-200">
                {experience.employment_type}
              </span>
            )}

            {experience.currently_working && (
              <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-md tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                Current
              </span>
            )}
          </div>

          {experience.company && (
            <p className="text-xs font-semibold text-slate-700 truncate">
              {experience.company}
            </p>
          )}

          {experience.description && (
            <p className="text-xs text-slate-500 line-clamp-2">{experience.description}</p>
          )}

          {/* Meta Details */}
          <div className="flex items-center gap-4 text-[11px] text-slate-500 font-medium pt-0.5 flex-wrap">
            <span className="flex items-center gap-1 text-slate-600 font-semibold bg-white px-2 py-0.5 rounded-md border border-slate-200/60">
              <FiCalendar className="text-amber-500" size={12} />
              <span>{duration}</span>
            </span>

            {experience.location && (
              <span className="flex items-center gap-1 text-slate-500">
                <FiMapPin className="text-slate-400" size={12} />
                <span>
                  {experience.location}
                  {experience.location_type ? ` · ${experience.location_type}` : ""}
                </span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0 bg-white/90 p-1 rounded-lg border border-slate-200/60 shadow-xs">
        <button
          type="button"
          onClick={() => onEdit(experience)}
          className="p-1.5 rounded-md text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors duration-150 cursor-pointer"
          title="Edit Experience"
        >
          <FiEdit2 size={14} />
        </button>

        <button
          type="button"
          onClick={() => onDelete(experience)}
          className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors duration-150 cursor-pointer"
          title="Delete Experience"
        >
          <FiTrash2 size={14} />
        </button>
      </div>
    </div>
  );
}

export default ExperienceCard;
