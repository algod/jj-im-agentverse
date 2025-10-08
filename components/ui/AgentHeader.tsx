'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

interface AgentHeaderProps {
  agentName?: string;
  agentIcon?: React.ComponentType<{ className?: string }>;
  agentColor?: string;
  selectedBrand?: string;
  onBrandChange?: (brand: string) => void;
}

export function AgentHeader({ agentName, agentIcon: AgentIcon, agentColor = '#1a1a1a', selectedBrand: propSelectedBrand, onBrandChange }: AgentHeaderProps) {
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [brandDropdownOpen, setBrandDropdownOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState('US');
  const [internalSelectedBrand, setInternalSelectedBrand] = useState('Vyndamax');
  
  // Use prop selectedBrand if provided, otherwise use internal state
  const selectedBrand = propSelectedBrand !== undefined ? propSelectedBrand : internalSelectedBrand;

  const countries = [
    { code: 'US', name: 'United States', flag: '🇺🇸' }
  ];

  const brands = [
    'Vyndamax',
    'Nurtec', 
    'Lorbrena',
    'Paxlovid'
  ];

  return (
    <div className="absolute top-0 left-0 right-0 z-50 p-4">
      <div className="flex items-center justify-between">
        {/* Left side - Home Button and Agent Info */}
        <div className="flex items-center gap-4">
          {/* Home Button */}
          <Link href="/">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-900/10 backdrop-blur-md border border-gray-900/20 text-gray-900 hover:bg-gray-900/20 transition-all duration-200"
            >
              <Home className="w-4 h-4" />
              <span className="text-sm font-medium">Home</span>
            </motion.button>
          </Link>

          {/* Agent Info */}
          {agentName && (
            <div 
              className="agent-header-container flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-900/5 backdrop-blur-md border border-gray-900/10" 
              style={{ 
                '--agent-color': agentColor,
                color: agentColor
              } as React.CSSProperties & { '--agent-color': string }}
            >
              {AgentIcon && (
                <div className="agent-icon-wrapper">
                  <AgentIcon className="w-5 h-5" />
                </div>
              )}
              <span className="agent-name-text">
                {agentName}
              </span>
            </div>
          )}
        </div>

        {/* Right side - Country and Brand Dropdowns */}
        <div className="flex items-center gap-3">
          {/* Country Dropdown */}
          <div className="relative">
            <button
              onClick={() => setCountryDropdownOpen(!countryDropdownOpen)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-900/10 backdrop-blur-md border border-gray-900/20 text-gray-900 hover:bg-gray-900/20 transition-all duration-200"
            >
              <span className="text-lg">🇺🇸</span>
              <span className="text-sm font-medium">US</span>
              <ChevronDown className="w-4 h-4" />
            </button>

            {countryDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full right-0 mt-2 w-48 rounded-lg bg-white/90 backdrop-blur-md border border-gray-900/20 shadow-xl"
              >
                {countries.map((country) => (
                  <button
                    key={country.code}
                    onClick={() => {
                      setSelectedCountry(country.code);
                      setCountryDropdownOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left text-gray-900 hover:bg-gray-900/10 transition-colors duration-200 first:rounded-t-lg last:rounded-b-lg"
                  >
                    <span className="text-lg">{country.flag}</span>
                    <span className="text-sm font-medium">{country.name}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </div>

          {/* Brand Dropdown */}
          <div className="relative">
            <button
              onClick={() => setBrandDropdownOpen(!brandDropdownOpen)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-900/10 backdrop-blur-md border border-gray-900/20 text-gray-900 hover:bg-gray-900/20 transition-all duration-200"
            >
              <span className="text-sm font-medium">{selectedBrand}</span>
              <ChevronDown className="w-4 h-4" />
            </button>

            {brandDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full right-0 mt-2 w-36 rounded-lg bg-white/90 backdrop-blur-md border border-gray-900/20 shadow-xl"
              >
                {brands.map((brand) => (
                  <button
                    key={brand}
                    onClick={() => {
                      if (onBrandChange) {
                        onBrandChange(brand);
                      } else {
                        setInternalSelectedBrand(brand);
                      }
                      setBrandDropdownOpen(false);
                    }}
                    className="w-full px-4 py-3 text-left text-gray-900 hover:bg-gray-900/10 transition-colors duration-200 first:rounded-t-lg last:rounded-b-lg"
                  >
                    <span className="text-sm font-medium">{brand}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Click outside to close dropdowns */}
      {(countryDropdownOpen || brandDropdownOpen) && (
        <div
          className="fixed inset-0 z-[-1]"
          onClick={() => {
            setCountryDropdownOpen(false);
            setBrandDropdownOpen(false);
          }}
        />
      )}
    </div>
  );
}