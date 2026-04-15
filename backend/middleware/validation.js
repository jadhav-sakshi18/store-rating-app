const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()\-=_+\[\]{};':"\\|,.<>/?])(?=.{8,16})/;
  return passwordRegex.test(password);
};


const validateName = (name) => {
  return name && name.length >= 20 && name.length <= 60;
};


const validateAddress = (address) => {
  return address && address.length >= 5 && address.length <= 400;
};

const validateRating = (rating) => {
  return rating >= 1 && rating <= 5;
};

module.exports = {
  validateEmail,
  validatePassword,
  validateName,
  validateAddress,
  validateRating
};