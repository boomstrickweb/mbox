import React, { useState, useRef } from 'react';
import QRCode from 'qrcode';
import {
  QrCode,
  Link,
  Contact,
  Wifi,
  Mail,
  Phone,
  MessageSquare,
  Upload,
  Download,
  Palette,
  Image as ImageIcon,
} from 'lucide-react';
import { useTheme } from './hooks/useTheme';

type QRType = 'text' | 'contact' | 'wifi' | 'email' | 'phone' | 'sms';

interface ContactInfo {
  name: string;
  surname: string;
  phone: string;
  email: string;
  address: string;
}

interface WifiInfo {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
}

interface EmailInfo {
  address: string;
  subject: string;
  body: string;
}

interface SMSInfo {
  phone: string;
  message: string;
}

export function QRCodeGenerator() {
  const { themeConfig } = useTheme();
  const [qrType, setQRType] = useState<QRType>('text');
  const [text, setText] = useState('');
  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    name: '',
    surname: '',
    phone: '',
    email: '',
    address: '',
  });
  const [wifiInfo, setWifiInfo] = useState<WifiInfo>({
    ssid: '',
    password: '',
    encryption: 'WPA',
  });
  const [emailInfo, setEmailInfo] = useState<EmailInfo>({
    address: '',
    subject: '',
    body: '',
  });
  const [phoneNumber, setPhoneNumber] = useState('');
  const [smsInfo, setSMSInfo] = useState<SMSInfo>({
    phone: '',
    message: '',
  });
  const [qrImage, setQRImage] = useState<string>('');
  const [foregroundColor, setForegroundColor] = useState('#000000');
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [logo, setLogo] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateQRCode = async (data: string) => {
    try {
      const qr = await QRCode.toDataURL(data, {
        width: 300,
        margin: 2,
        color: {
          dark: foregroundColor,
          light: backgroundColor,
        },
      });
      setQRImage(qr);
    } catch (err) {
      console.error('Error generating QR code:', err);
    }
  };

  const handleGenerate = () => {
    let data = '';

    switch (qrType) {
      case 'text':
        data = text;
        break;
      case 'contact':
        // Generate vCard format
        data = `BEGIN:VCARD
VERSION:3.0
N:${contactInfo.surname};${contactInfo.name}
TEL:${contactInfo.phone}
EMAIL:${contactInfo.email}
ADR:;;${contactInfo.address}
END:VCARD`;
        break;
      case 'wifi':
        // Generate WiFi format
        data = `WIFI:T:${wifiInfo.encryption};S:${wifiInfo.ssid};P:${wifiInfo.password};;`;
        break;
      case 'email':
        // Generate mailto format
        data = `mailto:${emailInfo.address}?subject=${encodeURIComponent(emailInfo.subject)}&body=${encodeURIComponent(emailInfo.body)}`;
        break;
      case 'phone':
        // Generate tel format
        data = `tel:${phoneNumber}`;
        break;
      case 'sms':
        // Generate SMS format
        data = `SMSTO:${smsInfo.phone}:${smsInfo.message}`;
        break;
    }

    if (data) {
      generateQRCode(data);
    }
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogo(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownload = () => {
    if (qrImage) {
      const link = document.createElement('a');
      link.href = qrImage;
      link.download = `qr-code-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const qrTypes = [
    { type: 'text', label: 'Text/URL', icon: Link },
    { type: 'contact', label: 'Contact', icon: Contact },
    { type: 'wifi', label: 'Wi-Fi', icon: Wifi },
    { type: 'email', label: 'Email', icon: Mail },
    { type: 'phone', label: 'Phone', icon: Phone },
    { type: 'sms', label: 'SMS', icon: MessageSquare },
  ];

  // Predefined color options
  const colorPresets = [
    { name: 'Black', value: '#000000' },
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Green', value: '#10b981' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Purple', value: '#8b5cf6' },
    { name: 'Orange', value: '#f97316' },
  ];

  const backgroundPresets = [
    { name: 'White', value: '#ffffff' },
    { name: 'Light Gray', value: '#f3f4f6' },
    { name: 'Light Blue', value: '#dbeafe' },
    { name: 'Light Green', value: '#d1fae5' },
    { name: 'Light Yellow', value: '#fef3c7' },
    { name: 'Light Pink', value: '#fce7f3' },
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
        <QrCode 
          className="w-6 h-6" 
          style={{ color: themeConfig.colors.primary }}
        />
        <h2 
          className="text-2xl font-bold"
          style={{ color: themeConfig.colors.text }}
        >
          QR Code Generator
        </h2>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {qrTypes.map(({ type, label, icon: Icon }) => (
          <button
            key={type}
            onClick={() => setQRType(type as QRType)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
              qrType === type
                ? 'text-white'
                : 'hover:opacity-80'
            }`}
            style={{
              background: qrType === type 
                ? themeConfig.colors.gradient
                : themeConfig.colors.hover,
              color: qrType === type 
                ? 'white'
                : themeConfig.colors.textSecondary,
              boxShadow: qrType === type 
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <div className="space-y-4">
            {qrType === 'text' && (
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Text or URL
                </label>
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.background,
                    color: themeConfig.colors.text,
                    borderColor: themeConfig.colors.border,
                    '--tw-ring-color': themeConfig.colors.primary
                  }}
                  placeholder="Enter text or URL"
                />
              </div>
            )}

            {qrType === 'contact' && (
              <>
                <div>
                  <label 
                    className="block text-sm font-medium mb-1"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Name
                  </label>
                  <input
                    type="text"
                    value={contactInfo.name}
                    onChange={(e) => setContactInfo({ ...contactInfo, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.background,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                    placeholder="Enter name"
                  />
                </div>
                <div>
                  <label 
                    className="block text-sm font-medium mb-1"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Surname
                  </label>
                  <input
                    type="text"
                    value={contactInfo.surname}
                    onChange={(e) => setContactInfo({ ...contactInfo, surname: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.background,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                    placeholder="Enter surname"
                  />
                </div>
                <div>
                  <label 
                    className="block text-sm font-medium mb-1"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={contactInfo.phone}
                    onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.background,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                    placeholder="Enter phone number"
                  />
                </div>
                <div>
                  <label 
                    className="block text-sm font-medium mb-1"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Email
                  </label>
                  <input
                    type="email"
                    value={contactInfo.email}
                    onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.background,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                    placeholder="Enter email"
                  />
                </div>
                <div>
                  <label 
                    className="block text-sm font-medium mb-1"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Address
                  </label>
                  <input
                    type="text"
                    value={contactInfo.address}
                    onChange={(e) => setContactInfo({ ...contactInfo, address: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.background,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                    placeholder="Enter address"
                  />
                </div>
              </>
            )}

            {qrType === 'wifi' && (
              <>
                <div>
                  <label 
                    className="block text-sm font-medium mb-1"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Network Name (SSID)
                  </label>
                  <input
                    type="text"
                    value={wifiInfo.ssid}
                    onChange={(e) => setWifiInfo({ ...wifiInfo, ssid: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.background,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                    placeholder="Enter network name"
                  />
                </div>
                <div>
                  <label 
                    className="block text-sm font-medium mb-1"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Password
                  </label>
                  <input
                    type="password"
                    value={wifiInfo.password}
                    onChange={(e) => setWifiInfo({ ...wifiInfo, password: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.background,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                    placeholder="Enter password"
                  />
                </div>
                <div>
                  <label 
                    className="block text-sm font-medium mb-1"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Security Type
                  </label>
                  <select
                    value={wifiInfo.encryption}
                    onChange={(e) => setWifiInfo({ ...wifiInfo, encryption: e.target.value as 'WPA' | 'WEP' | 'nopass' })}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.background,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                  >
                    <option value="WPA">WPA/WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">No Password</option>
                  </select>
                </div>
              </>
            )}

            {qrType === 'email' && (
              <>
                <div>
                  <label 
                    className="block text-sm font-medium mb-1"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={emailInfo.address}
                    onChange={(e) => setEmailInfo({ ...emailInfo, address: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.background,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                    placeholder="Enter email address"
                  />
                </div>
                <div>
                  <label 
                    className="block text-sm font-medium mb-1"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Subject
                  </label>
                  <input
                    type="text"
                    value={emailInfo.subject}
                    onChange={(e) => setEmailInfo({ ...emailInfo, subject: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.background,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                    placeholder="Enter subject"
                  />
                </div>
                <div>
                  <label 
                    className="block text-sm font-medium mb-1"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Message
                  </label>
                  <textarea
                    value={emailInfo.body}
                    onChange={(e) => setEmailInfo({ ...emailInfo, body: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.background,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                    placeholder="Enter message"
                    rows={4}
                  />
                </div>
              </>
            )}

            {qrType === 'phone' && (
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.background,
                    color: themeConfig.colors.text,
                    borderColor: themeConfig.colors.border,
                    '--tw-ring-color': themeConfig.colors.primary
                  }}
                  placeholder="Enter phone number"
                />
              </div>
            )}

            {qrType === 'sms' && (
              <>
                <div>
                  <label 
                    className="block text-sm font-medium mb-1"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={smsInfo.phone}
                    onChange={(e) => setSMSInfo({ ...smsInfo, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.background,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                    placeholder="Enter phone number"
                  />
                </div>
                <div>
                  <label 
                    className="block text-sm font-medium mb-1"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Message
                  </label>
                  <textarea
                    value={smsInfo.message}
                    onChange={(e) => setSMSInfo({ ...smsInfo, message: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300"
                    style={{ 
                      backgroundColor: themeConfig.colors.background,
                      color: themeConfig.colors.text,
                      borderColor: themeConfig.colors.border,
                      '--tw-ring-color': themeConfig.colors.primary
                    }}
                    placeholder="Enter message"
                    rows={4}
                  />
                </div>
              </>
            )}

            {/* Customization Options */}
            <div 
              className="space-y-4 pt-4 border-t"
              style={{ borderColor: themeConfig.colors.border }}
            >
              <div>
                <label 
                  className="block text-sm font-medium mb-2"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  <Palette className="inline w-4 h-4 mr-1" />
                  Foreground Color
                </label>
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {colorPresets.map((preset) => (
                      <button
                        key={preset.value}
                        onClick={() => setForegroundColor(preset.value)}
                        className={`w-8 h-8 rounded-lg border-2 transition-all ${
                          foregroundColor === preset.value
                            ? 'scale-110'
                            : ''
                        }`}
                        style={{ 
                          backgroundColor: preset.value,
                          borderColor: foregroundColor === preset.value 
                            ? themeConfig.colors.primary
                            : themeConfig.colors.border
                        }}
                        title={preset.name}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={foregroundColor}
                      onChange={(e) => setForegroundColor(e.target.value)}
                      className="w-12 h-8 rounded cursor-pointer border"
                      style={{ borderColor: themeConfig.colors.border }}
                    />
                    <input
                      type="text"
                      value={foregroundColor}
                      onChange={(e) => setForegroundColor(e.target.value)}
                      className="flex-1 px-2 py-1 text-sm rounded border focus:outline-none focus:ring-2 transition-all duration-300"
                      style={{ 
                        backgroundColor: themeConfig.colors.background,
                        color: themeConfig.colors.text,
                        borderColor: themeConfig.colors.border,
                        '--tw-ring-color': themeConfig.colors.primary
                      }}
                      placeholder="#000000"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label 
                  className="block text-sm font-medium mb-2"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  <Palette className="inline w-4 h-4 mr-1" />
                  Background Color
                </label>
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {backgroundPresets.map((preset) => (
                      <button
                        key={preset.value}
                        onClick={() => setBackgroundColor(preset.value)}
                        className={`w-8 h-8 rounded-lg border-2 transition-all ${
                          backgroundColor === preset.value
                            ? 'scale-110'
                            : ''
                        }`}
                        style={{ 
                          backgroundColor: preset.value,
                          borderColor: backgroundColor === preset.value 
                            ? themeConfig.colors.primary
                            : themeConfig.colors.border
                        }}
                        title={preset.name}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={backgroundColor}
                      onChange={(e) => setBackgroundColor(e.target.value)}
                      className="w-12 h-8 rounded cursor-pointer border"
                      style={{ borderColor: themeConfig.colors.border }}
                    />
                    <input
                      type="text"
                      value={backgroundColor}
                      onChange={(e) => setBackgroundColor(e.target.value)}
                      className="flex-1 px-2 py-1 text-sm rounded border focus:outline-none focus:ring-2 transition-all duration-300"
                      style={{ 
                        backgroundColor: themeConfig.colors.background,
                        color: themeConfig.colors.text,
                        borderColor: themeConfig.colors.border,
                        '--tw-ring-color': themeConfig.colors.primary
                      }}
                      placeholder="#ffffff"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: themeConfig.colors.textSecondary }}
                >
                  Logo (Optional)
                </label>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleLogoUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full px-4 py-2 rounded-lg hover:opacity-80 flex items-center justify-center gap-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: themeConfig.colors.hover,
                    color: themeConfig.colors.textSecondary
                  }}
                >
                  <Upload size={20} />
                  <span>Upload Logo</span>
                </button>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              className="w-full px-4 py-2 text-white rounded-lg hover:opacity-90 flex items-center justify-center gap-2 transition-all duration-300"
              style={{ 
                background: themeConfig.colors.gradient,
                boxShadow: themeConfig.effects.glow
              }}
            >
              <QrCode size={20} />
              <span>Generate QR Code</span>
            </button>
          </div>

          {/* Preview Section */}
          <div 
            className="rounded-lg p-6 flex flex-col items-center justify-center"
            style={{ 
              backgroundColor: themeConfig.colors.background,
              border: `1px solid ${themeConfig.colors.border}`
            }}
          >
            {qrImage ? (
              <>
                <div className="relative mb-6">
                  <img
                    src={qrImage}
                    alt="Generated QR Code"
                    className="max-w-full h-auto rounded-lg"
                  />
                  {logo && (
                    <img
                      src={logo}
                      alt="Logo"
                      className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 object-contain"
                    />
                  )}
                </div>
                <button
                  onClick={handleDownload}
                  className="px-4 py-2 text-white rounded-lg hover:opacity-90 flex items-center gap-2 transition-all duration-300"
                  style={{ 
                    background: themeConfig.colors.gradient,
                    boxShadow: themeConfig.effects.glow
                  }}
                >
                  <Download size={20} />
                  <span>Download</span>
                </button>
              </>
            ) : (
              <div 
                className="text-center"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                <QrCode size={48} className="mx-auto mb-4 opacity-50" />
                <p>Generated QR code will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}