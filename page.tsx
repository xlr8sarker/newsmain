import { prisma } from "@/lib/prisma";
import { FileText, FileEdit, FolderTree, Users, Megaphone, Eye } from "lucide-react";

export default async function AdminDashboard() {
  const [published, drafts, categories, users, ads, viewsAgg, recentViews] =
    await Promise.all([
      prisma.article.count({ where: { status: "PUBLISHED" } }),
      prisma.article.count({ where: { status: "DRAFT" } }),
      prisma.category.count(),
      prisma.user.count(),
      prisma.advertisement.count({ where: { isActive: true } }),
      prisma.article.aggregate({ _sum: { views: true } }),
      prisma.pageView.count({
        where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
      }),
    ]);

  const stats = [
    { label: "Published Articles", value: published, icon: FileText },
    { label: "Drafts", value: drafts, icon: FileEdit },
    { label: "Categories", value: categories, icon: FolderTree },
    { label: "Users", value: users, icon: Users },
    { label: "Active Ads", value: ads, icon: Megaphone },
    { label: "Total Article Views", value: viewsAgg._sum.views ?? 0, icon: Eye },
  ];

  return (
    <div>
      <h1 className="text-2xl font-extrabold mb-1">Dashboard</h1>
      <p className="text-sm text-gray-500 mb-6">
        Overview of The Bengal Report · {recentViews} site visits in the last 7 days
      </p>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bg-white rounded-2xl shadow-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{s.label}</p>
                <Icon className="w-5 h-5 text-brand" />
              </div>
              <p className="text-3xl font-extrabold mt-2">{s.value.toLocaleString()}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
