"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { usePlanner, Project } from "@/app/context/PlannerContext";

export default function UserDashboard() {
  const router = useRouter();
  const { projects, deleteProject, setFormState, initializeNewForm } = usePlanner();
  const [emptyStateMock, setEmptyStateMock] = useState(false);

  const handleNewProject = () => {
    initializeNewForm();
    router.push("/planner");
  };

  const handleRegenerate = (proj: Project) => {
    // Populate formState from selected project
    setFormState({
      length: proj.length,
      width: proj.width,
      unit: proj.unit,
      floors: proj.floors,
      bedrooms: proj.bedrooms,
      bathrooms: proj.bathrooms,
      amenities: proj.amenities,
      budgetType: proj.budgetType
    });
    router.push("/planner");
  };

  const handleViewDetails = (proj: Project) => {
    // Set form state to this project, and push to results
    setFormState({
      length: proj.length,
      width: proj.width,
      unit: proj.unit,
      floors: proj.floors,
      bedrooms: proj.bedrooms,
      bathrooms: proj.bathrooms,
      amenities: proj.amenities,
      budgetType: proj.budgetType
    });
    router.push("/planner/results");
  };

  const visibleProjects = emptyStateMock ? [] : projects;

  // Project card image mapping
  const getProjectImage = (title: string) => {
    if (title.toLowerCase().includes("lake")) {
      return "https://lh3.googleusercontent.com/aida-public/AB6AXuAjAMZ4sJ2p1kZCbdjc5vOvooGxk7M7z6Ryy7Tn7MJanAw7hxPl5ilLqtvgue-9NiSUlh8eyJYH3ffcJbBdYVsfVBP-SbyLuaFVAWcKLm1HXTIBzLS3YV89tUwVMuOx6xWFnovI_EaLDRoVK8-o5S79ao4vg_9VkMEIxbpRcaaq4cnpmdvlFhZJQf4dZrQ0U41M6BZfSIb6P6jtchDD8D5EiTtqFP3Vk_L4kc_TSoE1um007kXk4Kwr4g";
    }
    if (title.toLowerCase().includes("loft")) {
      return "https://lh3.googleusercontent.com/aida-public/AB6AXuDH6pBW5WLpyHTLIfvfXf1Y5ZyMwb5vqaMxRZ-6u7tLvWTc4YICw4vE8unuC-7o69kuAcQb2yO-AblSClwyVz7WjnNowf7AJ9wvIhNkE5jc3uxEe9jGBPuOfkTPcCz78nFpZWP7mvfAZvIUZoDHfJVDYfJhvIDe2maA9f5JOmWG5-jUtOt0flDQelVsiizJ7FeA1rCnjQA1VRiCQTMP-OPGl9Cdxj3u58Y3P9_xAkTAm7WZ8kqzXDcbuQ";
    }
    return "https://lh3.googleusercontent.com/aida-public/AB6AXuC9PklwSm0oPd29cJ_-XvgbDWKPgWUbEcdQSdHmQ87kbxz-ZCGoQH-DLZ99yw9Sp8la1I5WwZpKSx3Ow7jWxryPMbpCxLFcy_myh-tvTx4jETtZlGfckjdNimExTx6Q0y_ydOsMi69vr4c2wH6nHxd-rhKitZru2xpzRM8vaAAYEkPjfYgtjV8fADT29t5EGPXUNGLbBGk7JK4HysFJfPfstXH0ynteEQrJkK7Cgc_etLePWW69qRSloQ";
  };

  return (
    <div className="pt-24 pb-32 px-margin-mobile md:px-margin-desktop max-w-max-width mx-auto min-h-screen">
      {/* User Profile Section */}
      <section className="mb-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-8 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm">
          <div className="flex items-center gap-6">
            <div className="relative flex-shrink-0">
              <img
                alt="User Avatar"
                className="w-20 h-20 rounded-full object-cover border-2 border-secondary-container"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBUIXIg_u2-GCOMBWWeDB9bLRnrutYKNPX7nTPO58MaM9gCNzg9dvwklXB2HeFgxL8IXwXS3g_KaduxtqWiCaHJsZuwDkdq3eAK5sHBzdv3B-VhI1LZS9C27Bj9hHJd3j90_rW8FgPgV0O6z80setuaS5gER-jD18hltVekyVG729ahpr9SpMNf8icr7MG8NiDLxzkQL1rory1HhXgA3R6NtZc0uSu3JT3GBEj4ukEHCc2En6jtoUbI9A"
              />
              <span className="absolute bottom-0 right-0 w-6 h-6 bg-secondary-container text-on-secondary-container rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-[14px]" data-icon="verified" style={{ fontVariationSettings: "'FILL' 1" }}>
                  verified
                </span>
              </span>
            </div>
            <div>
              <h2 className="font-headline-lg text-headline-lg text-primary">Julian Thorne</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="font-label-sm text-label-sm px-3 py-1 bg-secondary-fixed text-on-secondary-fixed-variant rounded-full font-bold">Pro Plan</span>
                <span className="text-outline">•</span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">Member since Oct 2023</span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => setEmptyStateMock(!emptyStateMock)}
              className="px-4 py-2 border border-outline text-primary rounded-lg font-label-md text-label-md hover:bg-surface-container-low transition-colors"
            >
              {emptyStateMock ? "Show Projects" : "Toggle Empty State"}
            </button>
            <button
              onClick={handleNewProject}
              className="px-6 py-2 bg-primary text-on-primary rounded-lg font-label-md text-label-md flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
            >
              <span className="material-symbols-outlined" data-icon="add">
                add
              </span>
              New Project
            </button>
            <button className="px-6 py-2 border border-outline text-primary rounded-lg font-label-md text-label-md hover:bg-surface-container-low transition-colors">
              Settings
            </button>
          </div>
        </div>
      </section>

      {/* Recent Projects Section */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h3 className="font-headline-md text-headline-md text-primary">Recent Projects</h3>
          <button className="text-secondary font-label-md text-label-md flex items-center gap-1 hover:underline bg-transparent border-0 cursor-pointer">
            View all designs
            <span className="material-symbols-outlined text-[18px]" data-icon="arrow_forward">
              arrow_forward
            </span>
          </button>
        </div>

        {/* Empty State Layout */}
        {visibleProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-surface-container-low rounded-xl border-2 border-dashed border-outline-variant animate-fade-in">
            <span className="material-symbols-outlined text-6xl text-outline mb-4" data-icon="architecture">
              architecture
            </span>
            <p className="font-headline-md text-headline-md text-on-surface-variant mb-2">No projects yet</p>
            <p className="font-body-md text-body-md text-outline max-w-xs mx-auto mb-8">
              Start your first project to see it here. Our AI will help you draft your dream home in seconds.
            </p>
            <button
              onClick={handleNewProject}
              className="px-8 py-3 bg-secondary text-on-secondary rounded-full font-label-md text-label-md hover:scale-105 transition-all cursor-pointer border-0 shadow"
            >
              Create My First Plan
            </button>
          </div>
        ) : (
          /* Bento Grid for Projects */
          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
            {visibleProjects.map((proj, idx) => {
              // The first item spans 8 columns, other items span 4 columns
              const isLargeCard = idx === 0 && visibleProjects.length > 1;
              const gridSpan = isLargeCard ? "md:col-span-8" : "md:col-span-4";
              const imageClass = isLargeCard ? "aspect-video w-full" : "h-64";

              return (
                <div
                  key={proj.id}
                  className={`${gridSpan} group bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col justify-between`}
                >
                  <div className={`${imageClass} w-full canvas-grid relative flex items-center justify-center overflow-hidden`}>
                    <img
                      alt={proj.title}
                      className={`object-contain drop-shadow-2xl transition-transform duration-500 group-hover:scale-105 ${
                        isLargeCard ? "w-4/5 h-4/5" : "w-3/4 h-3/4"
                      }`}
                      src={getProjectImage(proj.title)}
                    />
                    <div className="absolute top-4 right-4 bg-primary text-on-primary px-3 py-1 rounded-full text-label-sm font-label-sm">
                      {proj.status}
                    </div>
                  </div>
                  
                  <div className="p-8 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-headline-md text-headline-md text-primary mb-1">{proj.title}</h4>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-on-surface-variant text-label-sm font-label-sm mb-6">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px]" data-icon="calendar_today">
                            calendar_today
                          </span>{" "}
                          {proj.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px]" data-icon="square_foot">
                            square_foot
                          </span>{" "}
                          {proj.area.toLocaleString()} sq {proj.unit === "Feet" ? "ft" : "m"}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px]" data-icon="payments">
                            payments
                          </span>{" "}
                          {proj.budgetType}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-2 mt-auto">
                      <button
                        onClick={() => handleViewDetails(proj)}
                        className="flex-1 px-4 py-2 bg-secondary text-on-secondary rounded-lg font-label-md text-label-md hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => handleRegenerate(proj)}
                        className="p-2 border border-outline-variant rounded-lg hover:bg-surface-container transition-colors cursor-pointer flex items-center justify-center text-primary"
                        title="Regenerate"
                      >
                        <span className="material-symbols-outlined text-[20px]" data-icon="refresh">
                          refresh
                        </span>
                      </button>
                      <button
                        onClick={() => deleteProject(proj.id)}
                        className="p-2 border border-outline-variant rounded-lg hover:bg-error-container hover:text-error transition-colors cursor-pointer flex items-center justify-center"
                        title="Delete"
                      >
                        <span className="material-symbols-outlined text-[20px]" data-icon="delete">
                          delete
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
