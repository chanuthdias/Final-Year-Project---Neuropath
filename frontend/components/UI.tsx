
import React from 'react';
import {
  Button as AriaButton,
  Input as AriaInput,
  Label,
  TextField,
  Link as AriaLink
} from 'react-aria-components';
import { speak } from '../utils/speech';
import { useStore } from '../store';

// --- Accessible Button ---
interface MyButtonProps extends React.ComponentProps<typeof AriaButton> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  fullWidth?: boolean;
  className?: string;
  children?: React.ReactNode;
  onHoverStart?: (e: any) => void;
  onPress?: (e: any) => void;
  type?: 'button' | 'submit' | 'reset';
  isDisabled?: boolean;
  style?: React.CSSProperties;
  title?: string;
  "aria-label"?: string;
}

export const Button: React.FC<MyButtonProps> = ({
  children,
  variant = 'primary',
  fullWidth = false,
  className,
  onHoverStart, // Intercept for TTS hover hints
  onPress,
  type = 'button',
  isDisabled,
  style,
  "aria-label": ariaLabel,
  ...props
}) => {
  const { isTTSEnabled } = useStore();

  const baseStyles = "px-6 py-3 rounded-full font-semibold transition-all duration-200 focus-ring flex items-center justify-center cursor-pointer";

  const variants = {
    primary: "bg-[#007bff] text-white hover:bg-blue-600 shadow-lg shadow-blue-500/30",
    secondary: "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50",
    outline: "bg-transparent border-2 border-[#007bff] text-[#007bff] hover:bg-blue-50",
    ghost: "bg-transparent text-gray-500 hover:text-[#007bff]",
  };

  const widthClass = fullWidth ? "w-full" : "";

  return (
    <AriaButton
      {...props}
      onPress={onPress}
      type={type}
      isDisabled={isDisabled}
      className={`${baseStyles} ${variants[variant]} ${widthClass} ${className || ''}`}
      style={style}
      aria-label={ariaLabel}
      onHoverStart={(e) => {
        if (typeof children === 'string') speak(children, isTTSEnabled);
        if (onHoverStart) onHoverStart(e);
      }}
    >
      {children}
    </AriaButton>
  );
};

// --- Accessible Input Field ---
interface MyInputProps extends React.ComponentProps<typeof TextField> {
  label?: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  placeholder?: string;
  type?: string;
  value?: string;
  onChange?: (value: string) => void;
  isRequired?: boolean;
  autoComplete?: string;
  "aria-label"?: string;
}

export const InputField: React.FC<MyInputProps> = ({ label, icon, rightIcon, placeholder, type = "text", "aria-label": ariaLabel, ...props }) => {
  const { isTTSEnabled } = useStore();

  // If no visible label is provided, use aria-label or placeholder as fallback for accessibility
  const effectiveAriaLabel = ariaLabel || (!label ? placeholder : undefined);

  return (
    <TextField {...props} aria-label={effectiveAriaLabel} className="w-full flex flex-col gap-1 mb-4">
      {label && <Label className="text-sm font-medium text-gray-700 ml-1">{label}</Label>}
      <div className="relative group">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#007bff] transition-colors pointer-events-none">
            {icon}
          </div>
        )}
        <AriaInput
          className={`w-full bg-white border-2 border-gray-200 rounded-full py-3 ${icon ? 'pl-12' : 'pl-4'} ${rightIcon ? 'pr-12' : 'pr-4'} text-gray-800 placeholder-gray-400 focus:border-[#007bff] focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all`}
          placeholder={placeholder}
          type={type}
          aria-label={effectiveAriaLabel}
          onFocus={() => {
            if (placeholder) speak(placeholder, isTTSEnabled);
          }}
        />
        {rightIcon && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#007bff] transition-colors z-10 flex items-center justify-center">
            {rightIcon}
          </div>
        )}
      </div>
    </TextField>
  );
};

// --- Accessible Link ---
interface MyLinkProps extends React.ComponentProps<typeof AriaLink> {
  variant?: 'primary' | 'default';
  className?: string;
  children?: React.ReactNode;
  href?: string;
}

export const Link: React.FC<MyLinkProps> = ({ children, variant = 'default', className, href, ...props }) => {
  const styles = variant === 'primary' ? "text-[#007bff] font-semibold hover:underline" : "text-gray-500 hover:text-[#007bff] underline decoration-1 underline-offset-4";
  return (
    <AriaLink {...props} href={href} className={`focus-ring rounded px-1 cursor-pointer ${styles} ${className || ''}`}>
      {children}
    </AriaLink>
  );
};
