import axios from "axios";

// Backend URL
const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000",
});

// ----------------------
// GET - Read Students
// ----------------------
export const getStudents = async () => {
  const response = await API.get("/students");
  return response;
};

// ----------------------
// POST - Create Student
// ----------------------
export const createStudent = async (student) => {
  const response = await API.post("/students", student);
  return response;
};

// ----------------------
// PUT - Update Student
// ----------------------
export const updateStudent = async (id, student) => {
  const response = await API.put(`/students/${id}`, student);
  return response;
};

// ----------------------
// DELETE - Delete Student
// ----------------------
export const deleteStudent = async (id) => {
  const response = await API.delete(`/students/${id}`);
  return response;
};

// ----------------------
// EDUCATION APIs
// ----------------------
export const getStudentEducation = async (studentId) => {
  const response = await API.get(`/education/${studentId}`);
  return response;
};

export const createEducation = async (educationData) => {
  const response = await API.post("/education", educationData);
  return response;
};

export const updateEducation = async (id, educationData) => {
  const response = await API.put(`/education/${id}`, educationData);
  return response;
};

export const deleteEducation = async (id) => {
  const response = await API.delete(`/education/${id}`);
  return response;
};

// ----------------------
// EXPERIENCE APIs
// ----------------------
export const getStudentExperience = async (studentId) => {
  const response = await API.get(`/experience/${studentId}`);
  return response;
};

export const createExperience = async (experienceData) => {
  const response = await API.post("/experience", experienceData);
  return response;
};

export const updateExperience = async (id, experienceData) => {
  const response = await API.put(`/experience/${id}`, experienceData);
  return response;
};

export const deleteExperience = async (id) => {
  const response = await API.delete(`/experience/${id}`);
  return response;
};
