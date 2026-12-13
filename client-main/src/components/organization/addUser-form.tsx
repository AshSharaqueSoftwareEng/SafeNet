"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Check, AlertCircle, CheckCircle, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Field type definitions
interface BaseField {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "select" | "textarea" | "number";
  placeholder?: string;
  required?: boolean;
  pattern?: RegExp;
  patternMessage?: string;
  minLength?: number;
  minLengthMessage?: string;
  maxLength?: number;
  maxLengthMessage?: string;
  disabled?: boolean;
}

interface SelectField extends BaseField {
  type: "select";
  options: Array<{ value: string; label: string }>;
}

type FormField = BaseField | SelectField;

interface GenericUserFormProps {
  userType: "student" | "supervisor" | "admin" | "organization";
  formTitle: string;
  formDescription: string;
  fields: FormField[];
  organizationName?: string;
  orgLogoInitials?: string;
  onSubmit?: (data: Record<string, any>) => Promise<void> | void;
  submitButtonText?: string;
  apiEndpoint: string;
}

// Build Zod schema dynamically
function buildZodSchema(fields: FormField[]) {
  const shape: Record<string, any> = {};

  fields.forEach((field) => {
    let validator: any = z.string();

    if (field.type === "email") {
      validator = z.string().email("Please enter a valid email address");
    } else if (field.type === "tel") {
      validator = z
        .string()
        .regex(
          /^[0-9+\-\s()]+$/,
          field.patternMessage || "Invalid phone number"
        );
    } else if (field.type === "number") {
      validator = z.coerce.number();
    } else if (field.minLength) {
      validator = z
        .string()
        .min(
          field.minLength,
          field.minLengthMessage ||
            `Minimum ${field.minLength} characters required`
        );
    }

    if (field.maxLength) {
      validator = validator.max(
        field.maxLength,
        field.maxLengthMessage ||
          `Maximum ${field.maxLength} characters allowed`
      );
    }

    if (!field.required) {
      validator = validator.optional().or(z.literal(""));
    }

    shape[field.name] = validator;
  });

  return z.object(shape);
}

export function GenericUserForm({
  userType,
  formTitle,
  formDescription,
  fields,
  organizationName = "ABC Company",
  orgLogoInitials = "ABC",
  onSubmit,
  submitButtonText = "Add User",
  apiEndpoint,
}: GenericUserFormProps) {
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const zodSchema = buildZodSchema(fields);
  type FormData = z.infer<typeof zodSchema>;

  const form = useForm<FormData>({
    resolver: zodResolver(zodSchema),
    defaultValues: fields.reduce(
      (acc, field) => ({
        ...acc,
        [field.name]: field.type === "number" ? 0 : "",
      }),
      {}
    ),
    mode: "onBlur",
  });

  const handleFormSubmit = async (values: FormData) => {
    try {
      setIsSubmitting(true);
      setSuccessMessage("");
      setErrorMessage("");

      const response = await fetch(apiEndpoint, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...values,
          userType,
        }),
      });

      if (response.ok) {
        const successMsg = `${
          userType.charAt(0).toUpperCase() + userType.slice(1)
        } added successfully!`;
        setSuccessMessage(successMsg);
        form.reset();

        // Call optional callback
        if (onSubmit) {
          await onSubmit(values);
        }

        // Clear message after 3 seconds
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        const error = await response.json().catch(() => ({}));
        setErrorMessage(
          error.message || "Failed to add user. Please try again."
        );
      }
    } catch (err) {
      console.error("Error:", err);
      setErrorMessage("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Count required fields
  const requiredFieldsCount = fields.filter((f) => f.required).length;
  const filledFieldsCount = fields.filter(
    (f) => form.getValues(f.name) && form.getValues(f.name) !== ""
  ).length;

  return (
    <div className="w-full space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start sm:gap-4 gap-4 mb-6 sm:mb-8">
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            {formTitle}
          </h1>
          <p className="text-gray-600 text-xs sm:text-sm mt-1">
            {formDescription}
          </p>
        </div>
        <div className="flex items-center space-x-3 flex-shrink-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-orange-400 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-lg flex-shrink-0">
            {orgLogoInitials}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 text-xs sm:text-sm truncate">
              {organizationName}
            </p>
            <p className="text-xs text-gray-500">Organization</p>
          </div>
        </div>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 lg:p-8">
        <div className="space-y-4 sm:space-y-6">
          {/* Fields Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {fields.map((field) => (
              <div
                key={field.name}
                className={field.type === "textarea" ? "sm:col-span-2" : ""}
              >
                <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                  {field.label}
                  {field.required && (
                    <span className="text-red-500 ml-1">*</span>
                  )}
                </label>

                {field.type === "select" ? (
                  <div className="relative">
                    <select
                      {...form.register(field.name)}
                      disabled={field.disabled || isSubmitting}
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-gray-50 border border-gray-200 rounded-lg text-xs sm:text-sm text-gray-900 focus:bg-white focus:border-purple-400 focus:ring-2 focus:ring-purple-100 transition-all appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="">Select {field.label}</option>
                      {(field as SelectField).options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400 pointer-events-none" />
                  </div>
                ) : field.type === "textarea" ? (
                  <textarea
                    {...form.register(field.name)}
                    placeholder={field.placeholder}
                    disabled={field.disabled || isSubmitting}
                    rows={4}
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-gray-50 border border-gray-200 rounded-lg text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-purple-400 focus:ring-2 focus:ring-purple-100 transition-all resize-none disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                ) : (
                  <div className="relative">
                    <Input
                      {...form.register(field.name)}
                      type={field.type}
                      placeholder={field.placeholder}
                      disabled={field.disabled || isSubmitting}
                      className={`bg-gray-50 border-gray-200 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-purple-400 focus:ring-2 focus:ring-purple-100 h-10 sm:h-12 disabled:opacity-50 disabled:cursor-not-allowed ${
                        form.formState.errors[field.name]
                          ? "border-red-300"
                          : ""
                      }`}
                    />
                    {field.type === "email" &&
                    !form.formState.errors[field.name] &&
                    form.getValues(field.name as any) ? (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                      </div>
                    ) : null}
                  </div>
                )}

                {form.formState.errors[field.name] && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {form.formState.errors[field.name]?.message}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Progress Indicator */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-gray-600">Form Progress</p>
              <p className="text-xs font-semibold text-gray-900">
                {filledFieldsCount}/{requiredFieldsCount} required fields
              </p>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-purple-600 to-purple-700 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${
                    requiredFieldsCount > 0
                      ? (filledFieldsCount / requiredFieldsCount) * 100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Success Message */}
          {successMessage && (
            <div className="p-3 sm:p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
              <p className="text-green-700 text-xs sm:text-sm font-medium">
                {successMessage}
              </p>
            </div>
          )}

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className="text-red-700 text-xs sm:text-sm font-medium">
                {errorMessage}
              </p>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-2 sm:pt-4">
            <Button
              onClick={form.handleSubmit(handleFormSubmit)}
              disabled={isSubmitting || !form.formState.isValid}
              className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2 sm:py-3 rounded-full transition-all duration-300 shadow-md hover:shadow-lg h-10 sm:h-12 text-xs sm:text-base"
            >
              {isSubmitting ? "Adding..." : submitButtonText}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GenericUserForm;
