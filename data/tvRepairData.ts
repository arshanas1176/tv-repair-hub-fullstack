import type { IconName } from '../components/PhosphorIcon';

export interface TvServiceItem {
  slug: string;
  title: string;
  icon: IconName;
  shortText: string;
  longText: string;
  faults: [string, string, string];
}

export interface BrandEcosystemItem {
  group: string;
  specialty: string;
  brands: string[];
}

export interface FaqItem {
  q: string;
  a: string;
}

export const BUSINESS_INFO = {
  name: 'TV Repair Hub',
  domain: 'tvrepairhub.com',
  address: 'Shop No. 4, Hardoi Road, Near Galaxy Hospital, Balaganj, Lucknow, Uttar Pradesh 226003',
  phoneMain: '+91 93696 52109',
  phoneAlt: '+91 83034 67882',
  whatsappUrl: 'https://wa.me/919369652109',
  email: 'tvrepairhub7@gmail.com',
  yearsInLucknow: '8+',
  tvsRepaired: '7,500+',
  warrantyDays: '90-Day',
  responseTime: '30–50 min',
  visitCharge: 249,
  partServiceCharge: 649,
  timings: 'Mon–Sun · 9:00 AM – 8:30 PM',
  policyNotice:
    "We repair out-of-warranty TVs only. TVs under manufacturer warranty should go to the brand's authorised service centre.",
};

export const SERVICES: TvServiceItem[] = [
  {
    slug: 'display-panel-repair',
    title: 'Display & Panel Repair',
    icon: 'Monitor',
    shortText: 'T-Con timing board recovery, COF bonding check, and vertical line troubleshooting.',
    longText:
      'On-site diagnosis for horizontal or vertical bars, half-screen dimness, ghosting, and no-display faults using precision digital scopes and LVDS rail calibration.',
    faults: [
      'Vertical or horizontal color lines across screen',
      'Half-screen faded image or double-picture flicker',
      'Sound playing normally with no display output',
    ],
  },
  {
    slug: 'oled-plasma-tv-repair',
    title: 'OLED & Plasma TV Repair',
    icon: 'Sparkle',
    shortText: 'High-voltage Y-SUS/Z-SUS module recovery and OLED standby rail diagnostics.',
    longText:
      'Specialist handling for flagship 55-inch to 77-inch OLED and legacy Plasma televisions, isolating shorted power stages cleanly right inside your living room.',
    faults: [
      'OLED clicks twice on startup and drops back to standby',
      'Irregular brightness patches or color tint shift',
      'Power LED blinks diagnostic error codes',
    ],
  },
  {
    slug: 'backlight-repair',
    title: 'Backlight Repair',
    icon: 'SunDim',
    shortText: 'Full matched LED strip kit replacement with diffuser alignment and voltage tuning.',
    longText:
      'When picture is only faintly visible under a phone flashlight, our technicians replace full matched LED arrays and tune constant-current drivers for long life.',
    faults: [
      'Black screen while TV audio continues clearly',
      'Dark shadows or bright circular spots on screen',
      'Screen flashes once on boot and turns dark',
    ],
  },
  {
    slug: 'power-dead-tv-repair',
    title: 'Power & Dead TV Repair',
    icon: 'Lightning',
    shortText: 'SMPS regulator, surge arrestor, and standby supply stabilization.',
    longText:
      'Complete power board recovery after Lucknow voltage fluctuations or lightning surges—testing standby 3.3V/5V/12V rails and replacing failed MOSFETs and capacitors.',
    faults: [
      'TV completely dead with no standby indicator light',
      'Red standby light stays stuck without booting',
      'Sudden shutdowns after 10–20 minutes of viewing',
    ],
  },
  {
    slug: 'motherboard-repair',
    title: 'Motherboard Repair',
    icon: 'Cpu',
    shortText: 'Chip-level mainboard repair, eMMC recovery, and voltage regulator replacement.',
    longText:
      'Micro-soldering repairs on main logic boards so you avoid expensive full-board replacements unless strictly required after honest multi-rail testing.',
    faults: [
      'TV freezes on brand startup logo or reboot loops',
      'Remote commands and front panel buttons unresponsive',
      'Overheating processor causing random restarts',
    ],
  },
  {
    slug: 'smart-tv-software-repair',
    title: 'Smart TV & Software Repair',
    icon: 'WifiHigh',
    shortText: 'Android TV, webOS, and Tizen firmware recovery, Wi-Fi module & app fixes.',
    longText:
      'Software and connectivity recovery for Wi-Fi dropping, Bluetooth pairing failures, frozen streaming apps, and corrupted Smart OS updates.',
    faults: [
      'Wi-Fi disconnects repeatedly or fails to find router',
      'YouTube, Prime Video, or Netflix crashes on launch',
      'Android / Google TV stuck in endless boot animation',
    ],
  },
  {
    slug: 'sound-speaker-repair',
    title: 'Sound & Speaker Repair',
    icon: 'SpeakerHigh',
    shortText: 'Audio amplifier IC repair, speaker coil replacement, and eARC soundbar sync.',
    longText:
      'Restoring crisp distortion-free sound when built-in speakers crackle, drop one stereo channel, or go silent despite full volume.',
    faults: [
      'Picture displays clearly with zero audio output',
      'Crackling, buzzing, or distorted voice dialogue',
      'Optical or HDMI eARC fails to pass audio to soundbar',
    ],
  },
  {
    slug: 'hdmi-ports-connectors',
    title: 'HDMI & Input Ports Repair',
    icon: 'Plugs',
    shortText: 'Micro-soldered HDMI, USB, AV, and RF tuner socket replacements.',
    longText:
      'Clean SMD socket replacement and ESD protection diode recovery when set-top boxes, Fire TV Sticks, or consoles show "No Signal".',
    faults: [
      'No Signal detected on HDMI 1 / HDMI 2 / HDMI 3',
      'Loose port requiring cable wiggling for picture',
      'Spark or surge damaged HDMI input channel',
    ],
  },
  {
    slug: 'tv-wall-mount-installation',
    title: 'TV Wall Mount & Setup',
    icon: 'Wrench',
    shortText: 'Laser-leveled heavy-duty fixed or swivel wall mounting for 32" to 85" TVs.',
    longText:
      'Precision stud/brick anchoring, clean soundbar alignment, and cable management so large flat-screen and OLED panels stay rock-solid and level.',
    faults: [
      'New or relocated 32"–85" TV wall mounting',
      'Upgrading fixed bracket to full-motion swivel mount',
      'Loose wall anchors causing tilted television frame',
    ],
  },
];

export const ALL_BRANDS: string[] = [
  'Samsung',
  'LG',
  'Sony',
  'Mi',
  'Redmi',
  'OnePlus',
  'TCL',
  'Hisense',
  'Panasonic',
  'Philips',
  'Vu',
  'Toshiba',
  'Thomson',
  'Realme',
  'Motorola',
  'Nokia',
  'Acer',
  'iFFALCON',
  'Kodak',
  'Blaupunkt',
  'Sansui',
  'Onida',
  'Videocon',
  'Micromax',
  'Haier',
  'Lloyd',
  'BPL',
  'Intex',
  'CloudWalker',
  'Coocaa',
  'Sharp',
  'Sanyo',
  'MarQ',
  'Croma',
  'Kevin',
  'Daiwa',
];

export const BRAND_ECOSYSTEMS: BrandEcosystemItem[] = [
  {
    group: 'Korean Flagships',
    specialty: 'QLED, OLED & Tizen/webOS power and panel care.',
    brands: ['Samsung', 'LG'],
  },
  {
    group: 'Japanese Precision',
    specialty: 'Bravia X-series boards, 6-blink diagnostics & OLED.',
    brands: ['Sony', 'Panasonic', 'Toshiba', 'Sharp', 'Sanyo'],
  },
  {
    group: 'Smart TV Leaders',
    specialty: 'PatchWall, Android TV, Google TV & eMMC recovery.',
    brands: ['Mi', 'Redmi', 'OnePlus', 'Realme', 'Motorola', 'Nokia'],
  },
  {
    group: 'Global Value 4K',
    specialty: 'Mini-LED, QLED & backlight array replacements.',
    brands: ['TCL', 'Hisense', 'Philips', 'iFFALCON', 'Acer', 'Coocaa'],
  },
  {
    group: 'Indian Favorites',
    specialty: 'Budget Smart & non-Smart LED SMPS and mainboards.',
    brands: ['Vu', 'Onida', 'Videocon', 'Micromax', 'BPL', 'Sansui'],
  },
  {
    group: 'Home & Appliance',
    specialty: 'Power supply stabilization and optical diffuser tuning.',
    brands: ['Haier', 'Lloyd', 'Thomson', 'Kodak', 'Blaupunkt', 'Intex'],
  },
  {
    group: 'Retail & Online Editions',
    specialty: 'LED strip kits, T-Con boards & HDMI socket rework.',
    brands: ['CloudWalker', 'MarQ', 'Croma', 'Kevin', 'Daiwa'],
  },
];

export const LUCKNOW_AREAS: string[] = [
  'Balaganj',
  'Gomti Nagar',
  'Aliganj',
  'Indira Nagar',
  'Hazratganj',
  'Mahanagar',
  'Chowk',
  'Alambagh',
  'Rajajipuram',
  'Jankipuram',
  'Vikas Nagar',
  'Ashiyana',
  'Aishbagh',
  'Nirala Nagar',
  'Telibagh',
  'Other Lucknow Area',
];

export const FAQS: FaqItem[] = [
  {
    q: 'What is your home inspection visit charge in Lucknow?',
    a: 'We charge a flat Rs 249 doorstep inspection fee across Lucknow. This covers technician travel, power rail & backlight diagnosis, and a clear upfront estimate before any repair starts.',
  },
  {
    q: 'How does the Rs 649 part replacement service charge work?',
    a: 'When a component, LED strip kit, or board requires replacement, a Rs 649 service fee applies in addition to the actual genuine spare part cost approved by you beforehand.',
  },
  {
    q: 'Do you repair TVs that are still under brand warranty?',
    a: "No. We repair out-of-warranty TVs only. TVs under manufacturer warranty should go to the brand's authorised service centre so your factory coverage remains valid.",
  },
  {
    q: 'How quickly does a technician arrive after booking?',
    a: 'Most doorstep visits across Balaganj, Gomti Nagar, Aliganj, Indira Nagar, Chowk, and nearby areas reach your home within 30–50 minutes during working hours (9:00 AM – 8:30 PM).',
  },
  {
    q: 'Do you provide warranty on repaired parts and labour?',
    a: 'Yes, every completed part replacement and chip-level repair carries a 90-Day warranty covering both replaced components and technician labour.',
  },
  {
    q: 'Can you repair a TV at home or do you take it to the Balaganj shop?',
    a: 'Roughly 85% of faults—backlights, SMPS power rails, speakers, Smart OS issues, and board swaps—are completed right in your home. Only specialized optical or COF bonding jobs go to our Balaganj workshop with your approval.',
  },
  {
    q: 'What if my LED or OLED glass screen is physically cracked?',
    a: 'Cracked or shattered LCD/OLED glass cannot be repaired by chip or backlight work and usually requires a full display panel assembly, which we advise honestly during inspection before you spend extra money.',
  },
  {
    q: 'Which TV brands do your technicians service?',
    a: 'We repair 36 out-of-warranty TV brands including Samsung, LG, Sony, Mi, Redmi, OnePlus, TCL, Hisense, Panasonic, Philips, Vu, Toshiba, Thomson, Realme, Kodak, and more.',
  },
  {
    q: 'How can I track my TV complaint ticket after booking?',
    a: 'Every booking creates an instant Ticket ID (such as TVR-7821). Enter your Ticket ID on the Track page to view live status across New, Contacted, In Progress, and Completed stages.',
  },
  {
    q: 'How can I reach your Lucknow service centre directly?',
    a: 'Call +91 93696 52109 or +91 83034 67882, message us on WhatsApp, or visit Shop No. 4, Hardoi Road, Near Galaxy Hospital, Balaganj, Lucknow, UP 226003 (Mon–Sun, 9:00 AM – 8:30 PM).',
  },
];
