"use client";

import { useState } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Alert, AlertDescription } from "~/components/ui/alert";
import { Loader2, CheckCircle, XCircle } from "lucide-react";

export default function TestAIPage() {
  const [testData, setTestData] = useState({
    fullName: "John Doe",
    email: "john@example.com",
    phone: "+1 (555) 123-4567",
    skills: "JavaScript, React, Node.js",
    experience: "5 years of full-stack development",
    cvText: "John Doe\njohn@example.com\nJavaScript, React, Node.js\n5 years of full-stack development experience",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTest = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/test-ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ testData }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Test failed");
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Test failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 text-center">
        <h1 className="mb-4 text-4xl font-bold text-gray-900">
          AI Validation Test
        </h1>
        <p className="text-lg text-gray-600">
          Test the OpenRouter AI integration
        </p>
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Test Data</CardTitle>
            <CardDescription>
              Configure test data for AI validation
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  value={testData.fullName}
                  onChange={(e) => setTestData(prev => ({ ...prev, fullName: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={testData.email}
                  onChange={(e) => setTestData(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={testData.phone}
                onChange={(e) => setTestData(prev => ({ ...prev, phone: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="skills">Skills</Label>
              <Input
                id="skills"
                value={testData.skills}
                onChange={(e) => setTestData(prev => ({ ...prev, skills: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="experience">Experience</Label>
              <Input
                id="experience"
                value={testData.experience}
                onChange={(e) => setTestData(prev => ({ ...prev, experience: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cvText">CV Text</Label>
              <Textarea
                id="cvText"
                value={testData.cvText}
                onChange={(e) => setTestData(prev => ({ ...prev, cvText: e.target.value }))}
                rows={6}
              />
            </div>

            <Button
              onClick={handleTest}
              disabled={isLoading}
              className="w-full"
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isLoading ? "Testing AI..." : "Test AI Validation"}
            </Button>
          </CardContent>
        </Card>

        {error && (
          <Alert variant="destructive">
            <XCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {result && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {result.result?.isValid ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600" />
                )}
                AI Validation Result
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className={`p-4 rounded-lg ${
                  result.result?.isValid 
                    ? "bg-green-50 text-green-800 border border-green-200" 
                    : "bg-red-50 text-red-800 border border-red-200"
                }`}>
                  <p className="font-semibold">
                    {result.result?.isValid 
                      ? "✅ AI validation successful!" 
                      : "❌ AI validation failed"
                    }
                  </p>
                  <p className="text-sm mt-1">
                    Confidence: {result.result?.confidence ? (result.result.confidence * 100).toFixed(1) : 'N/A'}%
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Field Validation Details:</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                    <div className={`flex items-center gap-2 p-2 rounded ${
                      result.result?.nameMatch ? "bg-green-50" : "bg-red-50"
                    }`}>
                      {result.result?.nameMatch ? <CheckCircle className="h-4 w-4 text-green-600" /> : <XCircle className="h-4 w-4 text-red-600" />}
                      <span>Name: {result.result?.nameMatch ? "Match" : "Mismatch"}</span>
                    </div>
                    <div className={`flex items-center gap-2 p-2 rounded ${
                      result.result?.emailMatch ? "bg-green-50" : "bg-red-50"
                    }`}>
                      {result.result?.emailMatch ? <CheckCircle className="h-4 w-4 text-green-600" /> : <XCircle className="h-4 w-4 text-red-600" />}
                      <span>Email: {result.result?.emailMatch ? "Match" : "Mismatch"}</span>
                    </div>
                    <div className={`flex items-center gap-2 p-2 rounded ${
                      result.result?.phoneMatch ? "bg-green-50" : "bg-red-50"
                    }`}>
                      {result.result?.phoneMatch ? <CheckCircle className="h-4 w-4 text-green-600" /> : <XCircle className="h-4 w-4 text-red-600" />}
                      <span>Phone: {result.result?.phoneMatch ? "Match" : "Mismatch"}</span>
                    </div>
                    <div className={`flex items-center gap-2 p-2 rounded ${
                      result.result?.skillsMatch ? "bg-green-50" : "bg-red-50"
                    }`}>
                      {result.result?.skillsMatch ? <CheckCircle className="h-4 w-4 text-green-600" /> : <XCircle className="h-4 w-4 text-red-600" />}
                      <span>Skills: {result.result?.skillsMatch ? "Match" : "Mismatch"}</span>
                    </div>
                    <div className={`flex items-center gap-2 p-2 rounded ${
                      result.result?.experienceMatch ? "bg-green-50" : "bg-red-50"
                    }`}>
                      {result.result?.experienceMatch ? <CheckCircle className="h-4 w-4 text-green-600" /> : <XCircle className="h-4 w-4 text-red-600" />}
                      <span>Experience: {result.result?.experienceMatch ? "Match" : "Mismatch"}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">AI Response Summary:</h4>
                  <p className="text-sm text-gray-600">
                    {result.result?.aiResponse?.summary}
                  </p>
                </div>

                <details className="text-sm">
                  <summary className="cursor-pointer font-medium">Raw AI Response</summary>
                  <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-auto">
                    {result.rawResponse}
                  </pre>
                </details>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
} 