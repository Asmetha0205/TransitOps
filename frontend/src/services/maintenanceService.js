import api from "./api";

export const maintenanceService = {
  getAll(params = {}) {
    return api.get("/maintenance", { params });
  },

  getById(id) {
    return api.get(`/maintenance/${id}`);
  },

  create(data) {
    return api.post("/maintenance", data);
  },

  complete(id) {
    return api.post(`/maintenance/${id}/complete`);
  },

  remove(id) {
    return api.delete(`/maintenance/${id}`);
  },
};
