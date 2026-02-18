import "../common/styles.css";
import "./OnboardingPage.css";
import { useCallback, useEffect, useState } from "react";
import { useAppDispatch } from "../../store/hooks";
import {
  setOnboardingStatus,
  updateOnboardingStep,
} from "../../store/onboardingSlice";
import * as onboardingService from "../../services/api/onboardingService";
import FormInput from "../../components/common/FormInput";
import Button from "../../components/common/Button";
import Card, { CardBody, CardHeader } from "../../components/common/Card";

export const OnboardingPage = () => {
  const [status, setStatus] = useState(null);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const dispatch = useAppDispatch();

  const loadOnboardingStatus = useCallback(async () => {
    try {
      const data = await onboardingService.getCurrentOnboardingStatus();
      setStatus(data);
      dispatch(setOnboardingStatus(data));
    } catch (error) {
      console.error("Error loading onboarding status:", error);
    }
  }, [dispatch]);

  useEffect(() => {
    loadOnboardingStatus();
  }, [loadOnboardingStatus]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNext = async () => {
    setLoading(true);
    try {
      const result = await onboardingService.moveToNextStep();
      setStatus(result);
      dispatch(updateOnboardingStep(result.currentStep));
    } catch (error) {
      console.error("Error moving to next step:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="onboarding-container">
      <h1>Onboarding</h1>

      {status && (
        <Card>
          <CardHeader>Step {status.currentStep}: Setup Your Account</CardHeader>
          <CardBody>
            <div className="onboarding-progress">
              {[1, 2, 3].map((step) => (
                <div
                  key={step}
                  className={`progress-step ${step === status.currentStep ? "active" : ""} ${
                    step < status.currentStep ? "completed" : ""
                  }`}
                >
                  {step}
                </div>
              ))}
            </div>

            {status.currentStep === 1 && (
              <div className="onboarding-content">
                <h3>Company Information</h3>
                <FormInput
                  label="Company Name"
                  name="companyName"
                  value={formData.companyName || ""}
                  onChange={handleInputChange}
                  placeholder="Your company name"
                />
                <FormInput
                  label="Country"
                  name="country"
                  value={formData.country || ""}
                  onChange={handleInputChange}
                  placeholder="Your country"
                />
              </div>
            )}

            {status.currentStep === 2 && (
              <div className="onboarding-content">
                <h3>Invite Team Members</h3>
                <FormInput
                  label="Team Member Email"
                  name="memberEmail"
                  type="email"
                  value={formData.memberEmail || ""}
                  onChange={handleInputChange}
                  placeholder="colleague@company.com"
                />
              </div>
            )}

            {status.currentStep === 3 && (
              <div className="onboarding-content">
                <h3>Integration Setup</h3>
                <p>Configure your integrations to get started.</p>
                <FormInput
                  label="Integration Key"
                  name="integrationKey"
                  value={formData.integrationKey || ""}
                  onChange={handleInputChange}
                  placeholder="Optional: Your integration key"
                />
              </div>
            )}

            <div className="onboarding-actions">
              {status.currentStep < 3 && (
                <Button
                  variant="primary"
                  onClick={handleNext}
                  disabled={loading}
                >
                  {loading ? "Processing..." : "Next Step"}
                </Button>
              )}
              {status.currentStep === 3 && (
                <Button variant="success">Complete Onboarding</Button>
              )}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
};

export default OnboardingPage;
