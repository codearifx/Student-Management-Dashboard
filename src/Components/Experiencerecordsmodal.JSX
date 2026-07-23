import React from "react";
import { FiX, FiBriefcase, FiEdit2, FiTrash2, FiPlus, FiMapPin } from "react-icons/fi";

function formatDuration(exp) {
  const start = [exp.start_month, exp.start_year].filter(Boolean).join(" ") || "—";
  const end = exp.currently_working
    ? "Present"
    : [exp.end_month, exp.end_year].filter(Boolean).join(" ") || "—";
  return `${start} — ${end}`;
}

function ExperienceRecordsModal({ isOpen, onClose, studentName, records = [], onAdd, onEdit, onDelete }) {
  if (!isOpen) return null;

  const count = records.length;
  const countLabel = count === 0 ? "No Records" : count === 1 ? "1 Record" : `${count} Records`;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-4xl w-full overflow-hidden flex flex-col relative max-h-[85vh] animate-in zoom-in-95 duration-200">

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 text-white px-6 py-5 flex items-center justify-between shadow-md shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 bg-white/10 rounded-xl backdrop-blur-md shrink-0">
              <FiBriefcase className="text-xl text-blue-100" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold tracking-tight truncate">
                Experience Records{studentName ? ` - ${studentName}` : ""}
              </h2>
              <p className="text-xs text-blue-100/80">{countLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors duration-200 cursor-pointer shrink-0"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-hidden flex flex-col min-h-0">
          {count > 0 ? (
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left border-collapse min-w-[720px]">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs font-bold uppercase tracking-wider shadow-sm">
                    <th className="px-5 py-3.5">Company</th>
                    <th className="px-5 py-3.5">Job Title</th>
                    <th className="px-5 py-3.5">Employment</th>
                    <th className="px-5 py-3.5">Duration</th>
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                  {records.map((exp) => (
                    <tr key={exp._id} className="hover:bg-slate-50/60 transition-colors duration-150">
                      <td className="px-5 py-4 font-semibold text-slate-800 whitespace-nowrap">
                        {exp.company || "—"}
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-medium text-slate-800">{exp.job_title || "—"}</div>
                        {exp.currently_working && (
                          <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-md tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Current
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        {exp.employment_type ? (
                          <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-md tracking-wider bg-blue-100 text-blue-800 border border-blue-200">
                            {exp.employment_type}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-slate-600 font-medium text-xs">
                        {formatDuration(exp)}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-slate-600 text-xs">
                        {exp.location ? (
                          <span className="flex items-center gap-1">
                            <FiMapPin className="text-slate-400" size={12} />
                            {exp.location}
                            {exp.location_type ? ` · ${exp.location_type}` : ""}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEdit(exp)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors duration-150 cursor-pointer"
                            title="Edit Experience"
                          >
                            <FiEdit2 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(exp)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors duration-150 cursor-pointer"
                            title="Delete Experience"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-16 px-6 text-center">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 mb-3">
                <FiBriefcase className="text-2xl text-slate-300" />
              </div>
              <p className="text-sm font-semibold text-slate-500">
                No experience records found{studentName ? ` for ${studentName}` : ""}.
              </p>
              <p className="text-xs text-slate-400 mt-1">Add the first experience record to get started.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100 shrink-0">
          <button
            type="button"
            onClick={onAdd}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer"
          >
            <FiPlus size={14} /> Add Experience
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-xl transition-all duration-200 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default ExperienceRecordsModal;