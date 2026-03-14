"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Card } from "@/components/ui/card";
import { ErrorText } from "@/components/domain/error-text";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

type UserDetail = { email: string; role: string; status: string };

export default function UserDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [item, setItem] = useState<UserDetail | null>(null);
  const [error, setError] = useState<string>();
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => { apiRequest<UserDetail>(`/api/v1/users/${params.id}`).then((res) => setItem(res.data)).catch((e: Error) => setError(e.message)); }, [params.id]);

  const remove = async () => {
    try { await apiRequest(`/api/v1/users/${params.id}`, { method: "DELETE" }); push("User deleted", "User removed.", "success"); router.push("/users"); }
    catch (e) { push("Delete failed", (e as Error).message, "error"); }
  };

  return (
    <PageSection title="User Detail" subtitle="View and delete user.">
      <ErrorText message={error} />
      {item ? <Card><p><strong>Email:</strong> {item.email}</p><p><strong>Role:</strong> {item.role}</p><p><strong>Status:</strong> {item.status}</p></Card> : null}
      <div className="mt-3 flex gap-2"><Link href={`/users/${params.id}/edit`}><Button>Edit</Button></Link><Button className="bg-rose-700" onClick={() => setConfirmDelete(true)}>Delete</Button></div>
      <Modal open={confirmDelete} title="Delete user" description="This action cannot be undone." onClose={() => setConfirmDelete(false)} onConfirm={remove} confirmLabel="Delete" />
    </PageSection>
  );
}
