import api from "./api";

export const driverService = {
  getAll(params = {}) {
    return api.get("/drivers", { params });
  },

  getById(id) {
    return api.get(`/drivers/${id}`);
  },

  create(data) {
    return api.post("/drivers", data);
  },

  update(id, data) {
    return api.put(`/drivers/${id}`, data);
  },

  remove(id) {
    return api.delete(`/drivers/${id}`);
  },
};
