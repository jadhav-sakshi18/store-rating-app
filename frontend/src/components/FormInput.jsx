import React from 'react';

const FormInput = ({ label, type = 'text', placeholder, value, onChange, onBlur, error, touched, ...props }) => {
  return (
    <div className="form-group">
      <label htmlFor={props.name}>{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        {...props}
        className={`form-input ${touched && error ? 'input-error' : ''}`}
      />
      {touched && error && <span className="error-message">{error}</span>}
    </div>
  );
};

export default FormInput;