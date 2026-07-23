import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import Navbar from "../Components/Navbar";
import StudentForm from "../Components/StudentForm";
import StudentTable from "../Components/StudentTable";
import StudentEditModal from "../Components/StudentEditModal";
import LoadingSpinner from "../Components/LoadingSpinner";

import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  createEducation,
  createExperience,
} from "../Services/api";

function Home() {
  const [students, setStudents] = useState([]);
  const [editingStudent, setEditingStudent] = useState(null);
  const [isFormValid, setIsFormValid] = useState(true);
  
  // Loading states
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Processing...");

  // Load students
  const fetchStudents = async (showLoading = true) => {
    if (showLoading) {
      setIsLoading(true);
      setLoadingMessage("Fetching student records...");
    }
    try {
      const res = await getStudents();
      setStudents(res.data);
    } catch (error) {
      console.log("Error:", error);
    } finally {
      if (showLoading) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents(true);
  }, []);

  // Create Student
  const handleCreateSubmit = async (studentData) => {
    setIsLoading(true);
    setLoadingMessage("Creating student profile, education & experience records...");
    try {
      const { education_records, experience_records, ...studentFields } = studentData;
      const res = await createStudent(studentFields);
      const studentId = res.data.id;

      if (education_records && education_records.length > 0) {
        for (const edu of education_records) {
          const { temp_id, _id, ...eduFields } = edu;
          await createEducation({ ...eduFields, student_id: studentId });
        }
      }

      if (experience_records && experience_records.length > 0) {
        for (const exp of experience_records) {
          const { temp_id, _id, ...expFields } = exp;
          await createExperience({ ...expFields, student_id: studentId });
        }
      }

      setIsLoading(false);

      // SweetAlert2 success modal
      await Swal.fire({
        title: "Success!",
        text: "Student Created Successfully",
        icon: "success",
        confirmButtonColor: "#2563eb",
        customClass: {
          popup: "rounded-2xl",
          confirmButton: "rounded-xl px-5 py-2.5"
        }
      });

      fetchStudents(false);
    } catch (error) {
      setIsLoading(false);
      Swal.fire({
        title: "Error!",
        text: "Failed to create student. Please verify backend connection.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
      console.log("Error:", error);
    }
  };

  // Update Student (Submit edited details)
  const handleUpdateSubmit = async (studentData) => {
    setIsLoading(true);
    setLoadingMessage("Updating student profile...");
    try {
      await updateStudent(editingStudent._id, studentData);
      setEditingStudent(null);
      setIsLoading(false);

      // SweetAlert2 success modal
      await Swal.fire({
        title: "Success!",
        text: "Student Updated Successfully",
        icon: "success",
        confirmButtonColor: "#2563eb",
        customClass: {
          popup: "rounded-2xl",
          confirmButton: "rounded-xl px-5 py-2.5"
        }
      });

      fetchStudents(false);
    } catch (error) {
      setIsLoading(false);
      Swal.fire({
        title: "Error!",
        text: "Failed to update student records.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
      console.log("Error:", error);
    }
  };

  // Delete Student with Confirmation Popup
  const handleDelete = async (id) => {
    Swal.fire({
      title: "Delete Student?",
      text: "Are you sure you want to remove this record? This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444", // Red-500
      cancelButtonColor: "#64748b", // Slate-500
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      customClass: {
        popup: "rounded-2xl",
        confirmButton: "rounded-xl px-5 py-2.5",
        cancelButton: "rounded-xl px-5 py-2.5"
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        setIsLoading(true);
        setLoadingMessage("Deleting student record...");
        try {
          await deleteStudent(id);
          setIsLoading(false);

          await Swal.fire({
            title: "Deleted!",
            text: "Student Deleted Successfully",
            icon: "success",
            confirmButtonColor: "#2563eb",
            customClass: {
              popup: "rounded-2xl",
              confirmButton: "rounded-xl px-5 py-2.5"
            }
          });

          fetchStudents(false);
        } catch (error) {
          setIsLoading(false);
          Swal.fire({
            title: "Error!",
            text: "Failed to delete student records.",
            icon: "error",
            confirmButtonColor: "#2563eb",
          });
          console.log(error);
        }
      }
    });
  };

  // Edit Trigger (opens modal)
  const handleEdit = (student) => {
    setEditingStudent(student);
  };

  // Cancel Edit
  const handleCancel = () => {
    setEditingStudent(null);
  };

  // Calculate quick metrics
  const totalStudents = students.length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar studentCount={totalStudents} />

      {/* Main content wrapper */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Dashboard Work Area (Form & Table) */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Create Form - takes 1/3 of the screen */}
          <div className="lg:col-span-1 flex flex-col gap-4">
            <StudentForm onSubmit={handleCreateSubmit} onValidationChange={setIsFormValid} />
          </div>

          {/* Records Table - takes 2/3 of the screen */}
          <div id="student-table" className="lg:col-span-2 scroll-mt-6">
            <StudentTable
              students={students}
              onEdit={handleEdit}
              onDelete={handleDelete}
              isFormValid={isFormValid}
            />
          </div>
        </section>
      </main>

      {/* Edit Student Modal Overlay */}
      <StudentEditModal
        editingStudent={editingStudent}
        onSubmit={handleUpdateSubmit}
        onCancel={handleCancel}
      />

      {/* Global Loading Spinner Backdrop */}
      {isLoading && <LoadingSpinner message={loadingMessage} />}
    </div>
  );
}

export default Home;