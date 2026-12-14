export const rules = {
  name: {
    min: 20,
    max: 60,
    message: 'Name must be between 20 and 60 characters.',
  },
  userName: {
    max: 60,
    pattern: /^[A-Za-z ]+$/,
    requiredMessage: 'Name is required.',
    invalidMessage: 'Name can contain only letters and spaces.',
    maxMessage: 'Name must be at most 60 characters.',
  },
  address: {
    max: 400,
    message: 'Address is required and must be at most 400 characters.',
  },
  password: {
    min: 8,
    max: 16,
    pattern: /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/,
    message: 'Password must be 8-16 characters and include at least one uppercase letter and one special character.',
  },
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Please enter a valid email address.',
  },
};

export function validateName(value) {
  const v = (value || '').trim();
  if (v.length < rules.name.min || v.length > rules.name.max) return rules.name.message;
  return '';
}

export function validateUserName(value) {
  const v = (value || '').trim();
  if (!v) return rules.userName.requiredMessage;
  if (!rules.userName.pattern.test(v)) return rules.userName.invalidMessage;
  if (v.length > rules.userName.max) return rules.userName.maxMessage;
  return '';
}

export function validateEmail(value) {
  const v = (value || '').trim();
  if (!rules.email.pattern.test(v)) return rules.email.message;
  return '';
}

export function validateAddress(value) {
  const v = (value || '').trim();
  if (!v || v.length > rules.address.max) return rules.address.message;
  return '';
}

export function validatePassword(value) {
  const v = value || '';
  if (!rules.password.pattern.test(v)) return rules.password.message;
  return '';
}

export function validateSignup(values) {
  const errors = {};
  const name = validateUserName(values.name);
  const email = validateEmail(values.email);
  const address = validateAddress(values.address);
  const password = validatePassword(values.password);
  if (name) errors.name = name;
  if (email) errors.email = email;
  if (address) errors.address = address;
  if (password) errors.password = password;
  return errors;
}

export function validateLogin(values) {
  const errors = {};
  const email = validateEmail(values.email);
  if (email) errors.email = email;
  if (!values.password) errors.password = 'Password is required.';
  return errors;
}

export function validatePasswordChange(values) {
  const errors = {};
  if (!values.currentPassword) errors.currentPassword = 'Current password is required.';
  const next = validatePassword(values.newPassword);
  if (next) errors.newPassword = next;
  if (values.currentPassword && values.newPassword && values.currentPassword === values.newPassword) {
    errors.newPassword = 'New password must be different from current password.';
  }
  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your new password.';
  } else if (values.newPassword !== values.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
