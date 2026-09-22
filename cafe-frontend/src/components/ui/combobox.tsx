"use client";

import React, { createContext, useContext, useState, useRef, useEffect, ReactNode } from "react";
import { ChevronDown, X, Check } from "lucide-react";

interface ComboboxContextType {
  items: any[];
  value: any;
  onChange: (val: any) => void;
  inputValue: string;
  setInputValue: (val: string) => void;
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  displayValue: (item: any) => string;
  filteredItems: any[];
}

const ComboboxContext = createContext<ComboboxContextType | undefined>(undefined);

const useComboboxContext = () => {
  const context = useContext(ComboboxContext);
  if (!context) {
    throw new Error("Combobox components must be used within a Combobox");
  }
  return context;
};

interface ComboboxProps {
  items: any[];
  value?: any;
  onChange?: (val: any) => void;
  defaultValue?: any;
  displayValue?: (item: any) => string;
  children: ReactNode;
}

export function Combobox({ items, value: externalValue, onChange, defaultValue, displayValue = (item) => (item ? String(item) : ""), children }: ComboboxProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const value = externalValue !== undefined ? externalValue : internalValue;
  
  const [inputValue, setInputValue] = useState(value ? displayValue(value) : "");
  const [isOpen, setIsOpen] = useState(false);

  // Sync internal input value with external value if it changes
  useEffect(() => {
    if (value) {
      setInputValue(displayValue(value));
    } else {
      setInputValue("");
    }
  }, [value, displayValue]);

  const handleOnChange = (val: any) => {
    setInternalValue(val);
    if (onChange) {
      onChange(val);
    }
  };

  const filteredItems = 
    (value && inputValue === displayValue(value))
      ? items
      : items.filter((item) =>
          displayValue(item).toLowerCase().includes(inputValue.toLowerCase())
        );

  return (
    <ComboboxContext.Provider
      value={{
        items,
        value,
        onChange: handleOnChange,
        inputValue,
        setInputValue,
        isOpen,
        setIsOpen,
        displayValue,
        filteredItems,
      }}
    >
      <div className="relative w-full">{children}</div>
    </ComboboxContext.Provider>
  );
}

interface ComboboxInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  showClear?: boolean;
}

export function ComboboxInput({ showClear = false, className = "", ...props }: ComboboxInputProps) {
  const { inputValue, setInputValue, setIsOpen, isOpen, value, onChange, displayValue } = useComboboxContext();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setInputValue("");
    onChange(null);
    inputRef.current?.focus();
  };

  return (
    <div className="relative w-full group">
      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={(e) => {
          setInputValue(e.target.value);
          setIsOpen(true);
        }}
        onFocus={(e) => {
          setIsOpen(true);
          e.target.select();
        }}
        onBlur={() => {
          // Add a small delay to allow click events on items to fire
          setTimeout(() => {
            setIsOpen(false);
            if (value) {
              setInputValue(displayValue(value));
            } else {
              setInputValue("");
            }
          }, 200);
        }}
        className={`w-full bg-white border border-zinc-200 text-zinc-700 placeholder:text-zinc-400 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-300 focus:ring-offset-2 focus:ring-offset-white block px-4 py-2.5 pr-10 transition-all ${className}`}
        {...props}
      />
      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-auto">
        {showClear && value ? (
          <button
            type="button"
            onClick={handleClear}
            className="text-zinc-400 hover:text-zinc-700 transition-colors p-1"
          >
            <X size={16} />
          </button>
        ) : (
          <ChevronDown size={16} className="text-zinc-400 pointer-events-none cursor-pointer opacity-50" onClick={() => setIsOpen(!isOpen)} />
        )}
      </div>
    </div>
  );
}

export function ComboboxContent({ children, position = "bottom" }: { children: ReactNode, position?: "top" | "bottom" }) {
  const { isOpen } = useComboboxContext();

  if (!isOpen) return null;

  const positionClass = position === "top" ? "bottom-full mb-2" : "top-full mt-2";

  return (
    <div className={`absolute z-50 w-full ${positionClass} bg-white border border-zinc-200 rounded-md shadow-md max-h-60 overflow-y-auto custom-scrollbar p-1`}>
      {children}
    </div>
  );
}

export function ComboboxEmpty({ children }: { children: ReactNode }) {
  const { filteredItems } = useComboboxContext();

  if (filteredItems.length > 0) return null;

  return <div className="p-4 text-sm text-zinc-500 text-center">{children}</div>;
}

export function ComboboxList({ children }: { children: (item: any) => ReactNode }) {
  const { filteredItems } = useComboboxContext();

  if (filteredItems.length === 0) return null;

  return <ul className="py-2">{filteredItems.map(children)}</ul>;
}

interface ComboboxItemProps {
  value: any;
  children: ReactNode;
}

export function ComboboxItem({ value: itemValue, children }: ComboboxItemProps) {
  const { value, onChange, setIsOpen, displayValue, setInputValue } = useComboboxContext();

  let isSelected = value === itemValue;
  if (!isSelected && value && itemValue && typeof value === 'object' && typeof itemValue === 'object') {
    if ('id' in value && 'id' in itemValue && value.id !== undefined) {
      isSelected = value.id === itemValue.id;
    } else if ('value' in value && 'value' in itemValue && value.value !== undefined) {
      isSelected = value.value === itemValue.value;
    }
  }

  return (
    <li
      className={`px-3 py-2 text-sm cursor-pointer rounded-sm flex items-center justify-between transition-colors ${
        isSelected ? "bg-zinc-100 text-zinc-900" : "text-zinc-900 hover:bg-zinc-100"
      }`}
      onMouseDown={(e) => {
        // Prevent onBlur of input from firing before onClick
        e.preventDefault();
      }}
      onClick={() => {
        onChange(itemValue);
        setInputValue(displayValue(itemValue));
        setIsOpen(false);
      }}
    >
      <span>{children}</span>
      {isSelected && <Check size={16} className="text-zinc-900" />}
    </li>
  );
}
