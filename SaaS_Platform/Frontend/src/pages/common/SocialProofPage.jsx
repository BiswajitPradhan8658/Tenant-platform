import { useState, useEffect } from 'react';
import { getAllSocialProofs, getGlobalSocialProof } from '../../services/api/trustService';

export default function SocialProofPage() {
  const [socialProofs, setSocialProofs] = useState([]);
  const [globalProof, setGlobalProof] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState('GLOBAL');

  useEffect(() => {
    fetchSocialProofs();
  }, []);

  const fetchSocialProofs = async () => {
    try {
      setLoading(true);
      const [proofs, global] = await Promise.all([
        getAllSocialProofs(),
        getGlobalSocialProof()
      ]);
      setSocialProofs(proofs || []);
      setGlobalProof(global);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching social proofs:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading testimonials...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  const currentProof = selectedCountry === 'GLOBAL' 
    ? globalProof 
    : socialProofs.find(p => p.country === selectedCountry);

  const countries = ['GLOBAL', ...socialProofs.map(p => p.country)];

  return (
    <div className="social-proof-page">
      <div className="page-header">
        <h1>Trusted by Thousands</h1>
        <p>See why businesses worldwide choose us</p>
      </div>

      {/* Country Selector */}
      <div className="country-selector">
        <select 
          value={selectedCountry} 
          onChange={(e) => setSelectedCountry(e.target.value)}
          className="country-dropdown"
        >
          {countries.map(country => (
            <option key={country} value={country}>
              {country === 'GLOBAL' ? 'Worldwide' : country}
            </option>
          ))}
        </select>
      </div>

      {/* Global Stats Section */}
      {currentProof && (
        <div className="stats-section">
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <div className="stat-value">{(currentProof.totalClientsCount || currentProof.totalClients || 0).toLocaleString()}</div>
              <div className="stat-label">Active Clients</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">👤</div>
              <div className="stat-value">{(currentProof.totalUsersCount || currentProof.totalUsers || 0).toLocaleString()}</div>
              <div className="stat-label">Active Users</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🏢</div>
              <div className="stat-value">{currentProof.industriesCoveredCount || currentProof.industriesServed}</div>
              <div className="stat-label">Industries</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">⭐</div>
              <div className="stat-value">{currentProof.averageSatisfaction || currentProof.avgSatisfaction}%</div>
              <div className="stat-label">Satisfaction</div>
            </div>
          </div>
        </div>
      )}

      {/* Regional Stats */}
      {selectedCountry === 'GLOBAL' && (
        <div className="regional-section">
          <h2>Performance by Region</h2>
          <div className="regional-grid">
            {socialProofs.map(proof => (
              <div key={proof.country} className="regional-card">
                <h3>{proof.country}</h3>
                <div className="regional-metrics">
                  <div className="metric">
                    <span className="label">Clients:</span>
                    <span className="value">{(proof.totalClientsCount || proof.totalClients || 0).toLocaleString()}</span>
                  </div>
                  <div className="metric">
                    <span className="label">Users:</span>
                    <span className="value">{(proof.totalUsersCount || proof.totalUsers || 0).toLocaleString()}</span>
                  </div>
                  <div className="metric">
                    <span className="label">Industries:</span>
                    <span className="value">{proof.industriesCoveredCount || proof.industriesServed}</span>
                  </div>
                  <div className="metric">
                    <span className="label">Satisfaction:</span>
                    <span className="value">{proof.averageSatisfaction || proof.avgSatisfaction}%</span>
                  </div>
                </div>
                <button 
                  className="view-btn"
                  onClick={() => setSelectedCountry(proof.country)}
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key Metrics Highlighted */}
      <div className="highlights-section">
        <h2>Why Our Customers Love Us</h2>
        <div className="highlights-grid">
          <div className="highlight">
            <div className="highlight-icon">🚀</div>
            <h3>Rapid Deployment</h3>
            <p>Get up and running in days, not months</p>
          </div>
          <div className="highlight">
            <div className="highlight-icon">📊</div>
            <h3>Real-Time Analytics</h3>
            <p>Actionable insights at your fingertips</p>
          </div>
          <div className="highlight">
            <div className="highlight-icon">🔒</div>
            <h3>Enterprise Security</h3>
            <p>Your data is protected with industry standards</p>
          </div>
          <div className="highlight">
            <div className="highlight-icon">🤝</div>
            <h3>24/7 Support</h3>
            <p>Our team is always here to help</p>
          </div>
          <div className="highlight">
            <div className="highlight-icon">💰</div>
            <h3>Cost Effective</h3>
            <p>Reduce operational costs significantly</p>
          </div>
          <div className="highlight">
            <div className="highlight-icon">⚡</div>
            <h3>Lightning Fast</h3>
            <p>Optimized performance guaranteed</p>
          </div>
        </div>
      </div>

      <style>{`
        .social-proof-page {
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

        .country-selector {
          display: flex;
          justify-content: center;
          margin-bottom: 2rem;
        }

        .country-dropdown {
          padding: 0.75rem 1rem;
          font-size: 1rem;
          border: 2px solid #667eea;
          border-radius: 4px;
          background: white;
          cursor: pointer;
          color: #333;
          min-width: 200px;
        }

        .country-dropdown:hover {
          border-color: #5568d3;
          background: #f8f9fa;
        }

        .country-dropdown:focus {
          outline: none;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .stats-section {
          margin-bottom: 3rem;
        }

        .stat-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
        }

        .stat-card {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 2rem;
          border-radius: 12px;
          text-align: center;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.2);
          transition: transform 0.3s;
        }

        .stat-card:hover {
          transform: translateY(-4px);
        }

        .stat-icon {
          font-size: 2rem;
          margin-bottom: 0.5rem;
        }

        .stat-value {
          font-size: 2.5rem;
          font-weight: bold;
          margin-bottom: 0.5rem;
        }

        .stat-label {
          font-size: 0.95rem;
          opacity: 0.9;
        }

        .regional-section {
          margin-bottom: 3rem;
        }

        .regional-section h2 {
          font-size: 1.8rem;
          color: #333;
          margin-bottom: 1.5rem;
          text-align: center;
        }

        .regional-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: 1.5rem;
        }

        .regional-card {
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 1.5rem;
          background: white;
          transition: all 0.3s;
        }

        .regional-card:hover {
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
          border-color: #667eea;
        }

        .regional-card h3 {
          font-size: 1.3rem;
          color: #667eea;
          margin: 0 0 1rem 0;
        }

        .regional-metrics {
          display: grid;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .metric {
          display: flex;
          justify-content: space-between;
          padding: 0.5rem;
          border-bottom: 1px solid #f0f0f0;
        }

        .metric .label {
          color: #666;
          font-size: 0.9rem;
        }

        .metric .value {
          font-weight: bold;
          color: #333;
        }

        .view-btn {
          width: 100%;
          padding: 0.75rem;
          background: #667eea;
          color: white;
          border: none;
          border-radius: 4px;
          font-weight: bold;
          cursor: pointer;
          transition: background 0.3s;
        }

        .view-btn:hover {
          background: #5568d3;
        }

        .highlights-section {
          margin-top: 3rem;
        }

        .highlights-section h2 {
          font-size: 1.8rem;
          color: #333;
          margin-bottom: 2rem;
          text-align: center;
        }

        .highlights-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 2rem;
        }

        .highlight {
          text-align: center;
          padding: 1.5rem;
          border-radius: 8px;
          background: #f8f9fa;
          transition: all 0.3s;
        }

        .highlight:hover {
          background: white;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .highlight-icon {
          font-size: 2.5rem;
          margin-bottom: 1rem;
        }

        .highlight h3 {
          font-size: 1.1rem;
          color: #333;
          margin: 0 0 0.5rem 0;
        }

        .highlight p {
          color: #666;
          font-size: 0.95rem;
          margin: 0;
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
