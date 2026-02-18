import './LoadingSpinner.css';

export const LoadingSpinner = ({ size = 'md' }) => {
  return (
    <div className={`spinner spinner-${size}`}>
      <div className="spinner-border"></div>
    </div>
  );
};

export default LoadingSpinner;
