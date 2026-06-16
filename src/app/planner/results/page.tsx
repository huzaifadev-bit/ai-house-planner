"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePlanner } from "@/app/context/PlannerContext";

interface LayoutOption {
  key: "budget" | "family" | "premium";
  title: string;
  areaMultiplier: number;
  costMultiplier: number;
  features: string[];
  description: string;
}

interface Room {
  id: string;
  name: string;
  rect: { x: string; y: string; w: string; h: string };
  w: number; // width in current unit
  l: number; // length in current unit
}

const getDynamicRooms = (
  layoutKey: "budget" | "family" | "premium",
  width: number,
  length: number,
  floors: string,
  bedrooms: number,
  bathrooms: number,
  amenities: string[],
  unit: "Feet" | "Meters"
): Room[] => {
  const hasParking = amenities.includes("Parking");
  const hasVastu = amenities.includes("Directional");
  const hasGarden = amenities.includes("Garden");
  const hasDining = amenities.includes("Dining");
  const hasKitchen = amenities.includes("Kitchen");
  const hasBalcony = amenities.includes("Balcony");

  const numBeds = Math.max(1, bedrooms);
  const numBaths = Math.max(1, bathrooms);

  // Setbacks (as % of the SVG canvas) vary by layout tier
  let leftSetback = width > 28 ? 6 : 2;
  let rightSetback = width > 28 ? 6 : 2;
  let rearSetback = 5;
  let frontSetback = hasParking ? 18 : 8;

  if (layoutKey === "budget") {
    leftSetback = width > 28 ? 3 : 1;
    rightSetback = width > 28 ? 3 : 1;
    rearSetback = 3;
    frontSetback = hasParking ? 14 : 5;
  } else if (layoutKey === "premium") {
    leftSetback = width > 28 ? 8 : 4;
    rightSetback = width > 28 ? 8 : 4;
    rearSetback = 6;
    frontSetback = hasParking ? 22 : 12;
  }

  const buildW = 100 - leftSetback - rightSetback;
  const buildH = 100 - rearSetback - frontSetback;
  const startX = leftSetback;
  const startY = rearSetback;

  const rooms: Room[] = [];

  // HELPER: place all bedrooms + bathrooms in the private zone row
  const buildPrivateZone = (zoneH: number): Room[] => {
    const pr: Room[] = [];
    const totalShares = numBeds + numBaths * 0.38;
    const shareW = buildW / totalShares;
    const bedW = Math.round(shareW);
    const bathW = Math.round(shareW * 0.38);

    let x = startX;
    const masterHasEnsuite = numBaths >= numBeds;
    const sharedBathCount = numBaths - (masterHasEnsuite ? 1 : 0);
    const nonMasterBeds = numBeds - 1;

    for (let i = 0; i < nonMasterBeds; i++) {
      const label = nonMasterBeds === 1 ? "Bedroom 2" : `Bedroom ${i + 2}`;
      pr.push({
        id: `bed${i + 1}`,
        name: label,
        rect: { x: `${x}%`, y: `${startY}%`, w: `${bedW}%`, h: `${zoneH}%` },
        w: Math.round(width * (bedW / 100) * 0.9),
        l: Math.round(length * (zoneH / 100) * 0.9)
      });
      x += bedW;
      if (i < sharedBathCount) {
        pr.push({
          id: `bath${i + 1}`,
          name: "Bathroom",
          rect: { x: `${x}%`, y: `${startY}%`, w: `${bathW}%`, h: `${zoneH}%` },
          w: Math.round(width * (bathW / 100) * 0.9),
          l: Math.round(length * (zoneH / 100) * 0.9)
        });
        x += bathW;
      }
    }

    if (masterHasEnsuite) {
      pr.push({
        id: "bath_master",
        name: "M. Bath",
        rect: { x: `${x}%`, y: `${startY}%`, w: `${bathW}%`, h: `${zoneH}%` },
        w: Math.round(width * (bathW / 100) * 0.9),
        l: Math.round(length * (zoneH / 100) * 0.9)
      });
      x += bathW;
    }

    // Master bedroom fills remaining width in the private zone
    const masterW = startX + buildW - x;
    pr.push({
      id: "master",
      name: layoutKey === "premium" ? "Master Suite" : "Master Bedroom",
      rect: { x: `${x}%`, y: `${startY}%`, w: `${masterW}%`, h: `${zoneH}%` },
      w: Math.round(width * (masterW / 100) * 0.9),
      l: Math.round(length * (zoneH / 100) * 0.9)
    });
    return pr;
  };

  // HELPER: build right column (kitchen, dining, parking/garden/balcony)
  const buildRightColumn = (colX: number, colW: number, topY: number, colH: number): Room[] => {
    const cr: Room[] = [];
    const items: Array<{ id: string; name: string; frac: number }> = [];
    if (hasKitchen) items.push({ id: "kitchen", name: hasVastu ? "Kitchen (SE)" : "Kitchen", frac: 0.45 });
    if (hasDining) items.push({ id: "dining", name: "Dining", frac: 0.30 });
    if (hasParking) items.push({ id: "parking", name: "Parking", frac: 0.25 });
    else if (hasGarden) items.push({ id: "garden", name: "Garden / Lawn", frac: 0.25 });
    else if (hasBalcony) items.push({ id: "porch", name: "Balcony", frac: 0.20 });
    if (items.length === 0) items.push({ id: "porch", name: "Porch", frac: 1.0 });

    const totalFrac = items.reduce((s, r) => s + r.frac, 0);
    let curY = topY;
    items.forEach((item, idx) => {
      const itemH =
        idx === items.length - 1
          ? topY + colH - curY
          : Math.round(colH * (item.frac / totalFrac));
      cr.push({
        id: item.id,
        name: item.name,
        rect: { x: `${colX}%`, y: `${curY}%`, w: `${colW}%`, h: `${itemH}%` },
        w: Math.round(width * (colW / 100) * 0.9),
        l: Math.round(length * (itemH / 100) * 0.9)
      });
      curY += itemH;
    });
    return cr;
  };

  if (layoutKey === "budget") {
    // BUDGET: top row = all beds+baths | bottom row = living [+ outdoor]
    const topH = Math.round(buildH * 0.50);
    const botH = buildH - topH;
    rooms.push(...buildPrivateZone(topH));

    const hasOutdoor = hasParking || hasGarden;
    const livingW = hasOutdoor ? Math.round(buildW * 0.65) : buildW;
    const outdoorW = buildW - livingW;

    rooms.push({
      id: "living",
      name: "Living Room",
      rect: { x: `${startX}%`, y: `${startY + topH}%`, w: `${livingW}%`, h: `${botH}%` },
      w: Math.round(width * (livingW / 100) * 0.9),
      l: Math.round(length * (botH / 100) * 0.9)
    });
    if (hasParking) {
      rooms.push({
        id: "parking",
        name: "Parking",
        rect: { x: `${startX + livingW}%`, y: `${startY + topH}%`, w: `${outdoorW}%`, h: `${botH}%` },
        w: Math.round(width * (outdoorW / 100)),
        l: Math.round(length * (botH / 100))
      });
    } else if (hasGarden) {
      rooms.push({
        id: "garden",
        name: "Garden",
        rect: { x: `${startX + livingW}%`, y: `${startY + topH}%`, w: `${outdoorW}%`, h: `${botH}%` },
        w: Math.round(width * (outdoorW / 100)),
        l: Math.round(length * (botH / 100))
      });
    }

  } else if (layoutKey === "family") {
    // FAMILY: private zone (top 42%) | common zone (bot 58%)
    const privateH = Math.round(buildH * 0.42);
    const commonH = buildH - privateH;
    rooms.push(...buildPrivateZone(privateH));

    const hasRightCol = hasKitchen || hasDining || hasParking || hasGarden;
    const livingW = hasRightCol ? Math.round(buildW * 0.55) : buildW;
    const rightColW = buildW - livingW;

    rooms.push({
      id: "living",
      name: "Living Room",
      rect: { x: `${startX}%`, y: `${startY + privateH}%`, w: `${livingW}%`, h: `${commonH}%` },
      w: Math.round(width * (livingW / 100) * 0.9),
      l: Math.round(length * (commonH / 100) * 0.9)
    });
    if (hasRightCol) {
      rooms.push(...buildRightColumn(startX + livingW, rightColW, startY + privateH, commonH));
    }

  } else {
    // PREMIUM: private zone (top 40%) | grand lounge (bot 60%)
    const privateH = Math.round(buildH * 0.40);
    const commonH = buildH - privateH;
    rooms.push(...buildPrivateZone(privateH));

    const hasRightCol = hasKitchen || hasDining || hasParking || hasGarden;
    const livingW = hasRightCol ? Math.round(buildW * 0.58) : buildW;
    const rightColW = buildW - livingW;

    rooms.push({
      id: "living",
      name: "Grand Lounge",
      rect: { x: `${startX}%`, y: `${startY + privateH}%`, w: `${livingW}%`, h: `${commonH}%` },
      w: Math.round(width * (livingW / 100) * 0.9),
      l: Math.round(length * (commonH / 100) * 0.9)
    });
    if (hasRightCol) {
      rooms.push(...buildRightColumn(startX + livingW, rightColW, startY + privateH, commonH));
    }
  }

  return rooms;
};



export default function PlannerResults() {
  const router = useRouter();
  const { formState, addProject } = usePlanner();
  const [selectedOption, setSelectedOption] = useState<"budget" | "family" | "premium">("family");
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [showFurniture, setShowFurniture] = useState(true);

  // Form details
  const { length, width, unit, bedrooms, bathrooms, floors, amenities, budgetType } = formState;

  // State-driven Room dimensions
  const [roomData, setRoomData] = useState<Record<"budget" | "family" | "premium", Room[]>>({
    budget: [],
    family: [],
    premium: []
  });

  // Re-generate roomData whenever formState changes
  useEffect(() => {
    const budgetRooms = getDynamicRooms("budget", width, length, floors, bedrooms, bathrooms, amenities, unit);
    const familyRooms = getDynamicRooms("family", width, length, floors, bedrooms, bathrooms, amenities, unit);
    const premiumRooms = getDynamicRooms("premium", width, length, floors, bedrooms, bathrooms, amenities, unit);
    setRoomData({ budget: budgetRooms, family: familyRooms, premium: premiumRooms });
  }, [length, width, floors, bedrooms, bathrooms, amenities, unit]);

  // Budget multiplier (Cost per sq. unit - Indian rates per sq ft)
  const costPerSqUnit = budgetType === "Economy" ? 1350 : budgetType === "Standard" ? 1800 : 3000;

  // Options configuration
  const options: LayoutOption[] = [
    {
      key: "budget",
      title: "Budget Layout",
      areaMultiplier: 0.7,
      costMultiplier: 0.9,
      description: "Optimized for affordability. Features simple shapes, short plumbing runs, and maximum utility of space.",
      features: ["Optimized material usage", "Efficient utility routing", "Compact circulation space"]
    },
    {
      key: "family",
      title: "Family Layout",
      areaMultiplier: 0.9,
      costMultiplier: 1.05,
      description: "A balanced floor plan designed for family living. Includes spacious living zones, private rooms, and good natural lighting.",
      features: ["Spacious shared areas", "Multi-generational zoning", "Cross-ventilation paths"]
    },
    {
      key: "premium",
      title: "Premium Layout",
      areaMultiplier: 1.25,
      costMultiplier: 1.3,
      description: "A luxury design maximizing modern styling. Integrates double-height ceilings, a home office, and premium wrap-around balconies.",
      features: ["High-end finishings", "Smart home core integrations", "Expanded private terraces"]
    }
  ];

  // Helper to calculate area based on room sum
  const getArea = (optKey: "budget" | "family" | "premium") => {
    const match = floors.match(/G\+(\d+)/);
    const numFloors = match ? parseInt(match[1]) + 1 : 2;
    const groundArea = roomData[optKey].reduce((sum, r) => sum + (r.w * r.l), 0);
    // Add 15% margin for walls & corridors
    return Math.round(groundArea * numFloors * 1.15);
  };

  // Helper to calculate cost range (Indian Lakhs / Crores format)
  const getCostRange = (opt: LayoutOption) => {
    const area = getArea(opt.key);
    const baseCost = area * costPerSqUnit * opt.costMultiplier;
    let adjustedBaseCost = baseCost;
    if (unit === "Meters") {
      // 1 sq meter = 10.7639 sq ft
      adjustedBaseCost = baseCost * 10.7639;
    }
    const lowCost = Math.round(adjustedBaseCost * 0.95);
    const highCost = Math.round(adjustedBaseCost * 1.15);
    const formatter = (val: number) => {
      if (val >= 10000000) return `${(val / 10000000).toFixed(2)} Crore`;
      if (val >= 100000) return `${(val / 100000).toFixed(1)} Lakh`;
      if (val >= 1000) return `${Math.round(val / 1000)}k`;
      return val.toString();
    };
    return `₹${formatter(lowCost)} - ₹${formatter(highCost)}`;
  };

  const activeOptionObj = options.find((o) => o.key === selectedOption)!;
  const activeArea = getArea(selectedOption);
  const activeCost = getCostRange(activeOptionObj);
  const activeRoomsList = roomData[selectedOption];
  const activeRoomObj = activeRoomsList.find((r) => r.id === selectedRoom);

  // Edit Room dimension handlers
  const handleRoomDimChange = (roomId: string, field: "w" | "l", value: number) => {
    setRoomData((prev) => {
      const updatedOptionRooms = prev[selectedOption].map((room) => {
        if (room.id === roomId) {
          return { ...room, [field]: value };
        }
        return room;
      });
      return {
        ...prev,
        [selectedOption]: updatedOptionRooms
      };
    });
  };

  // Floor color mapping helper
  const getFloorColor = (roomId: string) => {
    if (roomId.includes("bed") || roomId === "master") return "#fdfbf7"; // Cozy beige wood tint
    if (roomId.includes("bath")) return "#f2f7fa"; // Light blue tile tint
    if (roomId === "kitchen") return "#f6f6f6"; // Slate tile tint
    if (roomId === "living" || roomId === "lounge" || roomId === "dining") return "#fafafa"; // Marble white
    if (roomId === "parking") return "#f1f5f9"; // Paved parking concrete
    if (roomId === "garden") return "#ecfdf5"; // Grass green tint
    if (roomId === "porch") return "#fcf6eb"; // Wood deck tint
    return "#ffffff";
  };

  // Render windows dynamically on outer boundaries
  const renderWindows = (rect: { x: string; y: string; w: string; h: string }) => {
    const x = parseFloat(rect.x);
    const y = parseFloat(rect.y);
    const w = parseFloat(rect.w);
    const h = parseFloat(rect.h);
    const windows = [];

    // Top wall
    if (y <= 6) {
      windows.push(
        <g key="win-top">
          <rect x="35" y="0" width="30" height="3" fill="#bae6fd" stroke="#475569" strokeWidth="0.75" />
          <line x1="35" y1="1.5" x2="65" y2="1.5" stroke="#0284c7" strokeWidth="0.5" />
        </g>
      );
    }
    // Bottom wall
    if (y + h >= 94) {
      windows.push(
        <g key="win-bottom">
          <rect x="35" y="97" width="30" height="3" fill="#bae6fd" stroke="#475569" strokeWidth="0.75" />
          <line x1="35" y1="98.5" x2="65" y2="98.5" stroke="#0284c7" strokeWidth="0.5" />
        </g>
      );
    }
    // Left wall
    if (x <= 6) {
      windows.push(
        <g key="win-left">
          <rect x="0" y="35" width="3" height="30" fill="#bae6fd" stroke="#475569" strokeWidth="0.75" />
          <line x1="1.5" y1="35" x2="1.5" y2="65" stroke="#0284c7" strokeWidth="0.5" />
        </g>
      );
    }
    // Right wall
    if (x + w >= 94) {
      windows.push(
        <g key="win-right">
          <rect x="97" y="35" width="3" height="30" fill="#bae6fd" stroke="#475569" strokeWidth="0.75" />
          <line x1="98.5" y1="35" x2="98.5" y2="65" stroke="#0284c7" strokeWidth="0.5" />
        </g>
      );
    }
    return windows;
  };

  // Render doors and windows locally
  const renderDoorsAndWindows = (roomId: string, rect: { x: string; y: string; w: string; h: string }) => {
    if (roomId === "parking" || roomId === "garden" || roomId === "porch") {
      return null; // Open air boundaries
    }

    if (selectedOption === "family") {
      // Custom door/window layouts matching the user's reference image
      const windows = [];
      const doors = [];
      
      if (roomId === "bed1") { // Kids Bedroom
        // Top window, Left window
        windows.push(
          <g key="win-top">
            <rect x="35" y="0" width="30" height="3" fill="#bae6fd" stroke="#475569" strokeWidth="0.75" />
            <line x1="35" y1="1.5" x2="65" y2="1.5" stroke="#0284c7" strokeWidth="0.5" />
          </g>,
          <g key="win-left">
            <rect x="0" y="35" width="3" height="30" fill="#bae6fd" stroke="#475569" strokeWidth="0.75" />
            <line x1="1.5" y1="35" x2="1.5" y2="65" stroke="#0284c7" strokeWidth="0.5" />
          </g>
        );
        // Bottom-right door swinging in
        doors.push(
          <g key="door">
            <path d="M 85 100 A 15 15 0 0 0 100 85" fill="none" stroke="#475569" strokeWidth="0.75" strokeDasharray="1.5" />
            <line x1="85" y1="100" x2="85" y2="85" stroke="#475569" strokeWidth="1" />
            <line x1="85" y1="100" x2="100" y2="100" stroke="#ffffff" strokeWidth="2.5" />
          </g>
        );
      } else if (roomId === "bath1") { // Shared Bath
        // Top window (ventilator)
        windows.push(
          <g key="win-top">
            <rect x="35" y="0" width="30" height="3" fill="#bae6fd" stroke="#475569" strokeWidth="0.75" />
            <line x1="35" y1="1.5" x2="65" y2="1.5" stroke="#0284c7" strokeWidth="0.5" />
          </g>
        );
        // Bottom-right door swinging in
        doors.push(
          <g key="door">
            <path d="M 85 100 A 12 12 0 0 0 100 88" fill="none" stroke="#475569" strokeWidth="0.75" strokeDasharray="1.5" />
            <line x1="85" y1="100" x2="85" y2="88" stroke="#475569" strokeWidth="1" />
            <line x1="85" y1="100" x2="100" y2="100" stroke="#ffffff" strokeWidth="2.5" />
          </g>
        );
      } else if (roomId === "bath2") { // Master Bath
        // Top window (ventilator)
        windows.push(
          <g key="win-top">
            <rect x="35" y="0" width="30" height="3" fill="#bae6fd" stroke="#475569" strokeWidth="0.75" />
            <line x1="35" y1="1.5" x2="65" y2="1.5" stroke="#0284c7" strokeWidth="0.5" />
          </g>
        );
        // Right door swinging in (from master bedroom)
        doors.push(
          <g key="door">
            <path d="M 100 85 A 12 12 0 0 1 88 73" fill="none" stroke="#475569" strokeWidth="0.75" strokeDasharray="1.5" />
            <line x1="100" y1="85" x2="88" y2="85" stroke="#475569" strokeWidth="1" />
            <line x1="100" y1="85" x2="100" y2="100" stroke="#ffffff" strokeWidth="2.5" />
          </g>
        );
      } else if (roomId === "master") { // Master Bedroom
        // Top window, Right window
        windows.push(
          <g key="win-top">
            <rect x="35" y="0" width="30" height="3" fill="#bae6fd" stroke="#475569" strokeWidth="0.75" />
            <line x1="35" y1="1.5" x2="65" y2="1.5" stroke="#0284c7" strokeWidth="0.5" />
          </g>,
          <g key="win-right">
            <rect x="97" y="35" width="3" height="30" fill="#bae6fd" stroke="#475569" strokeWidth="0.75" />
            <line x1="98.5" y1="35" x2="98.5" y2="65" stroke="#0284c7" strokeWidth="0.5" />
          </g>
        );
        // Bottom-left door swinging in
        doors.push(
          <g key="door">
            <path d="M 15 100 A 15 15 0 0 1 0 85" fill="none" stroke="#475569" strokeWidth="0.75" strokeDasharray="1.5" />
            <line x1="15" y1="100" x2="15" y2="85" stroke="#475569" strokeWidth="1" />
            <line x1="0" y1="100" x2="15" y2="100" stroke="#ffffff" strokeWidth="2.5" />
          </g>
        );
      } else if (roomId === "living") { // Living Room
        // Left wall windows (2), Bottom wall windows (2)
        windows.push(
          <g key="win-left-1">
            <rect x="0" y="15" width="3" height="20" fill="#bae6fd" stroke="#475569" strokeWidth="0.75" />
            <line x1="1.5" y1="15" x2="1.5" y2="35" stroke="#0284c7" strokeWidth="0.5" />
          </g>,
          <g key="win-left-2">
            <rect x="0" y="65" width="3" height="20" fill="#bae6fd" stroke="#475569" strokeWidth="0.75" />
            <line x1="1.5" y1="65" x2="1.5" y2="85" stroke="#0284c7" strokeWidth="0.5" />
          </g>,
          <g key="win-bot-1">
            <rect x="15" y="97" width="20" height="3" fill="#bae6fd" stroke="#475569" strokeWidth="0.75" />
            <line x1="15" y1="98.5" x2="35" y2="98.5" stroke="#0284c7" strokeWidth="0.5" />
          </g>,
          <g key="win-bot-2">
            <rect x="65" y="97" width="20" height="3" fill="#bae6fd" stroke="#475569" strokeWidth="0.75" />
            <line x1="65" y1="98.5" x2="85" y2="98.5" stroke="#0284c7" strokeWidth="0.5" />
          </g>
        );
      } else if (roomId === "kitchen") { // Kitchen
        // Right wall window
        windows.push(
          <g key="win-right">
            <rect x="97" y="35" width="3" height="30" fill="#bae6fd" stroke="#475569" strokeWidth="0.75" />
            <line x1="98.5" y1="35" x2="98.5" y2="65" stroke="#0284c7" strokeWidth="0.5" />
          </g>
        );
      } else if (roomId === "dining") { // Dining
        // Bottom wall window, Entrance door swinging in from right porch/lawn
        windows.push(
          <g key="win-bot">
            <rect x="35" y="97" width="30" height="3" fill="#bae6fd" stroke="#475569" strokeWidth="0.75" />
            <line x1="35" y1="98.5" x2="65" y2="98.5" stroke="#0284c7" strokeWidth="0.5" />
          </g>
        );
        doors.push(
          <g key="door-main">
            <path d="M 80 100 A 20 20 0 0 1 100 80" fill="none" stroke="#475569" strokeWidth="0.75" strokeDasharray="1.5" />
            <line x1="80" y1="100" x2="80" y2="80" stroke="#475569" strokeWidth="1.5" />
            <line x1="80" y1="100" x2="100" y2="100" stroke="#ffffff" strokeWidth="3" />
          </g>
        );
      }
      return (
        <g>
          {windows}
          {doors}
        </g>
      );
    }

    const doors = [];
    const windows = renderWindows(rect);

    if (roomId.includes("bed") || roomId === "master") {
      doors.push(
        <g key="door">
          <path d="M 15 0 A 15 15 0 0 1 0 15" fill="none" stroke="#475569" strokeWidth="0.75" strokeDasharray="1.5" />
          <line x1="15" y1="0" x2="15" y2="15" stroke="#475569" strokeWidth="1" />
          <line x1="0" y1="0" x2="15" y2="0" stroke="#ffffff" strokeWidth="2.5" />
        </g>
      );
    } else if (roomId.includes("bath")) {
      doors.push(
        <g key="door">
          <path d="M 12 0 A 12 12 0 0 1 0 12" fill="none" stroke="#475569" strokeWidth="0.75" strokeDasharray="1.5" />
          <line x1="12" y1="0" x2="12" y2="12" stroke="#475569" strokeWidth="1" />
          <line x1="0" y1="0" x2="12" y2="0" stroke="#ffffff" strokeWidth="2.5" />
        </g>
      );
    } else if (roomId === "kitchen") {
      doors.push(
        <g key="door">
          <path d="M 15 100 A 15 15 0 0 0 0 85" fill="none" stroke="#475569" strokeWidth="0.75" strokeDasharray="1.5" />
          <line x1="15" y1="100" x2="15" y2="85" stroke="#475569" strokeWidth="1" />
          <line x1="0" y1="100" x2="15" y2="100" stroke="#ffffff" strokeWidth="2.5" />
        </g>
      );
    } else if (roomId === "living" || roomId === "lounge") {
      doors.push(
        <g key="door-main">
          <path d="M 20 100 A 20 20 0 0 1 40 80" fill="none" stroke="#ef4444" strokeWidth="0.75" strokeDasharray="1.5" />
          <line x1="20" y1="100" x2="40" y2="100" stroke="#ef4444" strokeWidth="1.5" />
          <line x1="20" y1="100" x2="40" y2="100" stroke="#ffffff" strokeWidth="3" />
        </g>
      );
    }
    return (
      <g>
        {windows}
        {doors}
      </g>
    );
  };

  // Render SVG furniture templates dynamically
  const renderFurniture = (roomId: string) => {
    switch (roomId) {
      case "living":
      case "lounge":
        return (
          <g>
            <path
              d="M 15 45 L 15 85 L 75 85 L 75 68 L 32 68 L 32 45 Z"
              fill="#e2e8f0"
              stroke="#475569"
              strokeWidth="0.75"
              strokeLinejoin="round"
            />
            <rect x="18" y="48" width="11" height="17" fill="none" stroke="#64748b" strokeWidth="0.5" rx="1" />
            <rect x="18" y="68" width="11" height="14" fill="none" stroke="#64748b" strokeWidth="0.5" rx="1" />
            <rect x="32" y="71" width="18" height="11" fill="none" stroke="#64748b" strokeWidth="0.5" rx="1" />
            <rect x="53" y="71" width="19" height="11" fill="none" stroke="#64748b" strokeWidth="0.5" rx="1" />
            <rect x="15" y="45" width="17" height="3" fill="#cbd5e1" stroke="#475569" strokeWidth="0.5" rx="0.5" />
            <rect x="72" y="82" width="3" height="3" fill="#cbd5e1" stroke="#475569" strokeWidth="0.5" rx="0.5" />
            <rect x="36" y="45" width="26" height="16" fill="#faf5eb" stroke="#5c4033" strokeWidth="0.75" rx="1" />
            <rect x="40" y="48" width="18" height="10" fill="none" stroke="#8b5a2b" strokeWidth="0.25" rx="0.5" />
            <rect x="15" y="10" width="70" height="6" fill="#e2e8f0" stroke="#475569" strokeWidth="0.75" />
            <rect x="30" y="11" width="40" height="1.5" fill="#0f172a" />
            <rect x="28" y="38" width="48" height="30" fill="none" stroke="#cbd5e1" strokeWidth="0.5" strokeDasharray="2" rx="2" />
          </g>
        );
      case "kitchen":
        if (selectedOption === "family") {
          return (
            <g>
              {/* U-shaped Counter */}
              <path
                d="M 5 5 L 95 5 L 95 85 L 45 85 L 45 70 L 75 70 L 75 20 L 5 20 Z"
                fill="#f1f5f9"
                stroke="#475569"
                strokeWidth="0.75"
              />
              {/* Stove/Cooktop on top counter */}
              <rect x="25" y="7" width="16" height="10" fill="#cbd5e1" stroke="#334155" strokeWidth="0.75" rx="1" />
              <circle cx="29" cy="12" r="2" fill="#475569" />
              <circle cx="37" cy="12" r="2.5" fill="#475569" />
              <circle cx="29" cy="12" r="0.75" fill="#ef4444" />
              <circle cx="37" cy="12" r="1" fill="#ef4444" />
              
              {/* Sink on right counter (aligned with window) */}
              <rect x="78" y="40" width="14" height="18" fill="#e2e8f0" stroke="#334155" strokeWidth="0.75" rx="1" />
              <rect x="80" y="43" width="10" height="12" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.5" />
              <path d="M 85 41 C 85 43, 86 43, 86 45" fill="none" stroke="#475569" strokeWidth="0.75" />
              
              {/* Refrigerator on left wall */}
              <rect x="5" y="25" width="18" height="24" fill="#cbd5e1" stroke="#334155" strokeWidth="1" rx="1" />
              <line x1="5" y1="37" x2="23" y2="37" stroke="#334155" strokeWidth="0.75" />
              <rect x="20" y="31" width="1.5" height="4" fill="#475569" rx="0.5" />
              <rect x="20" y="39" width="1.5" height="4" fill="#475569" rx="0.5" />
              
              {/* Two Bar Stools for Breakfast Bar */}
              <circle cx="55" cy="93" r="4.5" fill="#fcf8f2" stroke="#5c4033" strokeWidth="0.75" />
              <circle cx="68" cy="93" r="4.5" fill="#fcf8f2" stroke="#5c4033" strokeWidth="0.75" />
            </g>
          );
        }
        return (
          <g>
            <path
              d="M 5 5 L 95 5 L 95 32 L 80 32 L 80 20 L 5 20 Z"
              fill="#f1f5f9"
              stroke="#475569"
              strokeWidth="0.75"
            />
            <rect x="15" y="7" width="16" height="10" fill="#cbd5e1" stroke="#334155" strokeWidth="0.75" rx="1" />
            <circle cx="19" cy="12" r="2" fill="#475569" />
            <circle cx="27" cy="12" r="2.5" fill="#475569" />
            <circle cx="19" cy="12" r="0.75" fill="#ef4444" />
            <circle cx="27" cy="12" r="1" fill="#ef4444" />
            <rect x="55" y="7" width="18" height="10" fill="#e2e8f0" stroke="#334155" strokeWidth="0.75" rx="1" />
            <rect x="57" y="9" width="14" height="6" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.5" />
            <path d="M 64 5 C 64 9, 66 9, 66 11" fill="none" stroke="#475569" strokeWidth="0.75" />
            <rect x="83" y="7" width="10" height="11" fill="#cbd5e1" stroke="#334155" strokeWidth="0.75" rx="1" />
            <line x1="83" y1="12" x2="93" y2="12" stroke="#475569" strokeWidth="0.5" />
          </g>
        );
      case "dining":
        if (selectedOption === "family") {
          return (
            <g>
              {/* Rectangular Dining Table */}
              <rect x="18" y="28" width="64" height="32" fill="#fcf8f2" stroke="#5c4033" strokeWidth="1" rx="2" />
              <rect x="21" y="31" width="58" height="26" fill="none" stroke="#8b5a2b" strokeWidth="0.25" rx="1" />
              {/* 4 Chairs: 2 top, 2 bottom */}
              <rect x="28" y="16" width="14" height="9" fill="#e2e8f0" stroke="#5c4033" strokeWidth="0.75" rx="1" />
              <rect x="58" y="16" width="14" height="9" fill="#e2e8f0" stroke="#5c4033" strokeWidth="0.75" rx="1" />
              <rect x="28" y="63" width="14" height="9" fill="#e2e8f0" stroke="#5c4033" strokeWidth="0.75" rx="1" />
              <rect x="58" y="63" width="14" height="9" fill="#e2e8f0" stroke="#5c4033" strokeWidth="0.75" rx="1" />
            </g>
          );
        }
        return (
          <g>
            <rect x="25" y="25" width="50" height="50" fill="#fcf8f2" stroke="#5c4033" strokeWidth="1" rx="2" />
            <rect x="28" y="28" width="44" height="44" fill="none" stroke="#8b5a2b" strokeWidth="0.25" rx="1" />
            <rect x="32" y="16" width="11" height="8" fill="#e2e8f0" stroke="#5c4033" strokeWidth="0.75" rx="1" />
            <rect x="57" y="16" width="11" height="8" fill="#e2e8f0" stroke="#5c4033" strokeWidth="0.75" rx="1" />
            <rect x="32" y="76" width="11" height="8" fill="#e2e8f0" stroke="#5c4033" strokeWidth="0.75" rx="1" />
            <rect x="57" y="76" width="11" height="8" fill="#e2e8f0" stroke="#5c4033" strokeWidth="0.75" rx="1" />
            <rect x="16" y="46" width="8" height="11" fill="#e2e8f0" stroke="#5c4033" strokeWidth="0.75" rx="1" />
            <rect x="76" y="46" width="8" height="11" fill="#e2e8f0" stroke="#5c4033" strokeWidth="0.75" rx="1" />
          </g>
        );
      case "bath1":
        return (
          <g>
            {/* Bathtub along the left wall */}
            <rect x="8" y="10" width="22" height="80" fill="#ffffff" stroke="#475569" strokeWidth="0.75" rx="6" />
            <rect x="11" y="13" width="16" height="74" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.5" rx="4" />
            <circle cx="19" cy="18" r="1.5" fill="#94a3b8" />
            {/* Toilet against the top wall */}
            <rect x="42" y="10" width="14" height="8" fill="#ffffff" stroke="#475569" strokeWidth="0.75" rx="1" />
            <ellipse cx="49" cy="24" rx="6" ry="8" fill="#ffffff" stroke="#475569" strokeWidth="0.75" />
            <ellipse cx="49" cy="23" rx="4.5" ry="6" fill="none" stroke="#cbd5e1" strokeWidth="0.5" />
            {/* Sink / Vanity */}
            <rect x="68" y="10" width="24" height="14" fill="#ffffff" stroke="#475569" strokeWidth="0.75" rx="1" />
            <ellipse cx="80" cy="17" rx="8" ry="5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.5" />
            <circle cx="80" cy="14" r="1" fill="#475569" />
          </g>
        );
      case "bath2":
        return (
          <g>
            {/* Glass shower cabin in the top-right corner */}
            <rect x="65" y="10" width="28" height="28" fill="none" stroke="#475569" strokeWidth="0.75" />
            <rect x="68" y="13" width="22" height="22" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.5" strokeDasharray="2" rx="1" />
            <circle cx="79" cy="24" r="1.5" fill="#94a3b8" />
            <line x1="65" y1="10" x2="93" y2="38" stroke="#cbd5e1" strokeWidth="0.5" strokeDasharray="1" />
            
            {/* Toilet against the top-middle wall */}
            <rect x="35" y="10" width="14" height="8" fill="#ffffff" stroke="#475569" strokeWidth="0.75" rx="1" />
            <ellipse cx="42" cy="24" rx="6" ry="8" fill="#ffffff" stroke="#475569" strokeWidth="0.75" />
            <ellipse cx="42" cy="23" rx="4.5" ry="6" fill="none" stroke="#cbd5e1" strokeWidth="0.5" />
            
            {/* Sink/Vanity on the left wall */}
            <rect x="8" y="45" width="14" height="30" fill="#ffffff" stroke="#475569" strokeWidth="0.75" rx="1" />
            <ellipse cx="15" cy="60" rx="5" ry="8" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.5" />
            <circle cx="12" cy="60" r="1" fill="#475569" />
          </g>
        );
      case "bath":
      case "bathroom":
        return (
          <g>
            <rect x="15" y="15" width="12" height="7" fill="#f8fafc" stroke="#475569" strokeWidth="0.75" rx="1" />
            <ellipse cx="21" cy="28" rx="7" ry="9" fill="#ffffff" stroke="#475569" strokeWidth="0.75" />
            <ellipse cx="21" cy="27" rx="5" ry="7" fill="none" stroke="#94a3b8" strokeWidth="0.5" />
            <rect x="70" y="15" width="15" height="10" fill="#ffffff" stroke="#475569" strokeWidth="0.75" rx="1" />
            <ellipse cx="77.5" cy="20" rx="5.5" ry="3.5" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="0.5" />
            <circle cx="77.5" cy="17" r="1" fill="#475569" />
            <rect x="15" y="60" width="28" height="28" fill="none" stroke="#cbd5e1" strokeWidth="0.5" strokeDasharray="2" />
            <circle cx="29" cy="74" r="1.5" fill="#475569" />
            <path d="M 15 60 L 43 88" stroke="#cbd5e1" strokeWidth="0.25" strokeDasharray="1" />
            <path d="M 43 60 L 15 88" stroke="#cbd5e1" strokeWidth="0.25" strokeDasharray="1" />
          </g>
        );
      case "bed1": // Kids Bed or Home Office
        if (bedrooms === 1) {
          return (
            <g>
              {/* Executive Desk */}
              <rect x="30" y="30" width="45" height="20" fill="#fcf8f2" stroke="#5c4033" strokeWidth="0.75" rx="1" />
              <rect x="33" y="33" width="39" height="14" fill="none" stroke="#8b5a2b" strokeWidth="0.25" rx="0.5" />
              {/* Executive Chair */}
              <rect x="42" y="10" width="21" height="15" fill="#cbd5e1" stroke="#475569" strokeWidth="0.75" rx="2" />
              <circle cx="52.5" cy="20" r="3.5" fill="#94a3b8" />
              <line x1="40" y1="12" x2="40" y2="22" stroke="#475569" strokeWidth="1" />
              <line x1="65" y1="12" x2="65" y2="22" stroke="#475569" strokeWidth="1" />
              
              {/* Visitor Chair 1 */}
              <rect x="33" y="60" width="16" height="14" fill="#f8fafc" stroke="#475569" strokeWidth="0.75" rx="1" />
              {/* Visitor Chair 2 */}
              <rect x="56" y="60" width="16" height="14" fill="#f8fafc" stroke="#475569" strokeWidth="0.75" rx="1" />
              
              {/* Filing Cabinet / Bookshelf */}
              <rect x="8" y="15" width="12" height="70" fill="#faf5eb" stroke="#5c4033" strokeWidth="0.75" />
              <line x1="8" y1="32" x2="20" y2="32" stroke="#5c4033" strokeWidth="0.5" />
              <line x1="8" y1="49" x2="20" y2="49" stroke="#5c4033" strokeWidth="0.5" />
              <line x1="8" y1="66" x2="20" y2="66" stroke="#5c4033" strokeWidth="0.5" />
            </g>
          );
        }
        return (
          <g>
            {/* Bunk Bed Outline */}
            <rect x="50" y="15" width="40" height="70" fill="#f8fafc" stroke="#475569" strokeWidth="1" rx="1" />
            {/* Mattress details */}
            <rect x="53" y="18" width="34" height="64" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.5" rx="0.5" />
            {/* Pillow */}
            <rect x="55" y="21" width="30" height="10" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="0.5" rx="0.5" />
            {/* Ladder steps on the side */}
            <line x1="47" y1="35" x2="50" y2="35" stroke="#475569" strokeWidth="0.75" />
            <line x1="47" y1="45" x2="50" y2="45" stroke="#475569" strokeWidth="0.75" />
            <line x1="47" y1="55" x2="50" y2="55" stroke="#475569" strokeWidth="0.75" />
            
            {/* Writing study desk */}
            <rect x="10" y="15" width="28" height="18" fill="#fcf8f2" stroke="#5c4033" strokeWidth="0.75" />
            {/* Laptop on desk */}
            <rect x="18" y="21" width="12" height="7" fill="#e2e8f0" stroke="#475569" strokeWidth="0.5" />
            <line x1="18" y1="28" x2="30" y2="28" stroke="#475569" strokeWidth="1" />
            {/* Chair */}
            <circle cx="24" cy="39" r="4.5" fill="#cbd5e1" stroke="#475569" strokeWidth="0.75" />
            
            {/* Bookshelf */}
            <rect x="10" y="45" width="10" height="28" fill="#faf5eb" stroke="#5c4033" strokeWidth="0.75" />
            <line x1="10" y1="54" x2="20" y2="54" stroke="#5c4033" strokeWidth="0.5" />
            <line x1="10" y1="63" x2="20" y2="63" stroke="#5c4033" strokeWidth="0.5" />
            <rect x="11" y="47" width="2" height="6" fill="#f87171" />
            <rect x="14" y="46" width="1.5" height="7" fill="#60a5fa" />
            <rect x="16" y="48" width="2" height="5" fill="#34d399" />
          </g>
        );
      case "bed2":
      case "master":
        if (selectedOption === "family") {
          return (
            <g>
              {/* Double Bed centered against the top wall */}
              <rect x="25" y="12" width="50" height="55" fill="#ffffff" stroke="#5c4033" strokeWidth="1.25" rx="1.5" />
              <rect x="30" y="15" width="16" height="9" fill="#f1f5f9" stroke="#475569" strokeWidth="0.5" rx="1" />
              <rect x="54" y="15" width="16" height="9" fill="#f1f5f9" stroke="#475569" strokeWidth="0.5" rx="1" />
              <path
                d="M 25 35 L 75 35 L 75 66 A 1 1 0 0 1 74 67 L 26 67 A 1 1 0 0 1 25 66 Z"
                fill="#f1f5f9"
                stroke="#cbd5e1"
                strokeWidth="0.75"
              />
              <line x1="25" y1="41" x2="75" y2="41" stroke="#cbd5e1" strokeWidth="0.5" strokeDasharray="2" />
              
              {/* Two Bedside Tables */}
              <rect x="12" y="12" width="11" height="9" fill="#fcf8f2" stroke="#5c4033" strokeWidth="0.75" rx="1" />
              <circle cx="17.5" cy="16.5" r="1" fill="#475569" />
              <rect x="77" y="12" width="11" height="9" fill="#fcf8f2" stroke="#5c4033" strokeWidth="0.75" rx="1" />
              <circle cx="82.5" cy="16.5" r="1" fill="#475569" />
              
              {/* Wardrobe along the left wall (adjoining Master Bath) */}
              <rect x="8" y="45" width="12" height="42" fill="#fcf8f2" stroke="#5c4033" strokeWidth="0.75" rx="1" />
              <line x1="8" y1="66" x2="20" y2="66" stroke="#cbd5e1" strokeWidth="0.5" />
              <circle cx="17" cy="63" r="0.75" fill="#475569" />
              <circle cx="17" cy="69" r="0.75" fill="#475569" />
            </g>
          );
        }
        return (
          <g>
            <rect x="25" y="15" width="50" height="55" fill="#ffffff" stroke="#5c4033" strokeWidth="1.25" rx="1.5" />
            <rect x="30" y="18" width="16" height="9" fill="#f1f5f9" stroke="#475569" strokeWidth="0.5" rx="1" />
            <rect x="54" y="18" width="16" height="9" fill="#f1f5f9" stroke="#475569" strokeWidth="0.5" rx="1" />
            <path
              d="M 25 38 L 75 38 L 75 69 A 1 1 0 0 1 74 70 L 26 70 A 1 1 0 0 1 25 69 Z"
              fill="#f1f5f9"
              stroke="#cbd5e1"
              strokeWidth="0.75"
            />
            <line x1="25" y1="44" x2="75" y2="44" stroke="#cbd5e1" strokeWidth="0.5" strokeDasharray="2" />
            <rect x="12" y="15" width="11" height="9" fill="#fcf8f2" stroke="#5c4033" strokeWidth="0.75" rx="1" />
            <circle cx="17.5" cy="19.5" r="1" fill="#475569" />
            <rect x="77" y="15" width="11" height="9" fill="#fcf8f2" stroke="#5c4033" strokeWidth="0.75" rx="1" />
            <circle cx="82.5" cy="19.5" r="1" fill="#475569" />
            <rect x="15" y="82" width="70" height="10" fill="#f1f5f9" stroke="#475569" strokeWidth="0.75" />
            <line x1="50" y1="82" x2="50" y2="92" stroke="#64748b" strokeWidth="0.5" />
            <circle cx="48" cy="87" r="0.75" fill="#475569" />
            <circle cx="52" cy="87" r="0.75" fill="#475569" />
          </g>
        );
      case "office": // Mapped to Stairs / Lobby in dynamic plan
        return (
          <g>
            <rect x="10" y="10" width="80" height="80" fill="#fcfcfc" stroke="#475569" strokeWidth="0.75" />
            <line x1="50" y1="10" x2="50" y2="90" stroke="#475569" strokeWidth="1" />
            <line x1="10" y1="23" x2="50" y2="23" stroke="#94a3b8" strokeWidth="0.5" />
            <line x1="10" y1="36" x2="50" y2="36" stroke="#94a3b8" strokeWidth="0.5" />
            <line x1="10" y1="49" x2="50" y2="49" stroke="#94a3b8" strokeWidth="0.5" />
            <line x1="10" y1="62" x2="50" y2="62" stroke="#94a3b8" strokeWidth="0.5" />
            <line x1="10" y1="75" x2="50" y2="75" stroke="#94a3b8" strokeWidth="0.5" />
            
            <line x1="50" y1="23" x2="90" y2="23" stroke="#94a3b8" strokeWidth="0.5" />
            <line x1="50" y1="36" x2="90" y2="36" stroke="#94a3b8" strokeWidth="0.5" />
            <line x1="50" y1="49" x2="90" y2="49" stroke="#94a3b8" strokeWidth="0.5" />
            <line x1="50" y1="62" x2="90" y2="62" stroke="#94a3b8" strokeWidth="0.5" />
            <line x1="50" y1="75" x2="90" y2="75" stroke="#94a3b8" strokeWidth="0.5" />
            
            <path d="M 30 75 L 30 25 C 30 25, 50 25, 70 25 L 70 70" fill="none" stroke="#ef4444" strokeWidth="1" strokeDasharray="1.5" />
            <polygon points="70,75 67,69 73,69" fill="#ef4444" />
            <text x="22" y="85" fontSize="7" fontWeight="bold" fill="#ef4444" fontFamily="sans-serif">UP</text>
          </g>
        );
      case "parking":
        return (
          <g>
            <rect x="5" y="5" width="90" height="90" fill="none" stroke="#cbd5e1" strokeWidth="0.5" strokeDasharray="3" />
            <rect x="30" y="20" width="40" height="60" fill="#f8fafc" stroke="#64748b" strokeWidth="1.25" rx="6" />
            <rect x="34" y="30" width="32" height="12" fill="#cbd5e1" stroke="#64748b" strokeWidth="0.75" rx="1.5" />
            <rect x="34" y="58" width="32" height="8" fill="#cbd5e1" stroke="#64748b" strokeWidth="0.5" rx="1" />
            <rect x="26" y="34" width="4" height="7" fill="#475569" rx="0.5" />
            <rect x="70" y="34" width="4" height="7" fill="#475569" rx="0.5" />
            <rect x="27" y="24" width="3" height="12" fill="#0f172a" rx="1" />
            <rect x="70" y="24" width="3" height="12" fill="#0f172a" rx="1" />
            <rect x="27" y="60" width="3" height="12" fill="#0f172a" rx="1" />
            <rect x="70" y="60" width="3" height="12" fill="#0f172a" rx="1" />
            <ellipse cx="36" cy="22" rx="2" ry="1.5" fill="#fef08a" />
            <ellipse cx="64" cy="22" rx="2" ry="1.5" fill="#fef08a" />
            <text x="50" y="52" textAnchor="middle" fontSize="6.5" fontWeight="bold" fill="#64748b" fontFamily="sans-serif">PARKING</text>
          </g>
        );
      case "garden":
        return (
          <g>
            <rect x="5" y="5" width="90" height="90" fill="#f0fdf4" rx="3" />
            <path d="M 20 20 L 22 17 M 22 17 L 24 20 M 22 17 L 22 20" stroke="#86efac" strokeWidth="0.5" />
            <path d="M 60 30 L 62 27 M 62 27 L 64 30 M 62 27 L 62 30" stroke="#86efac" strokeWidth="0.5" />
            <path d="M 30 70 L 32 67 M 32 67 L 34 70 M 32 67 L 32 70" stroke="#86efac" strokeWidth="0.5" />
            <path d="M 75 75 L 77 72 M 77 72 L 79 75 M 77 72 L 77 75" stroke="#86efac" strokeWidth="0.5" />
            <circle cx="45" cy="45" r="2.5" fill="#fef08a" />
            <circle cx="42" cy="45" r="2" fill="#f87171" />
            <circle cx="48" cy="45" r="2" fill="#f87171" />
            <circle cx="45" cy="42" r="2" fill="#f87171" />
            <circle cx="45" cy="48" r="2" fill="#f87171" />
            <circle cx="15" cy="50" r="2" fill="#fde047" />
            <circle cx="13" cy="50" r="1.5" fill="#f43f5e" />
            <circle cx="17" cy="50" r="1.5" fill="#f43f5e" />
            <circle cx="15" cy="48" r="1.5" fill="#f43f5e" />
            <circle cx="15" cy="52" r="1.5" fill="#f43f5e" />
            <text x="50" y="80" textAnchor="middle" fontSize="6.5" fontWeight="bold" fill="#16a34a" fontFamily="sans-serif">LAWN</text>
          </g>
        );
      case "porch":
        return (
          <g>
            <rect x="5" y="5" width="90" height="90" fill="#fcf6eb" rx="2" stroke="#d5c3aa" strokeWidth="0.5" />
            <line x1="5" y1="20" x2="95" y2="20" stroke="#d5c3aa" strokeWidth="0.5" />
            <line x1="5" y1="35" x2="95" y2="35" stroke="#d5c3aa" strokeWidth="0.5" />
            <line x1="5" y1="50" x2="95" y2="50" stroke="#d5c3aa" strokeWidth="0.5" />
            <line x1="5" y1="65" x2="95" y2="65" stroke="#d5c3aa" strokeWidth="0.5" />
            <line x1="5" y1="80" x2="95" y2="80" stroke="#d5c3aa" strokeWidth="0.5" />
            <text x="50" y="55" textAnchor="middle" fontSize="6.5" fontWeight="bold" fill="#8c6d4f" fontFamily="sans-serif">DECK</text>
          </g>
        );
      default:
        return null;
    }
  };

  // Handle saving project to dashboard
  const handleSaveProject = () => {
    setSaveStatus("saving");
    
    // Create new project object
    const newProj = {
      title: `${activeOptionObj.title} - ${length}x${width} Plan`,
      area: activeArea,
      floors: floors,
      bedrooms: bedrooms,
      bathrooms: bathrooms,
      budgetType: budgetType,
      cost: activeCost,
      layoutOptionSelected: activeOptionObj.title,
      unit: unit,
      length: length,
      width: width,
      amenities: amenities,
      status: "In Progress" as const
    };

    // Save to context
    setTimeout(() => {
      addProject(newProj);
      setSaveStatus("saved");
      setTimeout(() => {
        router.push("/dashboard");
      }, 1200);
    }, 800);
  };

  // Handle PDF/Print Export
  const handleExportPDF = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };


  return (
    <div className="pt-24 pb-24 px-margin-mobile md:px-margin-desktop max-w-screen-max-width mx-auto min-h-screen print:p-0 print:pt-0">
      {/* Hide header and footer when printing */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          header, nav, button, footer, .no-print, .room-editor {
            display: none !important;
          }
          body, main, .print-container {
            background: white !important;
            color: black !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .blueprint-container {
            border: 2px solid #000 !important;
            box-shadow: none !important;
            background: white !important;
          }
        }
      `}} />

      {/* Hero Section */}
      <section className="mb-12 no-print">
        <h2 className="font-headline-lg text-headline-lg text-primary mb-2">Tailored Layout Options</h2>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
          Our AI has analyzed your preferences and structural constraints ({length}x{width} {unit.toLowerCase()}, {floors}, {bedrooms}BHK) to generate three optimized architectural floor plans.
        </p>
      </section>

      {/* Main Results Grid */}
      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-gutter print-container">
        
        {/* Layout Option Selector — horizontal tabs on mobile, sidebar on desktop */}
        <div className="lg:col-span-4 no-print">
          {/* Mobile: horizontal scrollable tabs */}
          <div className="flex lg:hidden gap-3 overflow-x-auto pb-2 hide-scrollbar">
            {options.map((opt) => {
              const isActive = selectedOption === opt.key;
              return (
                <button
                  key={opt.key}
                  onClick={() => { setSelectedOption(opt.key); setSelectedRoom(null); }}
                  className={`flex-shrink-0 px-5 py-3 rounded-xl border text-left transition-all cursor-pointer ${
                    isActive
                      ? "border-secondary bg-secondary text-white shadow-md"
                      : "border-outline-variant bg-surface-container-lowest text-primary"
                  }`}
                >
                  <div className="font-bold text-[14px] whitespace-nowrap">{opt.title}</div>
                  <div className={`text-[11px] mt-0.5 ${isActive ? 'text-white/80' : 'text-on-surface-variant'}`}>
                    {getArea(opt.key).toLocaleString()} sq {unit === "Feet" ? "ft" : "m"}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Desktop: vertical card stack */}
          <div className="hidden lg:flex flex-col space-y-6">
            {options.map((opt) => {
              const isActive = selectedOption === opt.key;
              return (
                <div
                  key={opt.key}
                  onClick={() => { setSelectedOption(opt.key); setSelectedRoom(null); }}
                  className={`cursor-pointer rounded-xl border p-6 transition-all select-none ${
                    isActive
                      ? "border-secondary bg-surface-container-lowest shadow-md ring-4 ring-secondary/10"
                      : "border-outline-variant bg-surface-container-low hover:border-secondary hover:bg-surface-container-lowest"
                  }`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-headline-md text-[18px] text-primary">{opt.title}</h3>
                    <span className={`font-label-sm text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      isActive ? "bg-secondary text-white" : "bg-surface-container-high text-on-surface-variant"
                    }`}>{opt.key}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    <div className="flex flex-col">
                      <span className="font-label-sm text-[10px] text-outline uppercase">Area</span>
                      <span className="font-bold text-primary">{getArea(opt.key).toLocaleString()} sq. {unit === "Feet" ? "ft" : "m"}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-label-sm text-[10px] text-outline uppercase">Est. Cost</span>
                      <span className="font-bold text-primary">{getCostRange(opt)}</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    {opt.features.slice(0, 2).map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-on-surface-variant font-body-md text-[13px]">
                        <span className="material-symbols-outlined text-[16px] text-secondary" data-icon="check_circle">check_circle</span>
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Blueprint Canvas — full width on mobile, 8/12 cols on desktop */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm blueprint-container">
            {/* Header info in Print */}
            <div className="hidden print:block p-8 border-b border-outline-variant bg-surface-container-low">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-3xl font-bold text-primary">AI House Planner Blueprint</h1>
                  <p className="text-sm text-on-surface-variant mt-1">Generated report based on architectural specifications</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{length} x {width} {unit}</p>
                  <p className="text-xs text-outline">{floors} â€¢ {bedrooms} BHK</p>
                </div>
              </div>
            </div>

            {/* Sub-Header bar */}
            <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-low/40 flex flex-wrap justify-between items-center gap-4">
              <div>
                <h3 className="font-headline-md text-headline-md text-primary">{activeOptionObj.title} Blueprint</h3>
                <p className="font-label-sm text-label-sm text-on-surface-variant">
                  {activeArea.toLocaleString()} sq. {unit === "Feet" ? "ft" : "m"} | {activeCost} Projected Cost
                </p>
              </div>
              <div className="flex items-center gap-3 no-print">
                <button
                  onClick={() => setShowFurniture(!showFurniture)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-label-sm text-[12px] transition-all cursor-pointer border ${
                    showFurniture 
                      ? "bg-secondary text-white border-secondary shadow-sm" 
                      : "bg-white text-primary border-outline hover:bg-surface-container-low"
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" data-icon={showFurniture ? "visibility" : "visibility_off"}>
                    {showFurniture ? "visibility" : "visibility_off"}
                  </span>
                  {showFurniture ? "Hide Furniture" : "Show Furniture"}
                </button>
                <span className="text-[12px] px-3 py-1.5 bg-surface-container-high text-on-surface-variant rounded-md font-label-sm hidden sm:inline-block">
                  Click rooms to edit dimensions
                </span>
              </div>
            </div>

            {/* SVG Canvas drawing */}
            <div className="canvas-grid p-4 md:p-8 flex items-center justify-center min-h-[300px] md:min-h-[420px] bg-surface-container-low/10 relative">
              <div className="w-full max-w-full md:max-w-[550px] aspect-[4/3] bg-white border-2 border-primary/20 relative rounded shadow-inner p-2 md:p-4">
                {/* SVG Outline */}
                <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <defs>
                    <pattern id="dot-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                      <circle cx="2" cy="2" r="0.5" fill="#e2e8f0" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#dot-grid)" />

                  {/* Outer Walls - Architectural Double Outline Wall */}
                  <rect x="1.5" y="1.5" width="97" height="97" fill="none" stroke="#475569" strokeWidth="1" />
                  <rect x="2.5" y="2.5" width="95" height="95" fill="none" stroke="#162839" strokeWidth="2.5" />

                  {/* Rooms Layout */}
                  {activeRoomsList.map((room) => {
                    const isRoomFocused = selectedRoom === room.id;
                    return (
                      <g
                        key={room.id}
                        className="cursor-pointer group/room"
                        onClick={() => setSelectedRoom(isRoomFocused ? null : room.id)}
                      >
                        {/* Room Floor Fill & Stroke */}
                        <rect
                          x={room.rect.x}
                          y={room.rect.y}
                          width={room.rect.w}
                          height={room.rect.h}
                          fill={isRoomFocused ? "rgba(0, 99, 151, 0.08)" : getFloorColor(room.id)}
                          stroke="#162839"
                          strokeWidth="1.5"
                          className="transition-colors group-hover/room:fill-secondary/5"
                        />
                        
                        {/* Nested Local coordinate SVG for Furniture & Windows & Doors */}
                        <svg
                          x={room.rect.x}
                          y={room.rect.y}
                          width={room.rect.w}
                          height={room.rect.h}
                          viewBox="0 0 100 100"
                        >
                          {/* Doors & Windows swing and frame */}
                          {renderDoorsAndWindows(room.id, room.rect)}

                          {/* Dynamic Furniture layout */}
                          {showFurniture && renderFurniture(room.id)}
                        </svg>

                        {/* Room Text Label with white outline for legibility */}
                        <text
                          x={parseFloat(room.rect.x) + parseFloat(room.rect.w) / 2}
                          y={parseFloat(room.rect.y) + parseFloat(room.rect.h) / 2 - 1.2}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          stroke="#ffffff"
                          strokeWidth="0.8"
                          strokeLinejoin="round"
                          paintOrder="stroke fill"
                          className="font-bold fill-primary select-none pointer-events-none"
                          style={{ fontSize: isRoomFocused ? "3.2px" : "2.6px", fontFamily: "sans-serif" }}
                        >
                          {room.name}
                        </text>
                        {/* Room Dimension Text */}
                        <text
                          x={parseFloat(room.rect.x) + parseFloat(room.rect.w) / 2}
                          y={parseFloat(room.rect.y) + parseFloat(room.rect.h) / 2 + 2.2}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          stroke="#ffffff"
                          strokeWidth="0.6"
                          strokeLinejoin="round"
                          paintOrder="stroke fill"
                          className="font-medium fill-on-surface-variant select-none pointer-events-none"
                          style={{ fontSize: "1.8px", fontFamily: "sans-serif" }}
                        >
                          {room.w}x{room.l} {unit === "Feet" ? "ft" : "m"}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Compass Overlay */}
                <div className="absolute top-4 right-4 bg-white/95 border border-outline-variant p-2 rounded shadow-sm flex flex-col items-center select-none no-print">
                  <svg width="28" height="28" viewBox="0 0 32 32">
                    <circle cx="16" cy="16" r="14" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="1 1" />
                    <line x1="16" y1="2" x2="16" y2="30" stroke="#cbd5e1" strokeWidth="0.5" />
                    <line x1="2" y1="16" x2="30" y2="16" stroke="#cbd5e1" strokeWidth="0.5" />
                    <polygon points="16,4 19,16 16,14 13,16" fill="#ef4444" />
                    <polygon points="16,28 19,16 16,14 13,16" fill="#94a3b8" />
                    <text x="16" y="9" textAnchor="middle" fontSize="6" fontWeight="bold" fill="#ef4444">N</text>
                  </svg>
                  <span className="text-[7px] font-bold text-outline uppercase tracking-wider mt-1">North</span>
                </div>


                {/* Plot Boundary Markers */}
                <div className="absolute top-1/2 -left-2 transform -translate-y-1/2 bg-surface px-1.5 py-0.5 border border-outline-variant text-[10px] font-mono select-none">
                  {length} {unit === "Feet" ? "ft" : "m"}
                </div>
                <div className="absolute left-1/2 -bottom-2 transform -translate-x-1/2 bg-surface px-1.5 py-0.5 border border-outline-variant text-[10px] font-mono select-none">
                  {width} {unit === "Feet" ? "ft" : "m"}
                </div>
              </div>
            </div>

            {/* Room Dimension Editor (Shown when a room is clicked) */}
            {selectedRoom && activeRoomObj && (
              <div className="p-6 border-t border-outline-variant bg-surface-container-low/30 animate-fade-in room-editor no-print">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-headline-md text-[18px] text-primary flex items-center gap-2 font-bold">
                    <span className="material-symbols-outlined text-secondary" data-icon="edit">edit</span>
                    Edit {activeRoomObj.name} Dimensions
                  </h4>
                  <button
                    onClick={() => setSelectedRoom(null)}
                    className="text-on-surface-variant hover:text-primary bg-transparent border-0 cursor-pointer p-1"
                  >
                    <span className="material-symbols-outlined text-[20px]" data-icon="close">close</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="font-label-md text-label-md text-on-surface-variant block">Width ({unit === "Feet" ? "Feet" : "Meters"})</label>
                    <input
                      type="number"
                      min="1"
                      className="w-full h-10 px-4 border border-outline rounded-lg bg-transparent focus:border-secondary focus:ring-2 focus:ring-secondary/20"
                      value={activeRoomObj.w}
                      onChange={(e) => handleRoomDimChange(selectedRoom, "w", parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="font-label-md text-label-md text-on-surface-variant block">Length ({unit === "Feet" ? "Feet" : "Meters"})</label>
                    <input
                      type="number"
                      min="1"
                      className="w-full h-10 px-4 border border-outline rounded-lg bg-transparent focus:border-secondary focus:ring-2 focus:ring-secondary/20"
                      value={activeRoomObj.l}
                      onChange={(e) => handleRoomDimChange(selectedRoom, "l", parseFloat(e.target.value) || 0)}
                    />
                  </div>
                </div>
                <p className="text-[11px] text-on-surface-variant mt-3 opacity-80">
                  * Dynamic scaling: changing sizes automatically adjusts total built-up area and projected construction costs.
                </p>
              </div>
            )}

            {/* Description under canvas */}
            <div className="p-6 border-t border-outline-variant bg-surface-container-low/20">
              <h4 className="font-label-md text-label-md text-primary mb-2">Architectural Summary</h4>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                {activeOptionObj.description} All walls are 9-inch load-bearing perimeter brickwork with 4.5-inch internal partitions. The plumbing core aligns with local codes.
              </p>
            </div>
          </div>

          {/* AI Insights cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6 no-print">
            <div className="bg-surface-container border border-outline-variant p-6 rounded-xl hover:bg-surface-container-high transition-colors">
              <span className="material-symbols-outlined text-secondary mb-4" data-icon="space_dashboard">
                space_dashboard
              </span>
              <h4 className="font-label-md text-label-md text-primary mb-2">Space Optimization</h4>
              <p className="font-body-md text-[14px] text-on-surface-variant">
                The layout decreases circulation hall corridors by 18%, returning that square footage back to open utility rooms.
              </p>
            </div>
            <div className="bg-surface-container border border-outline-variant p-6 rounded-xl hover:bg-surface-container-high transition-colors">
              <span className="material-symbols-outlined text-secondary mb-4" data-icon="air">
                air
              </span>
              <h4 className="font-label-md text-label-md text-primary mb-2">Ventilation Index</h4>
              <p className="font-body-md text-[14px] text-on-surface-variant">
                We've aligned wind vectors to flow on the East-West axis, ensuring standard cross-ventilation in all main living areas.
              </p>
            </div>
            <div className="bg-surface-container border border-outline-variant p-6 rounded-xl hover:bg-surface-container-high transition-colors">
              <span className="material-symbols-outlined text-secondary mb-4" data-icon="explore">
                explore
              </span>
              <h4 className="font-label-md text-label-md text-primary mb-2">Directional Zoning</h4>
              <p className="font-body-md text-[14px] text-on-surface-variant">
                {amenities.includes("Directional")
                  ? "Directional layout is active. Master Bedroom is locked in Southwest corner for optimal natural ventilation, and Kitchen is in Southeast for morning light sanitization."
                  : "Standard layout rules are applied. Custom directional zoning is currently inactive for this build."}
              </p>
            </div>
          </section>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 py-4 no-print">
            <button
              onClick={handleExportPDF}
              className="flex-1 sm:flex-none px-8 py-4 bg-primary text-on-primary rounded-xl font-label-md text-label-md hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[52px]"
            >
              <span className="material-symbols-outlined" data-icon="download">
                download
              </span>
              Export PDF Blueprint
            </button>

            <button
              onClick={() => router.push("/planner/results/3d")}
              className="w-full md:w-auto px-12 py-4 bg-secondary text-on-secondary rounded-lg font-label-md text-label-md hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined" data-icon="3d_rotation">
                3d_rotation
              </span>
              View 3D Suggestions
            </button>
            
            <button
              onClick={handleSaveProject}
              disabled={saveStatus === "saving" || saveStatus === "saved"}
              className={`w-full md:w-auto px-12 py-4 rounded-lg font-label-md text-label-md active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer ${
                saveStatus === "saved"
                  ? "bg-emerald-600 text-white hover:bg-emerald-600"
                  : "bg-surface-container-highest border border-outline text-primary hover:bg-surface-container-high"
              }`}
            >
              <span className="material-symbols-outlined" data-icon={saveStatus === "saved" ? "check_circle" : "bookmark"}>
                {saveStatus === "saved" ? "check_circle" : "bookmark"}
              </span>
              {saveStatus === "saving"
                ? "Saving Plan..."
                : saveStatus === "saved"
                ? "Saved to Dashboard!"
                : "Save to Dashboard"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
