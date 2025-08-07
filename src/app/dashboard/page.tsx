import { redirect } from "next/navigation";
import { auth } from "~/server/auth";
import { api, HydrateClient } from "~/trpc/server";
import { DashboardContent } from "~/app/_components/DashboardContent";

export default async function Dashboard() {
  const session = await auth();

  if (!session?.user) {
    redirect("/api/auth/signin");
  }

  // Prefetch user submissions
  await api.cv.getUserSubmissions.prefetch();

  return (
    <HydrateClient>
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8 text-center">
            <h1 className="mb-4 text-4xl font-bold text-gray-900">
              Dashboard
            </h1>
            <p className="text-lg text-gray-600">
              Your CV validation history
            </p>
          </div>

          <DashboardContent />
        </div>
      </main>
    </HydrateClient>
  );
} 