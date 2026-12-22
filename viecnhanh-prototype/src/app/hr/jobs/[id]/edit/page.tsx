"use client";
import { use } from "react";
import { JobForm } from "@vn/components/hr/JobForm";

export default function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <JobForm key={id} editId={id} />;
}
