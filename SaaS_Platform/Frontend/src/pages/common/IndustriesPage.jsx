import { useState, useEffect } from 'react';
import { getAllIndustries } from '../../services/api/industryService';

export default function IndustriesPage() {
  const [industries, setIndustries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchIndustries();
  }, []);

  const fetchIndustries = async () => {
    try {
      setLoading(true);
      const data = await getAllIndustries();
      setIndustries(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching industries:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading industries...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="industries-page">
      <div className="page-header">
        <h1>Industry Solutions</h1>
        <p>Choose the solution tailored for your industry</p>
      </div>

      <div className="industries-grid">
        {industries.map((industry) => (
          <div key={industry.id} className="industry-card">
            <div className="industry-header">
              <h3>{industry.name.replace(/_/g, ' ')}</h3>
              <p className="description">{industry.description}</p>
            </div>
            <div className="features">
              <h4>Features:</h4>
              <ul>
                {Array.isArray(industry.features) ? (
                  industry.features.map((feature, idx) => (
                    <li key={idx}>{feature}</li>
                  ))
                ) : (
                  <li>No features available</li>
                )}
              </ul>
            </div>
            <div className="status">
              {industry.isActive ? (
                <span className="active">✓ Active</span>
              ) : (
                <span className="inactive">Coming Soon</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .industries-page {
          padding: 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        .page-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .page-header h1 {
          font-size: 2.5rem;
          margin-bottom: 0.5rem;
          color: #333;
        }

        .page-header p {
          font-size: 1.1rem;
          color: #666;
        }

        .industries-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 2rem;
        }

        .industry-card {
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 1.5rem;
          background: #fff;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          transition: transform 0.3s, box-shadow 0.3s;
        }

        .industry-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .industry-header h3 {
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
          color: #667eea;
        }

        .description {
          color: #666;
          font-size: 0.95rem;
          margin-bottom: 1rem;
        }

        .features h4 {
          font-size: 1rem;
          margin-bottom: 0.5rem;
          color: #333;
        }

        .features ul {
          list-style: none;
          padding: 0;
          margin-bottom: 1rem;
        }

        .features li {
          padding: 0.4rem 0;
          color: #555;
          font-size: 0.9rem;
          padding-left: 1.2rem;
          position: relative;
        }

        .features li:before {
          content: "✓";
          position: absolute;
          left: 0;
          color: #667eea;
          font-weight: bold;
        }

        .status {
          text-align: center;
          padding-top: 1rem;
          border-top: 1px solid #e0e0e0;
        }

        .active {
          color: #28a745;
          font-weight: bold;
          font-size: 0.9rem;
        }

        .inactive {
          color: #ffc107;
          font-weight: bold;
          font-size: 0.9rem;
        }

        .loading,
        .error {
          text-align: center;
          padding: 2rem;
          font-size: 1.1rem;
        }

        .error {
          color: #dc3545;
        }
      `}</style>
    </div>
  );
}
