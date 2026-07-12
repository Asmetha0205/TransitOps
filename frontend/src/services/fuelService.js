import api from "./api";

export const fuelService = {
  getAll(params = {}) {
    return api.get("/fuel", { params });
  },

  create(data) {
    return api.post("/fuel", data);
  },

  remove(id) {
    return api.delete(`/fuel/${id}`);
  },
};
