import axios from "axios";

export default axios.create({
  baseURL: "https://api.rawg.io/api/",
  params: {
    key: "0c735c99a4074222b0485c837c4dcd5d",
  },
});
