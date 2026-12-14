
// Mock user accounts used during frontend development.
// These records allow us to test login and role-based access
// before connecting the application to a real backend.

import { USER_ROLES } from "../../config/appConfig";

export const MOCK_USERS = [
  {
    // Demo individual customer account.
    id: "USR001",
    name: "Demo Customer",
    email: "customer@khaaopyeeo.com",
    password: "Customer123",
    role: USER_ROLES.INDIVIDUAL,
    phone: "03000000000",
  },
  {
    // Demo corporate customer account.
    id: "USR002",
    name: "Demo Corporate",
    email: "corporate@khaaopyeeo.com",
    password: "Corporate123",
    role: USER_ROLES.CORPORATE,
    companyName: "Demo Company",
    headcount: 5,
  },
  {
    // Demo administrator account.
    id: "USR003",
    name: "Demo Administrator",
    email: "admin@khaaopyeeo.com",
    password: "Admin123",
    role: USER_ROLES.ADMIN,
  },
];
