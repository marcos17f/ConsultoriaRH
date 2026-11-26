import { ServiceEditor } from "@/components/admin/ServiceEditor";

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  return <ServiceEditor id={(await params).id} />;
}
