import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ProjectDetailView } from "@/features/projects/components/project-detail-view"
import { getProjectDetail, getProjectSlugs } from "@/services"

export async function generateStaticParams() {
  return (await getProjectSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const detail = await getProjectDetail(slug)
  return { title: detail?.project.name ?? "Project" }
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const detail = await getProjectDetail(slug)
  // Missing, foreign and deleted projects all look the same (docs S-R4).
  if (!detail) notFound()
  return <ProjectDetailView detail={detail} />
}
