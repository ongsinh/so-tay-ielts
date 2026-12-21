import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { StudyRoom } from "@/components/StudyRoom";
import { requireUser } from "@/lib/auth";
import { isMode } from "@/lib/text";
import { getLesson } from "@/lib/videos";

type P = { params: Promise<{ slug: string }>; searchParams: Promise<{ mode?: string }> };
export const metadata: Metadata = { title: "Phòng học video" };
export default async function Page({ params, searchParams }: P) {
  const { slug } = await params, { mode } = await searchParams;
  const user = await requireUser(`/video/${slug}${mode ? `?mode=${mode}` : ""}`);
  const lesson = await getLesson(user, slug);
  if (!lesson?.segments.length) notFound();
  return <Shell user={user} active="/video" theme="pink"><StudyRoom key={lesson.video.id} lesson={lesson} initialMode={isMode(mode) ? mode : "dictation"} /></Shell>;
}
