import api from "./api";

export const tripService = {
  getAll(params = {}) {
    return api.get("/trips", { params });
  },

  getById(id) {
    return api.get(`/trips/${id}`);
  },

  create(data) {
    return api.post("/trips", data);
  },

  update(id, data) {
    return api.put(`/trips/${id}`, data);
  },

  remove(id) {
    return api.delete(`/trips/${id}`);
  },

  dispatch(id) {
    return api.post(`/trips/${id}/dispatch`);
  },

  complete(id) {
    return api.post(`/trips/${id}/complete`);
  },

  cancel(id) {
    return api.post(`/trips/${id}/cancel`);
  },
};

export const vehicleService = {
  getAll() {
    return api.get("/vehicles");
  },
};

export const driverService = {
  getAll() {
    return api.get("/drivers");
  },
};
