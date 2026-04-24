import React, { useState, useEffect } from 'react';
import { RefreshCw, DollarSign, Ruler, Thermometer, Hash, ArrowRightLeft, Loader2 } from 'lucide-react';
import { useTheme } from './hooks/useTheme';

type ConverterType = 'currency' | 'unit' | 'temperature' | 'number-base';
type UnitCategory = 'length' | 'weight' | 'area' | 'volume';

interface CurrencyResponse {
  result: string;
  documentation: string;
  terms_of_use: string;
  time_last_update_unix: number;
  time_last_update_utc: string;
  time_next_update_unix: number;
  time_next_update_utc: string;
  base_code: string;
  target_code: string;
  conversion_rate: number;
  conversion_result: number;
}

const API_KEY = '97088efa4947d8deb4711e7a';

// Currency codes with their names
const currencies = [
  { code: 'USD', name: 'US Dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'JPY', name: 'Japanese Yen' },
  { code: 'AUD', name: 'Australian Dollar' },
  { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'CHF', name: 'Swiss Franc' },
  { code: 'CNY', name: 'Chinese Yuan' },
  { code: 'SEK', name: 'Swedish Krona' },
  { code: 'NZD', name: 'New Zealand Dollar' },
  { code: 'MXN', name: 'Mexican Peso' },
  { code: 'SGD', name: 'Singapore Dollar' },
  { code: 'HKD', name: 'Hong Kong Dollar' },
  { code: 'NOK', name: 'Norwegian Krone' },
  { code: 'TRY', name: 'Turkish Lira' },
  { code: 'RUB', name: 'Russian Ruble' },
  { code: 'INR', name: 'Indian Rupee' },
  { code: 'BRL', name: 'Brazilian Real' },
  { code: 'ZAR', name: 'South African Rand' },
  { code: 'KRW', name: 'South Korean Won' },
  { code: 'PLN', name: 'Polish Zloty' },
  { code: 'CZK', name: 'Czech Koruna' },
  { code: 'HUF', name: 'Hungarian Forint' },
  { code: 'RON', name: 'Romanian Leu' },
  { code: 'BGN', name: 'Bulgarian Lev' },
  { code: 'HRK', name: 'Croatian Kuna' },
  { code: 'DKK', name: 'Danish Krone' },
  { code: 'ISK', name: 'Icelandic Krona' },
  { code: 'THB', name: 'Thai Baht' },
  { code: 'MYR', name: 'Malaysian Ringgit' },
  { code: 'PHP', name: 'Philippine Peso' },
  { code: 'IDR', name: 'Indonesian Rupiah' },
  { code: 'VND', name: 'Vietnamese Dong' },
  { code: 'AED', name: 'UAE Dirham' },
  { code: 'SAR', name: 'Saudi Riyal' },
  { code: 'QAR', name: 'Qatari Riyal' },
  { code: 'KWD', name: 'Kuwaiti Dinar' },
  { code: 'BHD', name: 'Bahraini Dinar' },
  { code: 'OMR', name: 'Omani Rial' },
  { code: 'JOD', name: 'Jordanian Dinar' },
  { code: 'LBP', name: 'Lebanese Pound' },
  { code: 'EGP', name: 'Egyptian Pound' },
  { code: 'MAD', name: 'Moroccan Dirham' },
  { code: 'TND', name: 'Tunisian Dinar' },
  { code: 'DZD', name: 'Algerian Dinar' },
  { code: 'LYD', name: 'Libyan Dinar' },
  { code: 'SDG', name: 'Sudanese Pound' },
  { code: 'ETB', name: 'Ethiopian Birr' },
  { code: 'KES', name: 'Kenyan Shilling' },
  { code: 'UGX', name: 'Ugandan Shilling' },
  { code: 'TZS', name: 'Tanzanian Shilling' },
  { code: 'RWF', name: 'Rwandan Franc' },
  { code: 'GHS', name: 'Ghanaian Cedi' },
  { code: 'NGN', name: 'Nigerian Naira' },
  { code: 'XOF', name: 'West African CFA Franc' },
  { code: 'XAF', name: 'Central African CFA Franc' },
  { code: 'ZMW', name: 'Zambian Kwacha' },
  { code: 'BWP', name: 'Botswana Pula' },
  { code: 'SZL', name: 'Swazi Lilangeni' },
  { code: 'LSL', name: 'Lesotho Loti' },
  { code: 'MZN', name: 'Mozambican Metical' },
  { code: 'AOA', name: 'Angolan Kwanza' },
  { code: 'CDF', name: 'Congolese Franc' },
  { code: 'XPF', name: 'CFP Franc' },
  { code: 'FJD', name: 'Fijian Dollar' },
  { code: 'PGK', name: 'Papua New Guinean Kina' },
  { code: 'TOP', name: 'Tongan Paʻanga' },
  { code: 'WST', name: 'Samoan Tala' },
  { code: 'VUV', name: 'Vanuatu Vatu' },
  { code: 'SBD', name: 'Solomon Islands Dollar' },
  { code: 'NCL', name: 'New Caledonian Franc' },
  { code: 'AZN', name: 'Azerbaijani Manat' },
  { code: 'AMD', name: 'Armenian Dram' },
  { code: 'GEL', name: 'Georgian Lari' },
  { code: 'KZT', name: 'Kazakhstani Tenge' },
  { code: 'KGS', name: 'Kyrgyzstani Som' },
  { code: 'TJS', name: 'Tajikistani Somoni' },
  { code: 'TMT', name: 'Turkmenistani Manat' },
  { code: 'UZS', name: 'Uzbekistani Som' },
  { code: 'AFN', name: 'Afghan Afghani' },
  { code: 'PKR', name: 'Pakistani Rupee' },
  { code: 'BDT', name: 'Bangladeshi Taka' },
  { code: 'LKR', name: 'Sri Lankan Rupee' },
  { code: 'MVR', name: 'Maldivian Rufiyaa' },
  { code: 'NPR', name: 'Nepalese Rupee' },
  { code: 'BTN', name: 'Bhutanese Ngultrum' },
  { code: 'MMK', name: 'Myanmar Kyat' },
  { code: 'LAK', name: 'Lao Kip' },
  { code: 'KHR', name: 'Cambodian Riel' },
  { code: 'BND', name: 'Brunei Dollar' },
  { code: 'MNT', name: 'Mongolian Tugrik' },
  { code: 'KPW', name: 'North Korean Won' },
  { code: 'TWD', name: 'Taiwan Dollar' },
  { code: 'HKD', name: 'Hong Kong Dollar' },
  { code: 'MOP', name: 'Macanese Pataca' },
  { code: 'ILS', name: 'Israeli Shekel' },
  { code: 'IRR', name: 'Iranian Rial' },
  { code: 'IQD', name: 'Iraqi Dinar' },
  { code: 'SYP', name: 'Syrian Pound' },
  { code: 'YER', name: 'Yemeni Rial' },
  { code: 'CLP', name: 'Chilean Peso' },
  { code: 'COP', name: 'Colombian Peso' },
  { code: 'PEN', name: 'Peruvian Sol' },
  { code: 'BOB', name: 'Bolivian Boliviano' },
  { code: 'PYG', name: 'Paraguayan Guarani' },
  { code: 'UYU', name: 'Uruguayan Peso' },
  { code: 'ARS', name: 'Argentine Peso' },
  { code: 'VES', name: 'Venezuelan Bolívar' },
  { code: 'GYD', name: 'Guyanese Dollar' },
  { code: 'SRD', name: 'Surinamese Dollar' },
  { code: 'TTD', name: 'Trinidad and Tobago Dollar' },
  { code: 'BBD', name: 'Barbadian Dollar' },
  { code: 'JMD', name: 'Jamaican Dollar' },
  { code: 'BSD', name: 'Bahamian Dollar' },
  { code: 'BZD', name: 'Belize Dollar' },
  { code: 'GTQ', name: 'Guatemalan Quetzal' },
  { code: 'HNL', name: 'Honduran Lempira' },
  { code: 'NIO', name: 'Nicaraguan Córdoba' },
  { code: 'CRC', name: 'Costa Rican Colón' },
  { code: 'PAB', name: 'Panamanian Balboa' },
  { code: 'CUP', name: 'Cuban Peso' },
  { code: 'DOP', name: 'Dominican Peso' },
  { code: 'HTG', name: 'Haitian Gourde' },
  { code: 'XCD', name: 'East Caribbean Dollar' },
  { code: 'AWG', name: 'Aruban Florin' },
  { code: 'ANG', name: 'Netherlands Antillean Guilder' },
  { code: 'KYD', name: 'Cayman Islands Dollar' },
  { code: 'BMD', name: 'Bermudian Dollar' }
];

// Unit conversion data
const unitData = {
  length: {
    name: 'Length',
    units: [
      { code: 'mm', name: 'Millimeter', toMeter: 0.001 },
      { code: 'cm', name: 'Centimeter', toMeter: 0.01 },
      { code: 'm', name: 'Meter', toMeter: 1 },
      { code: 'km', name: 'Kilometer', toMeter: 1000 },
      { code: 'in', name: 'Inch', toMeter: 0.0254 },
      { code: 'ft', name: 'Foot', toMeter: 0.3048 },
      { code: 'yd', name: 'Yard', toMeter: 0.9144 },
      { code: 'mi', name: 'Mile', toMeter: 1609.344 }
    ]
  },
  weight: {
    name: 'Weight / Mass',
    units: [
      { code: 'mg', name: 'Milligram', toGram: 0.001 },
      { code: 'g', name: 'Gram', toGram: 1 },
      { code: 'kg', name: 'Kilogram', toGram: 1000 },
      { code: 't', name: 'Metric Ton', toGram: 1000000 },
      { code: 'oz', name: 'Ounce', toGram: 28.3495 },
      { code: 'lb', name: 'Pound', toGram: 453.592 },
      { code: 'st', name: 'Stone', toGram: 6350.29 }
    ]
  },
  area: {
    name: 'Area',
    units: [
      { code: 'm2', name: 'Square Meter', toSquareMeter: 1 },
      { code: 'km2', name: 'Square Kilometer', toSquareMeter: 1000000 },
      { code: 'ft2', name: 'Square Foot', toSquareMeter: 0.092903 },
      { code: 'yd2', name: 'Square Yard', toSquareMeter: 0.836127 },
      { code: 'acre', name: 'Acre', toSquareMeter: 4046.86 },
      { code: 'ha', name: 'Hectare', toSquareMeter: 10000 }
    ]
  },
  volume: {
    name: 'Volume / Capacity',
    units: [
      { code: 'ml', name: 'Milliliter', toLiter: 0.001 },
      { code: 'l', name: 'Liter', toLiter: 1 },
      { code: 'cm3', name: 'Cubic Centimeter', toLiter: 0.001 },
      { code: 'm3', name: 'Cubic Meter', toLiter: 1000 },
      { code: 'fl_oz', name: 'Fluid Ounce', toLiter: 0.0295735 },
      { code: 'cup', name: 'Cup', toLiter: 0.236588 },
      { code: 'pt', name: 'Pint', toLiter: 0.473176 },
      { code: 'qt', name: 'Quart', toLiter: 0.946353 },
      { code: 'gal', name: 'Gallon', toLiter: 3.78541 }
    ]
  }
};

export function Converter() {
  const { themeConfig } = useTheme();
  const [converterType, setConverterType] = useState<ConverterType>('currency');
  const [unitCategory, setUnitCategory] = useState<UnitCategory>('length');
  
  // Currency state
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [currencyAmount, setCurrencyAmount] = useState('1');
  const [currencyResult, setCurrencyResult] = useState<number | null>(null);
  const [currencyLoading, setCurrencyLoading] = useState(false);
  const [currencyError, setCurrencyError] = useState<string | null>(null);
  
  // Unit state
  const [fromUnit, setFromUnit] = useState('m');
  const [toUnit, setToUnit] = useState('ft');
  const [unitAmount, setUnitAmount] = useState('1');
  const [unitResult, setUnitResult] = useState<number | null>(null);
  
  // Temperature state
  const [fromTemp, setFromTemp] = useState('celsius');
  const [toTemp, setToTemp] = useState('fahrenheit');
  const [tempAmount, setTempAmount] = useState('0');
  const [tempResult, setTempResult] = useState<number | null>(null);
  
  // Number base state
  const [fromBase, setFromBase] = useState('decimal');
  const [toBase, setToBase] = useState('binary');
  const [baseAmount, setBaseAmount] = useState('10');
  const [baseResult, setBaseResult] = useState<string | null>(null);

  const converterTypes = [
    { id: 'currency', label: 'Currency', icon: DollarSign },
    { id: 'unit', label: 'Unit', icon: Ruler },
    { id: 'temperature', label: 'Temperature', icon: Thermometer },
    { id: 'number-base', label: 'Number Base', icon: Hash },
  ];

  // Currency conversion
  const convertCurrency = async () => {
    if (!currencyAmount || isNaN(parseFloat(currencyAmount))) return;
    
    setCurrencyLoading(true);
    setCurrencyError(null);
    
    try {
      const response = await fetch(
        `https://v6.exchangerate-api.com/v6/${API_KEY}/pair/${fromCurrency}/${toCurrency}/${currencyAmount}`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch exchange rate');
      }
      
      const data: CurrencyResponse = await response.json();
      setCurrencyResult(data.conversion_result);
    } catch (error) {
      setCurrencyError(error instanceof Error ? error.message : 'Conversion failed');
    } finally {
      setCurrencyLoading(false);
    }
  };

  // Unit conversion
  const convertUnit = () => {
    if (!unitAmount || isNaN(parseFloat(unitAmount))) return;
    
    const amount = parseFloat(unitAmount);
    const category = unitData[unitCategory];
    const fromUnitData = category.units.find(u => u.code === fromUnit);
    const toUnitData = category.units.find(u => u.code === toUnit);
    
    if (!fromUnitData || !toUnitData) return;
    
    let result: number;
    
    if (unitCategory === 'length') {
      const meters = amount * fromUnitData.toMeter;
      result = meters / toUnitData.toMeter;
    } else if (unitCategory === 'weight') {
      const grams = amount * fromUnitData.toGram;
      result = grams / toUnitData.toGram;
    } else if (unitCategory === 'area') {
      const squareMeters = amount * fromUnitData.toSquareMeter;
      result = squareMeters / toUnitData.toSquareMeter;
    } else if (unitCategory === 'volume') {
      const liters = amount * fromUnitData.toLiter;
      result = liters / toUnitData.toLiter;
    } else {
      return;
    }
    
    setUnitResult(result);
  };

  // Temperature conversion
  const convertTemperature = () => {
    if (!tempAmount || isNaN(parseFloat(tempAmount))) return;
    
    const amount = parseFloat(tempAmount);
    let result: number;
    
    // Convert to Celsius first
    let celsius: number;
    switch (fromTemp) {
      case 'celsius':
        celsius = amount;
        break;
      case 'fahrenheit':
        celsius = (amount - 32) * 5/9;
        break;
      case 'kelvin':
        celsius = amount - 273.15;
        break;
      default:
        return;
    }
    
    // Convert from Celsius to target
    switch (toTemp) {
      case 'celsius':
        result = celsius;
        break;
      case 'fahrenheit':
        result = celsius * 9/5 + 32;
        break;
      case 'kelvin':
        result = celsius + 273.15;
        break;
      default:
        return;
    }
    
    setTempResult(result);
  };

  // Number base conversion
  const convertNumberBase = () => {
    if (!baseAmount) return;
    
    try {
      let decimal: number;
      
      // Convert to decimal first
      switch (fromBase) {
        case 'decimal':
          decimal = parseInt(baseAmount, 10);
          break;
        case 'binary':
          decimal = parseInt(baseAmount, 2);
          break;
        case 'hex':
          decimal = parseInt(baseAmount, 16);
          break;
        case 'octal':
          decimal = parseInt(baseAmount, 8);
          break;
        default:
          return;
      }
      
      if (isNaN(decimal)) return;
      
      // Convert from decimal to target base
      let result: string;
      switch (toBase) {
        case 'decimal':
          result = decimal.toString(10);
          break;
        case 'binary':
          result = decimal.toString(2);
          break;
        case 'hex':
          result = decimal.toString(16).toUpperCase();
          break;
        case 'octal':
          result = decimal.toString(8);
          break;
        default:
          return;
      }
      
      setBaseResult(result);
    } catch (error) {
      setBaseResult('Invalid input');
    }
  };

  // Auto-convert when values change
  useEffect(() => {
    if (converterType === 'unit') {
      convertUnit();
    }
  }, [unitAmount, fromUnit, toUnit, unitCategory]);

  useEffect(() => {
    if (converterType === 'temperature') {
      convertTemperature();
    }
  }, [tempAmount, fromTemp, toTemp]);

  useEffect(() => {
    if (converterType === 'number-base') {
      convertNumberBase();
    }
  }, [baseAmount, fromBase, toBase]);

  // Reset units when category changes
  useEffect(() => {
    const category = unitData[unitCategory];
    setFromUnit(category.units[0].code);
    setToUnit(category.units[1].code);
    setUnitResult(null);
  }, [unitCategory]);

  const swapValues = () => {
    if (converterType === 'currency') {
      setFromCurrency(toCurrency);
      setToCurrency(fromCurrency);
      setCurrencyResult(null);
    } else if (converterType === 'unit') {
      setFromUnit(toUnit);
      setToUnit(fromUnit);
    } else if (converterType === 'temperature') {
      setFromTemp(toTemp);
      setToTemp(fromTemp);
    } else if (converterType === 'number-base') {
      setFromBase(toBase);
      setToBase(fromBase);
    }
  };

  return (
    <div 
      className="flex flex-col h-full p-6"
      style={{ 
        backgroundColor: themeConfig.colors.surface,
        color: themeConfig.colors.text
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <RefreshCw 
          className="w-6 h-6" 
          style={{ color: themeConfig.colors.primary }}
        />
        <h2 
          className="text-2xl font-bold"
          style={{ color: themeConfig.colors.text }}
        >
          Converter
        </h2>
      </div>

      {/* Converter Type Selection */}
      <div className="flex flex-wrap gap-2 mb-6">
        {converterTypes.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setConverterType(id as ConverterType)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
              converterType === id
                ? 'text-white'
                : 'hover:opacity-80'
            }`}
            style={{
              background: converterType === id 
                ? themeConfig.colors.gradient
                : themeConfig.colors.hover,
              color: converterType === id 
                ? 'white'
                : themeConfig.colors.textSecondary,
              boxShadow: converterType === id 
                ? themeConfig.effects.glow
                : 'none'
            }}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Unit Category Selection (only for unit converter) */}
      {converterType === 'unit' && (
        <div className="flex flex-wrap gap-2 mb-6">
          {Object.entries(unitData).map(([key, category]) => (
            <button
              key={key}
              onClick={() => setUnitCategory(key as UnitCategory)}
              className={`px-3 py-1 rounded-lg text-sm transition-all duration-300 ${
                unitCategory === key
                  ? 'text-white'
                  : 'hover:opacity-80'
              }`}
              style={{
                background: unitCategory === key 
                  ? themeConfig.colors.gradient
                  : themeConfig.colors.hover,
                color: unitCategory === key 
                  ? 'white'
                  : themeConfig.colors.textSecondary,
                boxShadow: unitCategory === key 
                  ? themeConfig.effects.glow
                  : 'none'
              }}
            >
              {category.name}
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        <div 
          className="rounded-lg p-6"
          style={{ 
            backgroundColor: themeConfig.colors.background,
            border: `1px solid ${themeConfig.colors.border}`
          }}
        >
          {/* Currency Converter */}
          {converterType === 'currency' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label 
                    className="block text-sm font-medium mb-2"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    From Currency
                  </label>
                  <select
                    value={fromCurrency}
                    onChange={(e) => setFromCurrency(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.surface,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                  >
                    {currencies.map((currency) => (
                      <option key={currency.code} value={currency.code}>
                        {currency.code} - {currency.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label 
                    className="block text-sm font-medium mb-2"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    To Currency
                  </label>
                  <select
                    value={toCurrency}
                    onChange={(e) => setToCurrency(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.surface,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                  >
                    {currencies.map((currency) => (
                      <option key={currency.code} value={currency.code}>
                        {currency.code} - {currency.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label 
                    className="block text-sm font-medium mb-2"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Amount
                  </label>
                  <input
                    type="number"
                    value={currencyAmount}
                    onChange={(e) => setCurrencyAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.surface,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                    placeholder="Enter amount"
                  />
                </div>
                <button
                  onClick={swapValues}
                  className="mt-6 p-2 rounded-lg hover:opacity-80 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.hover,
                    color: themeConfig.colors.textSecondary
                  }}
                  title="Swap currencies"
                >
                  <ArrowRightLeft size={20} />
                </button>
                <div className="flex-1">
                  <label 
                    className="block text-sm font-medium mb-2"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Result
                  </label>
                  <div 
                    className="w-full px-3 py-2 rounded-lg border"
                    style={{ 
                      backgroundColor: themeConfig.colors.hover,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border
                    }}
                  >
                    {currencyLoading ? (
                      <div className="flex items-center gap-2">
                        <Loader2 
                          className="w-4 h-4 animate-spin" 
                          style={{ color: themeConfig.colors.primary }}
                        />
                        <span>Converting...</span>
                      </div>
                    ) : currencyResult !== null ? (
                      currencyResult.toFixed(4)
                    ) : (
                      'Click convert'
                    )}
                  </div>
                </div>
              </div>

              {currencyError && (
                <div 
                  className="p-3 rounded-lg"
                  style={{ 
                    backgroundColor: themeConfig.colors.error + '20',
                    color: themeConfig.colors.error,
                    border: `1px solid ${themeConfig.colors.error}40`
                  }}
                >
                  {currencyError}
                </div>
              )}

              <button
                onClick={convertCurrency}
                disabled={currencyLoading}
                className="w-full px-4 py-2 text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                style={{ 
                  background: themeConfig.colors.gradient,
                  boxShadow: themeConfig.effects.glow
                }}
              >
                Convert Currency
              </button>
            </div>
          )}

          {/* Unit Converter */}
          {converterType === 'unit' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label 
                    className="block text-sm font-medium mb-2"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    From Unit
                  </label>
                  <select
                    value={fromUnit}
                    onChange={(e) => setFromUnit(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.surface,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                  >
                    {unitData[unitCategory].units.map((unit) => (
                      <option key={unit.code} value={unit.code}>
                        {unit.name} ({unit.code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label 
                    className="block text-sm font-medium mb-2"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    To Unit
                  </label>
                  <select
                    value={toUnit}
                    onChange={(e) => setToUnit(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.surface,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                  >
                    {unitData[unitCategory].units.map((unit) => (
                      <option key={unit.code} value={unit.code}>
                        {unit.name} ({unit.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label 
                    className="block text-sm font-medium mb-2"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Value
                  </label>
                  <input
                    type="number"
                    value={unitAmount}
                    onChange={(e) => setUnitAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.surface,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                    placeholder="Enter value"
                  />
                </div>
                <button
                  onClick={swapValues}
                  className="mt-6 p-2 rounded-lg hover:opacity-80 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.hover,
                    color: themeConfig.colors.textSecondary
                  }}
                  title="Swap units"
                >
                  <ArrowRightLeft size={20} />
                </button>
                <div className="flex-1">
                  <label 
                    className="block text-sm font-medium mb-2"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Result
                  </label>
                  <div 
                    className="w-full px-3 py-2 rounded-lg border"
                    style={{ 
                      backgroundColor: themeConfig.colors.hover,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border
                    }}
                  >
                    {unitResult !== null ? unitResult.toFixed(6) : 'Enter value'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Temperature Converter */}
          {converterType === 'temperature' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label 
                    className="block text-sm font-medium mb-2"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    From Temperature
                  </label>
                  <select
                    value={fromTemp}
                    onChange={(e) => setFromTemp(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.surface,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                  >
                    <option value="celsius">Celsius (°C)</option>
                    <option value="fahrenheit">Fahrenheit (°F)</option>
                    <option value="kelvin">Kelvin (K)</option>
                  </select>
                </div>
                <div>
                  <label 
                    className="block text-sm font-medium mb-2"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    To Temperature
                  </label>
                  <select
                    value={toTemp}
                    onChange={(e) => setToTemp(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.surface,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                  >
                    <option value="celsius">Celsius (°C)</option>
                    <option value="fahrenheit">Fahrenheit (°F)</option>
                    <option value="kelvin">Kelvin (K)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label 
                    className="block text-sm font-medium mb-2"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Temperature
                  </label>
                  <input
                    type="number"
                    value={tempAmount}
                    onChange={(e) => setTempAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.surface,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                    placeholder="Enter temperature"
                  />
                </div>
                <button
                  onClick={swapValues}
                  className="mt-6 p-2 rounded-lg hover:opacity-80 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.hover,
                    color: themeConfig.colors.textSecondary
                  }}
                  title="Swap temperatures"
                >
                  <ArrowRightLeft size={20} />
                </button>
                <div className="flex-1">
                  <label 
                    className="block text-sm font-medium mb-2"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Result
                  </label>
                  <div 
                    className="w-full px-3 py-2 rounded-lg border"
                    style={{ 
                      backgroundColor: themeConfig.colors.hover,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border
                    }}
                  >
                    {tempResult !== null ? tempResult.toFixed(2) : 'Enter temperature'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Number Base Converter */}
          {converterType === 'number-base' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label 
                    className="block text-sm font-medium mb-2"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    From Base
                  </label>
                  <select
                    value={fromBase}
                    onChange={(e) => setFromBase(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.surface,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                  >
                    <option value="decimal">Decimal (Base 10)</option>
                    <option value="binary">Binary (Base 2)</option>
                    <option value="hex">Hexadecimal (Base 16)</option>
                    <option value="octal">Octal (Base 8)</option>
                  </select>
                </div>
                <div>
                  <label 
                    className="block text-sm font-medium mb-2"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    To Base
                  </label>
                  <select
                    value={toBase}
                    onChange={(e) => setToBase(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.surface,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                  >
                    <option value="decimal">Decimal (Base 10)</option>
                    <option value="binary">Binary (Base 2)</option>
                    <option value="hex">Hexadecimal (Base 16)</option>
                    <option value="octal">Octal (Base 8)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label 
                    className="block text-sm font-medium mb-2"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Number
                  </label>
                  <input
                    type="text"
                    value={baseAmount}
                    onChange={(e) => setBaseAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.surface,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                    placeholder="Enter number"
                  />
                </div>
                <button
                  onClick={swapValues}
                  className="mt-6 p-2 rounded-lg hover:opacity-80 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.hover,
                    color: themeConfig.colors.textSecondary
                  }}
                  title="Swap bases"
                >
                  <ArrowRightLeft size={20} />
                </button>
                <div className="flex-1">
                  <label 
                    className="block text-sm font-medium mb-2"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Result
                  </label>
                  <div 
                    className="w-full px-3 py-2 rounded-lg border font-mono"
                    style={{ 
                      backgroundColor: themeConfig.colors.hover,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border
                    }}
                  >
                    {baseResult || 'Enter number'}
                  </div>
                </div>
              </div>

              <div 
                className="text-sm"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                <p><strong>Tips:</strong></p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Binary: Use only 0 and 1 (e.g., 1010)</li>
                  <li>Octal: Use digits 0-7 (e.g., 755)</li>
                  <li>Decimal: Use digits 0-9 (e.g., 123)</li>
                  <li>Hexadecimal: Use 0-9 and A-F (e.g., FF, 1A3)</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}