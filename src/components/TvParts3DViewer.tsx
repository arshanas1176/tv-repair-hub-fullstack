import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PhosphorIcon } from './PhosphorIcon';
import {
  BuiltTvAssembly,
  MaterialInspectSpec,
  TV_PART_SPECS,
  TvPartId,
  buildTvBreakdownAssembly,
} from './tvPartsScene';

interface TvParts3DViewerProps {
  onBookPart?: (serviceTitle: string) => void;
}

type CameraPresetKey = 'assembled' | 'exploded' | 'power' | 'backlight';
type LightingPresetKey = 'studio' | 'dark_led' | 'pcb_inspect';
type ShadowLevel = 0 | 0.45 | 1;
type DockTab = 'assembly' | 'lighting';

const CAMERA_PRESETS: Record<
  CameraPresetKey,
  { label: string; explode: number; pos: [number, number, number]; target: [number, number, number] }
> = {
  assembled: {
    label: 'Front Assembled',
    explode: 0.0,
    pos: [2.6, 2.35, 6.2],
    target: [0, 1.9, 0],
  },
  exploded: {
    label: 'Full 3D Exploded',
    explode: 0.92,
    pos: [5.4, 2.8, 5.8],
    target: [0, 1.9, 0.1],
  },
  power: {
    label: 'SMPS & Motherboard',
    explode: 0.85,
    pos: [3.2, 2.1, -4.6],
    target: [0, 1.9, -0.8],
  },
  backlight: {
    label: 'LED Backlight Strips',
    explode: 0.88,
    pos: [-4.2, 2.25, 4.4],
    target: [0, 1.9, 0.5],
  },
};

const LIGHTING_PRESETS: Record<
  LightingPresetKey,
  {
    label: string;
    bgHex: string;
    keyColor: string;
    keyIntensity: number;
    hemiIntensity: number;
    rimIntensity: number;
    exposure: number;
    ledEmissive: number;
    azimuthDeg: number;
  }
> = {
  studio: {
    label: 'Studio Bench',
    bgHex: '#f6f9ff',
    keyColor: '#fff7ed',
    keyIntensity: 1.85,
    hemiIntensity: 0.95,
    rimIntensity: 0.8,
    exposure: 1.08,
    ledEmissive: 1.4,
    azimuthDeg: 40,
  },
  dark_led: {
    label: 'Dark LED Test',
    bgHex: '#0a1120',
    keyColor: '#e2e8f0',
    keyIntensity: 0.72,
    hemiIntensity: 0.28,
    rimIntensity: 0.65,
    exposure: 1.15,
    ledEmissive: 2.8,
    azimuthDeg: 34,
  },
  pcb_inspect: {
    label: 'PCB Macro Light',
    bgHex: '#eef4ff',
    keyColor: '#ffffff',
    keyIntensity: 2.45,
    hemiIntensity: 0.62,
    rimIntensity: 1.25,
    exposure: 1.12,
