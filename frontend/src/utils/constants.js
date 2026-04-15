export const USER_ROLES = {
  ADMIN: 'ADMIN',
  NORMAL_USER: 'NORMAL_USER',
  STORE_OWNER: 'STORE_OWNER',
};

export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

export const RATING_MIN = 1;
export const RATING_MAX = 5;

export const TABLE_COLUMNS = {
  STORES: ['name', 'email', 'address', 'rating', 'actions'],
  USERS: ['name', 'email', 'address', 'role', 'actions'],
  RATINGS: ['userName', 'rating', 'date', 'actions'],
};

export const SORT_DIRECTIONS = {
  ASC: 'asc',
  DESC: 'desc',
};