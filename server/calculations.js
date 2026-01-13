/**
 * Financial calculations for different product types
 */

/**
 * Loan calculations
 * @param {number} principal - Loan amount
 * @param {number} annualRate - Annual interest rate (%)
 * @param {number} months - Loan duration in months
 * @returns {object} Calculation results
 */
function calculateLoan(principal, annualRate, months) {
  if (!principal || !months) return null;
  
  const monthlyRate = annualRate / 100 / 12;
  const monthlyPayment = monthlyRate === 0 
    ? principal / months
    : (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
  
  const totalPayment = monthlyPayment * months;
  const totalInterest = totalPayment - principal;
  const maturityDate = new Date();
  maturityDate.setMonth(maturityDate.getMonth() + months);
  
  return {
    principal,
    monthlyRate: monthlyRate * 100,
    monthlyPayment: parseFloat(monthlyPayment.toFixed(2)),
    totalPayment: parseFloat(totalPayment.toFixed(2)),
    totalInterest: parseFloat(totalInterest.toFixed(2)),
    duration_months: months,
    maturity_date: maturityDate.toISOString().split('T')[0],
  };
}

/**
 * Mutual fund calculations
 * @param {number} shares - Number of shares
 * @param {number} purchasePrice - Price per share
 * @param {number} annualReturn - Expected annual return (%)
 * @param {number} years - Investment period in years
 * @returns {object} Calculation results
 */
function calculateMutualFund(shares, purchasePrice, annualReturn, years) {
  if (!shares || !purchasePrice) return null;
  
  const investmentAmount = shares * purchasePrice;
  const annualReturnRate = (annualReturn || 8) / 100; // Default 8% if not specified
  const yearlyGrowthMultiplier = Math.pow(1 + annualReturnRate, years || 5);
  const futureValue = investmentAmount * yearlyGrowthMultiplier;
  const expectedReturn = futureValue - investmentAmount;
  
  const maturityDate = new Date();
  maturityDate.setFullYear(maturityDate.getFullYear() + (years || 5));
  
  return {
    shares,
    purchase_price: purchasePrice,
    investment_amount: parseFloat(investmentAmount.toFixed(2)),
    annual_return_percent: annualReturn || 8,
    expected_annual_return: parseFloat((investmentAmount * annualReturnRate).toFixed(2)),
    future_value: parseFloat(futureValue.toFixed(2)),
    total_expected_return: parseFloat(expectedReturn.toFixed(2)),
    investment_period_years: years || 5,
    maturity_date: maturityDate.toISOString().split('T')[0],
  };
}

/**
 * Savings plan calculations
 * @param {number} principal - Initial savings amount
 * @param {number} monthlyContribution - Monthly contribution amount
 * @param {number} annualRate - Annual interest rate (%)
 * @param {number} months - Savings duration in months
 * @returns {object} Calculation results
 */
function calculateSavingsPlan(principal, monthlyContribution, annualRate, months) {
  if (!principal || !months) return null;
  
  const monthlyRate = (annualRate || 5) / 100 / 12;
  
  // Future value of principal with compound interest
  const principalFutureValue = principal * Math.pow(1 + monthlyRate, months);
  
  // Future value of monthly contributions (annuity)
  const contributionFutureValue = monthlyContribution 
    ? monthlyContribution * (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate
    : 0;
  
  const totalExpectedValue = principalFutureValue + contributionFutureValue;
  const totalContributions = principal + (monthlyContribution * months);
  const totalInterestEarned = totalExpectedValue - totalContributions;
  
  const maturityDate = new Date();
  maturityDate.setMonth(maturityDate.getMonth() + months);
  
  return {
    principal,
    monthly_contribution: monthlyContribution || 0,
    annual_interest_rate: annualRate || 5,
    monthly_interest_rate: parseFloat((monthlyRate * 100).toFixed(4)),
    total_contributions: parseFloat(totalContributions.toFixed(2)),
    total_interest_earned: parseFloat(totalInterestEarned.toFixed(2)),
    expected_final_value: parseFloat(totalExpectedValue.toFixed(2)),
    duration_months: months,
    maturity_date: maturityDate.toISOString().split('T')[0],
  };
}

/**
 * Investment calculations
 * @param {number} amount - Investment amount
 * @param {number} expectedReturnPercent - Expected annual return (%)
 * @param {number} months - Investment duration in months
 * @returns {object} Calculation results
 */
function calculateInvestment(amount, expectedReturnPercent, months) {
  if (!amount || !months) return null;
  
  const annualRate = (expectedReturnPercent || 10) / 100;
  const years = months / 12;
  
  const futureValue = amount * Math.pow(1 + annualRate, years);
  const totalReturn = futureValue - amount;
  const returnPercent = (totalReturn / amount) * 100;
  
  const maturityDate = new Date();
  maturityDate.setMonth(maturityDate.getMonth() + months);
  
  return {
    principal_amount: amount,
    expected_annual_return_percent: expectedReturnPercent || 10,
    investment_period_months: months,
    investment_period_years: parseFloat((months / 12).toFixed(2)),
    future_value: parseFloat(futureValue.toFixed(2)),
    total_return_amount: parseFloat(totalReturn.toFixed(2)),
    total_return_percent: parseFloat(returnPercent.toFixed(2)),
    maturity_date: maturityDate.toISOString().split('T')[0],
  };
}

/**
 * Calculate product details based on type and parameters
 * @param {string} productType - Type of product (loan, mutual_fund, savings_plan, investment)
 * @param {object} params - Calculation parameters
 * @returns {object} Calculation results
 */
function calculateProductDetails(productType, params) {
  switch (productType) {
    case 'loan':
      return calculateLoan(params.principal, params.annual_rate, params.months);
    case 'mutual_fund':
      return calculateMutualFund(params.shares, params.purchase_price, params.annual_return, params.years);
    case 'savings_plan':
      return calculateSavingsPlan(params.principal, params.monthly_contribution, params.annual_rate, params.months);
    case 'investment':
      return calculateInvestment(params.principal, params.expected_return_percent, params.months);
    default:
      return null;
  }
}

module.exports = {
  calculateLoan,
  calculateMutualFund,
  calculateSavingsPlan,
  calculateInvestment,
  calculateProductDetails,
};
