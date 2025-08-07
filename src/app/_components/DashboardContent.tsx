"use client";

import { api } from "~/trpc/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { CheckCircle, XCircle, FileText, Calendar, User, Mail } from "lucide-react";
import Link from "next/link";

interface Submission {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  skills?: string;
  validationResult?: {
    isValid: boolean;
    nameMatch: boolean;
    emailMatch: boolean;
    phoneMatch: boolean;
    skillsMatch: boolean;
    confidence: number;
  };
}

export function DashboardContent() {
  const { data: submissions, isLoading, error } = api.cv.getUserSubmissions.useQuery();

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="text-lg">Loading your submissions...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center py-8">
        <div className="text-lg text-red-600">Error loading submissions: {error.message}</div>
      </div>
    );
  }

  if (!submissions || submissions.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="mb-4 text-gray-500">
          <FileText className="mx-auto h-12 w-12" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No submissions yet</h3>
        <p className="text-gray-600 mb-4">
          You haven&apos;t submitted any CVs for validation yet.
        </p>
        <Link href="/">
          <Button>Submit Your First CV</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold text-gray-900">
          Your Submissions ({submissions.length})
        </h2>
        <Link href="/">
          <Button>Submit New CV</Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {submissions.map((submission: Submission) => (
          <Card key={submission.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="h-4 w-4" />
                  {submission.fullName}
                </CardTitle>
                {submission.validationResult && (
                  <div className="flex items-center gap-1">
                    {submission.validationResult.isValid ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600" />
                    )}
                  </div>
                )}
              </div>
              <CardDescription className="flex items-center gap-2">
                <Mail className="h-3 w-3" />
                {submission.email}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="h-3 w-3" />
                  Submitted: {new Date(submission.createdAt).toLocaleDateString()}
                </div>

                {submission.phone && (
                  <div className="text-sm text-gray-600">
                    Phone: {submission.phone}
                  </div>
                )}

                {submission.skills && (
                  <div className="text-sm">
                    <span className="font-medium">Skills:</span>
                    <div className="text-gray-600 mt-1">
                      {submission.skills.length > 100 
                        ? `${submission.skills.substring(0, 100)}...`
                        : submission.skills
                      }
                    </div>
                  </div>
                )}

                {submission.validationResult && (
                  <div className="mt-4 space-y-2">
                    <div className="text-sm font-medium">Validation Results:</div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className={`flex items-center gap-1 ${
                        submission.validationResult.nameMatch ? "text-green-600" : "text-red-600"
                      }`}>
                        {submission.validationResult.nameMatch ? (
                          <CheckCircle className="h-3 w-3" />
                        ) : (
                          <XCircle className="h-3 w-3" />
                        )}
                        Name
                      </div>
                      <div className={`flex items-center gap-1 ${
                        submission.validationResult.emailMatch ? "text-green-600" : "text-red-600"
                      }`}>
                        {submission.validationResult.emailMatch ? (
                          <CheckCircle className="h-3 w-3" />
                        ) : (
                          <XCircle className="h-3 w-3" />
                        )}
                        Email
                      </div>
                      <div className={`flex items-center gap-1 ${
                        submission.validationResult.phoneMatch ? "text-green-600" : "text-red-600"
                      }`}>
                        {submission.validationResult.phoneMatch ? (
                          <CheckCircle className="h-3 w-3" />
                        ) : (
                          <XCircle className="h-3 w-3" />
                        )}
                        Phone
                      </div>
                      <div className={`flex items-center gap-1 ${
                        submission.validationResult.skillsMatch ? "text-green-600" : "text-red-600"
                      }`}>
                        {submission.validationResult.skillsMatch ? (
                          <CheckCircle className="h-3 w-3" />
                        ) : (
                          <XCircle className="h-3 w-3" />
                        )}
                        Skills
                      </div>
                    </div>
                    {submission.validationResult.confidence && (
                      <div className="text-xs text-gray-600">
                        Confidence: {(submission.validationResult.confidence * 100).toFixed(1)}%
                      </div>
                    )}
                  </div>
                )}

                {!submission.validationResult && (
                  <div className="text-sm text-gray-500">
                    Validation pending...
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
} 