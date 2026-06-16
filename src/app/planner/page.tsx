"use client";

import { useRouter } from "next/navigation";
import { usePlanner } from "@/app/context/PlannerContext";

export default function PlannerForm() {
  const router = useRouter();
  const { formState, setFormState } = usePlanner();

  // Helper to parse G+X string into number of floors
  const getFloorCount = (floorStr: string): number => {
    const match = floorStr.match(/G\+(\d+)/);
    return match ? parseInt(match[1]) + 1 : 1;
  };

  // Helper to map floor number back to G+X string
  const formatFloorString = (num: number): string => {
    return `G+${num - 1}`;
  };

  // Calculation for built-up area: Length * Width * Floors * 0.7 (coverage ratio)
  const calculateBuiltUpArea = (): number => {
    const floorsCount = getFloorCount(formState.floors);
    const area = formState.length * formState.width * floorsCount * 0.7;
    return Math.round(area);
  };

  const handleDimensionChange = (key: "length" | "width", val: string) => {
    const num = parseFloat(val) || 0;
    setFormState((prev) => ({
      ...prev,
      [key]: num
    }));
  };

  const toggleUnit = (unit: "Feet" | "Meters") => {
    if (formState.unit === unit) return;

    // Optional unit conversion when switching
    setFormState((prev) => {
      let newLength = prev.length;
      let newWidth = prev.width;
      if (unit === "Meters") {
        // convert feet to meters (approx)
        newLength = Math.round(prev.length * 0.3048 * 10) / 10;
        newWidth = Math.round(prev.width * 0.3048 * 10) / 10;
      } else {
        // convert meters to feet (approx)
        newLength = Math.round(prev.length / 0.3048);
        newWidth = Math.round(prev.width / 0.3048);
      }
      return {
        ...prev,
        unit,
        length: newLength,
        width: newWidth
      };
    });
  };

  const adjustStepper = (key: "bedrooms" | "bathrooms" | "floors", direction: "up" | "down") => {
    setFormState((prev) => {
      let currentVal = 0;
      let min = 1;
      let max = 6;

      if (key === "floors") {
        currentVal = getFloorCount(prev.floors);
        min = 1; // G+0
        max = 4; // G+3
      } else {
        currentVal = prev[key];
        min = 1;
        max = key === "bedrooms" ? 6 : 4;
      }

      let newVal = currentVal;
      if (direction === "up" && currentVal < max) {
        newVal = currentVal + 1;
      } else if (direction === "down" && currentVal > min) {
        newVal = currentVal - 1;
      }

      return {
        ...prev,
        [key]: key === "floors" ? formatFloorString(newVal) : newVal
      };
    });
  };

  const toggleAmenity = (name: string) => {
    setFormState((prev) => {
      const isChecked = prev.amenities.includes(name);
      const newAmenities = isChecked
        ? prev.amenities.filter((a) => a !== name)
        : [...prev.amenities, name];
      return {
        ...prev,
        amenities: newAmenities
      };
    });
  };

  const setBudget = (type: "Economy" | "Standard" | "Luxury") => {
    setFormState((prev) => ({
      ...prev,
      budgetType: type
    }));
  };

  const handleNextStep = () => {
    if (formState.length <= 0 || formState.width <= 0) {
      alert("Please enter valid length and width values.");
      return;
    }
    router.push("/planner/results");
  };

  return (
    <div className="pt-24 pb-24 md:pb-12 px-margin-mobile md:px-margin-desktop max-w-screen-xl mx-auto min-h-screen">
      {/* Progress Header */}
      <section className="mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-label-sm text-label-sm text-secondary uppercase tracking-widest mb-1">Step 1 of 3</p>
            <h2 className="font-headline-lg text-headline-lg text-primary">Plot Details & Requirements</h2>
          </div>
          <div className="w-full md:w-64 h-2 bg-surface-container rounded-full overflow-hidden">
            <div className="w-1/3 h-full bg-secondary transition-all duration-500"></div>
          </div>
        </div>
      </section>

      {/* Quick Plot Suggestions */}
      <section className="mb-12 no-print">
        <h3 className="font-headline-md text-headline-md text-primary mb-3 flex items-center gap-2 font-bold">
          <span className="material-symbols-outlined text-secondary" data-icon="explore">explore</span>
          Quick Start: Standard Plot Plans
        </h3>
        <p className="font-body-md text-body-md text-on-surface-variant mb-6">
          Select one of the standard Indian plot layouts to instantly pre-populate parameters and room configurations:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: "Compact House Plan",
              size: "20x30",
              desc: "600 sq.ft • Small Duplex",
              length: 30,
              width: 20,
              floors: "G+1",
              bedrooms: 2,
              bathrooms: 2,
              budget: "Economy",
              amenities: ["Kitchen", "Dining", "Balcony"]
            },
            {
              title: "Standard Indian Duplex",
              size: "30x40",
              desc: "1,200 sq.ft • Most Popular",
              length: 40,
              width: 30,
              floors: "G+1",
              bedrooms: 3,
              bathrooms: 2,
              budget: "Standard",
              amenities: ["Kitchen", "Dining", "Parking", "Balcony", "Directional"]
            },
            {
              title: "Spacious Family Plan",
              size: "30x50",
              desc: "1,500 sq.ft • Double Storey",
              length: 50,
              width: 30,
              floors: "G+1",
              bedrooms: 3,
              bathrooms: 3,
              budget: "Standard",
              amenities: ["Kitchen", "Dining", "Parking", "Garden", "Balcony", "Directional"]
            },
            {
              title: "Luxury Duplex Villa",
              size: "40x60",
              desc: "2,400 sq.ft • Premium Build",
              length: 60,
              width: 40,
              floors: "G+2",
              bedrooms: 4,
              bathrooms: 4,
              budget: "Luxury",
              amenities: ["Kitchen", "Dining", "Parking", "Garden", "Balcony", "Directional"]
            }
          ].map((plan, idx) => (
            <div
              key={idx}
              onClick={() => {
                setFormState({
                  length: plan.length,
                  width: plan.width,
                  unit: "Feet",
                  floors: plan.floors,
                  bedrooms: plan.bedrooms,
                  bathrooms: plan.bathrooms,
                  amenities: plan.amenities,
                  budgetType: plan.budget as any
                });
              }}
              className="bg-surface-container-lowest border border-outline-variant hover:border-secondary hover:shadow-md transition-all rounded-xl p-5 cursor-pointer flex flex-col justify-between group select-none"
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-primary group-hover:text-secondary text-sm">{plan.title}</span>
                  <span className="bg-secondary-fixed text-on-secondary-fixed-variant font-mono font-bold text-[10px] px-2 py-0.5 rounded">
                    {plan.size} ft
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant font-medium mt-1">{plan.desc}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-outline-variant/30 flex items-center justify-between text-[11px] text-outline font-label-sm">
                <span>{plan.bedrooms} BHK • {plan.floors}</span>
                <span className="text-secondary font-semibold group-hover:translate-x-1 transition-transform">Apply Plan →</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Form Layout: Bento Style Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        
        {/* Plot Dimensions Card */}
        <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-8">
            <span className="material-symbols-outlined text-secondary" data-icon="square_foot">
              square_foot
            </span>
            <h3 className="font-headline-md text-headline-md text-primary">Plot Dimensions</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div className="space-y-2">
              <label className="font-label-md text-label-md text-on-surface-variant block">Plot Length</label>
              <div className="relative">
                <input
                  className="w-full h-10 px-4 border border-outline rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary bg-transparent"
                  placeholder="0.00"
                  type="number"
                  min="1"
                  value={formState.length || ""}
                  onChange={(e) => handleDimensionChange("length", e.target.value)}
                />
                <span className="absolute right-4 top-2.5 font-label-sm text-on-surface-variant uppercase">
                  {formState.unit === "Feet" ? "ft" : "m"}
                </span>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="font-label-md text-label-md text-on-surface-variant block">Plot Width</label>
              <div className="relative">
                <input
                  className="w-full h-10 px-4 border border-outline rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary bg-transparent"
                  placeholder="0.00"
                  type="number"
                  min="1"
                  value={formState.width || ""}
                  onChange={(e) => handleDimensionChange("width", e.target.value)}
                />
                <span className="absolute right-4 top-2.5 font-label-sm text-on-surface-variant uppercase">
                  {formState.unit === "Feet" ? "ft" : "m"}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-surface-container-low rounded-lg border border-outline-variant/30">
            <span className="font-label-md text-label-md text-primary">Measurement Unit</span>
            <div className="flex bg-white p-1 rounded-lg border border-outline-variant">
              <button
                onClick={() => toggleUnit("Feet")}
                className={`px-4 py-1 rounded-md text-label-sm font-semibold transition-all ${
                  formState.unit === "Feet" ? "bg-secondary text-white" : "text-on-surface-variant hover:bg-surface-container"
                }`}
              >
                Feet
              </button>
              <button
                onClick={() => toggleUnit("Meters")}
                className={`px-4 py-1 rounded-md text-label-sm font-semibold transition-all ${
                  formState.unit === "Meters" ? "bg-secondary text-white" : "text-on-surface-variant hover:bg-surface-container"
                }`}
              >
                Meters
              </button>
            </div>
          </div>
        </div>

        {/* Configuration Summary (Right Rail) */}
        <div className="lg:col-span-4 space-y-gutter">
          <div className="bg-primary text-white p-8 rounded-xl relative overflow-hidden h-full flex flex-col justify-between">
            <div className="relative z-10">
              <h3 className="font-headline-md text-headline-md mb-2">Build Potential</h3>
              <p className="font-body-md text-body-md opacity-80 mb-6">Estimated maximum built-up area based on your inputs.</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold">
                  {calculateBuiltUpArea().toLocaleString()}
                </span>
                <span className="font-label-md opacity-70">
                  sq. {formState.unit === "Feet" ? "ft" : "m"}
                </span>
              </div>
            </div>
            <div className="absolute -right-4 -bottom-4 opacity-10 pointer-events-none">
              <span className="material-symbols-outlined" data-icon="foundation" style={{ fontSize: "120px" }}>
                foundation
              </span>
            </div>
          </div>
        </div>

        {/* Steppers & Parameters */}
        <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant p-6 rounded-xl space-y-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between border-b border-outline-variant/30 pb-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-on-surface-variant" data-icon="layers">
                layers
              </span>
              <span className="font-label-md text-label-md text-primary font-semibold">Floors</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => adjustStepper("floors", "down")}
                className="w-8 h-8 rounded-full border border-outline-variant flex items-center justify-center hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" data-icon="remove">
                  remove
                </span>
              </button>
              <span className="font-bold text-lg min-w-[40px] text-center">{formState.floors}</span>
              <button
                onClick={() => adjustStepper("floors", "up")}
                className="w-8 h-8 rounded-full border border-outline-variant flex items-center justify-center hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" data-icon="add">
                  add
                </span>
              </button>
            </div>
          </div>
          
          <div className="flex items-center justify-between border-b border-outline-variant/30 pb-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-on-surface-variant" data-icon="bed">
                bed
              </span>
              <span className="font-label-md text-label-md text-primary font-semibold">Bedrooms</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => adjustStepper("bedrooms", "down")}
                className="w-8 h-8 rounded-full border border-outline-variant flex items-center justify-center hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" data-icon="remove">
                  remove
                </span>
              </button>
              <span className="font-bold text-lg min-w-[40px] text-center">{formState.bedrooms}</span>
              <button
                onClick={() => adjustStepper("bedrooms", "up")}
                className="w-8 h-8 rounded-full border border-outline-variant flex items-center justify-center hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" data-icon="add">
                  add
                </span>
              </button>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-on-surface-variant" data-icon="bathtub">
                bathtub
              </span>
              <span className="font-label-md text-label-md text-primary font-semibold">Bathrooms</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => adjustStepper("bathrooms", "down")}
                className="w-8 h-8 rounded-full border border-outline-variant flex items-center justify-center hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" data-icon="remove">
                  remove
                </span>
              </button>
              <span className="font-bold text-lg min-w-[40px] text-center">{formState.bathrooms}</span>
              <button
                onClick={() => adjustStepper("bathrooms", "up")}
                className="w-8 h-8 rounded-full border border-outline-variant flex items-center justify-center hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" data-icon="add">
                  add
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Amenities/Features Card */}
        <div className="lg:col-span-12 bg-surface-container-lowest border border-outline-variant p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-8">
            <span className="material-symbols-outlined text-secondary" data-icon="grid_view">
              grid_view
            </span>
            <h3 className="font-headline-md text-headline-md text-primary">Required Spaces &amp; Compliance</h3>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {/* Amenity Items */}
            {[
              { id: "Kitchen", label: "Kitchen", icon: "countertops" },
              { id: "Dining", label: "Dining", icon: "dining" },
              { id: "Parking", label: "Parking", icon: "garage" },
              { id: "Garden", label: "Garden", icon: "park" },
              { id: "Balcony", label: "Balcony", icon: "balcony" },
              { id: "Directional", label: "Zoning Alignment", icon: "explore" }
            ].map((item) => {
              const isChecked = formState.amenities.includes(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => toggleAmenity(item.id)}
                  className={`group flex flex-col items-center gap-4 p-6 border rounded-xl cursor-pointer transition-all select-none ${
                    isChecked
                      ? "border-secondary bg-secondary-fixed/20 shadow-sm"
                      : "border-outline-variant hover:border-secondary hover:bg-surface-container-low"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-3xl transition-colors ${
                      isChecked ? "text-secondary font-fill" : "text-on-surface-variant group-hover:text-secondary"
                    }`}
                    data-icon={item.icon}
                  >
                    {item.icon}
                  </span>
                  <span className={`font-label-md text-label-md ${isChecked ? "font-bold text-secondary" : ""}`}>
                    {item.label}
                  </span>
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                      isChecked ? "bg-secondary border-secondary" : "border-outline-variant"
                    }`}
                  >
                    {isChecked && (
                      <span className="material-symbols-outlined text-[14px] text-white" data-icon="check">
                        check
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Budgeting Tier Cards */}
        <div className="lg:col-span-12 bg-surface-container-lowest border border-outline-variant p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-md">
              <div className="flex items-center gap-3 mb-4">
                <span className="material-symbols-outlined text-secondary" data-icon="payments">
                  payments
                </span>
                <h3 className="font-headline-md text-headline-md text-primary">Budget Tiers</h3>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Choose your finish quality. This impacts the AI's selection of materials and complexity of design.
              </p>
            </div>
            
            <div className="w-full lg:w-2/3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => setBudget("Economy")}
                  className={`flex flex-col items-center p-6 border rounded-xl hover:shadow-md transition-all group ${
                    formState.budgetType === "Economy"
                      ? "border-2 border-secondary bg-secondary-fixed/20 shadow-md"
                      : "border-outline-variant"
                  }`}
                >
                  <span className="font-label-md text-label-md mb-2 text-primary">Economy</span>
                  <span className="text-xl font-bold text-primary">₹1,200 - ₹1,500</span>
                  <span className="text-xs text-on-surface-variant">per sq. ft</span>
                </button>
                
                <button
                  onClick={() => setBudget("Standard")}
                  className={`flex flex-col items-center p-6 border rounded-xl hover:shadow-md transition-all group ${
                    formState.budgetType === "Standard"
                      ? "border-2 border-secondary bg-secondary-fixed/20 shadow-md"
                      : "border-outline-variant"
                  }`}
                >
                  <span className="font-label-md text-label-md mb-2 text-primary">Standard</span>
                  <span className="text-xl font-bold text-primary">₹1,600 - ₹2,200</span>
                  <span className="text-xs text-on-surface-variant">per sq. ft</span>
                </button>
                
                <button
                  onClick={() => setBudget("Luxury")}
                  className={`flex flex-col items-center p-6 border rounded-xl hover:shadow-md transition-all group ${
                    formState.budgetType === "Luxury"
                      ? "border-2 border-secondary bg-secondary-fixed/20 shadow-md"
                      : "border-outline-variant"
                  }`}
                >
                  <span className="font-label-md text-label-md mb-2 text-primary">Luxury</span>
                  <span className="text-xl font-bold text-primary">₹2,500+</span>
                  <span className="text-xs text-on-surface-variant">per sq. ft</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Footer Navigation */}
      <div className="mt-12 flex items-center justify-between">
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-2 px-8 py-3 font-label-md text-label-md text-on-surface-variant hover:bg-surface-container rounded-lg transition-all border border-outline-variant"
        >
          <span className="material-symbols-outlined" data-icon="arrow_back">
            arrow_back
          </span>
          Back
        </button>
        
        <button
          onClick={handleNextStep}
          className="flex items-center gap-2 px-12 py-3 font-label-md text-label-md bg-primary text-white hover:bg-primary-container rounded-lg shadow-lg active:scale-95 transition-all"
        >
          Next Step
          <span className="material-symbols-outlined" data-icon="arrow_forward">
            arrow_forward
          </span>
        </button>
      </div>
    </div>
  );
}
