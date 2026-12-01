import { SectionEditorView } from "@/features/admin/homepage/SectionEditorView";

export default function AdminSectionEditorPage({
  params,
}: {
  params: { section: string };
}) {
  return <SectionEditorView sectionKey={params.section} />;
}

