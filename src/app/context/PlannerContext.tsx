"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface Project {
  id: string;
  title: string;
  date: string;
  area: number;
  floors: string;
  bedrooms: number;
  bathrooms: number;
  budgetType: "Economy" | "Standard" | "Luxury";
  cost: string;
  layoutOptionSelected: string;
  unit: "Feet" | "Meters";
  length: number;
  width: number;
  amenities: string[];
  status: "In Progress" | "Completed";
}

interface FormState {
  length: number;
  width: number;
  unit: "Feet" | "Meters";
  floors: string;
  bedrooms: number;
  bathrooms: number;
  amenities: string[];
  budgetType: "Economy" | "Standard" | "Luxury";
}

interface PlannerContextType {
  projects: Project[];
  formState: FormState;
  setFormState: React.Dispatch<React.SetStateAction<FormState>>;
  addProject: (project: Omit<Project, "id" | "date">) => void;
  deleteProject: (id: string) => void;
  initializeNewForm: () => void;
}

const defaultProjects: Project[] = [
  {
    id: "proj_1",
    title: "Scandinavian Lake House",
    date: "Oct 12, 2023",
    area: 2450,
    floors: "G+2",
    bedrooms: 4,
    bathrooms: 3,
    budgetType: "Luxury",
    cost: "₹65 Lakh - ₹80 Lakh",
    layoutOptionSelected: "Premium Layout",
    unit: "Feet",
    length: 50,
    width: 60,
    amenities: ["Kitchen", "Dining", "Parking", "Garden", "Balcony"],
    status: "In Progress"
  },
  {
    id: "proj_2",
    title: "Urban Loft Concept",
    date: "Sep 28, 2023",
    area: 850,
    floors: "G+1",
    bedrooms: 2,
    bathrooms: 1,
    budgetType: "Economy",
    cost: "₹18 Lakh - ₹22 Lakh",
    layoutOptionSelected: "Budget Layout",
    unit: "Feet",
    length: 25,
    width: 40,
    amenities: ["Kitchen", "Dining", "Balcony"],
    status: "Completed"
  },
  {
    id: "proj_3",
    title: "Minimalist Guest Suite",
    date: "Sep 15, 2023",
    area: 420,
    floors: "G+0",
    bedrooms: 1,
    bathrooms: 1,
    budgetType: "Standard",
    cost: "₹8 Lakh - ₹11 Lakh",
    layoutOptionSelected: "Family Layout",
    unit: "Feet",
    length: 20,
    width: 21,
    amenities: ["Kitchen", "Dining", "Directional"],
    status: "Completed"
  }
];

const initialFormState: FormState = {
  length: 40,
  width: 30,
  unit: "Feet",
  floors: "G+1",
  bedrooms: 3,
  bathrooms: 2,
  amenities: ["Kitchen", "Dining", "Balcony", "Directional"],
  budgetType: "Standard"
};

const PlannerContext = createContext<PlannerContextType | undefined>(undefined);

export function PlannerProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [formState, setFormState] = useState<FormState>(initialFormState);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedProjects = localStorage.getItem("ai_house_planner_projects");
      if (storedProjects) {
        try {
          setProjects(JSON.parse(storedProjects));
        } catch (e) {
          setProjects(defaultProjects);
        }
      } else {
        setProjects(defaultProjects);
        localStorage.setItem("ai_house_planner_projects", JSON.stringify(defaultProjects));
      }
      setIsInitialized(true);
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    if (isInitialized && typeof window !== "undefined") {
      localStorage.setItem("ai_house_planner_projects", JSON.stringify(projects));
    }
  }, [projects, isInitialized]);

  const addProject = (newProjectData: Omit<Project, "id" | "date">) => {
    const today = new Date();
    const formattedDate = today.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });

    const newProject: Project = {
      ...newProjectData,
      id: `proj_${Date.now()}`,
      date: formattedDate
    };

    setProjects((prev) => [newProject, ...prev]);
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const initializeNewForm = () => {
    setFormState(initialFormState);
  };

  return (
    <PlannerContext.Provider
      value={{
        projects,
        formState,
        setFormState,
        addProject,
        deleteProject,
        initializeNewForm
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
}

export function usePlanner() {
  const context = useContext(PlannerContext);
  if (!context) {
    throw new Error("usePlanner must be used within a PlannerProvider");
  }
  return context;
}
