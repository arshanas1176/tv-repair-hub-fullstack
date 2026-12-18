import React, { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { BUSINESS_INFO } from '../data/tvRepairData';
import { PhosphorIcon } from './PhosphorIcon';

export interface ServiceZonePin {
  id: string;
  name: string;
  eta: string;
  summary: string;
  isHub?: boolean;
  position: { lat: number; lng: number };
}

const LUCKNOW_SERVICE_ZONES: ServiceZonePin[] = [
  {
    id: 'balaganj-hub',
    name: 'TV Repair Hub · Balaganj Workshop',
    eta: 'Main Shop & Dispatch Desk',
    summary: BUSINESS_INFO.address,
    isHub: true,
    position: { lat: 26.8788, lng: 80.8806 },
  },
  {
    id: 'gomti-nagar',
    name: 'Gomti Nagar',
    eta: '35–45 min doorstep visit',
    summary: 'Vibhuti Khand, Patrakarpuram, Vishal Khand & nearby sectors',
    position: { lat: 26.8506, lng: 81.0031 },
  },
  {
    id: 'aliganj',
    name: 'Aliganj',
    eta: '30–40 min doorstep visit',
    summary: 'Purania, Sector Q, Kapurthala & Engineering College Rd',
    position: { lat: 26.8975, lng: 80.9452 },
  },
  {
    id: 'indira-nagar',
    name: 'Indira Nagar',
    eta: '35–50 min doorstep visit',
    summary: 'Munshi Pulia, Bhootnath Market & Lekhraj area',
    position: { lat: 26.8825, lng: 80.9924 },
  },
  {
    id: 'hazratganj',
    name: 'Hazratganj',
    eta: '30–40 min doorstep visit',
    summary: 'Central Lucknow residences & commercial displays',
    position: { lat: 26.8489, lng: 80.9462 },
  },
  {
    id: 'chowk',
    name: 'Chowk & Thakurganj',
    eta: '20–30 min doorstep visit',
    summary: 'Nearest Balaganj coverage corridor along Hardoi Road',
    position: { lat: 26.8675, lng: 80.9035 },
  },
  {
    id: 'alambagh',
    name: 'Alambagh & Ashiyana',
    eta: '35–45 min doorstep visit',
    summary: 'Kanpur Road, Phoenix United & LDA colonies',
    position: { lat: 26.8091, lng: 80.9001 },
  },
  {
    id: 'mahanagar',
    name: 'Mahanagar',
    eta: '30–40 min doorstep visit',
    summary: 'Gol Market, Badshah Nagar & IT Chauraha',
    position: { lat: 26.8756, lng: 80.9585 },
  },
];

interface ZoneMarkerProps {
  zone: ServiceZonePin;
  isSelected: boolean;
  onSelect: (zone: ServiceZonePin) => void;
  onBookZone?: (areaName: string) => void;
}

const ZoneMarker: React.FC<ZoneMarkerProps> = ({
  zone,
  isSelected,
  onSelect,
  onBookZone,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={zone.position}
        title={zone.name}
        onClick={() => onSelect(zone)}
      >
        <Pin
          background={zone.isHub ? '#000000' : '#166aea'}
          borderColor={'#ffffff'}
          glyphColor={'#ffffff'}
          scale={zone.isHub ? 1.25 : 1.0}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={270}
          onCloseClick={() => onSelect(LUCKNOW_SERVICE_ZONES[0])}
        >
          <div className="p-1 space-y-2 text-[#000000]">
            <div className="text-[12px] font-semibold text-[#166aea]">{zone.eta}</div>
            <div className="text-[15px] font-semibold">{zone.name}</div>
            <p className="text-[13px] text-[#514b3d]">{zone.summary}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              {onBookZone && (
                <button
                  type="button"
                  onClick={() => onBookZone(zone.isHub ? 'Balaganj' : zone.name)}
                  className="px-3 py-1.5 bg-[#000000] text-[#ffffff] text-[12px] font-medium cursor-pointer hover:bg-[#166aea]"
                >
                  Book in {zone.isHub ? 'Balaganj' : zone.name}
                </button>
              )}
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${zone.position.lat},${zone.position.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 border border-[#d2ddf3] text-[#166aea] text-[12px] font-medium"
              >
                Open Maps
              </a>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface LucknowServiceMapProps {
  onSelectArea?: (area: string) => void;
}

export const LucknowServiceMap: React.FC<LucknowServiceMapProps> = ({ onSelectArea }) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [selectedZone, setSelectedZone] = useState<ServiceZonePin>(LUCKNOW_SERVICE_ZONES[0]);

  if (!apiKey) {
    return (
      <div className="wix-card p-8 bg-[#f6f9ff] space-y-3">
        <div className="flex items-center gap-3">
          <PhosphorIcon name="MapPin" size={24} className="text-[#166aea]" />
          <div className="text-[18px] font-semibold text-[#000000]">
            Balaganj Hub &amp; Lucknow Doorstep Coverage Map
          </div>
        </div>
        <p className="text-[15px] text-[#514b3d]">
          Shop No. 4, Hardoi Road, Near Galaxy Hospital, Balaganj, Lucknow 226003. Configure{' '}
          <code className="font-mono text-[13px]">VITE_GOOGLE_MAPS_API_KEY</code> to display live interactive Google Maps pins.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {LUCKNOW_SERVICE_ZONES.map((zone) => {
          const active = selectedZone.id === zone.id;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => setSelectedZone(zone)}
              className={`px-3.5 py-2 text-[13px] font-medium border cursor-pointer transition-colors ${
                active
                  ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                  : 'bg-white text-[#000000] border-[#d2ddf3] hover:border-[#166aea]'
              }`}
            >
              {zone.isHub ? 'Balaganj Workshop' : zone.name}
            </button>
          );
        })}
      </div>

      <div className="w-full h-[440px] md:h-[500px] border border-[#d2ddf3] bg-[#f6f9ff] overflow-hidden">
        <APIProvider apiKey={apiKey} libraries={['marker']} language="en" region="IN">
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={{ lat: 26.866, lng: 80.935 }}
            defaultZoom={12}
            gestureHandling="cooperative"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            {LUCKNOW_SERVICE_ZONES.map((zone) => (
              <ZoneMarker
                key={zone.id}
                zone={zone}
                isSelected={selectedZone.id === zone.id}
                onSelect={setSelectedZone}
                onBookZone={onSelectArea}
              />
            ))}
          </GoogleMap>
        </APIProvider>
      </div>
    </div>
  );
};
