"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  DollarSign,
  Shield,
  Users,
  MapPin,
  Image as ImageIcon,
  FileText,
  User,
  Mail,
  CheckCircle2,
  AlertCircle,
  Plus,
  X,
  Sparkles,
  Info
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useSession } from "@/lib/auth-client";
import { studioCategories } from "@/data/mockData";

const POPULAR_AMENITIES = [
  "High-Speed Wi-Fi",
  "Soundproofed",
  "Air Conditioning",
  "Natural Daylight",
  "Cyclorama Wall",
  "Freight Elevator",
  "Grip & Lighting Gear",
  "Vocal Isolation Booth",
  "Dressing & Makeup Room",
  "Restroom / Green Room",
  "Wheelchair Accessible",
  "Free On-site Parking"
];

export default function AddStudioPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    hourlyRate: "",
    securityDeposit: "",
    capacity: "",
    location: "",
    imageUrl: "",
    overview: ""
  });

  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [customAmenityInput, setCustomAmenityInput] = useState("");
  const [galleryImages, setGalleryImages] = useState([]);
  const [galleryInput, setGalleryInput] = useState("");
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. Client-side authentication guard redirect
  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/login?callbackUrl=%2Fadd-studio");
    }
  }, [isPending, session, router]);

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    // Clear error on edit if field was previously touched
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({
      ...prev,
      [name]: true
    }));
    validateField(name, formData[name]);
  };

  // Toggle Predefined Amenity
  const toggleAmenity = (amenity) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((item) => item !== amenity)
        : [...prev, amenity]
    );
  };

  // Add Custom Amenity
  const handleAddCustomAmenity = (e) => {
    e.preventDefault();
    const trimmed = customAmenityInput.trim();
    if (trimmed && !selectedAmenities.includes(trimmed)) {
      setSelectedAmenities((prev) => [...prev, trimmed]);
      setCustomAmenityInput("");
    }
  };

  const removeAmenity = (amenityToRemove) => {
    setSelectedAmenities((prev) => prev.filter((a) => a !== amenityToRemove));
  };

  const handleAddGalleryImage = (e) => {
    e.preventDefault();
    const trimmed = galleryInput.trim();
    if (!trimmed) return;
    if (galleryImages.length >= 8) {
      toast.error("You can add up to 8 additional gallery photos.");
      return;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        toast.error("Gallery image URL must use http or https protocol.");
        return;
      }
    } catch {
      toast.error("Please enter a valid gallery image URL.");
      return;
    }
    if (!galleryImages.includes(trimmed)) {
      setGalleryImages((prev) => [...prev, trimmed]);
    }
    setGalleryInput("");
  };

  const removeGalleryImage = (urlToRemove) => {
    setGalleryImages((prev) => prev.filter((u) => u !== urlToRemove));
  };

  // Validation Logic
  const validateField = (name, value) => {
    let error = "";

    switch (name) {
      case "title":
        if (!value.trim()) {
          error = "Studio title is required.";
        } else if (value.trim().length < 5) {
          error = "Title must be at least 5 characters.";
        }
        break;

      case "category":
        if (!value) {
          error = "Please select a category.";
        }
        break;

      case "hourlyRate":
        if (value === "" || value === null || value === undefined) {
          error = "Hourly rate is required.";
        } else {
          const num = Number(value);
          if (isNaN(num) || num <= 0) {
            error = "Hourly rate must be a positive number greater than 0.";
          }
        }
        break;

      case "securityDeposit":
        if (value === "" || value === null || value === undefined) {
          error = "Security deposit is required.";
        } else {
          const num = Number(value);
          if (isNaN(num) || num < 0) {
            error = "Security deposit must be a non-negative number (0 or higher).";
          }
        }
        break;

      case "capacity":
        if (value === "" || value === null || value === undefined) {
          error = "Capacity is required.";
        } else {
          const num = Number(value);
          if (isNaN(num) || num <= 0 || !Number.isInteger(num)) {
            error = "Capacity must be a positive whole integer (e.g., 1, 5, 20).";
          }
        }
        break;

      case "location":
        if (!value.trim()) {
          error = "Studio location is required.";
        } else if (value.trim().length < 4) {
          error = "Please provide a valid city, neighborhood, or address.";
        }
        break;

      case "imageUrl":
        if (!value.trim()) {
          error = "Main image URL is required.";
        } else {
          try {
            const parsed = new URL(value.trim());
            if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
              error = "Image URL must use http or https protocol.";
            }
          } catch {
            error = "Please enter a valid web URL (e.g. https://images.unsplash.com/...).";
          }
        }
        break;

      case "overview":
        if (!value.trim()) {
          error = "Studio overview is required.";
        } else if (value.trim().length < 30) {
          error = `Studio overview must be at least 30 characters (currently ${value.trim().length}).`;
        }
        break;

      default:
        break;
    }

    setErrors((prev) => ({
      ...prev,
      [name]: error
    }));

    return error;
  };

  // Validate Entire Form
  const validateForm = () => {
    const newErrors = {};
    const fieldsToValidate = [
      "title",
      "category",
      "hourlyRate",
      "securityDeposit",
      "capacity",
      "location",
      "imageUrl",
      "overview"
    ];

    fieldsToValidate.forEach((field) => {
      const err = validateField(field, formData[field]);
      if (err) {
        newErrors[field] = err;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) {
      return;
    }

    // Mark all as touched
    const allTouched = {
      title: true,
      category: true,
      hourlyRate: true,
      securityDeposit: true,
      capacity: true,
      location: true,
      imageUrl: true,
      overview: true
    };
    setTouched(allTouched);

    const isValid = validateForm();

    if (!isValid) {
      toast.error("Please resolve all highlighted form validation errors.");
      return;
    }

    setIsSubmitting(true);

    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const payload = {
        title: formData.title.trim(),
        category: formData.category,
        location: formData.location.trim(),
        hourlyRate: Number(formData.hourlyRate),
        securityDeposit: Number(formData.securityDeposit),
        capacity: Number(formData.capacity),
        imageUrl: formData.imageUrl.trim(),
        galleryImages,
        overview: formData.overview.trim(),
        features: selectedAmenities
      };

      const response = await fetch(`${apiBaseUrl}/api/studios`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(payload)
      });

      let json = null;
      try {
        json = await response.json();
      } catch {
        json = null;
      }

      if (response.status === 201) {
        toast.success(json?.message || "Studio listing created successfully.");
        router.push("/my-listings");
        return;
      }

      if (response.status === 400) {
        if (json?.errors && typeof json.errors === "object" && !Array.isArray(json.errors)) {
          setErrors((prev) => ({
            ...prev,
            ...json.errors
          }));
        }
        toast.error(json?.message || "Studio validation failed. Please review your entries.");
        return;
      }

      if (response.status === 401) {
        toast.error(json?.message || "Your session has expired. Please sign in again.");
        router.push("/login");
        return;
      }

      toast.error(json?.message || "Unable to create studio listing. Please try again.");
    } catch {
      toast.error("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Loading state while checking session
  if (isPending) {
    return (
      <div className="flex min-h-screen flex-col bg-white">
        <Navbar />
        <main className="flex flex-1 items-center justify-center py-32">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
            <p className="text-sm font-medium text-neutral-600">
              Verifying host authentication session...
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // If unauthenticated, redirect hook is running, show redirecting state
  if (!session?.user) {
    return (
      <div className="flex min-h-screen flex-col bg-white">
        <Navbar />
        <main className="flex flex-1 items-center justify-center py-32">
          <div className="flex flex-col items-center gap-3 text-center">
            <Info className="h-8 w-8 text-amber-600" />
            <h2 className="text-lg font-bold text-neutral-900">Sign In Required</h2>
            <p className="text-sm text-neutral-500 max-w-sm">
              You must be logged in to list a creative studio. Redirecting you to login...
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const authenticatedUser = session.user;

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50/60">
      <Navbar />

      <main className="flex-1 pb-24 pt-8">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb & Navigation */}
          <div className="mb-6">
            <Link
              href="/studios"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-neutral-600 transition hover:text-amber-600"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              <span>Back to Explore Studios</span>
            </Link>
          </div>

          {/* Page Heading */}
          <div className="mb-10 space-y-2">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-800">
                Host Portal
              </span>
              <span className="flex items-center gap-1 text-xs font-medium text-neutral-500">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                List Your Space
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
              Add New Creative Studio
            </h1>
            <p className="text-sm text-neutral-600 sm:text-base">
              Share your production stage, music room, photo loft, or workspace with trusted local creators.
            </p>
          </div>

          {/* Add Studio Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-8">
            {/* 1. Host Profile Verification (Read-Only) */}
            <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex items-center gap-3 border-b border-neutral-100 pb-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-neutral-900">Host Identity</h2>
                  <p className="text-xs text-neutral-500">
                    Your authenticated account is automatically assigned as the studio host.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                    Host Name
                  </label>
                  <div className="relative mt-2">
                    <input
                      type="text"
                      readOnly
                      disabled
                      value={authenticatedUser.name || "Studio Host"}
                      className="block w-full rounded-xl border border-neutral-200 bg-neutral-100/80 px-4 py-3 text-sm font-semibold text-neutral-700 cursor-not-allowed shadow-inner"
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    </div>
                  </div>
                  <p className="mt-1.5 text-[11px] text-neutral-400">
                    Synced from your active profile. Cannot be altered.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                    Host Email
                  </label>
                  <div className="relative mt-2">
                    <input
                      type="email"
                      readOnly
                      disabled
                      value={authenticatedUser.email || ""}
                      className="block w-full rounded-xl border border-neutral-200 bg-neutral-100/80 px-4 py-3 text-sm font-semibold text-neutral-700 cursor-not-allowed shadow-inner"
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <Mail className="h-4 w-4 text-neutral-400" />
                    </div>
                  </div>
                  <p className="mt-1.5 text-[11px] text-neutral-400">
                    Booking notifications will be sent to this verified address.
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Basic Information */}
            <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex items-center gap-3 border-b border-neutral-100 pb-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-neutral-900">Studio Basics</h2>
                  <p className="text-xs text-neutral-500">
                    Name, category, and physical location of your creative space.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-6">
                {/* Title */}
                <div>
                  <label htmlFor="title" className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
                    Studio Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="title"
                    name="title"
                    type="text"
                    value={formData.title}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="e.g. The Daylight Industrial Loft & Cyclorama"
                    className={`mt-2 block w-full rounded-xl border px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 transition focus:outline-none focus:ring-2 ${
                      touched.title && errors.title
                        ? "border-red-300 bg-red-50/20 focus:border-red-500 focus:ring-red-200"
                        : "border-neutral-200 focus:border-amber-500 focus:ring-amber-200"
                    }`}
                  />
                  {touched.title && errors.title && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{errors.title}</span>
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {/* Category */}
                  <div>
                    <label htmlFor="category" className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`mt-2 block w-full rounded-xl border bg-white px-4 py-3 text-sm text-neutral-900 transition focus:outline-none focus:ring-2 ${
                        touched.category && errors.category
                          ? "border-red-300 bg-red-50/20 focus:border-red-500 focus:ring-red-200"
                          : "border-neutral-200 focus:border-amber-500 focus:ring-amber-200"
                      }`}
                    >
                      <option value="">Select a studio category...</option>
                      {studioCategories.map((cat) => (
                        <option key={cat.id} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    {touched.category && errors.category && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
                        <AlertCircle className="h-3.5 w-3.5" />
                        <span>{errors.category}</span>
                      </p>
                    )}
                  </div>

                  {/* Location */}
                  <div>
                    <label htmlFor="location" className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
                      Location <span className="text-red-500">*</span>
                    </label>
                    <div className="relative mt-2">
                      <input
                        id="location"
                        name="location"
                        type="text"
                        value={formData.location}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="e.g. SoHo, New York, NY"
                        className={`block w-full rounded-xl border px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 transition focus:outline-none focus:ring-2 ${
                          touched.location && errors.location
                            ? "border-red-300 bg-red-50/20 focus:border-red-500 focus:ring-red-200"
                            : "border-neutral-200 focus:border-amber-500 focus:ring-amber-200"
                        }`}
                      />
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <MapPin className="h-4 w-4 text-neutral-400" />
                      </div>
                    </div>
                    {touched.location && errors.location && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
                        <AlertCircle className="h-3.5 w-3.5" />
                        <span>{errors.location}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Pricing & Space Capacity */}
            <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex items-center gap-3 border-b border-neutral-100 pb-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <DollarSign className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-neutral-900">Pricing & Capacity</h2>
                  <p className="text-xs text-neutral-500">
                    Transparent rental rates, security deposits, and guest capacity limits.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
                {/* Hourly Rate */}
                <div>
                  <label htmlFor="hourlyRate" className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
                    Hourly Rate ($/hr) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative mt-2">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-neutral-400 font-semibold">
                      $
                    </div>
                    <input
                      id="hourlyRate"
                      name="hourlyRate"
                      type="number"
                      min="1"
                      step="1"
                      value={formData.hourlyRate}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="85"
                      className={`block w-full rounded-xl border pl-8 pr-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 transition focus:outline-none focus:ring-2 ${
                        touched.hourlyRate && errors.hourlyRate
                          ? "border-red-300 bg-red-50/20 focus:border-red-500 focus:ring-red-200"
                          : "border-neutral-200 focus:border-amber-500 focus:ring-amber-200"
                      }`}
                    />
                  </div>
                  {touched.hourlyRate && errors.hourlyRate && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{errors.hourlyRate}</span>
                    </p>
                  )}
                </div>

                {/* Security Deposit */}
                <div>
                  <label htmlFor="securityDeposit" className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
                    Deposit ($) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative mt-2">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-neutral-400 font-semibold">
                      $
                    </div>
                    <input
                      id="securityDeposit"
                      name="securityDeposit"
                      type="number"
                      min="0"
                      step="1"
                      value={formData.securityDeposit}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="100"
                      className={`block w-full rounded-xl border pl-8 pr-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 transition focus:outline-none focus:ring-2 ${
                        touched.securityDeposit && errors.securityDeposit
                          ? "border-red-300 bg-red-50/20 focus:border-red-500 focus:ring-red-200"
                          : "border-neutral-200 focus:border-amber-500 focus:ring-amber-200"
                      }`}
                    />
                  </div>
                  {touched.securityDeposit && errors.securityDeposit && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{errors.securityDeposit}</span>
                    </p>
                  )}
                </div>

                {/* Capacity */}
                <div>
                  <label htmlFor="capacity" className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
                    Max Capacity <span className="text-red-500">*</span>
                  </label>
                  <div className="relative mt-2">
                    <input
                      id="capacity"
                      name="capacity"
                      type="number"
                      min="1"
                      step="1"
                      value={formData.capacity}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="12"
                      className={`block w-full rounded-xl border px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 transition focus:outline-none focus:ring-2 ${
                        touched.capacity && errors.capacity
                          ? "border-red-300 bg-red-50/20 focus:border-red-500 focus:ring-red-200"
                          : "border-neutral-200 focus:border-amber-500 focus:ring-amber-200"
                      }`}
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <Users className="h-4 w-4 text-neutral-400" />
                    </div>
                  </div>
                  {touched.capacity && errors.capacity && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{errors.capacity}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* 4. Media & Overview */}
            <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex items-center gap-3 border-b border-neutral-100 pb-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <ImageIcon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-neutral-900">Media & Overview</h2>
                  <p className="text-xs text-neutral-500">
                    Cover photo URL and full production narrative.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-6">
                {/* Main Image URL */}
                <div>
                  <label htmlFor="imageUrl" className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
                    Main Image URL <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="imageUrl"
                    name="imageUrl"
                    type="url"
                    value={formData.imageUrl}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=1200"
                    className={`mt-2 block w-full rounded-xl border px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 transition focus:outline-none focus:ring-2 ${
                      touched.imageUrl && errors.imageUrl
                        ? "border-red-300 bg-red-50/20 focus:border-red-500 focus:ring-red-200"
                        : "border-neutral-200 focus:border-amber-500 focus:ring-amber-200"
                    }`}
                  />
                  {touched.imageUrl && errors.imageUrl && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{errors.imageUrl}</span>
                    </p>
                  )}
                  <p className="mt-1.5 text-[11px] text-neutral-400">
                    Must be a valid web image URL (HTTP or HTTPS).
                  </p>
                </div>

                {/* Additional Gallery Photos (Optional) */}
                <div>
                  <label htmlFor="galleryImageInput" className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
                    Gallery Photos <span className="font-normal normal-case text-neutral-400">(Optional, up to 8)</span>
                  </label>
                  <div className="mt-2 flex gap-2">
                    <input
                      id="galleryImageInput"
                      type="url"
                      value={galleryInput}
                      onChange={(e) => setGalleryInput(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="block flex-1 rounded-xl border border-neutral-200 px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddGalleryImage(e);
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleAddGalleryImage}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-100 px-4 py-2.5 text-xs font-bold text-neutral-800 transition hover:bg-neutral-200"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Photo</span>
                    </button>
                  </div>
                  {galleryImages.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {galleryImages.map((url, idx) => (
                        <span
                          key={`${url}-${idx}`}
                          className="inline-flex max-w-xs items-center gap-1.5 rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700"
                        >
                          <span className="truncate">Photo {idx + 1}: {url}</span>
                          <button
                            type="button"
                            onClick={() => removeGalleryImage(url)}
                            className="rounded p-0.5 text-neutral-400 transition hover:bg-neutral-200 hover:text-neutral-700"
                            aria-label={`Remove gallery photo ${idx + 1}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Studio Overview */}
                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="overview" className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
                      Studio Overview & House Rules <span className="text-red-500">*</span>
                    </label>
                    <span className="text-xs text-neutral-400">
                      Min 30 characters ({formData.overview.trim().length} entered)
                    </span>
                  </div>
                  <textarea
                    id="overview"
                    name="overview"
                    rows={5}
                    value={formData.overview}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Describe your studio's unique features, acoustic treatment, lighting setup, load-in access, and production expectations..."
                    className={`mt-2 block w-full rounded-xl border px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 transition focus:outline-none focus:ring-2 ${
                      touched.overview && errors.overview
                        ? "border-red-300 bg-red-50/20 focus:border-red-500 focus:ring-red-200"
                        : "border-neutral-200 focus:border-amber-500 focus:ring-amber-200"
                    }`}
                  />
                  {touched.overview && errors.overview && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{errors.overview}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* 5. Amenities & Equipment */}
            <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex items-center gap-3 border-b border-neutral-100 pb-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-neutral-900">Amenities & Verified Gear</h2>
                  <p className="text-xs text-neutral-500">
                    Select all equipment and services included with the studio booking.
                  </p>
                </div>
              </div>

              {/* Predefined Amenity Pills */}
              <div className="mt-6">
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-3">
                  Popular Amenities
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {POPULAR_AMENITIES.map((amenity) => {
                    const isSelected = selectedAmenities.includes(amenity);
                    return (
                      <button
                        type="button"
                        key={amenity}
                        onClick={() => toggleAmenity(amenity)}
                        className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          isSelected
                            ? "bg-amber-500 text-white shadow-xs"
                            : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                        }`}
                      >
                        {isSelected && <CheckCircle2 className="h-3.5 w-3.5 text-white" />}
                        <span>{amenity}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Amenity Entry */}
              <div className="mt-6 pt-5 border-t border-neutral-100">
                <label htmlFor="customAmenity" className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
                  Add Custom Amenity or Gear
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="customAmenity"
                    type="text"
                    value={customAmenityInput}
                    onChange={(e) => setCustomAmenityInput(e.target.value)}
                    placeholder="e.g. 4K Blackmagic Camera Kit, Smoke Machine"
                    className="block flex-1 rounded-xl border border-neutral-200 px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddCustomAmenity(e);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomAmenity}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-100 px-4 py-2.5 text-xs font-bold text-neutral-800 transition hover:bg-neutral-200"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add</span>
                  </button>
                </div>

                {/* Selected Custom Amenities Tags */}
                {selectedAmenities.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-medium text-neutral-500 mb-2">
                      Currently Selected ({selectedAmenities.length}):
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedAmenities.map((item) => (
                        <span
                          key={item}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-800"
                        >
                          <span>{item}</span>
                          <button
                            type="button"
                            onClick={() => removeAmenity(item)}
                            className="rounded p-0.5 text-neutral-400 transition hover:bg-neutral-200 hover:text-neutral-700"
                            aria-label={`Remove ${item}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4">
              <Link
                href="/studios"
                className="w-full sm:w-auto rounded-xl border border-neutral-300 bg-white px-6 py-3.5 text-center text-sm font-semibold text-neutral-700 shadow-xs transition hover:bg-neutral-50"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-8 py-3.5 text-sm font-bold text-white shadow-md transition ${
                  isSubmitting
                    ? "cursor-not-allowed opacity-60"
                    : "hover:bg-neutral-800 active:scale-[0.98]"
                }`}
              >
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span>{isSubmitting ? "Creating Studio..." : "Review Studio Details"}</span>
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
