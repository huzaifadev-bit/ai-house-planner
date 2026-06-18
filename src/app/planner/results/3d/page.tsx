"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { usePlanner } from "@/app/context/PlannerContext";
import Link from "next/link";

interface RoomSuggestion {
  key: "exterior" | "living" | "kitchen" | "bedroom";
  name: string;
  icon: string;
  image: string;
  palette: string[];
  suggestions: {
    materials: string[];
    lighting: string[];
    layoutAdvice: string[];
  };
}

export default function ThreeDSuggestions() {
  const router = useRouter();
  const { formState } = usePlanner();
  const { length, width, unit, budgetType, floors, amenities } = formState;
  const [activeTab, setActiveTab] = useState<"exterior" | "living" | "kitchen" | "bedroom">("exterior");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isFurnished, setIsFurnished] = useState(false);
  
  // Custom Styling parameters for generation
  const [colorTheme, setColorTheme] = useState<"teak" | "slate" | "terracotta">("teak");
  const [lightMood, setLightMood] = useState<"daylight" | "sunset" | "evening">("daylight");
  const [rightTab, setRightTab] = useState<"specs" | "zoning" | "cost" | "timeline">("specs");

  // Track which tabs have been generated
  const [generatedTabs, setGeneratedTabs] = useState<Record<string, boolean>>({
    exterior: false,
    living: false,
    kitchen: false,
    bedroom: false,
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationStage, setGenerationStage] = useState("");

  const plotArea = length * width;

  // Calculate dynamic built-up area in sq ft for estimations
  const getFloorCount = (floorStr: string): number => {
    const match = floorStr.match(/G\+(\d+)/);
    return match ? parseInt(match[1]) + 1 : 1;
  };
  const floorsCount = getFloorCount(floors);
  let builtUpAreaSqFt = length * width * floorsCount * 0.7;
  if (unit === "Meters") {
    builtUpAreaSqFt = builtUpAreaSqFt * 10.7639;
  }
  builtUpAreaSqFt = Math.round(builtUpAreaSqFt);

  // Simulate AI 3D generation steps
  const triggerGeneration = () => {
    setIsGenerating(true);
    setGenerationProgress(0);

    const stages = [
      "Analyzing plot size and room boundaries...",
      "Generating structural wireframe mesh...",
      "Mapping textures & material finishes...",
      "Simulating light paths and reflections...",
      "Finalizing high-resolution AI render..."
    ];

    setGenerationStage(stages[0]);

    const stepInterval = 500; // total duration 2.5 seconds
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep += 1;
      const progressPercent = Math.min(currentStep * 20, 100);
      setGenerationProgress(progressPercent);

      const stageIndex = Math.min(Math.floor(progressPercent / 20.1), stages.length - 1);
      setGenerationStage(stages[stageIndex]);

      if (progressPercent >= 100) {
        clearInterval(timer);
        setTimeout(() => {
          setGeneratedTabs((prev) => ({ ...prev, [activeTab]: true }));
          setIsGenerating(false);
          setToastMessage(`3D Suggestion for ${roomData[activeTab].name} generated successfully!`);
          setTimeout(() => setToastMessage(null), 2500);
        }, 300);
      }
    }, stepInterval);
  };

  const getLiveLogs = () => {
    const logs = [];
    if (generationProgress >= 0) {
      logs.push(`📐 Plot Boundary: ${width}ft x ${length}ft (${plotArea} sq. ft) loaded.`);
    }
    if (generationProgress >= 20) {
      logs.push(`🧱 Modeling G+${floors.replace("G+", "")} structural layout for ${activeTab.toUpperCase()}...`);
    }
    if (generationProgress >= 40) {
      const themeName = colorTheme === "teak" ? "Teak & Ivory (Classic)" : colorTheme === "slate" ? "Slate & Steel (Modern)" : "Terracotta & Cream (Traditional)";
      logs.push(`🎨 Selected Style: Applying ${themeName} material pack.`);
    }
    if (generationProgress >= 60) {
      logs.push(`💡 Simulating light maps: Rendering ${lightMood.toUpperCase()} ambient mood.`);
    }
    if (generationProgress >= 80) {
      logs.push(`🇮🇳 Localizing interior elements: Placing vitrified tiling & Indian ceiling fans.`);
    }
    return logs;
  };

  const getDynamicPalette = () => {
    if (colorTheme === "teak") {
      return ["#E3D5CA", "#D6CCC2", "#F5F5F7", "#B7B7A4", "#8B5A2B"]; // warm wood/ivory
    } else if (colorTheme === "slate") {
      return ["#2C3E50", "#74777D", "#E1E3E4", "#C4C6CD", "#1C2A38"]; // sleek slate/steel
    } else {
      return ["#8B4513", "#CD853F", "#FFF8DC", "#8FBC8F", "#E9967A"]; // terracotta/cream
    }
  };

  const getRoomImage = (): string => {
    const isSingleStorey = floors === "G+0";
    const isNarrow = length <= 25 || width <= 25;
    const isLarge = length > 35 && width > 35 || floors === "G+2" || floors === "G+3";
    const hasParking = amenities && amenities.includes("Parking");

    if (isFurnished) {
      if (activeTab === "exterior") {
        if (colorTheme === "slate") {
          return "/images/exterior_slate.png";
        }
        if (colorTheme === "terracotta") {
          return "/images/exterior_terracotta.png";
        }
        // default/teak theme checks dimensions and parking
        if (hasParking) {
          if (isSingleStorey) return "/images/exterior_g0_finished_parking.png";
          if (isNarrow) return "/images/exterior_narrow_finished_parking.png";
          if (isLarge) return "/images/exterior_large_finished_parking.png";
          return "/images/indian_exterior_finished_parking.png";
        } else {
          if (isSingleStorey) return "/images/exterior_g0_finished.png";
          if (isNarrow) return "/images/exterior_narrow_finished.png";
          if (isLarge) return "/images/exterior_large_finished.png";
          return "/images/exterior_teak.png";
        }
      }
      
      if (activeTab === "living") {
        if (colorTheme === "slate") return "/images/living_slate.png";
        if (colorTheme === "terracotta") return "/images/living_terracotta.png";
        return "/images/living_teak.png";
      }
      
      if (activeTab === "kitchen") {
        if (colorTheme === "slate" || budgetType === "Luxury") {
          return "/images/kitchen_3d.png";
        }
        return "/images/indian_kitchen_furnished.png";
      }
      
      // bedroom
      return "/images/bedroom_3d.png";
      
    } else {
      if (activeTab === "exterior") {
        if (isSingleStorey) return "/images/exterior_g0_empty.png";
        if (isNarrow) return "/images/exterior_narrow_empty.png";
        if (isLarge) return "/images/exterior_large_empty.png";
        return "/images/indian_exterior_empty.png";
      }
      return activeTab === "living"
        ? "/images/indian_living_empty.png"
        : activeTab === "kitchen"
        ? "/images/empty_kitchen.png"
        : "/images/empty_bedroom.png";
    }
  };

  // Render suggestions data dynamically matching budget and plot size (Typical Indian duplex structures)
  const roomData: Record<"exterior" | "living" | "kitchen" | "bedroom", RoomSuggestion> = {
    exterior: {
      key: "exterior",
      name: "Exterior Elevation",
      icon: "home",
      image: "/images/indian_exterior_finished.png",
      palette: ["#D2B48C", "#4A4A4A", "#8B4513", "#E5E5E5", "#FFFFFF"],
      suggestions: {
        materials: budgetType === "Economy"
          ? ["High-durability acrylic weather-coat exterior paint (typical Asian Paints Apex / Berger)", "Standard mild steel safety gate & balcony grills", "Classic cement plaster grooves finish for facade textures"]
          : budgetType === "Standard"
          ? ["Premium acrylic textured paint accents (Apex Ultima durability finishes)", "Stainless steel with toughened glass railings on first floor front balcony", "Natural granite tile cladding on main entrance pillars", "Powder-coated anodized aluminum window frame systems"]
          : ["Natural granite stone slab cladding (Gwalior stone / Sadahalli granite)", "Weatherproof composite teak wood louvers/slats", "Triple-glazed floor-to-ceiling elevation glass window walls", "Custom motorized teak wood rolling/sliding main gate", "Exposed concrete slab edge details with architectural lighting"],
        lighting: budgetType === "Economy"
          ? ["Waterproof warm-white LED wall bracket sconces", "Entryway ceiling focus dome light"]
          : budgetType === "Standard"
          ? ["Up-Down wall spotlight fixtures creating pillar accent beams", "Recessed warm LED panel spots under balcony slabs", "Ground-mounted solar garden path light spikes"]
          : ["Smart automated facade wash floodlights", "Concealed weatherproof warm LED strip runs under parapet edges", "Premium high-lumen post top gate pillar lamps"],
        layoutAdvice: plotArea < 1000
          ? ["Compact double-story Indian home layout prioritizing vertical elevation lines to create height", "Optimize front driveway area for single hatchback parking with a compact sliding gate", "Integrate steel balcony safety grills and concrete planter boxes"]
          : ["Spacious double-width G+1 duplex facade with dual car parking porch", "Include a large open-terrace floor area above the ground floor drawing room", "Separate main entrance gate column with built-in post box and flower planter alcove"]
      }
    },
    living: {
      key: "living",
      name: "Living Room",
      icon: "chair",
      image: "/images/indian_living_furnished.png",
      palette: ["#E3D5CA", "#D6CCC2", "#F5F5F7", "#B7B7A4", "#4A4E69"],
      suggestions: {
        materials: budgetType === "Economy" 
          ? ["Vitrified floor tiles (2x2 ft Kajaria/Somany)", "Washable acrylic emulsion wall paint (Asian Paints Tractor Emulsion)", "Wall-mounted MDF TV cabinet with laminate finish", "Standard 4-blade energy-efficient ceiling fan (Crompton/Usha)"]
          : budgetType === "Standard"
          ? ["Double-charged premium vitrified tiles (4x2 ft marble finish)", "Breathable Royal texture accent wall in warm beige", "Custom plywood TV console with wooden laminate & LED backing", "Decorative 5-star BLDC ceiling fan with integrated LED light"]
          : ["Premium Italian marble flooring (Dyna/Botticino) with mirror polish", "Royale Play/Venetian plaster feature wall in subtle grey-beige", "Custom quartz-top wall-to-wall TV console with brass inlay", "Premium designer BLDC ceiling fans and crystal chandelier centerpieces"],
        lighting: budgetType === "Economy"
          ? ["Warm white 12W LED panel ceiling lights", "Standard high-lumen tube lights on walls", "Switchboard at hand-reach height"]
          : budgetType === "Standard"
          ? ["Dimmable recessed warm white LED spot lights in false ceiling", "Warm LED strip run inside gypsum false ceiling cove", "Sleek wall sconces for ambient light"]
          : ["Concealed dimmable ceiling cove lighting with smart automation", "Custom designer pendant light over seating area", "Premium warm accent spot lights highlighting artwork and display shelves"],
        layoutAdvice: plotArea < 1000
          ? ["Place a space-saving L-shape fabric sofa against the main wall", "Incorporate a wall-mounted wooden display or bookshelf unit in the corner", "Use wall-mounts for the TV and setup box to save walking space"]
          : ["Arrange a premium sofa set in a spacious U-shape configuration around a central teak coffee table", "Designate a dedicated home office or study nook with decorative laser-cut wooden partitions", "Integrate a double-height ceiling space or high ceiling clearance to feel grand and airy"]
      }
    },
    kitchen: {
      key: "kitchen",
      name: "Kitchen",
      icon: "countertops",
      image: "/images/indian_kitchen_furnished.png",
      palette: ["#3E4E50", "#FAC863", "#E5E5E5", "#2C3E50", "#D3D3D3"],
      suggestions: {
        materials: budgetType === "Economy"
          ? ["Polished Black Granite countertop (Rajasthan Black)", "Laminated marine plywood cabinets with aluminum T-profile handles", "Stainless steel single-sink with swivel tap", "Stainless steel wall-mounted utensils rack (Indian style bartan stand)"]
          : budgetType === "Standard"
          ? ["Premium double-thick granite or quartz countertop", "Modular soft-close drawers (Tandem boxes) with acrylic laminate finishes", "Stainless steel double-sink with pull-out mixer spray", "Inbuilt cabinet slots for water purifier (Aquaguard/Kent) and gas cylinder drawer"]
          : ["Luxury seamless quartz or marble-finish sintered stone waterfall island", "Premium acrylic/glass-finish handle-less modular cabinetry with electric lift-ups", "Heavy-duty granite composite sink with hot/cold water RO mixer tap", "Integrated chimney, microwave, dishwasher, and dedicated pantry cabinet"],
        lighting: budgetType === "Economy"
          ? ["Bright white LED panel light (24W) for shadow-free cooking", "Under-cabinet LED strip light for countertop chopping area"]
          : budgetType === "Standard"
          ? ["Recessed ceiling spot lights for kitchen runway", "Concealed profile LED strip lights under overhead cabinets to illuminate work areas", "Decorative warm hanging lights near breakfast counter"]
          : ["Fully integrated smart motion-sensing drawer and cabinet interior lights", "Warm linear profile lights on ceiling and under-cabinets", "Designer pendants over the breakfast bar counter"],
        layoutAdvice: plotArea < 1000
          ? ["Parallel platform layout (double-galley) for optimal movement and separate dry/wet prep", "Locate the water outlet (sink/RO purifier) in the North-East zone and stove in the South-East zone (directional zoning rules)", "Wall-mount a steel bartan stand above the sink to drain utensils easily"]
          : ["Grand L-shaped modular kitchen with a central island and high-stools breakfast counter", "Separate wet kitchen/utility area for heavy dishwashing, washing machine, and cylinder storage", "Provide high-capacity chimney ducting routing directly to the exterior wall with a rain cap"]
      }
    },
    bedroom: {
      key: "bedroom",
      name: "Master Bedroom",
      icon: "bed",
      image: "/images/bedroom_3d.png",
      palette: ["#1F2937", "#4B5563", "#9CA3AF", "#FFFFFF", "#E5E7EB"],
      suggestions: {
        materials: budgetType === "Economy"
          ? ["Anti-skid vitrified floor tiles", "Washable pastel color wall paint", "Modular wardrobe (Almirah) in particle board with external padlock option", "Standard 3-blade ceiling fan"]
          : budgetType === "Standard"
          ? ["Vitrified tiles in wooden plank design", "Fabric cushioned headboard back panel", "Floor-to-ceiling wooden wardrobes (laminated plywood) with an integrated dressing mirror and drawer locker", "5-star rated BLDC ceiling fan with remote control"]
          : ["Imported wooden flooring or premium large-format vitrified tiles", "Fluted wooden paneling/louvers on the bed back wall with metallic trims", "Walk-in wardrobe with tinted glass doors, sensor lights, and premium safety locker", "Super silent premium BLDC ceiling fan and designer lounge chairs"],
        lighting: budgetType === "Economy"
          ? ["Central LED ceiling light with a secondary bedside light switch (two-way switch control)", "Wall-mounted night bulb"]
          : budgetType === "Standard"
          ? ["Recessed dimmable spot lights on ceiling", "Concealed LED strip backlighting behind the bed headboard", "Two-way bedside switches for comfortable fan/light control"]
          : ["Smart automated scene lighting (Sleep/Reading/Bright modes)", "Low-voltage warm LED floor level foot-lights for safety at night", "Concealed wardobe rail lights and high-end bedside pendant fixtures"],
        layoutAdvice: plotArea < 1000
          ? ["Position the double bed against the West or South wall, ensuring head points South/East (for optimal bedroom layout)", "Install sliding-door wardrobes to save space in compact layouts", "Provide safety steel grills for windows with sliding glass shutters"]
          : ["Spacious bedroom layout with a dedicated window seating area (diwan or accent chairs)", "Incorporate an attached walk-in closet space leading directly to the master bathroom", "Provide a dedicated study desk / dressing table console facing the balcony entrance"]
      }
    }
  };

  const activeRoom = roomData[activeTab];

  const handleSaveToProject = () => {
    setToastMessage("3D Design Suggestion Saved to your project specification!");
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  return (
    <div className="pt-24 pb-24 px-margin-mobile md:px-margin-desktop max-w-screen-max-width mx-auto min-h-screen">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-600 text-white px-6 py-3 rounded-lg shadow-xl flex items-center gap-3 animate-fade-in">
          <span className="material-symbols-outlined" data-icon="check_circle">check_circle</span>
          <span className="font-label-md text-label-md">{toastMessage}</span>
        </div>
      )}

      {/* Header section */}
      <section className="mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm mb-4">
              <span className="material-symbols-outlined text-[14px]" data-icon="3d_rotation">3d_rotation</span>
              <span>AI 3D Space Styling suggestions</span>
            </div>
            <h2 className="font-headline-lg text-headline-lg text-primary font-bold">3D Visualizer & Elevations</h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mt-1">
              Custom-tailored material selections, ambient lighting configurations, and layout advice optimized for your {length}x{width} {unit.toLowerCase()} plot size under a {budgetType} budget.
            </p>
          </div>
          <button
            onClick={() => router.push("/planner/results")}
            className="flex items-center gap-2 px-6 py-3 font-label-md text-label-md border border-outline text-primary hover:bg-surface-container transition-colors rounded-lg flex-shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined" data-icon="arrow_back">arrow_back</span>
            Back to 2D Plan
          </button>
        </div>
      </section>

      {/* Room Tabs selector */}
      <div className="flex border-b border-outline-variant mb-8 gap-4 overflow-x-auto hide-scrollbar">
        {(Object.keys(roomData) as Array<keyof typeof roomData>).map((key) => {
          const room = roomData[key];
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              onClick={() => {
                setActiveTab(key);
              }}
              className={`flex items-center gap-2 pb-4 px-4 font-label-md text-label-md border-b-2 transition-all cursor-pointer bg-transparent outline-none ${
                isActive
                  ? "border-secondary text-secondary font-semibold"
                  : "border-transparent text-on-surface-variant hover:text-primary"
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" data-icon={room.icon}>
                {room.icon}
              </span>
              {room.name}
            </button>
          );
        })}
      </div>

      {/* Main Grid: 3D render & details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
        
        {/* Left Side: Dynamic AI Generator Panel / Image View */}
        <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant p-5 rounded-xl shadow-sm">
          {!generatedTabs[activeTab] && !isGenerating ? (
            // Setup Screen before generation
            <div>
              <div className="aspect-[4/3] rounded-lg overflow-hidden relative bg-slate-950 canvas-grid flex flex-col items-center justify-center border border-slate-800 p-6 text-center shadow-inner">
                <div className="border border-secondary/30 bg-secondary/5 p-6 rounded-xl max-w-sm w-full backdrop-blur-md relative">
                  <span className="material-symbols-outlined text-[48px] text-secondary mb-3 animate-pulse" data-icon={activeRoom.icon}>
                    {activeRoom.icon}
                  </span>
                  <h3 className="text-white font-headline-sm font-semibold mb-1">
                    Ready to Render: {activeRoom.name}
                  </h3>
                  <p className="text-slate-400 font-body-sm text-[13px] mb-4 leading-relaxed">
                    AI will analyze the {width}x{length} ft plot boundary and configure the space according to common Indian middle-class house layouts (standard vitrified tiles, basic ceiling fans, and local finishes).
                  </p>
                  <div className="flex justify-center gap-4 text-xs font-mono text-slate-300 bg-slate-900/60 py-2.5 px-3 rounded border border-slate-800">
                    <span>Width: {width} ft</span>
                    <span className="text-slate-600">|</span>
                    <span>Length: {length} ft</span>
                    <span className="text-slate-600">|</span>
                    <span>Area: {plotArea} sq.ft</span>
                  </div>
                </div>
              </div>

              {/* AI Settings Form */}
              <div className="mt-6 space-y-5">
                <h4 className="font-label-md text-label-md text-primary font-bold">Customize 3D Generation Parameters</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Construction State Selector */}
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-semibold text-on-surface-variant flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[14px]" data-icon="construction">construction</span>
                      Construction View
                    </label>
                    <div className="grid grid-cols-2 gap-2 bg-surface-container-low p-1 rounded-lg border border-outline-variant">
                      <button
                        onClick={() => setIsFurnished(false)}
                        className={`py-1.5 rounded-md text-[11px] font-bold cursor-pointer transition-all ${
                          !isFurnished ? "bg-secondary text-white shadow" : "text-on-surface-variant hover:bg-white"
                        }`}
                      >
                        {activeTab === "exterior" ? "Under Construction" : "Empty Structure"}
                      </button>
                      <button
                        onClick={() => setIsFurnished(true)}
                        className={`py-1.5 rounded-md text-[11px] font-bold cursor-pointer transition-all ${
                          isFurnished ? "bg-secondary text-white shadow" : "text-on-surface-variant hover:bg-white"
                        }`}
                      >
                        {activeTab === "exterior" ? "Finished Elevation" : "Furnished Room"}
                      </button>
                    </div>
                  </div>

                  {/* Lighting Mood Selector */}
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-semibold text-on-surface-variant flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[14px]" data-icon="wb_sunny">wb_sunny</span>
                      Ambient Light Mood
                    </label>
                    <div className="grid grid-cols-3 gap-1 bg-surface-container-low p-1 rounded-lg border border-outline-variant">
                      {(["daylight", "sunset", "evening"] as const).map((mood) => (
                        <button
                          key={mood}
                          onClick={() => setLightMood(mood)}
                          className={`py-1.5 rounded-md text-[11px] font-bold cursor-pointer capitalize transition-all ${
                            lightMood === mood ? "bg-secondary text-white shadow" : "text-on-surface-variant hover:bg-white"
                          }`}
                        >
                          {mood}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Color Theme Selector */}
                <div className="space-y-1.5">
                  <label className="text-[12px] font-semibold text-on-surface-variant flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px]" data-icon="palette">palette</span>
                    Indian Styling & Color Theme
                  </label>
                  <div className="grid grid-cols-3 gap-2 bg-surface-container-low p-1.5 rounded-lg border border-outline-variant">
                    {[
                      { id: "teak", label: "Teak & Ivory (Classic)", desc: "Warm teak wood & brass accents" },
                      { id: "slate", label: "Slate & Steel (Modern)", desc: "Sleek grey contemporary fittings" },
                      { id: "terracotta", label: "Terracotta & Cream", desc: "Traditional ethnic clay textures" }
                    ].map((theme) => (
                      <button
                        key={theme.id}
                        onClick={() => setColorTheme(theme.id as any)}
                        className={`p-2.5 rounded-md text-left cursor-pointer transition-all border ${
                          colorTheme === theme.id 
                            ? "bg-secondary border-secondary text-white shadow-sm" 
                            : "bg-white border-transparent text-on-surface-variant hover:bg-surface-container"
                        }`}
                      >
                        <div className="font-bold text-xs">{theme.label}</div>
                        <div className={`text-[10px] mt-0.5 leading-tight ${colorTheme === theme.id ? "text-white/80" : "text-on-surface-variant/70"}`}>
                          {theme.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Trigger Button */}
                <button
                  onClick={triggerGeneration}
                  className="w-full mt-2 py-4 bg-primary text-on-primary font-label-md text-label-md rounded-lg hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <span className="material-symbols-outlined text-[20px]" data-icon="temp_preferences_custom">
                    temp_preferences_custom
                  </span>
                  Generate Custom 3D AI Render
                </button>
              </div>
            </div>
          ) : isGenerating ? (
            // Generation/Loading View
            <div className="aspect-[4/3] rounded-lg overflow-hidden relative bg-slate-950 canvas-grid flex flex-col justify-between p-6 text-white border border-slate-800 shadow-xl">
              {/* Top Bar */}
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono text-slate-500 tracking-wider">ANTIGRAVITY RENDER CORE v2.5</span>
                <span className="flex items-center gap-1.5 bg-secondary/15 text-secondary border border-secondary/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span> Rendering
                </span>
              </div>

              {/* Circular Progress & Stage */}
              <div className="flex flex-col items-center my-auto">
                <div className="relative w-24 h-24 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke="#1e293b"
                      strokeWidth="5"
                      fill="transparent"
                    />
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke="#0284c7"
                      strokeWidth="5"
                      fill="transparent"
                      strokeDasharray={251.2}
                      strokeDashoffset={251.2 - (251.2 * generationProgress) / 100}
                      className="transition-all duration-300 ease-out"
                    />
                  </svg>
                  <span className="absolute text-xl font-bold font-mono text-sky-400">{generationProgress}%</span>
                </div>
                <p className="mt-4 text-xs font-bold text-slate-200 tracking-wider uppercase animate-pulse">
                  {generationStage}
                </p>
              </div>

              {/* Simulated Live Console Log Terminal */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-3 font-mono text-[11px] text-slate-300 space-y-1 shadow-inner h-24 overflow-y-auto">
                {getLiveLogs().map((log, idx) => (
                  <div key={idx} className="flex gap-2">
                    <span className="text-secondary font-bold select-none">&gt;</span>
                    <span className="animate-fade-in">{log}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            // Generated Render View
            <div>
              <div className="aspect-[4/3] rounded-lg overflow-hidden relative bg-surface-container-low shadow-inner border border-outline-variant/30 group">
                <img
                  alt={`${activeRoom.name} 3D Suggestion`}
                  className="w-full h-full object-cover transition-all duration-500 group-hover:scale-102"
                  src={getRoomImage()}
                  style={{
                    filter: 
                      lightMood === "sunset" 
                        ? "sepia(0.2) saturate(1.2) contrast(1.05) hue-rotate(-10deg)" 
                        : lightMood === "evening" 
                        ? "brightness(0.7) contrast(1.1) saturate(1.05)" 
                        : "none"
                  }}
                />
                
                {/* Technical Watermark / Plot Spec Overlay */}
                <div className="absolute bottom-4 left-4 right-4 bg-slate-950/85 backdrop-blur-md text-white/90 p-3 rounded-lg border border-slate-800 flex flex-wrap justify-between items-center text-[10px] font-mono gap-2 leading-none shadow-lg">
                  <div>
                    <span className="text-slate-400">PLOT: </span>{width}x{length} {unit} ({floors})
                  </div>
                  <div className="h-3 w-px bg-slate-800 hidden sm:block"></div>
                  <div>
                    <span className="text-slate-400">THEME: </span>{colorTheme === 'teak' ? 'Teak & Ivory' : colorTheme === 'slate' ? 'Slate & Steel' : 'Terracotta & Cream'}
                  </div>
                  <div className="h-3 w-px bg-slate-800 hidden sm:block"></div>
                  <div>
                    <span className="text-slate-400">LIGHT: </span>{lightMood.toUpperCase()}
                  </div>
                  <div className="h-3 w-px bg-slate-800 hidden sm:block"></div>
                  <div className="bg-secondary px-1.5 py-0.5 rounded text-[8px] font-bold text-white tracking-widest">
                    AI RENDER-{width}X{length}-{activeTab.toUpperCase()}
                  </div>
                </div>

                <div className="absolute top-4 left-4 bg-primary/95 backdrop-blur-sm text-white px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 shadow-md">
                  <span className="material-symbols-outlined text-[16px] text-orange-400" data-icon="home_pin">home_pin</span>
                  <span>{budgetType === "Economy" || budgetType === "Standard" ? "Common Indian Middle-Class Layout" : "Premium Indian Villa Layout"}</span>
                </div>
              </div>

              {/* Common Indian House Specifications Applied */}
              <div className="mt-4 p-4 bg-secondary/5 border border-secondary/20 text-on-surface-variant rounded-xl flex items-start gap-3 text-xs leading-relaxed shadow-sm">
                <span className="material-symbols-outlined text-secondary text-[20px] mt-0.5" data-icon="info">info</span>
                <div>
                  <strong className="font-bold block mb-0.5 text-primary text-[13px]">Common Indian House Specifications Applied:</strong>
                  {activeTab === "exterior" && (
                    <span>
                      Designed with G+{floors.replace("G+", "")} concrete slab structure, standard safety window steel grills, main iron gate, and provisions for a rooftop Sintex water tank. No luxury cladding.
                    </span>
                  )}
                  {activeTab === "living" && (
                    <span>
                      Configured for Kajaria/Somany vitrified floor tiles, a standard Crompton/Usha ceiling fan, a wall-mounted bookshelf shelf unit, and wall-mounted TV cabinet.
                    </span>
                  )}
                  {activeTab === "kitchen" && (
                    <span>
                      Modeled with a durable Rajasthan Black granite countertop, standard chimney, wall-mounted steel bartan stand (utensil rack), and safety cabinet for LPG cylinder.
                    </span>
                  )}
                  {activeTab === "bedroom" && (
                    <span>
                      Laid out with anti-skid floor tiles, Godrej-style steel almirah or simple laminate wardrobe, and optimal bed orientation (head to South/East) for ventilation.
                    </span>
                  )}
                </div>
              </div>

              {/* Generated controls & details */}
              <div className="mt-6 bg-surface-container-low rounded-xl p-4 border border-outline-variant/30 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <h4 className="font-label-md text-label-md text-primary font-bold">Active Styling Parameters</h4>
                    <p className="text-[12px] text-on-surface-variant">
                      Tweak options below and re-render to view custom layout options.
                    </p>
                  </div>
                  <button
                    onClick={triggerGeneration}
                    className="flex items-center justify-center gap-1.5 px-4 py-2 bg-secondary text-white font-label-sm text-label-sm rounded-md hover:bg-secondary/90 transition-all cursor-pointer shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[16px] animate-spin-slow" data-icon="sync">sync</span>
                    Re-Render Space
                  </button>
                </div>

                <hr className="border-outline-variant/40" />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Construction toggle inside generated view */}
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-on-surface-variant block">Construction View</span>
                    <div className="flex bg-white rounded border border-outline-variant p-0.5">
                      <button
                        onClick={() => setIsFurnished(false)}
                        className={`flex-1 py-1.5 rounded text-[11px] font-bold cursor-pointer transition-all ${
                          !isFurnished ? "bg-secondary text-white shadow-sm" : "text-on-surface-variant hover:bg-slate-50"
                        }`}
                      >
                        Empty Structure
                      </button>
                      <button
                        onClick={() => setIsFurnished(true)}
                        className={`flex-1 py-1.5 rounded text-[11px] font-bold cursor-pointer transition-all ${
                          isFurnished ? "bg-secondary text-white shadow-sm" : "text-on-surface-variant hover:bg-slate-50"
                        }`}
                      >
                        Furnished
                      </button>
                    </div>
                  </div>

                  {/* Lighting toggle inside generated view */}
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-on-surface-variant block">Lighting mood</span>
                    <select
                      value={lightMood}
                      onChange={(e) => setLightMood(e.target.value as any)}
                      className="w-full bg-white rounded border border-outline-variant px-2 py-1.5 text-[11px] font-bold text-primary focus:outline-none cursor-pointer"
                    >
                      <option value="daylight">☀️ Bright Daylight</option>
                      <option value="sunset">🌅 Golden Hour Sunset</option>
                      <option value="evening">🌙 Cozy Evening Light</option>
                    </select>
                  </div>

                  {/* Styling Theme inside generated view */}
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-on-surface-variant block">Styling Theme</span>
                    <select
                      value={colorTheme}
                      onChange={(e) => setColorTheme(e.target.value as any)}
                      className="w-full bg-white rounded border border-outline-variant px-2 py-1.5 text-[11px] font-bold text-primary focus:outline-none cursor-pointer"
                    >
                      <option value="teak">🪟 Teak Wood & Ivory</option>
                      <option value="slate">🗄️ Slate Grey & Steel</option>
                      <option value="terracotta">🏺 Terracotta & Cream</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Color Palette Display */}
              <div className="mt-6">
                <h4 className="font-label-md text-label-md text-primary mb-3">Color Accent Palette</h4>
                <div className="flex items-center gap-4">
                  {getDynamicPalette().map((color, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-1.5">
                      <div
                        className="w-10 h-10 rounded-full border border-outline-variant shadow-sm"
                        style={{ backgroundColor: color }}
                      />
                      <span className="font-mono text-[10px] text-on-surface-variant font-medium uppercase">{color}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Tabbed Panel for Indian Homeowner */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Tab Selector Buttons */}
          <div className="flex bg-surface-container-low p-1.5 rounded-xl border border-outline-variant gap-1 overflow-x-auto hide-scrollbar">
            <button
              onClick={() => setRightTab("specs")}
              className={`flex-1 py-2 px-1 rounded-lg font-label-sm text-[11px] font-bold cursor-pointer transition-all flex flex-col items-center justify-center gap-1 min-w-[70px] ${
                rightTab === "specs"
                  ? "bg-secondary text-white shadow"
                  : "text-on-surface-variant hover:bg-white"
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" data-icon="imagesearch_roller">imagesearch_roller</span>
              <span>Design & Lights</span>
            </button>
            
            <button
              onClick={() => setRightTab("zoning")}
              className={`flex-1 py-2 px-1 rounded-lg font-label-sm text-[11px] font-bold cursor-pointer transition-all flex flex-col items-center justify-center gap-1 min-w-[70px] ${
                rightTab === "zoning"
                  ? "bg-secondary text-white shadow"
                  : "text-on-surface-variant hover:bg-white"
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" data-icon="explore">explore</span>
              <span>Layout Zoning</span>
            </button>
            
            <button
              onClick={() => setRightTab("cost")}
              className={`flex-1 py-2 px-1 rounded-lg font-label-sm text-[11px] font-bold cursor-pointer transition-all flex flex-col items-center justify-center gap-1 min-w-[70px] ${
                rightTab === "cost"
                  ? "bg-secondary text-white shadow"
                  : "text-on-surface-variant hover:bg-white"
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" data-icon="payments">payments</span>
              <span>Material Qty</span>
            </button>

            <button
              onClick={() => setRightTab("timeline")}
              className={`flex-1 py-2 px-1 rounded-lg font-label-sm text-[11px] font-bold cursor-pointer transition-all flex flex-col items-center justify-center gap-1 min-w-[70px] ${
                rightTab === "timeline"
                  ? "bg-secondary text-white shadow"
                  : "text-on-surface-variant hover:bg-white"
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" data-icon="hourglass_empty">hourglass_empty</span>
              <span>Timeline</span>
            </button>
          </div>

          {/* Tab Content 1: Styling & Lights */}
          {rightTab === "specs" && (
            <div className="space-y-6 animate-fade-in">
              {/* Materials */}
              <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl shadow-sm">
                <h4 className="font-headline-md text-[15px] text-primary flex items-center gap-2 mb-4 font-bold">
                  <span className="material-symbols-outlined text-secondary text-[20px]" data-icon="texture">texture</span>
                  Recommended Material Finishes ({colorTheme === 'teak' ? 'Teak & Ivory' : colorTheme === 'slate' ? 'Slate & Steel' : 'Terracotta & Cream'})
                </h4>
                <ul className="space-y-3 list-none p-0 m-0">
                  {activeRoom.suggestions.materials.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-on-surface-variant font-body-md text-[13px] leading-relaxed">
                      <span className="material-symbols-outlined text-secondary text-[16px] mt-0.5" data-icon="check_circle">
                        check_circle
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Lighting */}
              <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl shadow-sm">
                <h4 className="font-headline-md text-[15px] text-primary flex items-center gap-2 mb-4 font-bold">
                  <span className="material-symbols-outlined text-secondary text-[20px]" data-icon="lightbulb">lightbulb</span>
                  Lighting Layout & Fixtures
                </h4>
                <ul className="space-y-3 list-none p-0 m-0">
                  {activeRoom.suggestions.lighting.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-on-surface-variant font-body-md text-[13px] leading-relaxed">
                      <span className="material-symbols-outlined text-secondary text-[16px] mt-0.5" data-icon="wb_incandescent">
                        wb_incandescent
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Space Advice */}
              <div className="bg-surface-container border border-outline-variant p-5 rounded-xl">
                <h4 className="font-label-md text-label-md text-primary flex items-center gap-2 mb-3 font-bold">
                  <span className="material-symbols-outlined text-secondary text-[18px]" data-icon="grid_guides">grid_guides</span>
                  {activeTab === "exterior" ? "Facade Architecture Advice" : "Interior Spatial Layout Advice"}
                </h4>
                <ul className="space-y-3 list-none p-0 m-0">
                  {activeRoom.suggestions.layoutAdvice.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-on-surface-variant font-body-md text-[13px] leading-relaxed">
                      <span className="material-symbols-outlined text-secondary text-[16px] mt-0.5" data-icon="info">info</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Tab Content 2: Layout Zoning */}
          {rightTab === "zoning" && (
            <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl shadow-sm space-y-5 animate-fade-in">
              <div className="flex items-center justify-between">
                <h4 className="font-headline-md text-[15px] text-primary font-bold flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[20px]" data-icon="explore">explore</span>
                  Layout Directional Zoning
                </h4>
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">
                  {amenities.includes("Directional") ? "92% Optimized" : "65% Optimized"}
                </span>
              </div>

              <p className="text-on-surface-variant text-[12px] leading-relaxed">
                Directional layout planning optimizes room placement relative to sunlight angles and seasonal wind flows for comfortable living conditions.
              </p>

              <div className="space-y-3">
                {[
                  {
                    zone: "Master Bedroom (Southwest)",
                    status: "Optimal",
                    detail: "Positioned Southwest to capture prevailing summer breeze (Monsoon breeze) while shielding the room from harsh morning solar heat.",
                    recommendation: null
                  },
                  {
                    zone: "Kitchen (Southeast)",
                    status: "Optimal",
                    detail: "Positioned Southeast to catch early morning sun rays which provide natural ambient sanitization for preparation areas.",
                    recommendation: null
                  },
                  {
                    zone: "Main Entrance",
                    status: amenities.includes("Directional") ? "Optimal" : "Needs Adjusting",
                    detail: amenities.includes("Directional") 
                      ? "Main doorway is oriented Northeast/East, welcoming gentle, glare-free morning sunlight." 
                      : "Main entrance faces Northwest, which receives direct, hot afternoon solar glare.",
                    recommendation: amenities.includes("Directional") ? null : "Recommendation: Install a covered porch canopy or adjustable vertical louvers to shade the front entry from afternoon heat."
                  },
                  {
                    zone: "Quiet Study Nook (Northeast)",
                    status: "Optimal",
                    detail: "Northeast corner receives soft, consistent morning daylight, creating a peaceful space for reading or desk work.",
                    recommendation: null
                  }
                ].map((item, idx) => (
                  <div key={idx} className="p-3 bg-surface-container-low rounded-lg border border-outline-variant/40 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-primary text-[12px]">{item.zone}</span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                        item.status === "Optimal" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                      }`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-on-surface-variant leading-relaxed">{item.detail}</p>
                    {item.recommendation && (
                      <div className="text-[10px] text-amber-700 font-semibold mt-1 bg-amber-50/50 p-1.5 rounded border border-amber-200/50">
                        ⚙️ {item.recommendation}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab Content 3: Estimator & Brands */}
          {rightTab === "cost" && (
            <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl shadow-sm space-y-5 animate-fade-in">
              <div className="space-y-1">
                <h4 className="font-headline-md text-[15px] text-primary font-bold flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[20px]" data-icon="payments">payments</span>
                  Material Quantities & Brands
                </h4>
                <p className="text-on-surface-variant text-[11px] leading-relaxed">
                  Estimates for a built-up area of <strong>{builtUpAreaSqFt.toLocaleString()} sq. ft.</strong> ({floors}) under <strong>{budgetType}</strong> finish guidelines.
                </p>
              </div>

              {/* Material Table */}
              <div className="border border-outline-variant/60 rounded-lg overflow-hidden">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="bg-surface-container-low border-b border-outline-variant/60">
                      <th className="p-2 font-bold text-primary">Material</th>
                      <th className="p-2 font-bold text-primary">Est. Qty</th>
                      <th className="p-2 font-bold text-primary">Top Brands (India)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/40">
                    {[
                      {
                        name: "Cement",
                        qty: `${Math.round(builtUpAreaSqFt * 0.45)} Bags`,
                        brands: "UltraTech, Ambuja, ACC"
                      },
                      {
                        name: "Steel (Rebar)",
                        qty: `${(builtUpAreaSqFt * 4.2 / 1000).toFixed(1)} Tons`,
                        brands: "Tata Tiscon, JSW Neo"
                      },
                      {
                        name: "Sand",
                        qty: `${Math.round(builtUpAreaSqFt * 1.8)} CFT`,
                        brands: "M-Sand (Manufactured Sand), River Sand"
                      },
                      {
                        name: "Aggregate (Gravel)",
                        qty: `${Math.round(builtUpAreaSqFt * 1.35)} CFT`,
                        brands: "Local 10mm / 20mm blue metal gravel"
                      },
                      {
                        name: "Red Bricks",
                        qty: `${Math.round(builtUpAreaSqFt * 6.0)} Pcs`,
                        brands: "Local high-quality chamber clay bricks"
                      },
                      {
                        name: "Flooring Tiles",
                        qty: `${Math.round(builtUpAreaSqFt * 1.3)} Sq.Ft`,
                        brands: budgetType === "Luxury" ? "Italian Marble / Kajaria" : "Somany, Kajaria vitrified"
                      },
                      {
                        name: "Wiring Cables",
                        qty: `${Math.round(builtUpAreaSqFt / 180)} Coils`,
                        brands: "Havells, Finolex, Polycab"
                      },
                      {
                        name: "PVC Pipes",
                        qty: "Lump sum pack",
                        brands: "Astral, Supreme CPVC"
                      },
                      {
                        name: "Paint (Apex)",
                        qty: `${Math.round(builtUpAreaSqFt * 0.22)} Litres`,
                        brands: "Asian Paints Apex, Berger"
                      }
                    ].map((item, idx) => (
                      <tr key={idx} className="hover:bg-surface-container-low/20">
                        <td className="p-2 font-semibold text-primary">{item.name}</td>
                        <td className="p-2 font-mono text-on-surface-variant">{item.qty}</td>
                        <td className="p-2 text-on-surface-variant font-medium">{item.brands}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-secondary/5 border border-secondary/20 p-3 rounded-lg text-[11px] leading-relaxed text-on-surface-variant">
                💡 <strong>Construction Guide:</strong> Local site contractors recommend buying cement in batches to prevent moisture absorption during rains.
              </div>
            </div>
          )}

          {/* Tab Content 4: Chronological Timeline */}
          {rightTab === "timeline" && (
            <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl shadow-sm space-y-5 animate-fade-in">
              <h4 className="font-headline-md text-[15px] text-primary font-bold flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[20px]" data-icon="hourglass_empty">hourglass_empty</span>
                Construction Milestone Timeline
              </h4>
              <p className="text-on-surface-variant text-[11px] leading-relaxed">
                Key construction stages from the initial site groundbreaking to moving in.
              </p>

              <div className="relative pl-5 border-l border-outline-variant/60 ml-2 space-y-5">
                {[
                  {
                    title: "Groundbreaking & Columns (Month 1-2)",
                    desc: "Clearing site layout, excavation of plot boundaries, column foundation pits and concrete footings."
                  },
                  {
                    title: "Structure & Slab Cast (Month 3-5)",
                    desc: "Erecting columns, beams, casting the ground roof concrete slab (Lantur) with plastic pipe conduits."
                  },
                  {
                    title: "Brickwork & Internal Plaster (Month 6-7)",
                    desc: "Building internal room walls, double coat sand-faced plastering of walls."
                  },
                  {
                    title: "Electrical & Plumbing Routing (Month 8-9)",
                    desc: "Cutting channels for copper wires and plumbing core layout lines."
                  },
                  {
                    title: "Flooring & Doors (Month 10-11)",
                    desc: "Laying Kajaria vitrified floor tiles, installing door frames and applying wall putty coats."
                  },
                  {
                    title: "Painting & Handover (Month 12)",
                    desc: "Asian Paints finishing coat, sanitary plumbing fixtures, and final move-in house warming celebration!"
                  }
                ].map((step, idx) => (
                  <div key={idx} className="relative">
                    <span className="absolute -left-[27px] top-0 w-3 h-3 rounded-full bg-secondary border-2 border-white shadow-sm"></span>
                    <h5 className="font-bold text-[12px] text-primary leading-none mb-1">{step.title}</h5>
                    <p className="text-[11px] text-on-surface-variant leading-relaxed">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Save specs button */}
          <button
            onClick={handleSaveToProject}
            className="w-full py-4 bg-primary text-on-primary font-label-md text-label-md rounded-lg hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer shadow"
          >
            <span className="material-symbols-outlined" data-icon="bookmark_added">
              bookmark_added
            </span>
            Add 3D specs to project details
          </button>
        </div>
      </div>
    </div>
  );
}
