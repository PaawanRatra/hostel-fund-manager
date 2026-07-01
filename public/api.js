// this file has helper functions to call our backend APIs
// keeping it separate so other pages can just include this file

const BASE_URL = "http://localhost:5000/api";

// gets the token we saved after login, so we can send it with every request
function getToken() {
  return localStorage.getItem("token");
}

// generic function to call any API - handles adding the token automatically
async function callApi(endpoint, method = "GET", body = null) {
  const headers = {
    "Content-Type": "application/json",
  };

  const token = getToken();
  if (token) {
    headers["Authorization"] = "Bearer " + token;
  }

  const options = {
    method: method,
    headers: headers,
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(BASE_URL + endpoint, options);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

// redirect to login page if user is not logged in (used on protected pages)
function requireLogin() {
  if (!getToken()) {
    window.location.href = "index.html";
  }
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("userId");
  localStorage.removeItem("userName");
  window.location.href = "index.html";
}
