import './FormInput.css';

export const FormInput = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  touched,
  placeholder,
  disabled = false,
  required = false,
  rows,
  ...props
}) => {
  const isTextArea = type === 'textarea';
  const hasError = error && touched;

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={name} className="form-label">
          {label}
          {required && <span className="required">*</span>}
        </label>
      )}
      {isTextArea ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          rows={rows || 4}
          className={`form-input form-textarea ${hasError ? 'error' : ''}`}
          {...props}
        />
      ) : (
        <input
          id={name}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          className={`form-input ${hasError ? 'error' : ''}`}
          {...props}
        />
      )}
      {hasError && <span className="form-error">{error}</span>}
    </div>
  );
};

export default FormInput;
