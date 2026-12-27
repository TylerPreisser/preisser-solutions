import { useCallback, useMemo, useState } from "react";
import { roiJobRoles, type RoiJobRole } from "@/data/services";

interface RoleState {
  enabled: boolean;
  people: number;
  salary: number;
  benefits: number;
}

interface Results {
  totalLaborCost: number;
  automationSavings: number;
  monthlySavings: number;
  annualSavings: number;
  hoursFreedPerWeek: number;
  selectedRoles: string[];
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function buildInitialState(roles: readonly RoiJobRole[]): Record<string, RoleState> {
  return Object.fromEntries(
    roles.map((role) => [
      role.id,
      {
        enabled: false,
        people: role.defaultPeople,
        salary: role.defaultSalary,
        benefits: role.defaultBenefits,
      },
    ])
  );
}

function calculateResults(
  roleStates: Record<string, RoleState>,
  roles: readonly RoiJobRole[]
): Results {
  let totalLaborCost = 0;
  let automationSavings = 0;
  const selectedRoles: string[] = [];

  for (const role of roles) {
    const state = roleStates[role.id];
    if (!state || !state.enabled) continue;

    const totalComp = (state.salary + state.benefits) * state.people;
    const savings = totalComp * role.automationPercentage;

    totalLaborCost += totalComp;
    automationSavings += savings;
    selectedRoles.push(`${role.label} (${state.people})`);
  }

  // Exact CAP-016 parity: approximate weekly hours freed from blended $25/hr equivalent.
  const hoursFreedPerWeek = Math.round(automationSavings / 25 / 52);

  return {
    totalLaborCost,
    automationSavings,
    monthlySavings: automationSavings / 12,
    annualSavings: automationSavings,
    hoursFreedPerWeek,
    selectedRoles,
  };
}

function buildContactHref(results: Results): string {
  const message = [
    "Automation ROI Calculator estimate:",
    `Selected roles: ${results.selectedRoles.join(", ")}.`,
    `Total annual labor cost: ${formatCurrency(results.totalLaborCost)}.`,
    `Estimated annual savings: ${formatCurrency(results.annualSavings)} (${formatCurrency(results.monthlySavings)}/month, ~${results.hoursFreedPerWeek} hrs/week freed).`,
    "I would like to scope what automation could look like for our team.",
  ].join(" ");

  const params = new URLSearchParams({
    interest: "Business automation",
    message,
  });

  return `/contact?${params.toString()}`;
}

export function RoiCalculator() {
  const [roleStates, setRoleStates] = useState<Record<string, RoleState>>(() =>
    buildInitialState(roiJobRoles)
  );
  const [results, setResults] = useState<Results | null>(null);
  const [hasCalculated, setHasCalculated] = useState(false);

  const updateRole = useCallback(
    (id: string, field: keyof RoleState, value: boolean | number) => {
      setRoleStates((prev) => ({
        ...prev,
        [id]: { ...prev[id], [field]: value },
      }));
      if (hasCalculated) {
        setResults(null);
        setHasCalculated(false);
      }
    },
    [hasCalculated]
  );

  const handleCalculate = () => {
    const computed = calculateResults(roleStates, roiJobRoles);
    setResults(computed);
    setHasCalculated(true);
  };

  const selectedCount = useMemo(
    () => Object.values(roleStates).filter((s) => s.enabled).length,
    [roleStates]
  );
  const anyEnabled = selectedCount > 0;
  const contactHref = results ? buildContactHref(results) : "/contact?interest=Business+automation";

  return (
    <div className="ps-roi-page-wrapper">
      <div className="ps-page-hero ps-roi-hero">
        <div className="ps-container">
          <div className="ps-roi-hero__inner">
            <span className="ps-eyebrow">ROI Estimator</span>
            <h1 className="ps-roi-page-title">Estimate Your Automation ROI</h1>
            <p className="ps-roi-subtitle">
              Select the roles in your business that are burdened by repetitive manual work.
              We&rsquo;ll estimate how much time and money custom automation could save you each
              year.
            </p>
          </div>
        </div>
      </div>

      <section className="ps-roi-body" aria-label="Automation ROI estimator">
        <div className="ps-container">
          <div id="roiForm" className="ps-roi-form" role="form" aria-label="ROI Calculator">
            <div className="ps-roi-form-header">
              <p className="ps-roi-form-intro">
                Check the roles that apply, adjust headcount and compensation to match your
                situation, then click Calculate.
              </p>
              <span className="ps-roi-selected-count" aria-live="polite">
                {selectedCount} of {roiJobRoles.length} selected
              </span>
            </div>

            <div className="ps-roi-roles-list">
              {roiJobRoles.map((role) => {
                const state = roleStates[role.id];
                const automationPct = Math.round(role.automationPercentage * 100);
                return (
                  <div
                    key={role.id}
                    className={`ps-job-role-item${state.enabled ? " active" : ""}`}
                  >
                    <div className="ps-job-role-header">
                      <label htmlFor={`check-${role.id}`} className="ps-job-role-toggle">
                        <input
                          type="checkbox"
                          id={`check-${role.id}`}
                          className="ps-job-role-checkbox"
                          checked={state.enabled}
                          onChange={(e) => updateRole(role.id, "enabled", e.target.checked)}
                          aria-label={`Include ${role.label} in calculation`}
                        />
                        <span className="ps-job-role-name">{role.label}</span>
                      </label>
                      <span className="ps-job-role-badge">~{automationPct}% automatable</span>
                    </div>

                    {state.enabled && (
                      <div className="ps-role-inputs">
                        <div className="ps-input-group">
                          <label htmlFor={`people-${role.id}`} className="ps-input-label">
                            Number of people
                          </label>
                          <input
                            type="number"
                            id={`people-${role.id}`}
                            className="ps-roi-input"
                            min={1}
                            max={50}
                            value={state.people}
                            onChange={(e) =>
                              updateRole(
                                role.id,
                                "people",
                                Math.max(1, parseInt(e.target.value, 10) || 1)
                              )
                            }
                          />
                        </div>
                        <div className="ps-input-group">
                          <label htmlFor={`salary-${role.id}`} className="ps-input-label">
                            Annual salary ($)
                          </label>
                          <input
                            type="number"
                            id={`salary-${role.id}`}
                            className="ps-roi-input"
                            min={0}
                            step={1000}
                            value={state.salary}
                            onChange={(e) =>
                              updateRole(
                                role.id,
                                "salary",
                                Math.max(0, parseInt(e.target.value, 10) || 0)
                              )
                            }
                          />
                        </div>
                        <div className="ps-input-group">
                          <label htmlFor={`benefits-${role.id}`} className="ps-input-label">
                            Benefits cost/yr ($)
                          </label>
                          <input
                            type="number"
                            id={`benefits-${role.id}`}
                            className="ps-roi-input"
                            min={0}
                            step={500}
                            value={state.benefits}
                            onChange={(e) =>
                              updateRole(
                                role.id,
                                "benefits",
                                Math.max(0, parseInt(e.target.value, 10) || 0)
                              )
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="ps-roi-actions">
              <button
                type="button"
                className="ps-btn ps-btn-primary ps-roi-calc-btn"
                onClick={handleCalculate}
                disabled={!anyEnabled}
              >
                Calculate My Automation ROI
              </button>
              {!anyEnabled && (
                <p className="ps-roi-hint">Select at least one role above to get started.</p>
              )}
            </div>

            {results && hasCalculated && (
              <div
                id="roiResults"
                className="ps-roi-results"
                role="region"
                aria-live="polite"
                aria-label="ROI Results"
              >
                <div className="ps-roi-results__header">
                  <span className="ps-eyebrow ps-roi-results__eyebrow">Estimated Impact</span>
                  <h2 className="ps-roi-results__title">Your Estimated Annual Savings</h2>
                </div>

                <div className="ps-roi-results__grid">
                  <div className="ps-result-item">
                    <span className="label">Total annual labor cost (selected roles)</span>
                    <span className="value">{formatCurrency(results.totalLaborCost)}</span>
                  </div>

                  <div className="ps-result-item savings">
                    <span className="label">Estimated annual savings from automation</span>
                    <span className="value">{formatCurrency(results.annualSavings)}</span>
                  </div>

                  <div className="ps-result-item monthly-savings">
                    <span className="label">That&rsquo;s per month</span>
                    <span className="value">{formatCurrency(results.monthlySavings)}</span>
                  </div>

                  <div className="ps-result-item">
                    <span className="label">Estimated hours freed per week</span>
                    <span className="value">~{results.hoursFreedPerWeek} hrs</span>
                  </div>
                </div>

                <p className="ps-roi-footer-note">
                  Estimates are based on industry-average automation percentages for each role
                  category. Actual results vary by business. Contact us for a personalized
                  assessment.
                </p>

                <div className="ps-roi-results__cta">
                  <a href={contactHref} className="ps-btn ps-btn-primary">
                    Reach out
                    <span className="ps-btn-arrow" aria-hidden="true">
                      &rarr;
                    </span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
