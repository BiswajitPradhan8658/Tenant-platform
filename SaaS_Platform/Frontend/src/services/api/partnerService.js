import apiClient from "./apiClient";

// List partners (SUPER_ADMIN only)
export const getAllPartners = async () => {
  const response = await apiClient.get("/partners");
  return response.data;
};

// Register new partner (SUPER_ADMIN only)
export const registerPartner = async (name, email, commissionRate) => {
  const response = await apiClient.post("/partners/register", {
    name,
    email,
    commissionRate,
  });
  return response.data;
};

// Get partner organizations (SUPER_ADMIN only)
export const getPartnerOrganizations = async (partnerId) => {
  const response = await apiClient.get(`/partners/${partnerId}/organizations`);
  return response.data;
};

// Assign organization to partner (SUPER_ADMIN only)
export const assignOrgToPartner = async (organizationId, partnerId) => {
  const response = await apiClient.post("/partners/assign", {
    organizationId,
    partnerId,
  });
  return response.data;
};

// Get partner commission (SUPER_ADMIN only)
export const getPartnerCommission = async (partnerId, organizationId) => {
  const response = await apiClient.get(
    `/partners/${partnerId}/commission/${organizationId}`,
  );
  return response.data;
};
