import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FiEdit2,
  FiTrash2,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiArrowRight,
  FiPlus,
  FiChevronDown,
  FiChevronUp,
  FiBookOpen,
  FiBriefcase,
} from "react-icons/fi";
import Swal from "sweetalert2";
import EducationModal from "./EducationModal";
import EducationCard from "./EducationCard";
import ExperienceModal from "./ExperienceModal";
import ExperienceRecordsModal from "./ExperienceRecordsModal";
import {
  getStudentEducation,
  createEducation,
  updateEducation,
  deleteEducation,
  getStudentExperience,
  createExperience,
  updateExperience,
  deleteExperience,
} from "../Services/api";

function StudentTable({ students, onEdit, onDelete, isFormValid }) {
  // Search state
  const [searchVal, setSearchVal] = useState("");
  const [searchBy, setSearchBy] = useState("name"); // "name" or "age"
  const [activeFilter, setActiveFilter] = useState({ val: "", by: "name" });

  // Router hooks
  const { pageNumber } = useParams();
  const navigate = useNavigate();

  // Pagination state - 5 students per page
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Education state map: { [studentId]: educationRecords }
  const [educationMap, setEducationMap] = useState({});
  const [expandedStudentIds, setExpandedStudentIds] = useState(new Set());

  // Modal State for Table-level Education operations
  const [isEduModalOpen, setIsEduModalOpen] = useState(false);
  const [targetStudentId, setTargetStudentId] = useState(null);
  const [editingEducation, setEditingEducation] = useState(null);

  // Experience state map: { [studentId]: experienceRecords }
  const [experienceMap, setExperienceMap] = useState({});

  // Modal State for Table-level Experience operations
  const [isExpModalOpen, setIsExpModalOpen] = useState(false);
  const [targetExpStudentId, setTargetExpStudentId] = useState(null);
  const [editingExperience, setEditingExperience] = useState(null);

  // Modal state for the Experience Records list (opened from the Experience Details column)
  const [isExpRecordsModalOpen, setIsExpRecordsModalOpen] = useState(false);
  const [recordsModalStudent, setRecordsModalStudent] = useState(null);

  // Filter students based on active filter
  const filteredStudents = students.filter((student) => {
    if (!activeFilter.val.trim()) return true;
    const filterText = activeFilter.val.toLowerCase().trim();

    if (activeFilter.by === "name") {
      return (student.name || "").toLowerCase().includes(filterText);
    } else if (activeFilter.by === "age") {
      return String(student.age || "").toLowerCase().includes(filterText);
    }
    return true;
  });

  // Calculate pagination bounds
  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / itemsPerPage));

  // Sync currentPage with URL param or totalPages bounds on filter / data change
  useEffect(() => {
    if (pageNumber) {
      const parsed = parseInt(pageNumber, 10);
      if (!isNaN(parsed) && parsed > 0) {
        if (parsed > totalPages) {
          setCurrentPage(totalPages);
        } else {
          setCurrentPage(parsed);
        }
        return;
      }
    }
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [pageNumber, filteredStudents.length, totalPages]);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedStudents = filteredStudents.slice(startIndex, startIndex + itemsPerPage);

  // Fetch education records for all displayed students
  const fetchEducationForStudent = async (studentId) => {
    if (!studentId) return;
    try {
      const res = await getStudentEducation(studentId);
      setEducationMap((prev) => ({ ...prev, [studentId]: res.data }));
    } catch (err) {
      console.error("Error fetching education for student:", studentId, err);
    }
  };

  // Fetch experience records for a single student
  const fetchExperienceForStudent = async (studentId) => {
    if (!studentId) return;
    try {
      const res = await getStudentExperience(studentId);
      setExperienceMap((prev) => ({ ...prev, [studentId]: res.data }));
    } catch (err) {
      console.error("Error fetching experience for student:", studentId, err);
    }
  };

  useEffect(() => {
    paginatedStudents.forEach((student) => {
      fetchEducationForStudent(student._id);
      fetchExperienceForStudent(student._id);
    });
  }, [students, currentPage, activeFilter]);

  const toggleExpandStudent = (studentId) => {
    setExpandedStudentIds((prev) => {
      const next = new Set(prev);
      if (next.has(studentId)) {
        next.delete(studentId);
      } else {
        next.add(studentId);
        fetchEducationForStudent(studentId);
        fetchExperienceForStudent(studentId);
      }
      return next;
    });
  };

  const handlePageChange = (newPage) => {
    const validPage = Math.max(1, Math.min(newPage, totalPages));
    setCurrentPage(validPage);
    navigate(`/page/${validPage}`);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setActiveFilter({ val: searchVal, by: searchBy });
    handlePageChange(1);
  };

  const handleClearSearch = () => {
    setSearchVal("");
    setActiveFilter({ val: "", by: "name" });
    handlePageChange(1);
  };

  const goToPrevPage = () => {
    if (currentPage > 1) {
      handlePageChange(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      handlePageChange(currentPage + 1);
    }
  };

  // Education Modal Handlers for existing students
  const handleOpenAddEducation = (studentId) => {
    setTargetStudentId(studentId);
    setEditingEducation(null);
    setIsEduModalOpen(true);
  };

  const handleOpenEditEducation = (studentId, eduRecord) => {
    setTargetStudentId(studentId);
    setEditingEducation(eduRecord);
    setIsEduModalOpen(true);
  };

  const handleSaveEducation = async (recordData) => {
    if (!targetStudentId) return;
    try {
      if (editingEducation && editingEducation._id) {
        // PUT update
        const { _id, student_id, ...updatePayload } = recordData;
        await updateEducation(editingEducation._id, updatePayload);
        Swal.fire({
          title: "Updated!",
          text: "Education record updated successfully.",
          icon: "success",
          confirmButtonColor: "#2563eb",
          timer: 2000,
          customClass: { popup: "rounded-2xl" },
        });
      } else {
        // POST create
        const { temp_id, _id, ...createPayload } = recordData;
        await createEducation({ ...createPayload, student_id: targetStudentId });
        Swal.fire({
          title: "Added!",
          text: "Education record saved successfully.",
          icon: "success",
          confirmButtonColor: "#2563eb",
          timer: 2000,
          customClass: { popup: "rounded-2xl" },
        });
      }

      // Refresh education for target student and auto expand drawer
      await fetchEducationForStudent(targetStudentId);
      setExpandedStudentIds((prev) => new Set(prev).add(targetStudentId));
    } catch (error) {
      console.error("Failed to save education record", error);
      Swal.fire({
        title: "Error!",
        text: "Failed to save education record.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setIsEduModalOpen(false);
      setTargetStudentId(null);
      setEditingEducation(null);
    }
  };

  const handleDeleteEducation = (studentId, eduRecord) => {
    Swal.fire({
      title: "Delete Education Record?",
      text: "Are you sure you want to delete this education record? This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      customClass: {
        popup: "rounded-2xl",
        confirmButton: "rounded-xl px-5 py-2.5",
        cancelButton: "rounded-xl px-5 py-2.5",
      },
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          if (eduRecord._id) {
            await deleteEducation(eduRecord._id);
          }
          await fetchEducationForStudent(studentId);
          Swal.fire({
            title: "Deleted!",
            text: "Education record removed.",
            icon: "success",
            confirmButtonColor: "#2563eb",
            timer: 2000,
            customClass: { popup: "rounded-2xl" },
          });
        } catch (err) {
          console.error("Error deleting education:", err);
          Swal.fire({
            title: "Error!",
            text: "Failed to delete education record.",
            icon: "error",
            confirmButtonColor: "#2563eb",
          });
        }
      }
    });
  };

  // Experience Modal Handlers for existing students
  const handleOpenAddExperience = (studentId) => {
    setTargetExpStudentId(studentId);
    setEditingExperience(null);
    setIsExpModalOpen(true);
  };

  const handleOpenEditExperience = (studentId, expRecord) => {
    setTargetExpStudentId(studentId);
    setEditingExperience(expRecord);
    setIsExpModalOpen(true);
  };

  // Opens the Experience Records modal (table view) for a student
  const handleOpenExperienceRecords = (student) => {
    setRecordsModalStudent(student);
    setIsExpRecordsModalOpen(true);
    // Make sure we have the latest data for this student
    fetchExperienceForStudent(student._id);
  };

  const handleCloseExperienceRecords = () => {
    setIsExpRecordsModalOpen(false);
    setRecordsModalStudent(null);
  };

  const handleSaveExperience = async (recordData) => {
    if (!targetExpStudentId) return;
    try {
      if (editingExperience && editingExperience._id) {
        // PUT update
        const { _id, student_id, ...updatePayload } = recordData;
        await updateExperience(editingExperience._id, updatePayload);
        Swal.fire({
          title: "Updated!",
          text: "Experience record updated successfully.",
          icon: "success",
          confirmButtonColor: "#2563eb",
          timer: 2000,
          customClass: { popup: "rounded-2xl" },
        });
      } else {
        // POST create
        const { temp_id, _id, ...createPayload } = recordData;
        await createExperience({ ...createPayload, student_id: targetExpStudentId });
        Swal.fire({
          title: "Added!",
          text: "Experience record saved successfully.",
          icon: "success",
          confirmButtonColor: "#2563eb",
          timer: 2000,
          customClass: { popup: "rounded-2xl" },
        });
      }

      // Refresh experience for target student so the records modal shows the latest data
      await fetchExperienceForStudent(targetExpStudentId);
    } catch (error) {
      console.error("Failed to save experience record", error);
      Swal.fire({
        title: "Error!",
        text: "Failed to save experience record.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setIsExpModalOpen(false);
      setTargetExpStudentId(null);
      setEditingExperience(null);
    }
  };

  const handleDeleteExperience = (studentId, expRecord) => {
    Swal.fire({
      title: "Delete Experience Record?",
      text: "Are you sure you want to delete this experience record? This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      customClass: {
        popup: "rounded-2xl",
        confirmButton: "rounded-xl px-5 py-2.5",
        cancelButton: "rounded-xl px-5 py-2.5",
      },
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          if (expRecord._id) {
            await deleteExperience(expRecord._id);
          }
          await fetchExperienceForStudent(studentId);
          Swal.fire({
            title: "Deleted!",
            text: "Experience record removed.",
            icon: "success",
            confirmButtonColor: "#2563eb",
            timer: 2000,
            customClass: { popup: "rounded-2xl" },
          });
        } catch (err) {
          console.error("Error deleting experience:", err);
          Swal.fire({
            title: "Error!",
            text: "Failed to delete experience record.",
            icon: "error",
            confirmButtonColor: "#2563eb",
          });
        }
      }
    });
  };

  // Generate page numbers to display
  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  const startDisplay = filteredStudents.length === 0 ? 0 : startIndex + 1;
  const endDisplay = Math.min(startIndex + itemsPerPage, filteredStudents.length);

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-6 transition-all duration-300 hover:shadow-xl flex flex-col justify-between">
      <div>
        {/* Table Header and Search Form */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <span className="text-blue-500">📋</span> Student Registry
            </h2>
          </div>

          {/* Search Layout */}
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <FiSearch size={16} />
              </span>
              <input
                type="text"
                placeholder="Search student..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all duration-200 bg-slate-50/50"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={searchBy}
                onChange={(e) => setSearchBy(e.target.value)}
                className="px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all duration-200 bg-slate-50/50 font-medium text-slate-600 cursor-pointer"
              >
                <option value="name">Search By Name</option>
0                <option value="age">Search By Age</option>
              </select>

              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
              >
                Search
              </button>

              {activeFilter.val.trim() && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 hover:bg-slate-50 text-slate-500 transition-all duration-200 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Table Element */}
        <div className="overflow-x-auto mt-6 -mx-6 xl:mx-0 rounded-none xl:rounded-xl border-x xl:border border-slate-100">
          <table className="w-full text-left border-collapse min-w-[850px]">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-100 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-4 py-4 w-10"></th>
                <th className="px-6 py-4">Name</th>
                <th className="px-4 py-4">Age</th>
                <th className="px-6 py-4">Address</th>
                <th className="px-6 py-4">Current Address</th>
                <th className="px-4 py-4">Pincode</th>
                <th className="px-6 py-4">Education Details</th>
                <th className="px-6 py-4">Experience Details</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
              {paginatedStudents.length > 0 ? (
                paginatedStudents.map((student) => {
                  const studentEducation = educationMap[student._id] || [];
                  const studentExperience = experienceMap[student._id] || [];
                  const isExpanded = expandedStudentIds.has(student._id);

                  return (
                    <React.Fragment key={student._id}>
                      <tr className="hover:bg-slate-50/40 transition-colors duration-150">
                        {/* Expand / Collapse Button */}
                        <td className="px-4 py-4">
                          <button
                            type="button"
                            onClick={() => toggleExpandStudent(student._id)}
                            className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all cursor-pointer"
                            title={isExpanded ? "Hide Education Details" : "Show Education Details"}
                          >
                            {isExpanded ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
                          </button>
                        </td>

                        <td className="px-6 py-4 font-semibold text-slate-800">
                          {student.name}
                        </td>

                        <td className="px-4 py-4 font-medium text-slate-600">
                          {student.age}
                        </td>

                        <td className="px-6 py-4 max-w-[130px] truncate" title={student.address}>
                          {student.address}
                        </td>

                        <td className="px-6 py-4 max-w-[130px] truncate" title={student.current_address}>
                          {student.current_address}
                        </td>

                        <td className="px-4 py-4 font-mono text-slate-500 text-xs">
                          {student.pincode}
                        </td>

                        {/* Education Summary Badge & Add Icon */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleExpandStudent(student._id)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                                studentEducation.length > 0
                                  ? "bg-blue-50/80 text-blue-700 border-blue-200 hover:bg-blue-100"
                                  : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100"
                              }`}
                            >
                              <FiBookOpen size={13} />
                              <span>
                                {studentEducation.length === 1
                                  ? "1 Record"
                                  : `${studentEducation.length} Records`}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenAddEducation(student._id)}
                              className="p-1 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors border border-emerald-200 cursor-pointer"
                              title="Add Education for this student"
                            >
                              <FiPlus size={14} />
                            </button>
                          </div>
                        </td>

                        {/* Experience Summary Badge - opens the Experience Records modal */}
                        <td className="px-6 py-4">
                          <button
                            type="button"
                            onClick={() => handleOpenExperienceRecords(student)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                              studentExperience.length > 0
                                ? "bg-indigo-50/80 text-indigo-700 border-indigo-200 hover:bg-indigo-100"
                                : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100"
                            }`}
                            title="View Experience Records"
                          >
                            <FiBriefcase size={13} />
                            <span>
                              {studentExperience.length === 0
                                ? "No Records"
                                : studentExperience.length === 1
                                ? "1 Record"
                                : `${studentExperience.length} Records`}
                            </span>
                          </button>
                        </td>

                        {/* Student Row Actions */}
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-2.5">
                            {/* Edit Button */}
                            <button
                              onClick={() => onEdit(student)}
                              className="p-1.5 rounded-lg text-blue-500 hover:text-blue-700 hover:bg-blue-50 transition-all duration-200 hover:scale-110 cursor-pointer"
                              title="Edit Student"
                            >
                              <FiEdit2 size={16} />
                            </button>

                            {/* Delete Button */}
                            <button
                              onClick={() => onDelete(student._id)}
                              className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition-all duration-200 hover:scale-110 cursor-pointer"
                              title="Delete Student"
                            >
                              <FiTrash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Education Drawer */}
                      {isExpanded && (
                        <tr className="bg-slate-50/80 border-b border-slate-200/80">
                          <td colSpan="9" className="px-8 py-5">
                            <div className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-sm space-y-4">
                              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                                  <span>🎓</span> Education Profile for <span className="text-blue-600">{student.name}</span>
                                </h3>

                                <button
                                  type="button"
                                  onClick={() => handleOpenAddEducation(student._id)}
                                  className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                                >
                                  <FiPlus size={14} /> Add Education
                                </button>
                              </div>

                              {studentEducation.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                                  {studentEducation.map((edu) => (
                                    <EducationCard
                                      key={edu._id}
                                      education={edu}
                                      onEdit={(item) => handleOpenEditEducation(student._id, item)}
                                      onDelete={(item) => handleDeleteEducation(student._id, item)}
                                    />
                                  ))}
                                </div>
                              ) : (
                                <div className="py-6 text-center text-slate-400">
                                  <p className="text-xs font-medium">
                                    No education records found for {student.name}.
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenAddEducation(student._id)}
                                    className="mt-2 text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                                  >
                                    + Add First Education Record
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-slate-400 font-medium">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <span className="text-2xl">🔍</span>
                      <p>No Students Found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Controls & Bottom Actions */}
      <div className="mt-6">
        {filteredStudents.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-100">
            <div className="text-xs text-slate-400 font-medium">
              Showing <span className="font-semibold text-slate-600">{startDisplay}–{endDisplay}</span> of{" "}
              <span className="font-semibold text-slate-600">{filteredStudents.length}</span> students
            </div>

            <div className="flex items-center gap-1.5">
              {/* Previous Button */}
              <button
                onClick={goToPrevPage}
                disabled={currentPage === 1}
                className={`p-2 rounded-lg border text-slate-500 transition-all duration-200 flex items-center justify-center cursor-pointer ${
                  currentPage === 1
                    ? "border-slate-100 text-slate-300 cursor-not-allowed bg-slate-50/50"
                    : "border-slate-200 hover:bg-slate-50 active:scale-95"
                }`}
                title="Previous Page"
              >
                <FiChevronLeft size={16} />
              </button>

              {/* Page Numbers */}
              <div className="flex items-center gap-1">
                {pageNumbers.map((num) => (
                  <button
                    key={num}
                    onClick={() => handlePageChange(num)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 cursor-pointer ${
                      currentPage === num
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-slate-600 border border-slate-200 hover:bg-slate-50 active:scale-95"
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>

              {/* Next Button */}
              <button
                onClick={goToNextPage}
                disabled={currentPage === totalPages}
                className={`p-2 rounded-lg border text-slate-500 transition-all duration-200 flex items-center justify-center cursor-pointer ${
                  currentPage === totalPages
                    ? "border-slate-100 text-slate-300 cursor-not-allowed bg-slate-50/50"
                    : "border-slate-200 hover:bg-slate-50 active:scale-95"
                }`}
                title="Next Page"
               
              >
                
                <FiChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Student Registry Professional Next Button at Bottom-Right */}
        <div className="flex justify-end mt-4 pt-4 border-t border-slate-100/60">
          <button
            type="button"
            onClick={() => {
              const nextPage = currentPage < totalPages ? currentPage + 1 : 1;
              handlePageChange(nextPage);
            }}
            disabled={isFormValid === false}
            title={isFormValid === false ? "Please complete all required fields correctly to proceed" : "Go to next page"}
            className={`group relative inline-flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 ${
              isFormValid === false
                ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed opacity-60 shadow-none"
                : "bg-gradient-to-r from-blue-600 via-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            }`}
          >
            <span>Next</span>
            <FiArrowRight className={`text-base transition-transform duration-300 ${isFormValid !== false ? "group-hover:translate-x-1" : ""}`} />
          </button>
        </div>
      </div>

      {/* Table-level Education Modal */}
      <EducationModal
        isOpen={isEduModalOpen}
        onClose={() => {
          setIsEduModalOpen(false);
          setTargetStudentId(null);
          setEditingEducation(null);
        }}
        onSave={handleSaveEducation}
        initialData={editingEducation}
      />

      {/* Table-level Experience Modal (Add / Edit form) */}
      <ExperienceModal
        isOpen={isExpModalOpen}
        onClose={() => {
          setIsExpModalOpen(false);
          setTargetExpStudentId(null);
          setEditingExperience(null);
        }}
        onSave={handleSaveExperience}
        initialData={editingExperience}
      />

      {/* Experience Records Modal - table view opened from the Experience Details column */}
      <ExperienceRecordsModal
        isOpen={isExpRecordsModalOpen}
        onClose={handleCloseExperienceRecords}
        studentName={recordsModalStudent?.name}
        records={recordsModalStudent ? experienceMap[recordsModalStudent._id] || [] : []}
        onAdd={() => handleOpenAddExperience(recordsModalStudent._id)}
        onEdit={(record) => handleOpenEditExperience(recordsModalStudent._id, record)}
        onDelete={(record) => handleDeleteExperience(recordsModalStudent._id, record)}
      />
    </div>
  );
}

export default StudentTable;