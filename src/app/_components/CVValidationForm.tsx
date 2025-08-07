"use client";

import { useState } from "react";
import { api } from "~/trpc/react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Alert, AlertDescription } from "~/components/ui/alert";
import { Loader2, CheckCircle, XCircle, FileText } from "lucide-react";

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  skills: string;
  experience: string;
}

export function CVValidationForm() {
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    phone: "",
    skills: "",
    experience: "",
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<{
    isValid: boolean;
    nameMatch?: boolean;
    emailMatch?: boolean;
    phoneMatch?: boolean;
    skillsMatch?: boolean;
    experienceMatch?: boolean;
    confidence?: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // tRPC mutations
  const submitMutation = api.cv.submit.useMutation();
  const updateFilePathMutation = api.cv.updateFilePath.useMutation();
  const validateMutation = api.cv.validate.useMutation();

  const [submissionId, setSubmissionId] = useState<string | null>(null);

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === "application/pdf") {
      setSelectedFile(file);
      setError(null);
    } else {
      setError("Please select a valid PDF file");
      setSelectedFile(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedFile) {
      setError("Please select a PDF file");
      return;
    }

    try {
      setIsUploading(true);
      setIsValidating(true);

      // Step 1: Upload file first
      const uploadFormData = new FormData();
      uploadFormData.append("file", selectedFile);
      uploadFormData.append("tempId", Date.now().toString()); // Use temp ID

      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      });

      if (!uploadResponse.ok) {
        throw new Error("Failed to upload file");
      }

      const uploadResult = await uploadResponse.json() as { success: boolean; filePath: string; filename: string };

      // Step 2: Validate with AI before saving to database
      const validationResponse = await fetch("/api/validate-cv", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          formData,
          filePath: uploadResult.filePath,
        }),
      });

      if (!validationResponse.ok) {
        throw new Error("Validation failed");
      }

      const validationResult = await validationResponse.json();

      if (!validationResult.success) {
        // Validation failed - don't save to database
        setValidationResult(validationResult.result);
        setError("CV validation failed. Please check your information and try again.");
        return;
      }

      // Step 3: Save to database only if validation passes
      const submission = await submitMutation.mutateAsync({
        ...formData,
        cvFilePath: uploadResult.filePath,
      });

      setValidationResult(validationResult.result);
      setSubmissionId(submission.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsUploading(false);
      setIsValidating(false);
    }
  };

  const resetForm = () => {
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      skills: "",
      experience: "",
    });
    setSelectedFile(null);
    setValidationResult(null);
    setError(null);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            CV Validation Form
          </CardTitle>
          <CardDescription>
            Enter your details and upload your CV for AI-powered validation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Personal Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange("fullName", e.target.value)}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="john@example.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                placeholder="+1 (555) 123-4567"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="skills">Skills</Label>
              <Textarea
                id="skills"
                value={formData.skills}
                onChange={(e) => handleInputChange("skills", e.target.value)}
                placeholder="JavaScript, React, Node.js, TypeScript..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="experience">Experience</Label>
              <Textarea
                id="experience"
                value={formData.experience}
                onChange={(e) => handleInputChange("experience", e.target.value)}
                placeholder="5 years of full-stack development experience..."
                rows={4}
              />
            </div>

            {/* File Upload */}
            <div className="space-y-2">
              <Label htmlFor="cvFile">CV File (PDF) *</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="cvFile"
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                {selectedFile && (
                  <div className="flex items-center gap-1 text-sm text-green-600">
                    <CheckCircle className="h-4 w-4" />
                    {selectedFile.name}
                  </div>
                )}
              </div>
            </div>

            {error && (
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              disabled={isUploading || isValidating || !selectedFile}
              className="w-full"
            >
              {(isUploading || isValidating) && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {isUploading ? "Uploading..." : isValidating ? "Validating..." : "Submit & Validate CV"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Validation Result */}
      {validationResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {validationResult.isValid ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <XCircle className="h-5 w-5 text-red-600" />
              )}
              Validation Result
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className={`p-4 rounded-lg ${
                validationResult.isValid 
                  ? "bg-green-50 text-green-800 border border-green-200" 
                  : "bg-red-50 text-red-800 border border-red-200"
              }`}>
                <p className="font-semibold">
                  {validationResult.isValid 
                    ? "✅ CV validation successful!" 
                    : "❌ CV validation failed"
                  }
                </p>
                <p className="text-sm mt-1">
                  Confidence: {validationResult.confidence ? (validationResult.confidence * 100).toFixed(1) : 'N/A'}%
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">Field Validation Details:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  <div className={`flex items-center gap-2 p-2 rounded ${
                    validationResult.nameMatch ? "bg-green-50" : "bg-red-50"
                  }`}>
                    {validationResult.nameMatch ? <CheckCircle className="h-4 w-4 text-green-600" /> : <XCircle className="h-4 w-4 text-red-600" />}
                    <span>Name: {validationResult.nameMatch ? "Match" : "Mismatch"}</span>
                  </div>
                  <div className={`flex items-center gap-2 p-2 rounded ${
                    validationResult.emailMatch ? "bg-green-50" : "bg-red-50"
                  }`}>
                    {validationResult.emailMatch ? <CheckCircle className="h-4 w-4 text-green-600" /> : <XCircle className="h-4 w-4 text-red-600" />}
                    <span>Email: {validationResult.emailMatch ? "Match" : "Mismatch"}</span>
                  </div>
                  <div className={`flex items-center gap-2 p-2 rounded ${
                    validationResult.phoneMatch ? "bg-green-50" : "bg-red-50"
                  }`}>
                    {validationResult.phoneMatch ? <CheckCircle className="h-4 w-4 text-green-600" /> : <XCircle className="h-4 w-4 text-red-600" />}
                    <span>Phone: {validationResult.phoneMatch ? "Match" : "Mismatch"}</span>
                  </div>
                  <div className={`flex items-center gap-2 p-2 rounded ${
                    validationResult.skillsMatch ? "bg-green-50" : "bg-red-50"
                  }`}>
                    {validationResult.skillsMatch ? <CheckCircle className="h-4 w-4 text-green-600" /> : <XCircle className="h-4 w-4 text-red-600" />}
                    <span>Skills: {validationResult.skillsMatch ? "Match" : "Mismatch"}</span>
                  </div>
                  <div className={`flex items-center gap-2 p-2 rounded ${
                    validationResult.experienceMatch ? "bg-green-50" : "bg-red-50"
                  }`}>
                    {validationResult.experienceMatch ? <CheckCircle className="h-4 w-4 text-green-600" /> : <XCircle className="h-4 w-4 text-red-600" />}
                    <span>Experience: {validationResult.experienceMatch ? "Match" : "Mismatch"}</span>
                  </div>
                </div>
              </div>

              <Button onClick={resetForm} variant="outline" className="w-full">
                Submit Another CV
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
} 