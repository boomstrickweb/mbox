import React, { useState } from 'react';
import { Calculator, Scale, Flame, Clock, Droplet, Calendar, CreditCard } from 'lucide-react';
import { useTheme } from './hooks/useTheme';

type CalculatorType = 'bmi' | 'calorie' | 'time' | 'water' | 'age' | 'loan';

interface BMIResult {
  bmi: number;
  category: string;
}

interface CalorieResult {
  bmr: number;
  totalCalories: number;
}

interface TimeResult {
  hours: number;
  minutes: number;
}

interface WaterResult {
  baseNeeds: number;
  additionalNeeds: number;
  totalNeeds: number;
}

interface AgeResult {
  years: number;
  months: number;
  days: number;
}

interface LoanResult {
  monthlyPayment: number;
  totalAmount: number;
  totalInterest: number;
}

export function FunctionalCalculator() {
  const { themeConfig } = useTheme();
  const [calculatorType, setCalculatorType] = useState<CalculatorType>('bmi');
  
  // BMI Calculator State
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [bmiResult, setBmiResult] = useState<BMIResult | null>(null);

  // Calorie Calculator State
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [activityLevel, setActivityLevel] = useState('1.2');
  const [calorieResult, setCalorieResult] = useState<CalorieResult | null>(null);

  // Time Calculator State
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [timeResult, setTimeResult] = useState<TimeResult | null>(null);

  // Water Calculator State
  const [waterActivityLevel, setWaterActivityLevel] = useState<'low' | 'medium' | 'high'>('low');
  const [waterGender, setWaterGender] = useState<'male' | 'female'>('male');
  const [waterResult, setWaterResult] = useState<WaterResult | null>(null);

  // Age Calculator State
  const [birthDate, setBirthDate] = useState('');
  const [ageResult, setAgeResult] = useState<AgeResult | null>(null);

  // Loan Calculator State
  const [loanAmount, setLoanAmount] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [loanTerm, setLoanTerm] = useState('');
  const [loanResult, setLoanResult] = useState<LoanResult | null>(null);

  const calculateBMI = () => {
    const heightInMeters = parseFloat(height) / 100;
    const weightInKg = parseFloat(weight);
    const bmi = weightInKg / (heightInMeters * heightInMeters);

    let category = '';
    if (bmi < 18.5) category = 'Underweight';
    else if (bmi < 25) category = 'Normal';
    else if (bmi < 30) category = 'Overweight';
    else category = 'Obese';

    setBmiResult({ bmi, category });
  };

  const calculateCalories = () => {
    const w = parseFloat(weight);
    const h = parseFloat(height);
    const a = parseFloat(age);
    const activity = parseFloat(activityLevel);

    let bmr;
    if (gender === 'male') {
      bmr = 10 * w + 6.25 * h - 5 * a + 5;
    } else {
      bmr = 10 * w + 6.25 * h - 5 * a - 161;
    }

    const totalCalories = bmr * activity;
    setCalorieResult({ bmr, totalCalories });
  };

  const calculateTimeDifference = () => {
    const start = new Date(`2000/01/01 ${startTime}`);
    const end = new Date(`2000/01/01 ${endTime}`);
    
    let diff = end.getTime() - start.getTime();
    if (diff < 0) diff += 24 * 60 * 60 * 1000;
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    setTimeResult({ hours, minutes });
  };

  const calculateWaterNeeds = () => {
    const weightInKg = parseFloat(weight);
    const baseNeeds = weightInKg * 0.033;
    
    let additionalNeeds = 0;
    if (waterGender === 'male') additionalNeeds += 0.5;
    if (waterActivityLevel === 'medium') additionalNeeds += 0.3;
    else if (waterActivityLevel === 'high') additionalNeeds += 0.6;

    setWaterResult({
      baseNeeds,
      additionalNeeds,
      totalNeeds: baseNeeds + additionalNeeds
    });
  };

  const calculateAge = () => {
    const birth = new Date(birthDate);
    const today = new Date();
    
    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();

    if (days < 0) {
      months--;
      days += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    setAgeResult({ years, months, days });
  };

  const calculateLoan = () => {
    const principal = parseFloat(loanAmount);
    const annualRate = parseFloat(interestRate);
    const months = parseFloat(loanTerm);
    
    const monthlyRate = (annualRate / 12) / 100;
    const monthlyPayment = principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
    const totalAmount = monthlyPayment * months;
    const totalInterest = totalAmount - principal;

    setLoanResult({
      monthlyPayment,
      totalAmount,
      totalInterest
    });
  };

  const calculators = [
    { type: 'bmi', label: 'BMI', icon: Scale },
    { type: 'calorie', label: 'Calorie', icon: Flame },
    { type: 'time', label: 'Time', icon: Clock },
    { type: 'water', label: 'Water', icon: Droplet },
    { type: 'age', label: 'Age', icon: Calendar },
    { type: 'loan', label: 'Loan', icon: CreditCard },
  ];

  return (
    <div 
      className="flex flex-col h-[calc(100vh-8rem)] rounded-xl shadow-lg p-6"
      style={{ 
        backgroundColor: themeConfig.colors.surface,
        border: `1px solid ${themeConfig.colors.border}`,
        boxShadow: themeConfig.colors.shadow
      }}
    >
      <div className="flex items-center gap-4 mb-6">
        <Calculator 
          className="w-6 h-6" 
          style={{ color: themeConfig.colors.primary }}
        />
        <h2 
          className="text-2xl font-bold"
          style={{ color: themeConfig.colors.text }}
        >
          Functional Calculator
        </h2>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {calculators.map(({ type, label, icon: Icon }) => (
          <button
            key={type}
            onClick={() => setCalculatorType(type as CalculatorType)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
              calculatorType === type
                ? 'text-white'
                : 'hover:opacity-80'
            }`}
            style={{
              background: calculatorType === type 
                ? themeConfig.colors.gradient
                : themeConfig.colors.hover,
              color: calculatorType === type 
                ? 'white'
                : themeConfig.colors.textSecondary,
              boxShadow: calculatorType === type 
                ? themeConfig.effects.glow
                : 'none'
            }}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        <div 
          className="rounded-lg p-6"
          style={{ 
            backgroundColor: themeConfig.colors.background,
            border: `1px solid ${themeConfig.colors.border}`
          }}
        >
          {/* BMI Calculator */}
          {calculatorType === 'bmi' && (
            <div className="space-y-4">
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Height (cm)
                </label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.surface,
                    color: themeConfig.colors.text,
                    borderColor: themeConfig.colors.border,
                    '--tw-ring-color': themeConfig.colors.primary
                  }}
                  placeholder="Enter height"
                />
              </div>
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Weight (kg)
                </label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.surface,
                    color: themeConfig.colors.text,
                    borderColor: themeConfig.colors.border,
                    '--tw-ring-color': themeConfig.colors.primary
                  }}
                  placeholder="Enter weight"
                />
              </div>
              <button
                onClick={calculateBMI}
                className="w-full px-4 py-2 text-white rounded-lg hover:opacity-90 transition-all duration-300"
                style={{ 
                  background: themeConfig.colors.gradient,
                  boxShadow: themeConfig.effects.glow
                }}
              >
                Calculate BMI
              </button>
              {bmiResult && (
                <div 
                  className="mt-4 p-4 rounded-lg"
                  style={{ 
                    backgroundColor: themeConfig.colors.hover,
                    border: `1px solid ${themeConfig.colors.border}`
                  }}
                >
                  <p style={{ color: themeConfig.colors.text }}>
                    Your BMI: {bmiResult.bmi.toFixed(1)}
                  </p>
                  <p style={{ color: themeConfig.colors.text }}>
                    Category: {bmiResult.category}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Calorie Calculator */}
          {calculatorType === 'calorie' && (
            <div className="space-y-4">
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Age (years)
                </label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.surface,
                    color: themeConfig.colors.text,
                    borderColor: themeConfig.colors.border,
                    '--tw-ring-color': themeConfig.colors.primary
                  }}
                  placeholder="Enter age"
                />
              </div>
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Gender
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      checked={gender === 'male'}
                      onChange={() => setGender('male')}
                      className="mr-2"
                    />
                    <span style={{ color: themeConfig.colors.text }}>Male</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      checked={gender === 'female'}
                      onChange={() => setGender('female')}
                      className="mr-2"
                    />
                    <span style={{ color: themeConfig.colors.text }}>Female</span>
                  </label>
                </div>
              </div>
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Height (cm)
                </label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.surface,
                    color: themeConfig.colors.text,
                    borderColor: themeConfig.colors.border,
                    '--tw-ring-color': themeConfig.colors.primary
                  }}
                  placeholder="Enter height"
                />
              </div>
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Weight (kg)
                </label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.surface,
                    color: themeConfig.colors.text,
                    borderColor: themeConfig.colors.border,
                    '--tw-ring-color': themeConfig.colors.primary
                  }}
                  placeholder="Enter weight"
                />
              </div>
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Activity Level
                </label>
                <select
                  value={activityLevel}
                  onChange={(e) => setActivityLevel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.surface,
                    color: themeConfig.colors.text,
                    borderColor: themeConfig.colors.border,
                    '--tw-ring-color': themeConfig.colors.primary
                  }}
                >
                  <option value="1.2">Sedentary</option>
                  <option value="1.375">Less Active</option>
                  <option value="1.55">Moderately Active</option>
                  <option value="1.725">Very Active</option>
                  <option value="1.9">Extremely Active</option>
                </select>
              </div>
              <button
                onClick={calculateCalories}
                className="w-full px-4 py-2 text-white rounded-lg hover:opacity-90 transition-all duration-300"
                style={{ 
                  background: themeConfig.colors.gradient,
                  boxShadow: themeConfig.effects.glow
                }}
              >
                Calculate Calories
              </button>
              {calorieResult && (
                <div 
                  className="mt-4 p-4 rounded-lg"
                  style={{ 
                    backgroundColor: themeConfig.colors.hover,
                    border: `1px solid ${themeConfig.colors.border}`
                  }}
                >
                  <p style={{ color: themeConfig.colors.text }}>
                    BMR: {Math.round(calorieResult.bmr)} calories/day
                  </p>
                  <p style={{ color: themeConfig.colors.text }}>
                    Total Calorie Needs: {Math.round(calorieResult.totalCalories)} calories/day
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Time Difference Calculator */}
          {calculatorType === 'time' && (
            <div className="space-y-4">
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Start Time
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.surface,
                    color: themeConfig.colors.text,
                    borderColor: themeConfig.colors.border,
                    '--tw-ring-color': themeConfig.colors.primary
                  }}
                />
              </div>
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  End Time
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.surface,
                    color: themeConfig.colors.text,
                    borderColor: themeConfig.colors.border,
                    '--tw-ring-color': themeConfig.colors.primary
                  }}
                />
              </div>
              <button
                onClick={calculateTimeDifference}
                className="w-full px-4 py-2 text-white rounded-lg hover:opacity-90 transition-all duration-300"
                style={{ 
                  background: themeConfig.colors.gradient,
                  boxShadow: themeConfig.effects.glow
                }}
              >
                Calculate Time Difference
              </button>
              {timeResult && (
                <div 
                  className="mt-4 p-4 rounded-lg"
                  style={{ 
                    backgroundColor: themeConfig.colors.hover,
                    border: `1px solid ${themeConfig.colors.border}`
                  }}
                >
                  <p style={{ color: themeConfig.colors.text }}>
                    Time Difference: {timeResult.hours} hours and {timeResult.minutes} minutes
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Water Needs Calculator */}
          {calculatorType === 'water' && (
            <div className="space-y-4">
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Weight (kg)
                </label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.surface,
                    color: themeConfig.colors.text,
                    borderColor: themeConfig.colors.border,
                    '--tw-ring-color': themeConfig.colors.primary
                  }}
                  placeholder="Enter weight"
                />
              </div>
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Activity Level
                </label>
                <select
                  value={waterActivityLevel}
                  onChange={(e) => setWaterActivityLevel(e.target.value as 'low' | 'medium' | 'high')}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.surface,
                    color: themeConfig.colors.text,
                    borderColor: themeConfig.colors.border,
                    '--tw-ring-color': themeConfig.colors.primary
                  }}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Gender
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      checked={waterGender === 'male'}
                      onChange={() => setWaterGender('male')}
                      className="mr-2"
                    />
                    <span style={{ color: themeConfig.colors.text }}>Male</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      checked={waterGender === 'female'}
                      onChange={() => setWaterGender('female')}
                      className="mr-2"
                    />
                    <span style={{ color: themeConfig.colors.text }}>Female</span>
                  </label>
                </div>
              </div>
              <button
                onClick={calculateWaterNeeds}
                className="w-full px-4 py-2 text-white rounded-lg hover:opacity-90 transition-all duration-300"
                style={{ 
                  background: themeConfig.colors.gradient,
                  boxShadow: themeConfig.effects.glow
                }}
              >
                Calculate Water Needs
              </button>
              {waterResult && (
                <div 
                  className="mt-4 p-4 rounded-lg"
                  style={{ 
                    backgroundColor: themeConfig.colors.hover,
                    border: `1px solid ${themeConfig.colors.border}`
                  }}
                >
                  <p style={{ color: themeConfig.colors.text }}>
                    Base Water Needs: {waterResult.baseNeeds.toFixed(1)} liters
                  </p>
                  <p style={{ color: themeConfig.colors.text }}>
                    Additional Needs: {waterResult.additionalNeeds.toFixed(1)} liters
                  </p>
                  <p style={{ color: themeConfig.colors.text }}>
                    Total Water Needs: {waterResult.totalNeeds.toFixed(1)} liters
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Age Calculator */}
          {calculatorType === 'age' && (
            <div className="space-y-4">
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.surface,
                    color: themeConfig.colors.text,
                    borderColor: themeConfig.colors.border,
                    '--tw-ring-color': themeConfig.colors.primary
                  }}
                />
              </div>
              <button
                onClick={calculateAge}
                className="w-full px-4 py-2 text-white rounded-lg hover:opacity-90 transition-all duration-300"
                style={{ 
                  background: themeConfig.colors.gradient,
                  boxShadow: themeConfig.effects.glow
                }}
              >
                Calculate Age
              </button>
              {ageResult && (
                <div 
                  className="mt-4 p-4 rounded-lg"
                  style={{ 
                    backgroundColor: themeConfig.colors.hover,
                    border: `1px solid ${themeConfig.colors.border}`
                  }}
                >
                  <p style={{ color: themeConfig.colors.text }}>
                    Age: {ageResult.years} years, {ageResult.months} months, and {ageResult.days} days
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Loan Calculator */}
          {calculatorType === 'loan' && (
            <div className="space-y-4">
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Loan Amount
                </label>
                <input
                  type="number"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.surface,
                    color: themeConfig.colors.text,
                    borderColor: themeConfig.colors.border,
                    '--tw-ring-color': themeConfig.colors.primary
                  }}
                  placeholder="Enter loan amount"
                />
              </div>
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Annual Interest Rate (%)
                </label>
                <input
                  type="number"
                  value={interestRate}
                  onChange={(e) => setInterestRate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.surface,
                    color: themeConfig.colors.text,
                    borderColor: themeConfig.colors.border,
                    '--tw-ring-color': themeConfig.colors.primary
                  }}
                  placeholder="Enter interest rate"
                />
              </div>
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Loan Term (months)
                </label>
                <input
                  type="number"
                  value={loanTerm}
                  onChange={(e) => setLoanTerm(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.surface,
                    color: themeConfig.colors.text,
                    borderColor: themeConfig.colors.border,
                    '--tw-ring-color': themeConfig.colors.primary
                  }}
                  placeholder="Enter loan term"
                />
              </div>
              <button
                onClick={calculateLoan}
                className="w-full px-4 py-2 text-white rounded-lg hover:opacity-90 transition-all duration-300"
                style={{ 
                  background: themeConfig.colors.gradient,
                  boxShadow: themeConfig.effects.glow
                }}
              >
                Calculate Loan
              </button>
              {loanResult && (
                <div 
                  className="mt-4 p-4 rounded-lg"
                  style={{ 
                    backgroundColor: themeConfig.colors.hover,
                    border: `1px solid ${themeConfig.colors.border}`
                  }}
                >
                  <p style={{ color: themeConfig.colors.text }}>
                    Monthly Payment: ${loanResult.monthlyPayment.toFixed(2)}
                  </p>
                  <p style={{ color: themeConfig.colors.text }}>
                    Total Amount: ${loanResult.totalAmount.toFixed(2)}
                  </p>
                  <p style={{ color: themeConfig.colors.text }}>
                    Total Interest: ${loanResult.totalInterest.toFixed(2)}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}