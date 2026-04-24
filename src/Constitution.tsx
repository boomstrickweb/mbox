import React, { useState } from 'react';
import { FileText, ChevronDown, ChevronRight, Scale, Shield, Users, Gavel, DollarSign, BookOpen, CheckCircle } from 'lucide-react';
import { useTheme } from './hooks/useTheme';

interface AccordionItem {
  id: string;
  title: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  content: string;
}

const constitutionSections: AccordionItem[] = [
  {
    id: 'objective',
    title: '1. Objective of the Project',
    icon: BookOpen,
    content: `The purpose of the MBox web application is to serve as a multifunctional and AI-integrated digital platform that consolidates various online utilities into a unified, user-friendly interface. The primary goal is to enhance users' digital productivity and access to information without the need for user registration or complex configurations.

MBox is designed to offer:
• Intelligent, programmable web search via custom endpoints
• Real-time services such as weather updates, global clocks, and news feeds
• AI-powered features including chat, image generation, and text extraction
• Functional mini-apps like calculators, code compilers, and converters
• Entertainment modules such as educational and arcade-style games
• A privacy-conscious environment with no account or credential storage
• In-browser push notification support and ad integrations with user control

By integrating these features, MBox aims to democratize access to essential web services while maintaining performance, accessibility, and information security.`
  },
  {
    id: 'modules',
    title: '2. Functional Modules',
    icon: Users,
    content: `The MBox web application is organized into modular sections, each offering a distinct set of functionalities. These modules are designed to work seamlessly within the browser and do not require user authentication. The key functional modules include:

2.1 Search Engine
• AI Search with Liora AI
• Image and video search powered by Pexels
• Audio search powered by AuD.io (non-streaming recognition)
• AI Chat powered by Liora

2.2 Mini Apps
• News: Read news from various news categories with RSS
• Weather App: Provides automatic geolocation-based weather data using WeatherAPI
• Dictionary: Word search with definitions, synonyms, phonetics via a reliable dictionary API

2.3 Tools
• Web Compiler: An ideal tool for testing your basic web programming skills
• QR Generator: Create QR codes for text, URLs, or contacts
• Calculators: Includes multiple types such as BMI, age, calorie needs, loan, etc
• Converters: Functional units for language, unit, or currency conversion

2.4 Explore AI
• Background Remover: AI-based image background remover
• Text Extractor: Optical character recognition (OCR) for extracting text from images
• Object Detector: AI-powered object detection using images

2.5 Games
• Millionaire Quiz Game: Knowledge-based interactive trivia game
• Color Dino Game: A colorful version of the classic Google Dino game
• Flappy Bird: Your favorite popular game

2.6 Extensions
• AI Blocker: Allows users to hide all AI-related content within the application

2.7 Interface Settings
• Dark Mode toggle and UI customization for user accessibility
• Customizable themes


2.8 Informational Pages
• About Page with application description
• Terms and Constitution to ensure transparency and accountability`
  },
  {
    id: 'security',
    title: '3. Information Security and Data Policy',
    icon: Shield,
    content: `The MBox web application is designed with a strong emphasis on privacy, minimal data handling, and client-side security practices. Below are the key principles and policies regarding data and information security:

3.1 No User Accounts
• The application does not require login or user credentials
• All users interact with the application anonymously

3.2 Local Data Storage
• Any data necessary for functionality (e.g., theme preference or temporary settings) is stored locally in the user's browser using localStorage
• No personal information is stored on external servers

3.3 No Server-Side Tracking
• The application does not track, record, or log user behavior or queries
• All API requests are processed client-side, directly between the user's browser and third-party APIs (exception AI Search and AI Chat module)

3.4 Secure API Usage
• Only trusted APIs with HTTPS endpoints are integrated
• API keys, where used, are secured or proxied when needed to prevent exposure

3.5 External APIs and Responsibility
• While MBox uses third-party APIs (e.g., WeatherAPI, Pexels, WordsAPI), it does not store, intercept, or modify their data
• Users interacting with external APIs are subject to those services' privacy policies

3.6 Advertisement Ethics
• Ad-free. No ads here. We removed all ads our app.

3.7 Data Sharing Policy
• The application does not share any user data (as none is collected, but may collect to analyse chatflow)
• The platform ensures maximum anonymity and privacy during all interactions`
  },
  {
    id: 'usage',
    title: '4. Usage Policy',
    icon: Gavel,
    content: `The MBox web application is provided as a free, open-access platform designed for educational, informative, and creative purposes. The following terms define acceptable use of the application and its integrated tools:

4.1 General Usage
• MBox is intended for personal, non-commercial use unless otherwise agreed upon in writing
• Users may access all available tools and features without registration or payment

4.2 Acceptable Behavior
• Users must not misuse the platform to engage in activities such as spamming, abusive content generation, or illegal querying
• The application must not be embedded or repackaged in third-party services without attribution or permission

4.3 API Fair Use
• While MBox utilizes free-tier APIs (e.g., WeatherAPI, WordsAPI, Pexels), users are expected to limit excessive, automated, or abusive queries that may breach those services' fair use policies
• Repeated abuse may result in the blocking of specific client sessions

4.4 Intellectual Property
• All original components of MBox (interface design, integration logic, custom features) are protected under open use with attribution. Copying or redistribution requires citation of the MBox project
• External APIs and content (e.g., images, dictionary data) remain the intellectual property of their respective owners

4.5 Educational and Ethical Alignment
• MBox is intended to promote ethical digital practices, open knowledge, and AI accessibility
• Misuse of AI tools or manipulation of outputs to cause harm, misinformation, or disinformation is strictly forbidden

4.6 Reporting Abuse
• Users may report technical issues, policy violations, or abuse via the support channel listed in the "About" section of the application`
  },
  {
    id: 'privacy',
    title: '5. Security and Data Privacy (Summary)',
    icon: Scale,
    content: `MBox does not require user registration or login credentials, making it universally accessible without personal authentication. All functionalities operate directly in the user's browser. If any data needs to be temporarily stored for functionality (e.g., dark mode preference or interface settings), it is stored exclusively in the browser's localStorage and is not shared with any server.

Key Privacy Principles:
• No user accounts or credentials are handled or stored
• No cookies are used to track behavior across sessions
• All user interactions remain private and local to the browser environment
• Any third-party API interaction (e.g., search or weather) is limited to fetching content relevant to the user's query and is not linked to identifiable data

MBox values privacy and adheres to the principle of privacy by design.`
  },
  {
    id: 'monetization',
    title: '6. Monetization and Advertisements',
    icon: DollarSign,
    content: `MBox utilizes non-intrusive advertising methods to sustain the platform and ensure continued free access for users. Advertising is implemented with user experience and privacy in mind. The following principles guide the monetization approach:

Ad Types: MBox incorporates in-page push advertisements and standard push notifications to deliver relevant promotional content. These are carefully placed to avoid disrupting user interaction or overwhelming the interface.

No Personalization Tracking: Ads are not personalized based on user identity, browsing history, or behavior. All ad placements are generic or context-based, in compliance with privacy principles.

No Third-Party Trackers: MBox does not embed third-party ad tracking scripts or use external profiling mechanisms that compromise user anonymity.

User Control: Users retain full access to all features regardless of ad visibility, and ad content remains clearly distinguishable from core functionalities.

Through this balanced approach, MBox ensures financial sustainability without compromising user trust or digital dignity.`
  },
  {
    id: 'final',
    title: '7. Final Provisions',
    icon: CheckCircle,
    content: `This Constitution of MBox shall serve as the foundational governance document for the platform's development, ethical standards, and operational integrity. The following provisions define its legal and conceptual standing:

Scope and Revision: This document applies to all features, modules, and subservices of MBox. It may be revised periodically to reflect technological advancements, legal changes, or user-driven improvements. Revisions shall be documented and version-controlled.

Non-Governmental Nature: This Constitution is not a governmental or legal framework under any national law. It solely governs the digital architecture and policies of the MBox platform as an independent, non-account-based web application.

Community Alignment: MBox is committed to remaining accessible, transparent, and ethically aligned with the open web community. Any changes to core principles shall be made with user interest as the highest priority.

Interpretation: In case of ambiguity, the interpretation that best supports user freedom, privacy, and ethical technology use shall prevail.`
  }
];

export function Constitution() {
  const { themeConfig } = useTheme();
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());

  const toggleSection = (sectionId: string) => {
    setOpenSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  const toggleAll = () => {
    if (openSections.size === constitutionSections.length) {
      setOpenSections(new Set());
    } else {
      setOpenSections(new Set(constitutionSections.map(section => section.id)));
    }
  };

  return (
    <div 
      className="flex flex-col h-[calc(100vh-8rem)] rounded-xl shadow-lg"
      style={{ 
        backgroundColor: themeConfig.colors.surface,
        border: `1px solid ${themeConfig.colors.border}`,
        boxShadow: themeConfig.colors.shadow
      }}
    >
      {/* Header */}
      <div 
        className="p-4 sm:p-6 border-b"
        style={{ borderColor: themeConfig.colors.border }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <FileText 
              className="w-6 h-6" 
              style={{ color: themeConfig.colors.primary }}
            />
            <h2 
              className="text-2xl font-bold"
              style={{ color: themeConfig.colors.text }}
            >
              Constitution of MBox
            </h2>
          </div>
          <button
            onClick={toggleAll}
            className="px-4 py-2 text-white rounded-lg hover:opacity-90 transition-all duration-300 text-sm"
            style={{ 
              background: themeConfig.colors.gradient,
              boxShadow: themeConfig.effects.glow
            }}
          >
            {openSections.size === constitutionSections.length ? 'Collapse All' : 'Expand All'}
          </button>
        </div>
        <p 
          className="text-sm sm:text-base"
          style={{ color: themeConfig.colors.textSecondary }}
        >
          The foundational governance document defining MBox's principles, policies, and operational framework.
        </p>
      </div>

      {/* Constitution Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="space-y-4">
          {constitutionSections.map((section) => {
            const Icon = section.icon;
            const isOpen = openSections.has(section.id);
            
            return (
              <div 
                key={section.id} 
                className="rounded-lg shadow-sm border"
                style={{ 
                  backgroundColor: themeConfig.colors.background,
                  borderColor: themeConfig.colors.border
                }}
              >
                <button
                  onClick={() => toggleSection(section.id)}
                  className="w-full p-4 sm:p-6 text-left flex items-center justify-between hover:opacity-80 transition-all duration-300 rounded-lg"
                  style={{ backgroundColor: 'transparent' }}
                >
                  <div className="flex items-center gap-3">
                    <Icon 
                      className="w-5 h-5 flex-shrink-0" 
                      style={{ color: themeConfig.colors.primary }}
                    />
                    <h3 
                      className="text-lg font-semibold"
                      style={{ color: themeConfig.colors.text }}
                    >
                      {section.title}
                    </h3>
                  </div>
                  {isOpen ? (
                    <ChevronDown 
                      className="w-5 h-5 flex-shrink-0" 
                      style={{ color: themeConfig.colors.textSecondary }}
                    />
                  ) : (
                    <ChevronRight 
                      className="w-5 h-5 flex-shrink-0" 
                      style={{ color: themeConfig.colors.textSecondary }}
                    />
                  )}
                </button>
                
                {isOpen && (
                  <div className="px-4 sm:px-6 pb-4 sm:pb-6">
                    <div className="prose dark:prose-invert max-w-none">
                      <div 
                        className="leading-relaxed whitespace-pre-line"
                        style={{ color: themeConfig.colors.textSecondary }}
                      >
                        {section.content}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Ratification Section */}
        <div 
          className="mt-8 rounded-xl p-6 border"
          style={{ 
            background: `linear-gradient(135deg, ${themeConfig.colors.primary}20, ${themeConfig.colors.accent}20)`,
            borderColor: themeConfig.colors.primary + '40'
          }}
        >
          <h3 
            className="text-xl font-bold mb-4 flex items-center gap-2"
            style={{ color: themeConfig.colors.text }}
          >
            <CheckCircle 
              className="w-6 h-6" 
              style={{ color: themeConfig.colors.primary }}
            />
            Ratification and Adoption
          </h3>
          <div 
            className="space-y-4"
            style={{ color: themeConfig.colors.textSecondary }}
          >
            <p className="leading-relaxed">
              This constitution has been duly ratified and adopted by the governing body of the MBox application 
              on this day, <strong>June 11, 2025</strong>. By this act, all users, developers, and stakeholders 
              acknowledge and agree to abide by the principles, rules, and regulations herein established, 
              thereby ensuring the effective governance, security, and sustainable operation of the platform.
            </p>
            
            <div 
              className="rounded-lg p-4 border-l-4"
              style={{ 
                backgroundColor: themeConfig.colors.surface,
                borderColor: themeConfig.colors.primary
              }}
            >
              <div className="flex items-center gap-3 mb-2">
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: themeConfig.colors.primary + '20' }}
                >
                  <Users 
                    className="w-6 h-6" 
                    style={{ color: themeConfig.colors.primary }}
                  />
                </div>
                <div>
                  <p 
                    className="font-semibold"
                    style={{ color: themeConfig.colors.text }}
                  >
                    Authorized by:
                  </p>
                  <p 
                    className="font-medium"
                    style={{ color: themeConfig.colors.primary }}
                  >
                    Senan Musazadeh
                  </p>
                  <p 
                    className="text-sm"
                    style={{ color: themeConfig.colors.textSecondary }}
                  >
                    Founder & CEO at Boomstrick
                  </p>
                </div>
              </div>
              <div 
                className="text-sm"
                style={{ color: themeConfig.colors.textSecondary }}
              >
                <strong>Date:</strong> June 11, 2025
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div 
          className="mt-8 text-center text-sm"
          style={{ color: themeConfig.colors.textSecondary }}
        >
          <p>
            This document serves as the foundational framework for MBox's ethical operation and user protection.
          </p>
        </div>
      </div>
    </div>
  );
}