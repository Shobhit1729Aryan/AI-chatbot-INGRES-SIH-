// src/services/api.js
import axios from "axios";

const API_URL = "http://localhost:5000/api/query";

export async function sendQuery(userQuery) {
  const res = await axios.post(API_URL, { userQuery });
  return res.data;
}
