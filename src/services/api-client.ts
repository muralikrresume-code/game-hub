import axios from "axios";

export default axios.create({
  baseURL: "http://localhost:3001/api/",
  params: {
    key: "c7b18323a47d40c394ea5b019646b1f5",
  },
});
