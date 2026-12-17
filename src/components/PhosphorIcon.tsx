import React from 'react';
import {
  Monitor,
  TelevisionSimple,
  SunDim,
  Lightning,
  Cpu,
  WifiHigh,
  SpeakerHigh,
  Plugs,
  Wrench,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  ClockCountdown,
  MapPin,
  PhoneCall,
  WhatsappLogo,
  CheckCircle,
  Star,
  MagnifyingGlass,
  Plus,
  Minus,
  UploadSimple,
  DownloadSimple,
  Trash,
  LockKey,
  SignOut,
  Command,
  List,
  X,
  Receipt,
  CalendarCheck,
  Images,
  ChatTeardropText,
  SlidersHorizontal,
  Sparkle,
  EnvelopeSimple,
} from '@phosphor-icons/react';

const PHOSPHOR_MAP = {
  Monitor,
  TelevisionSimple,
  SunDim,
  Lightning,
  Cpu,
  WifiHigh,
  SpeakerHigh,
  Plugs,
  Wrench,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  ClockCountdown,
  MapPin,
  PhoneCall,
  WhatsappLogo,
  CheckCircle,
  Star,
  MagnifyingGlass,
  Plus,
  Minus,
  UploadSimple,
  DownloadSimple,
  Trash,
  LockKey,
  SignOut,
  Command,
  List,
  X,
  Receipt,
  CalendarCheck,
  Images,
  ChatTeardropText,
  SlidersHorizontal,
  Sparkle,
  EnvelopeSimple,
};

export type IconName = keyof typeof PHOSPHOR_MAP;

interface PhosphorIconProps {
  name: IconName;
  size?: 18 | 20 | 24 | 32;
  className?: string;
}

export const PhosphorIcon: React.FC<PhosphorIconProps> = ({
  name,
  size = 24,
  className = 'text-[#000000]',
}) => {
  const Component = PHOSPHOR_MAP[name];
  return <Component size={size} weight="bold" className={className} aria-hidden="true" />;
};
