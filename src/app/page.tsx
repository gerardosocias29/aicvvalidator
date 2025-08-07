import Link from "next/link";
import { CVValidationForm } from "~/app/_components/CVValidationForm";
import { auth } from "~/server/auth";
import { HydrateClient } from "~/trpc/server";

export default async function Home() {
  const session = await auth();

  return (
    <HydrateClient>
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="mb-4 text-4xl font-bold text-gray-900">
              AI CV Validator
            </h1>
            <p className="text-lg text-gray-600">
              Upload your CV and validate it against your entered information using AI
            </p>
          </div>

          {/* Navigation */}
          <div className="mb-8 flex justify-center">
            <nav className="flex space-x-4">
              <Link
                href="/"
                className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
              >
                CV Validation
              </Link>
              <Link
                href="/test-ai"
                className="rounded-lg bg-purple-600 px-4 py-2 text-white hover:bg-purple-700"
              >
                Test AI
              </Link>
              {session?.user && (
                <Link
                  href="/dashboard"
                  className="rounded-lg bg-gray-600 px-4 py-2 text-white hover:bg-gray-700"
                >
                  Dashboard
                </Link>
              )}
              <Link
                href={session ? "/api/auth/signout" : "/api/auth/signin"}
                className="rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700"
              >
                {session ? "Sign out" : "Sign in"}
              </Link>
            </nav>
          </div>

          {/* User Info */}
          {session?.user && (
            <div className="mb-6 text-center">
              <p className="text-sm text-gray-600">
                Welcome, {session.user.name ?? session.user.email}!
              </p>
            </div>
          )}

          {/* Main Form */}
          <CVValidationForm />

          {/* Footer */}
          <div className="mt-12 text-center text-sm text-gray-500">
            <p>
              Built with Next.js, tRPC, PostgreSQL, and AI validation
            </p>
          </div>
        </div>
      </main>
    </HydrateClient>
  );
}
