"use client";

import { useState, useRef, useEffect, ChangeEvent, KeyboardEvent, useImperativeHandle, forwardRef } from "react";
import { motion } from "framer-motion";

export interface OTPInputRef {
  reset: () => void;
  focus: () => void;
}

interface OTPInputProps {
  length?: number;
  onComplete: (otp: string) => void;
  onChange?: (otp: string) => void;
  error?: string;
  disabled?: boolean;
  autoFocus?: boolean;
}

const OTPInput = forwardRef<OTPInputRef, OTPInputProps>(function OTPInput(
  { length = 6, onComplete, onChange, error, disabled, autoFocus = true },
  ref
) {
  const [otp, setOtp] = useState<string[]>(new Array(length).fill(""));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useImperativeHandle(ref, () => ({
    reset: () => {
      setOtp(new Array(length).fill(""));
      inputRefs.current[0]?.focus();
    },
    focus: () => {
      inputRefs.current[0]?.focus();
    },
  }));

  useEffect(() => {
    if (autoFocus) {
      inputRefs.current[0]?.focus();
    }
  }, [autoFocus]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    const joinedOtp = newOtp.join("");
    if (onChange) onChange(joinedOtp);

    if (value && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (joinedOtp.length === length && !newOtp.includes("")) {
      onComplete(joinedOtp);
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      } else {
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
        if (onChange) onChange(newOtp.join(""));
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pastedData) return;

    const newOtp = [...otp];
    for (let i = 0; i < pastedData.length; i++) {
      newOtp[i] = pastedData[i];
    }
    setOtp(newOtp);

    const joinedOtp = newOtp.join("");
    if (onChange) onChange(joinedOtp);

    const nextIndex = Math.min(pastedData.length, length - 1);
    inputRefs.current[nextIndex]?.focus();

    if (joinedOtp.length === length && !newOtp.includes("")) {
      onComplete(joinedOtp);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-2 justify-center">
        {otp.map((digit, index) => (
          <motion.input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e: ChangeEvent<HTMLInputElement>) => handleChange(index, e.target.value)}
            onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            disabled={disabled}
            className={`w-12 h-14 text-center text-xl font-bold rounded-xl border-2 outline-none transition-all duration-200
              ${
                error
                  ? "border-red-400 bg-red-50 text-red-600"
                  : "border-bg1/20 bg-white text-bg1 focus:border-fg0 focus:ring-2 focus:ring-fg0/20"
              }
              ${disabled ? "opacity-50 cursor-not-allowed" : ""}
            `}
            placeholder="•"
          />
        ))}
      </div>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-red-500 text-sm font-medium"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
});

export default OTPInput;
