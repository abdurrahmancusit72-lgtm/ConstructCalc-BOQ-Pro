
const API_URL = "http://localhost:5000/api";

// Get saved authentication token
const getToken = () => {
  return localStorage.getItem("token");
};

// Common API request helper
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// ==============================
// PROJECT APIs
// ==============================

export const getProjects = () =>
  apiRequest("/projects");

export const createProject = (projectData) =>
  apiRequest("/projects", {
    method: "POST",
    body: JSON.stringify(projectData),
  });

export const updateProject = (id, projectData) =>
  apiRequest(`/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify(projectData),
  });

export const deleteProject = (id) =>
  apiRequest(`/projects/${id}`, {
    method: "DELETE",
  });

// ==============================
// BOQ APIs
// ==============================

export const getBOQs = () =>
  apiRequest("/boq");

export const createBOQ = (boqData) =>
  apiRequest("/boq", {
    method: "POST",
    body: JSON.stringify(boqData),
  });

// Generate Smart BOQ Preview
export const generateSmartBOQ = (projectId) =>
  apiRequest("/boq/generate", {
    method: "POST",
    body: JSON.stringify({ projectId }),
  });

 
// Calculate Steel Bar Bending Schedule
export const generateSteelBBS = (projectId, bars) =>
  apiRequest("/boq/steel-bbs", {
    method: "POST",
    body: JSON.stringify({ projectId, bars }),
  });

// Calculate Concrete Mix Requirements
export const generateConcreteMix = (
  projectId,
  wetVolumeCft,
  mixRatio
) =>
  apiRequest("/boq/concrete-mix", {
    method: "POST",
    body: JSON.stringify({
      projectId,
      wetVolumeCft,
      mixRatio,
    }),
  });

// ==============================
// CONSTRUCTION RATES APIs
// ==============================

export const getConstructionRates = () =>
  apiRequest("/construction-rates");

export const saveConstructionRate = (rateData) =>
  apiRequest("/construction-rates", {
    method: "POST",
    body: JSON.stringify(rateData),
  });

// ==============================
// MATERIAL RATES APIs
// ==============================

export const getMaterialRates = (filters = {}) => {
  const query = new URLSearchParams(filters).toString();

  return apiRequest(
    `/material-rates${query ? `?${query}` : ""}`
  );
};

export const createMaterialRate = (rateData) =>
  apiRequest("/material-rates", {
    method: "POST",
    body: JSON.stringify(rateData),
  });

export const updateMaterialRate = (id, rateData) =>
  apiRequest(`/material-rates/${id}`, {
    method: "PUT",
    body: JSON.stringify(rateData),
  });

export const deleteMaterialRate = (id) =>
  apiRequest(`/material-rates/${id}`, {
    method: "DELETE",
  });

// ==============================
// SITE OPERATIONS - EXPENSE APIs
// ==============================

export const getExpenses = () =>
  apiRequest("/expenses");

export const createExpense = (expenseData) =>
  apiRequest("/expenses", {
    method: "POST",
    body: JSON.stringify(expenseData),
  });

export const deleteExpense = (id) =>
  apiRequest(`/expenses/${id}`, {
    method: "DELETE",
  });

export const updateExpense = (id, expenseData) =>
  apiRequest(`/expenses/${id}`, {
    method: "PUT",
    body: JSON.stringify(expenseData),
  });

// ==============================
// TEAM MANAGEMENT APIs
// ==============================

export const getTeamMembers = () =>
  apiRequest("/team");

export const createTeamMember = (memberData) =>
  apiRequest("/team", {
    method: "POST",
    body: JSON.stringify(memberData),
  });

// ==============================
// AUTHENTICATION APIs
// ==============================

export const loginUser = async (email, password) => {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));

  return data;
};

export const registerUser = (userData) =>
  apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
// Company Workspace APIs
export const createCompany = (companyData) =>
  apiRequest("/company", {
    method: "POST",
    body: JSON.stringify(companyData),
  });

export const getMyCompany = () =>
  apiRequest("/company/my-company");
// Rate Update History
export const getRateHistory = (filters = {}) => {
  const query = new URLSearchParams(filters).toString();

  return apiRequest(
    `/rate-history${query ? `?${query}` : ""}`
  );
};