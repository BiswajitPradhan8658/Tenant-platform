import { useState, useEffect } from 'react';
import { getAllRegionalPricing, getLocalizedPricing } from '../../services/api/pricingService';

export default function PricingPage() {
  const [pricings, setPricings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState('US');

  useEffect(() => {
    fetchPricing();
  }, []);

  const fetchPricing = async () => {
    try {
      setLoading(true);
      const data = await getAllRegionalPricing();
      setPricings(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching pricing:', err);
    } finally {
      setLoading(false);
    }
  };

  const currentPricing = pricings.find((p) => p.country === selectedCountry);

  if (loading) return <div className="loading">Loading pricing...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="pricing-page">
      <div className="page-header">
        <h1>Simple, Transparent Pricing</h1>
        <p>Choose the perfect plan for your business</p>
      </div>

      <div className="country-selector">
        <label>Select Country: </label>
        <select value={selectedCountry} onChange={(e) => setSelectedCountry(e.target.value)}>
          {pricings.map((p) => (
            <option key={p.country} value={p.country}>
              {p.countryName} ({p.currency})
            </option>
          ))}
        </select>
      </div>

      {currentPricing && (
        <div className="pricing-cards">
          <div className="pricing-card basic">
            <h3>Free</h3>
            <div className="price">
              <span className="currency">{currentPricing.currencySymbol}</span>
              <span className="amount">0</span>
              <span className="period">/month</span>
            </div>
            <p className="description">Perfect for getting started</p>
            <ul className="features">
              <li>✓ Up to 5 users</li>
              <li>✓ Basic features</li>
              <li>✓ Community support</li>
              <li>✗ Advanced analytics</li>
              <li>✗ Priority support</li>
            </ul>
            <button className="btn-primary">Get Started</button>
          </div>

          <div className="pricing-card pro featured">
            <div className="badge">Most Popular</div>
            <h3>Pro</h3>
            <div className="price">
              <span className="currency">{currentPricing.currencySymbol}</span>
              <span className="amount">{currentPricing.planProMonthly}</span>
              <span className="period">/month</span>
            </div>
            <p className="yearly-price">
              or {currentPricing.currencySymbol}{currentPricing.planProYearly}/year
            </p>
            <p className="description">Great for growing teams</p>
            <ul className="features">
              <li>✓ Up to 50 users</li>
              <li>✓ All basic features</li>
              <li>✓ Advanced analytics</li>
              <li>✓ Email support</li>
              <li>✗ Custom integrations</li>
            </ul>
            <button className="btn-primary">Start Free Trial</button>
          </div>

          <div className="pricing-card enterprise">
            <h3>Enterprise</h3>
            <div className="price">
              <span className="currency">{currentPricing.currencySymbol}</span>
              <span className="amount">{currentPricing.planEnterpriseMonthly}</span>
              <span className="period">/month</span>
            </div>
            <p className="yearly-price">
              or {currentPricing.currencySymbol}{currentPricing.planEnterpriseYearly}/year
            </p>
            <p className="description">For large organizations</p>
            <ul className="features">
              <li>✓ Unlimited users</li>
              <li>✓ All features included</li>
              <li>✓ Custom analytics</li>
              <li>✓ 24/7 phone support</li>
              <li>✓ Custom integrations</li>
            </ul>
            <button className="btn-secondary">Contact Sales</button>
          </div>
        </div>
      )}

      <style>{`
        .pricing-page {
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
          align-items: center;
          justify-content: center;
          gap: 1rem;
          margin-bottom: 3rem;
        }

        .country-selector label {
          font-weight: bold;
          color: #333;
        }

        .country-selector select {
          padding: 0.5rem 1rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 1rem;
        }

        .pricing-cards {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 2rem;
          margin-bottom: 3rem;
        }

        .pricing-card {
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          padding: 2rem;
          background: #fff;
          position: relative;
          transition: transform 0.3s, box-shadow 0.3s;
        }

        .pricing-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
        }

        .pricing-card.featured {
          border-color: #667eea;
          transform: scale(1.05);
        }

        .pricing-card.featured:hover {
          transform: scale(1.05) translateY(-8px);
        }

        .badge {
          position: absolute;
          top: -12px;
          left: 50%;
          transform: translateX(-50%);
          background: #667eea;
          color: white;
          padding: 0.4rem 1rem;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: bold;
        }

        .pricing-card h3 {
          font-size: 1.5rem;
          margin-bottom: 1rem;
          color: #333;
        }

        .price {
          font-size: 2.5rem;
          font-weight: bold;
          margin-bottom: 0.5rem;
          color: #667eea;
        }

        .price .currency {
          font-size: 1.5rem;
          margin-right: 0.2rem;
        }

        .price .period {
          font-size: 1rem;
          color: #666;
        }

        .yearly-price {
          color: #999;
          font-size: 0.9rem;
          margin-bottom: 1rem;
        }

        .description {
          color: #666;
          font-size: 0.95rem;
          margin-bottom: 1.5rem;
        }

        .features {
          list-style: none;
          padding: 0;
          margin-bottom: 1.5rem;
        }

        .features li {
          padding: 0.5rem 0;
          color: #555;
          font-size: 0.95rem;
        }

        .btn-primary,
        .btn-secondary {
          width: 100%;
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 4px;
          font-size: 1rem;
          font-weight: bold;
          cursor: pointer;
          transition: background-color 0.3s;
        }

        .btn-primary {
          background: #667eea;
          color: white;
        }

        .btn-primary:hover {
          background: #5569d8;
        }

        .btn-secondary {
          background: #f5f5f5;
          color: #333;
          border: 2px solid #667eea;
        }

        .btn-secondary:hover {
          background: #f0f0f0;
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
