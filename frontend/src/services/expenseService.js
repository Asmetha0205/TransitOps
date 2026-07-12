import api from "./api";

export const expenseService = {
  getAll(params = {}) {
    return api.get("/expenses", { params });
  },

  getById(id) {
    return api.get(`/expenses/${id}`);
  },

  getCategories() {
    return api.get("/expenses/categories");
  },

  getSummary() {
    return api.get("/expenses/summary");
  },

  create(data) {
    return api.post("/expenses", data);
  },

  update(id, data) {
    return api.put(`/expenses/${id}`, data);
  },

  remove(id) {
    return api.delete(`/expenses/${id}`);
  },
};
